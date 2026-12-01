/**
 * Progressive 15-second-chunk Web Audio engine.
 * - On site load, preloads ONLY chunk-00.mp3 (~293 KB = first 15s) for fast startup on slow networks.
 * - Fetches & decodes subsequent 15s chunks one at a time (~4.5s before current chunk ends).
 * - Schedules each AudioBuffer sample-accurately for gapless playback across the full track.
 */
class ProgressiveMusicEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.manifest = null;
    this.rawChunks = new Map();
    this.decodedChunks = new Map();
    this.inFlight = new Map();

    this.isPlaying = false;
    this.wantsPlay = true; // Auto-start on first user interaction unless user mutes
    this.userMuted = false;

    this.currentIndex = 0;
    this.nextStartTime = 0;
    this.activeSources = new Set();
    this.prefetchTimer = null;
    this.sessionToken = 0;
    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    this.listeners.forEach((fn) => fn(this.isPlaying));
  }

  async loadManifest() {
    if (this.manifest) return this.manifest;
    const res = await fetch('/audio/manifest.json');
    if (!res.ok) throw new Error('Failed to load audio manifest');
    this.manifest = await res.json();
    return this.manifest;
  }

  /**
   * Fetches chunk 0 (~293 KB, 15s) with byte-level progress for the preloader.
   */
  async preloadInitialChunk(onProgress) {
    try {
      const manifest = await this.loadManifest();
      const first = manifest.chunks?.[0];
      if (!first) {
        onProgress?.(1);
        return;
      }

      if (this.rawChunks.has(0)) {
        onProgress?.(1);
        return;
      }

      const res = await fetch(first.file);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const total = Number(res.headers.get('content-length')) || first.bytes || 300000;
      if (!res.body) {
        const buf = await res.arrayBuffer();
        this.rawChunks.set(0, buf);
        onProgress?.(1);
        return;
      }

      const reader = res.body.getReader();
      const chunks = [];
      let loaded = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        loaded += value.byteLength;
        onProgress?.(Math.min(1, loaded / total));
      }

      const merged = new Uint8Array(loaded);
      let offset = 0;
      for (const part of chunks) {
        merged.set(part, offset);
        offset += part.byteLength;
      }
      this.rawChunks.set(0, merged.buffer);
      onProgress?.(1);
    } catch {
      // Never block site load if audio fails offline
      onProgress?.(1);
    }
  }

  async ensureChunkBuffer(index) {
    if (this.decodedChunks.has(index)) {
      return this.decodedChunks.get(index);
    }
    if (this.inFlight.has(index)) {
      return this.inFlight.get(index);
    }

    const job = (async () => {
      const manifest = await this.loadManifest();
      const info = manifest.chunks[index];
      if (!info) return null;

      let arrayBuf = this.rawChunks.get(index);
      if (!arrayBuf) {
        const res = await fetch(info.file);
        if (!res.ok) throw new Error(`Failed chunk ${index}`);
        arrayBuf = await res.arrayBuffer();
        this.rawChunks.set(index, arrayBuf);
      }

      // decodeAudioData detaches the buffer in some browsers, so pass a slice
      const decoded = await this.ctx.decodeAudioData(arrayBuf.slice(0));
      this.decodedChunks.set(index, decoded);

      // Keep memory light on low-RAM devices (retain chunk 0 for smooth loop + recent 2)
      for (const cachedIdx of this.decodedChunks.keys()) {
        if (cachedIdx !== 0 && cachedIdx !== index && cachedIdx !== index - 1) {
          this.decodedChunks.delete(cachedIdx);
        }
      }
      return decoded;
    })();

    this.inFlight.set(index, job);
    try {
      return await job;
    } finally {
      this.inFlight.delete(index);
    }
  }

  ensureContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (!this.masterGain) {
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  async tryAutoStart() {
    if (this.userMuted || this.isPlaying) return false;
    const ctx = this.ensureContext();
    if (!ctx) return false;

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Blocked until user gesture
      }
    }

    if (ctx.state === 'running') {
      await this.start();
      return true;
    }
    return false;
  }

  async unlockFromGesture() {
    if (this.userMuted || !this.wantsPlay || this.isPlaying) return false;
    const ctx = this.ensureContext();
    if (!ctx) return false;

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }

    if (ctx.state === 'running') {
      await this.start();
      return true;
    }
    return false;
  }

  async toggle() {
    if (this.isPlaying) {
      this.userMuted = true;
      this.wantsPlay = false;
      this.stop();
      return false;
    }
    this.userMuted = false;
    this.wantsPlay = true;
    await this.start();
    return this.isPlaying;
  }

  async start() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return;
      }
    }

    if (this.isPlaying) return;

    this.sessionToken += 1;
    const token = this.sessionToken;
    this.isPlaying = true;
    this.notify();

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(0.0001, now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.52, now + 0.85);

    this.currentIndex = 0;
    this.nextStartTime = ctx.currentTime + 0.06;
    await this.scheduleChunk(0, token);
  }

  async scheduleChunk(index, token) {
    if (!this.isPlaying || token !== this.sessionToken) return;

    try {
      const manifest = await this.loadManifest();
      const buffer = await this.ensureChunkBuffer(index);
      if (!buffer || !this.isPlaying || token !== this.sessionToken) return;

      const ctx = this.ctx;
      const startAt = Math.max(this.nextStartTime, ctx.currentTime + 0.02);

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(this.masterGain);
      source.start(startAt);
      this.activeSources.add(source);

      source.onended = () => {
        this.activeSources.delete(source);
      };

      const chunkEnd = startAt + buffer.duration;
      this.nextStartTime = chunkEnd;
      const nextIndex = (index + 1) % manifest.chunks.length;
      this.currentIndex = nextIndex;

      // Load the next 15s chunk ~5s before the current 15s chunk finishes
      const msUntilPrefetch = Math.max(250, (chunkEnd - ctx.currentTime - 5.0) * 1000);
      clearTimeout(this.prefetchTimer);
      this.prefetchTimer = setTimeout(() => {
        this.scheduleChunk(nextIndex, token);
      }, msUntilPrefetch);
    } catch {
      // Retry gracefully on flaky low network after 1.5s
      if (this.isPlaying && token === this.sessionToken) {
        clearTimeout(this.prefetchTimer);
        this.prefetchTimer = setTimeout(() => {
          this.scheduleChunk(index, token);
        }, 1500);
      }
    }
  }

  stop() {
    this.sessionToken += 1;
    this.isPlaying = false;
    clearTimeout(this.prefetchTimer);
    this.notify();

    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.001), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    const sources = [...this.activeSources];
    this.activeSources.clear();
    setTimeout(() => {
      sources.forEach((src) => {
        try {
          src.stop();
          src.disconnect();
        } catch {
          // already ended
        }
      });
    }, 480);
  }

  playGreetChime() {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.001, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.18, now + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.35);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.36);
    });
  }
}

export const ambientAudio = new ProgressiveMusicEngine();
