import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createOceanMesh } from '../three/oceanShader';
import { createIslandAndCharacter } from '../three/createIslandAndCharacter';
import { createCardGallery } from '../three/createCardGallery';
import { createSkyDome } from '../three/createSkyDome';
import { SCENE_THEMES } from '../three/themeConfig';
import { detectGpuTier } from '../three/detectGpuTier';

export default function PortfolioCanvas({
  targetScrollRef,
  galleryRotationRef,
  onScrollChange,
  onHoverProject,
  onSelectProject,
  onCharacterGreet,
  onCharacterScreenPos,
  onSceneReady,
  onWebGLUnsupported,
  isModalOpen,
  isAboutOpen = false,
  themeMode = 'night',
}) {
  const containerRef = useRef(null);
  const isModalOpenRef = useRef(isModalOpen);
  isModalOpenRef.current = isModalOpen;

  const isAboutOpenRef = useRef(isAboutOpen);
  isAboutOpenRef.current = isAboutOpen;

  const themeModeRef = useRef(themeMode);
  themeModeRef.current = themeMode;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const gpu = detectGpuTier();
    if (!gpu.supported) {
      onWebGLUnsupported?.();
      return;
    }

    const initialTheme = SCENE_THEMES[themeModeRef.current] || SCENE_THEMES.night;

    // Scene & Seamless Horizon Fog
    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2(
      initialTheme.skyHorizon.getHex(),
      initialTheme.fogDensity
    );
    scene.fog = fog;

    // Camera
    const camera = new THREE.PerspectiveCamera(
      46,
      container.clientWidth / container.clientHeight,
      0.1,
      200
    );

    // Responsive framing vectors (pull back & widen FOV on portrait mobile screens)
    const camPosA = new THREE.Vector3(0, 17.6, 1.15);
    const camPosB = new THREE.Vector3(0, 2.55, 7.6);
    const camPosAbout = new THREE.Vector3(0.45, 2.38, 4.75);
    const lookAtA = new THREE.Vector3(0, 2.1, 0);
    const lookAtB = new THREE.Vector3(0, 2.25, -2.2);
    const lookAtAbout = new THREE.Vector3(1.55, 2.02, -0.3);

    const applyResponsiveCamera = () => {
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      const aspect = w / h;
      const isPortrait = aspect < 1.0;

      // Widen vertical FOV on narrow portrait phones so concentric rings & island fit cleanly
      const fov = isPortrait
        ? THREE.MathUtils.clamp(46 + (1.0 - aspect) * 42, 46, 68)
        : 46;
      camera.fov = fov;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();

      if (isPortrait) {
        const pull = THREE.MathUtils.clamp((1.0 - aspect) * 1.4, 0, 1);
        camPosA.set(0, THREE.MathUtils.lerp(18.5, 25.5, pull), 1.25);
        camPosB.set(0, THREE.MathUtils.lerp(2.65, 2.9, pull), THREE.MathUtils.lerp(8.2, 10.6, pull));
        lookAtB.set(0, 2.1, -2.0);
        // Frame full character & island in upper 45% above mobile About bottom sheet
        camPosAbout.set(0, 2.55, 6.35);
        lookAtAbout.set(0, 0.25, 0);
      } else {
        camPosA.set(0, 17.6, 1.15);
        camPosB.set(0, 2.55, 7.6);
        lookAtB.set(0, 2.25, -2.2);
        // Frame character on left third beside desktop right-side About glass drawer
        camPosAbout.set(0.42, 2.38, 4.8);
        lookAtAbout.set(1.52, 2.02, -0.25);
      }
    };

    applyResponsiveCamera();
    camera.position.copy(camPosA);

    // Renderer (adaptive pixel ratio for integrated / no-GPU laptops)
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: gpu.tier !== 'eco',
        powerPreference: 'default',
      });
    } catch {
      onWebGLUnsupported?.();
      return;
    }

    let activeDpr = Math.min(window.devicePixelRatio || 1, gpu.maxDpr);
    let activeDetail = gpu.detail;

    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(activeDpr);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    // Ambient + Key Lights
    const hemiLight = new THREE.HemisphereLight(
      initialTheme.hemiSky,
      initialTheme.hemiGround,
      initialTheme.hemiIntensity
    );
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(
      initialTheme.dirColor,
      initialTheme.dirIntensity
    );
    dirLight.position.set(6, 14, -8);
    scene.add(dirLight);

    // 3D World Objects
    const skyDome = createSkyDome();
    scene.add(skyDome.mesh);

    const ocean = createOceanMesh(gpu.oceanSegments);
    scene.add(ocean.mesh);

    const islandChar = createIslandAndCharacter();
    scene.add(islandChar.group);

    const gallery = createCardGallery();
    scene.add(gallery.group);

    // Subtle floating luminous dust/mist particles over water
    const particleCount = gpu.particleCount || 100;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = 1.8 + Math.random() * 14;
      particlePositions[i * 3] = Math.cos(angle) * r;
      particlePositions[i * 3 + 1] = 0.25 + Math.random() * 4.8;
      particlePositions[i * 3 + 2] = Math.sin(angle) * r;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: '#93c5fd',
      size: 0.05,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Cloneable blended theme state for smooth Day <-> Night transitions
    const blendedTheme = {
      skyZenith: initialTheme.skyZenith.clone(),
      skyMid: initialTheme.skyMid.clone(),
      skyHorizon: initialTheme.skyHorizon.clone(),
      celestialColor: initialTheme.celestialColor.clone(),
      celestialGlow: initialTheme.celestialGlow.clone(),
      celestialDir: initialTheme.celestialDir.clone(),
      oceanDeep: initialTheme.oceanDeep.clone(),
      oceanMid: initialTheme.oceanMid.clone(),
      oceanShallow: initialTheme.oceanShallow.clone(),
      oceanFoam: initialTheme.oceanFoam.clone(),
      sunSpecColor: initialTheme.sunSpecColor.clone(),
      hemiSky: initialTheme.hemiSky.clone(),
      hemiGround: initialTheme.hemiGround.clone(),
      hemiIntensity: initialTheme.hemiIntensity,
      dirColor: initialTheme.dirColor.clone(),
      dirIntensity: initialTheme.dirIntensity,
      rimColor: initialTheme.rimColor.clone(),
      rimIntensity: initialTheme.rimIntensity,
      fogDensity: initialTheme.fogDensity,
      starOpacity: initialTheme.starOpacity,
      cloudOpacity: initialTheme.cloudOpacity,
      isDay: initialTheme.isDay,
    };

    // Interaction state
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-99, -99);
    const pointerClient = { x: 0, y: 0 };
    let hoveredMesh = null;
    let hoveredCharacter = false;
    let isDragging = false;
    let dragDistance = 0;
    let lastDragX = 0;
    let touchLastY = 0;
    let currentScroll = 0;
    let currentGalleryRot = 0;
    let aboutBlend = 0;
    let prevAboutOpen = false;
    const parallaxTarget = new THREE.Vector2(0, 0);
    const parallaxCurrent = new THREE.Vector2(0, 0);

    // Camera flight interpolation vectors
    const camPos = new THREE.Vector3();
    const lookTarget = new THREE.Vector3();

    const updateHover = () => {
      if (isModalOpenRef.current) {
        if (hoveredMesh || hoveredCharacter) {
          hoveredMesh = null;
          hoveredCharacter = false;
          onHoverProject(null);
          container.style.cursor = 'default';
        }
        return;
      }

      raycaster.setFromCamera(pointer, camera);
      const cardHits = raycaster.intersectObjects(gallery.hitMeshes, false);
      const hitMesh = cardHits.length > 0 ? cardHits[0].object : null;

      let hitChar = false;
      if (!hitMesh) {
        const charHits = raycaster.intersectObjects(islandChar.characterHitMeshes, false);
        hitChar = charHits.length > 0;
      }

      if (hitMesh !== hoveredMesh || hitChar !== hoveredCharacter) {
        hoveredMesh = hitMesh;
        hoveredCharacter = hitChar;

        if (hitMesh) {
          onHoverProject({
            project: hitMesh.userData.project,
            x: pointerClient.x,
            y: pointerClient.y,
          });
          container.style.cursor = 'pointer';
        } else if (hitChar) {
          onHoverProject(null);
          container.style.cursor = 'pointer';
        } else {
          onHoverProject(null);
          container.style.cursor = currentScroll > 0.65 ? 'grab' : 'default';
        }
      } else if (hitMesh) {
        onHoverProject({
          project: hitMesh.userData.project,
          x: pointerClient.x,
          y: pointerClient.y,
        });
      }
    };

    const updatePointerCoords = (clientX, clientY) => {
      const rect = container.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      pointerClient.x = clientX;
      pointerClient.y = clientY;
    };

    const onPointerMove = (e) => {
      updatePointerCoords(e.clientX, e.clientY);
      parallaxTarget.set(pointer.x, pointer.y);

      if (isDragging && !isModalOpenRef.current && e.pointerType !== 'touch') {
        const dx = e.clientX - lastDragX;
        dragDistance += Math.abs(dx);
        galleryRotationRef.current += dx * 0.0045;
        lastDragX = e.clientX;
        container.style.cursor = 'grabbing';
      }
    };

    const onPointerDown = (e) => {
      if (isModalOpenRef.current) return;
      updatePointerCoords(e.clientX, e.clientY);
      isDragging = true;
      dragDistance = 0;
      lastDragX = e.clientX;
    };

    const onPointerUp = (e) => {
      if (!isDragging) return;
      isDragging = false;
      if (dragDistance < 10 && !isModalOpenRef.current) {
        updatePointerCoords(e.clientX, e.clientY);
        raycaster.setFromCamera(pointer, camera);
        const cardHits = raycaster.intersectObjects(gallery.hitMeshes, false);
        if (cardHits.length > 0) {
          onSelectProject(cardHits[0].object.userData.project);
        } else {
          const charHits = raycaster.intersectObjects(islandChar.characterHitMeshes, false);
          if (charHits.length > 0) {
            islandChar.triggerWave();
            onCharacterGreet?.();
          }
        }
      }
      container.style.cursor =
        hoveredMesh || hoveredCharacter
          ? 'pointer'
          : currentScroll > 0.65
            ? 'grab'
            : 'default';
    };

    const onWheel = (e) => {
      if (isModalOpenRef.current) return;
      e.preventDefault();

      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 0.6) {
        galleryRotationRef.current -= e.deltaX * 0.0022;
      }

      const next = THREE.MathUtils.clamp(
        targetScrollRef.current + e.deltaY * 0.0014,
        0,
        1
      );
      targetScrollRef.current = next;
    };

    const onTouchStart = (e) => {
      if (isModalOpenRef.current || e.touches.length === 0) return;
      touchLastY = e.touches[0].clientY;
      lastDragX = e.touches[0].clientX;
      dragDistance = 0;
    };

    const onTouchMove = (e) => {
      if (isModalOpenRef.current || e.touches.length === 0) return;
      const dy = touchLastY - e.touches[0].clientY;
      const dx = e.touches[0].clientX - lastDragX;
      touchLastY = e.touches[0].clientY;
      lastDragX = e.touches[0].clientX;
      dragDistance += Math.abs(dx) + Math.abs(dy);

      targetScrollRef.current = THREE.MathUtils.clamp(
        targetScrollRef.current + dy * 0.0032,
        0,
        1
      );
      if (targetScrollRef.current > 0.4) {
        galleryRotationRef.current += dx * 0.0055;
      }
    };

    const onResize = () => {
      if (!container) return;
      applyResponsiveCamera();
      renderer.setSize(container.clientWidth, container.clientHeight);
      renderer.setPixelRatio(activeDpr);
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointermove', onPointerMove);
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('wheel', onWheel, { passive: false });
    domEl.addEventListener('touchstart', onTouchStart, { passive: true });
    domEl.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('resize', onResize);

    // Animation loop with adaptive FPS check for non-GPU laptops
    const clock = new THREE.Clock();
    let rafId = 0;
    let frameSamples = 0;
    let sampleStart = performance.now();
    let didAdaptPerf = false;
    let signaledReady = false;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (!didAdaptPerf) {
        frameSamples++;
        const nowPerf = performance.now();
        if (nowPerf - sampleStart > 2200) {
          const avgFps = (frameSamples * 1000) / (nowPerf - sampleStart);
          if (avgFps < 36) {
            activeDpr = Math.min(activeDpr, 1);
            activeDetail = Math.min(activeDetail, 0.5);
            renderer.setPixelRatio(activeDpr);
          }
          didAdaptPerf = true;
        }
      }

      // Smooth Day <-> Night theme interpolation
      const targetTheme = SCENE_THEMES[themeModeRef.current] || SCENE_THEMES.night;
      const themeLerp = 0.055;

      blendedTheme.skyZenith.lerp(targetTheme.skyZenith, themeLerp);
      blendedTheme.skyMid.lerp(targetTheme.skyMid, themeLerp);
      blendedTheme.skyHorizon.lerp(targetTheme.skyHorizon, themeLerp);
      blendedTheme.celestialColor.lerp(targetTheme.celestialColor, themeLerp);
      blendedTheme.celestialGlow.lerp(targetTheme.celestialGlow, themeLerp);
      blendedTheme.celestialDir.lerp(targetTheme.celestialDir, themeLerp).normalize();
      blendedTheme.oceanDeep.lerp(targetTheme.oceanDeep, themeLerp);
      blendedTheme.oceanMid.lerp(targetTheme.oceanMid, themeLerp);
      blendedTheme.oceanShallow.lerp(targetTheme.oceanShallow, themeLerp);
      blendedTheme.oceanFoam.lerp(targetTheme.oceanFoam, themeLerp);
      blendedTheme.sunSpecColor.lerp(targetTheme.sunSpecColor, themeLerp);
      blendedTheme.hemiSky.lerp(targetTheme.hemiSky, themeLerp);
      blendedTheme.hemiGround.lerp(targetTheme.hemiGround, themeLerp);
      blendedTheme.dirColor.lerp(targetTheme.dirColor, themeLerp);
      blendedTheme.rimColor.lerp(targetTheme.rimColor, themeLerp);

      blendedTheme.hemiIntensity = THREE.MathUtils.lerp(blendedTheme.hemiIntensity, targetTheme.hemiIntensity, themeLerp);
      blendedTheme.dirIntensity = THREE.MathUtils.lerp(blendedTheme.dirIntensity, targetTheme.dirIntensity, themeLerp);
      blendedTheme.rimIntensity = THREE.MathUtils.lerp(blendedTheme.rimIntensity, targetTheme.rimIntensity, themeLerp);
      blendedTheme.fogDensity = THREE.MathUtils.lerp(blendedTheme.fogDensity, targetTheme.fogDensity, themeLerp);
      blendedTheme.starOpacity = THREE.MathUtils.lerp(blendedTheme.starOpacity, targetTheme.starOpacity, themeLerp);
      blendedTheme.cloudOpacity = THREE.MathUtils.lerp(blendedTheme.cloudOpacity, targetTheme.cloudOpacity, themeLerp);
      blendedTheme.isDay = THREE.MathUtils.lerp(blendedTheme.isDay, targetTheme.isDay, themeLerp);

      // Sync atmospheric fog & lighting
      fog.color.copy(blendedTheme.skyHorizon);
      fog.density = blendedTheme.fogDensity;

      hemiLight.color.copy(blendedTheme.hemiSky);
      hemiLight.groundColor.copy(blendedTheme.hemiGround);
      hemiLight.intensity = blendedTheme.hemiIntensity;

      dirLight.color.copy(blendedTheme.dirColor);
      dirLight.intensity = blendedTheme.dirIntensity;
      dirLight.position.copy(blendedTheme.celestialDir).multiplyScalar(25);

      particleMat.opacity = THREE.MathUtils.lerp(0.36, 0.16, blendedTheme.isDay);

      // Camera & Scroll interpolation
      currentScroll = THREE.MathUtils.lerp(currentScroll, targetScrollRef.current, 0.065);
      currentGalleryRot = THREE.MathUtils.lerp(
        currentGalleryRot,
        galleryRotationRef.current,
        0.085
      );
      const aboutOpenNow = isAboutOpenRef.current;
      if (aboutOpenNow && !prevAboutOpen) {
        islandChar.triggerWave();
      }
      prevAboutOpen = aboutOpenNow;

      aboutBlend = THREE.MathUtils.lerp(aboutBlend, aboutOpenNow ? 1 : 0, 0.065);
      parallaxCurrent.lerp(parallaxTarget, 0.06);

      onScrollChange(currentScroll);

      const smoothT = THREE.MathUtils.smoothstep(currentScroll, 0, 1);
      const smoothAbout = THREE.MathUtils.smoothstep(aboutBlend, 0, 1);

      camPos.lerpVectors(camPosA, camPosB, smoothT);
      camPos.x += parallaxCurrent.x * THREE.MathUtils.lerp(0.35, 0.85, smoothT) * (1 - smoothAbout * 0.7);
      camPos.y += parallaxCurrent.y * THREE.MathUtils.lerp(0.18, 0.35, smoothT) * (1 - smoothAbout * 0.7);
      camPos.lerp(camPosAbout, smoothAbout);
      camera.position.copy(camPos);

      lookTarget.lerpVectors(lookAtA, lookAtB, smoothT);
      lookTarget.x += parallaxCurrent.x * THREE.MathUtils.lerp(0.1, 0.55, smoothT) * (1 - smoothAbout * 0.7);
      lookTarget.lerp(lookAtAbout, smoothAbout);
      camera.lookAt(lookTarget);

      // Keep sky dome centered on camera XZ
      skyDome.mesh.position.set(camera.position.x, 0, camera.position.z);

      // Update world
      skyDome.update(elapsed, blendedTheme);
      ocean.update(elapsed, blendedTheme, activeDetail);
      islandChar.update(elapsed, blendedTheme);

      if (onCharacterScreenPos) {
        const pos = islandChar.getHeadScreenPosition(
          camera,
          container.clientWidth,
          container.clientHeight
        );
        onCharacterScreenPos(pos);
      }
      gallery.update({
        time: elapsed,
        scrollT: currentScroll,
        galleryRotation: currentGalleryRot,
        hoveredMesh,
        aboutBlend: smoothAbout,
      });

      particles.rotation.y = elapsed * 0.025;

      updateHover();
      renderer.render(scene, camera);

      if (!signaledReady) {
        signaledReady = true;
        onSceneReady?.();
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      domEl.removeEventListener('pointermove', onPointerMove);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('wheel', onWheel);
      domEl.removeEventListener('touchstart', onTouchStart);
      domEl.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('resize', onResize);

      skyDome.dispose();
      ocean.dispose();
      islandChar.dispose();
      gallery.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, [
    targetScrollRef,
    galleryRotationRef,
    onScrollChange,
    onHoverProject,
    onSelectProject,
    onCharacterGreet,
    onCharacterScreenPos,
    onSceneReady,
    onWebGLUnsupported,
  ]);

  return <div ref={containerRef} className="fixed inset-0 h-full w-full touch-none" />;
}
