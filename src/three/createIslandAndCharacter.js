import * as THREE from 'three';

function createSoftShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(2, 8, 22, 0.78)');
  grad.addColorStop(0.55, 'rgba(2, 8, 22, 0.32)');
  grad.addColorStop(1, 'rgba(2, 8, 22, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a subtle woven charcoal hoodie fabric texture.
 */
function createHoodieTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Base charcoal fabric
  ctx.fillStyle = '#202229';
  ctx.fillRect(0, 0, 512, 512);

  // Soft vertical shading gradient for hoodie folds
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, 'rgba(255,255,255,0.06)');
  grad.addColorStop(0.5, 'rgba(0,0,0,0.0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle fabric grain
  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates the rocky coastal island and Dhruv's custom 3D character matching
 * the reference sheet: tousled curly dark-brown hair, black rectangular glasses,
 * charcoal </> pullover hoodie over layered white tee, cargo pants, and retro sneakers.
 */
export function createIslandAndCharacter() {
  const root = new THREE.Group();

  // 1. Detailed Multi-Layered Rocky Island
  const rockGeo = new THREE.CylinderGeometry(1.52, 2.65, 1.35, 64, 16, false);
  const posAttr = rockGeo.attributes.position;
  const colors = [];

  const wetBaseCol = new THREE.Color('#0c1729');
  const cliffCol = new THREE.Color('#253b59');
  const plateauCol = new THREE.Color('#476285');
  const mossAccent = new THREE.Color('#32536e');

  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    const vz = posAttr.getZ(i);

    const angle = Math.atan2(vz, vx);
    const radius = Math.hypot(vx, vz);

    const strata = Math.sin(vy * 7.5) * 0.04;
    const crag =
      Math.sin(angle * 4.0 + vy * 1.9) * 0.16 +
      Math.cos(angle * 7.0 - vy * 2.4) * 0.09 +
      Math.sin(angle * 13.0 + vy * 3.1) * 0.04 +
      strata;

    const nx = radius > 0.15 ? vx + (vx / radius) * crag : vx;
    const nz = radius > 0.15 ? vz + (vz / radius) * crag : vz;

    const centerFlatten = THREE.MathUtils.smoothstep(radius, 0.35, 1.45);
    const topBump =
      vy > 0.3
        ? (Math.sin(vx * 3.2) * Math.cos(vz * 2.9) * 0.09 +
            Math.sin(angle * 6.0) * 0.04) *
          centerFlatten
        : 0;
    const ny = vy + topBump;

    posAttr.setXYZ(i, nx, ny, nz);

    const heightT = THREE.MathUtils.clamp((ny + 0.65) / 1.35, 0, 1);
    const c = new THREE.Color();
    if (heightT < 0.32) {
      c.lerpColors(wetBaseCol, cliffCol, heightT / 0.32);
    } else if (heightT < 0.8) {
      c.lerpColors(cliffCol, plateauCol, (heightT - 0.32) / 0.48);
    } else {
      const mossMix = Math.max(0, Math.sin(vx * 2.4 + vz * 1.8) * 0.5);
      c.lerpColors(plateauCol, mossAccent, mossMix);
    }
    colors.push(c.r, c.g, c.b);
  }
  rockGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  rockGeo.computeVertexNormals();

  const rockMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.86,
    metalness: 0.06,
    flatShading: true,
  });
  const islandMesh = new THREE.Mesh(rockGeo, rockMat);
  islandMesh.position.y = 0.22;
  root.add(islandMesh);

  // Coastal boulders
  const boulderMat = new THREE.MeshStandardMaterial({
    color: '#1e334d',
    roughness: 0.88,
    metalness: 0.05,
    flatShading: true,
  });
  const boulderConfigs = [
    [-1.72, 0.04, 0.72, 0.42, 0.26, 0.36, 0.4],
    [1.68, 0.02, 0.84, 0.38, 0.24, 0.34, 1.3],
    [-1.28, 0.08, -1.35, 0.46, 0.3, 0.4, 2.1],
    [1.42, 0.05, -1.18, 0.5, 0.32, 0.42, 0.8],
    [0.25, 0.01, 1.85, 0.36, 0.2, 0.3, 1.7],
    [-0.95, 0.68, -0.82, 0.24, 0.14, 0.22, 0.5],
    [0.88, 0.66, -0.75, 0.22, 0.13, 0.2, 2.4],
  ];
  boulderConfigs.forEach(([x, y, z, sx, sy, sz, rot]) => {
    const geo = new THREE.DodecahedronGeometry(1, 1);
    const bPos = geo.attributes.position;
    for (let j = 0; j < bPos.count; j++) {
      const bx = bPos.getX(j);
      const by = bPos.getY(j);
      const bz = bPos.getZ(j);
      const n = 1 + Math.sin(bx * 3.5 + bz * 2.8) * 0.16;
      bPos.setXYZ(j, bx * n, by * (0.9 + Math.cos(bz * 3.0) * 0.1), bz * n);
    }
    geo.computeVertexNormals();
    const bMesh = new THREE.Mesh(geo, boulderMat);
    bMesh.position.set(x, y, z);
    bMesh.scale.set(sx, sy, sz);
    bMesh.rotation.y = rot;
    root.add(bMesh);
  });

  // Ground contact shadow beneath feet
  const shadowTex = createSoftShadowTexture();
  const shadowMesh = new THREE.Mesh(
    new THREE.CircleGeometry(0.52, 24),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    })
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.set(0, 0.902, 0.03);
  root.add(shadowMesh);

  // 2. Custom Character (Matching Reference Sheet)
  const character = new THREE.Group();
  character.position.set(0, 0.9, 0);

  const skinMat = new THREE.MeshStandardMaterial({
    color: '#efc09b',
    roughness: 0.55,
    metalness: 0.02,
  });
  const lipMat = new THREE.MeshStandardMaterial({
    color: '#c4836c',
    roughness: 0.58,
  });
  const whiteTeeMat = new THREE.MeshStandardMaterial({
    color: '#f8fafc',
    roughness: 0.8,
    metalness: 0.02,
  });

  const hoodieTex = createHoodieTexture();
  const hoodieChestMat = new THREE.MeshStandardMaterial({
    map: hoodieTex,
    roughness: 0.84,
    metalness: 0.04,
  });
  const hoodieMat = new THREE.MeshStandardMaterial({
    color: '#202229',
    roughness: 0.84,
    metalness: 0.04,
  });
  const hoodieShadowMat = new THREE.MeshStandardMaterial({
    color: '#16171d',
    roughness: 0.88,
    metalness: 0.04,
  });
  const cargoMat = new THREE.MeshStandardMaterial({
    color: '#191a20',
    roughness: 0.84,
    metalness: 0.05,
  });
  const cargoPocketMat = new THREE.MeshStandardMaterial({
    color: '#22242d',
    roughness: 0.82,
    metalness: 0.05,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: '#231712',
    roughness: 0.72,
    metalness: 0.05,
  });
  const glassesFrameMat = new THREE.MeshStandardMaterial({
    color: '#101114',
    roughness: 0.28,
    metalness: 0.45,
  });
  const glassesLensMat = new THREE.MeshPhysicalMaterial({
    color: '#e0f2fe',
    transparent: true,
    opacity: 0.16,
    roughness: 0.08,
    metalness: 0.1,
  });
  const scleraMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.2,
  });
  const irisMat = new THREE.MeshStandardMaterial({
    color: '#2b1b12',
    roughness: 0.18,
  });
  const eyeHighlightMat = new THREE.MeshBasicMaterial({
    color: '#ffffff',
  });
  const shoeWhiteMat = new THREE.MeshStandardMaterial({
    color: '#f1f5f9',
    roughness: 0.52,
  });
  const shoeGreyMat = new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    roughness: 0.58,
  });
  const shoeBlackMat = new THREE.MeshStandardMaterial({
    color: '#14151a',
    roughness: 0.48,
    metalness: 0.08,
  });
  const watchMat = new THREE.MeshStandardMaterial({
    color: '#0f1014',
    roughness: 0.35,
    metalness: 0.4,
  });

  // Helper: White & Black Retro Court Sneakers (from reference sheet)
  function createRetroSneaker(side = 1) {
    const shoe = new THREE.Group();

    // Thick white rubber midsole
    const soleGeo = new THREE.CapsuleGeometry(0.072, 0.155, 6, 14);
    soleGeo.rotateX(Math.PI / 2);
    soleGeo.scale(1.04, 0.42, 1.0);
    const sole = new THREE.Mesh(soleGeo, shoeWhiteMat);
    sole.position.set(0, 0.026, 0.042);
    shoe.add(sole);

    // Grey/light toe vamp & body
    const upperGeo = new THREE.CapsuleGeometry(0.066, 0.12, 8, 14);
    upperGeo.rotateX(Math.PI / 2);
    upperGeo.scale(1.0, 0.78, 1.0);
    const upper = new THREE.Mesh(upperGeo, shoeGreyMat);
    upper.position.set(0, 0.062, 0.032);
    shoe.add(upper);

    // Black mudguard & heel counter overlay
    const heelGeo = new THREE.CylinderGeometry(0.064, 0.068, 0.085, 14);
    const heel = new THREE.Mesh(heelGeo, shoeBlackMat);
    heel.position.set(0, 0.078, -0.025);
    shoe.add(heel);

    // Black side swoosh-like accent bar on outer side
    const stripeGeo = new THREE.BoxGeometry(0.012, 0.026, 0.11);
    const stripe = new THREE.Mesh(stripeGeo, shoeBlackMat);
    stripe.position.set(side * 0.062, 0.064, 0.022);
    stripe.rotation.x = -0.14;
    shoe.add(stripe);

    // White tongue + crisp laces
    const tongueGeo = new THREE.BoxGeometry(0.056, 0.055, 0.022);
    const tongue = new THREE.Mesh(tongueGeo, shoeWhiteMat);
    tongue.position.set(0, 0.105, 0.022);
    tongue.rotation.x = -0.42;
    shoe.add(tongue);

    for (let l = 0; l < 3; l++) {
      const laceGeo = new THREE.CapsuleGeometry(0.005, 0.05, 4, 6);
      laceGeo.rotateZ(Math.PI / 2);
      const lace = new THREE.Mesh(laceGeo, shoeWhiteMat);
      lace.position.set(0, 0.098 - l * 0.01, 0.035 + l * 0.025);
      shoe.add(lace);
    }

    shoe.rotation.y = side * -0.14;
    return shoe;
  }

  // Helper: Relaxed Baggy Cargo Pant Leg + Thigh Cargo Pocket
  function createCargoLeg(side) {
    const leg = new THREE.Group();
    leg.position.set(side * 0.125, 0, 0);

    // Relaxed cargo silhouette with subtle ankle stacking
    const legPoints = [
      new THREE.Vector2(0.0, 0.075),
      new THREE.Vector2(0.078, 0.085), // cuff opening
      new THREE.Vector2(0.094, 0.135), // stacked fold 1
      new THREE.Vector2(0.086, 0.185), // fold 2
      new THREE.Vector2(0.102, 0.34),  // relaxed shin
      new THREE.Vector2(0.106, 0.5),   // knee
      new THREE.Vector2(0.116, 0.72),  // thigh
      new THREE.Vector2(0.118, 0.88),  // hip
      new THREE.Vector2(0.0, 0.9),
    ];
    const legGeo = new THREE.LatheGeometry(legPoints, 18);
    const legMesh = new THREE.Mesh(legGeo, cargoMat);
    legMesh.rotation.z = side * -0.025;
    leg.add(legMesh);

    // 3D Cargo Pocket + Pocket Flap on outer thigh
    const pocketGroup = new THREE.Group();
    pocketGroup.position.set(side * 0.105, 0.56, 0.015);
    pocketGroup.rotation.z = side * -0.03;

    const pBox = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.16, 0.12), cargoPocketMat);
    pocketGroup.add(pBox);

    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.038, 0.126), hoodieMat);
    flap.position.y = 0.068;
    pocketGroup.add(flap);

    leg.add(pocketGroup);

    const sneaker = createRetroSneaker(side);
    leg.add(sneaker);

    return leg;
  }

  character.add(createCargoLeg(-1));
  character.add(createCargoLeg(1));

  // Pelvis / Waist bridging cargo legs cleanly
  const pelvisGeo = new THREE.CapsuleGeometry(0.148, 0.15, 8, 16);
  pelvisGeo.rotateZ(Math.PI / 2);
  pelvisGeo.scale(1.02, 0.88, 0.82);
  const pelvis = new THREE.Mesh(pelvisGeo, cargoMat);
  pelvis.position.set(0, 0.85, 0);
  character.add(pelvis);

  // Upper Body (breathing / idle sway)
  const upperBody = new THREE.Group();
  upperBody.position.set(0, 0.91, 0);

  // Layered White T-Shirt Hem peeking neatly underneath the hoodie!
  const teeHemGeo = new THREE.CylinderGeometry(0.198, 0.21, 0.085, 24);
  teeHemGeo.scale(1.06, 1.0, 0.77);
  const teeHem = new THREE.Mesh(teeHemGeo, whiteTeeMat);
  teeHem.position.set(0, -0.02, 0);
  upperBody.add(teeHem);

  // Sculpted Charcoal Pullover Hoodie Torso
  const hoodiePoints = [
    new THREE.Vector2(0.0, 0.015),
    new THREE.Vector2(0.215, 0.015), // ribbed waist hem
    new THREE.Vector2(0.238, 0.09), // relaxed hoodie drape above rib
    new THREE.Vector2(0.242, 0.28), // mid torso
    new THREE.Vector2(0.252, 0.48), // broad chest
    new THREE.Vector2(0.245, 0.56), // upper chest
    new THREE.Vector2(0.165, 0.63), // shoulders
    new THREE.Vector2(0.095, 0.65), // collar opening
    new THREE.Vector2(0.0, 0.65),
  ];
  const hoodieGeo = new THREE.LatheGeometry(hoodiePoints, 32);
  hoodieGeo.rotateY(-Math.PI / 2);
  hoodieGeo.scale(1.08, 1.0, 0.8);
  const hoodieBody = new THREE.Mesh(hoodieGeo, hoodieChestMat);
  upperBody.add(hoodieBody);

  // Crisp 3D </> chest emblem on the character's left chest
  const codeEmblem = new THREE.Group();
  codeEmblem.position.set(0.115, 0.435, 0.202);
  codeEmblem.rotation.set(-0.08, 0.28, 0);

  const codeBarMat = new THREE.MeshBasicMaterial({ color: '#f8fafc' });
  const barRadius = 0.0042;
  const addCodeBar = (x, y, len, rz) => {
    const bar = new THREE.Mesh(
      new THREE.CapsuleGeometry(barRadius, len, 4, 6),
      codeBarMat
    );
    bar.position.set(x, y, 0);
    bar.rotation.z = rz;
    codeEmblem.add(bar);
  };
  // '<'
  addCodeBar(-0.034, 0.008, 0.022, -0.82);
  addCodeBar(-0.034, -0.008, 0.022, 0.82);
  // '/'
  addCodeBar(0.0, 0.0, 0.036, -0.34);
  // '>'
  addCodeBar(0.034, 0.008, 0.022, 0.82);
  addCodeBar(0.034, -0.008, 0.022, -0.82);

  upperBody.add(codeEmblem);

  // Kangaroo Front Pocket across lower belly
  const pocketGeo = new THREE.CylinderGeometry(0.245, 0.24, 0.17, 22, 1, false, -Math.PI * 0.28, Math.PI * 0.56);
  pocketGeo.scale(1.06, 1.0, 0.82);
  const kangarooPocket = new THREE.Mesh(pocketGeo, hoodieShadowMat);
  kangarooPocket.position.set(0, 0.165, 0.018);
  upperBody.add(kangarooPocket);

  // White T-shirt collar peeking at neckline
  const teeCollarGeo = new THREE.TorusGeometry(0.085, 0.016, 10, 22);
  teeCollarGeo.rotateX(Math.PI / 2 + 0.16);
  const teeCollar = new THREE.Mesh(teeCollarGeo, whiteTeeMat);
  teeCollar.position.set(0, 0.635, 0.018);
  upperBody.add(teeCollar);

  // Symmetric Puffy Hoodie Hood draped neatly around neck & shoulders
  const hoodRimGeo = new THREE.TorusGeometry(0.145, 0.048, 14, 28);
  hoodRimGeo.rotateX(Math.PI / 2 - 0.24);
  const hoodRim = new THREE.Mesh(hoodRimGeo, hoodieShadowMat);
  hoodRim.position.set(0, 0.615, -0.028);
  upperBody.add(hoodRim);

  // Hoodie Drawstrings hanging naturally on front chest
  [-1, 1].forEach((side) => {
    const cordGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.21, 8);
    const cord = new THREE.Mesh(cordGeo, glassesFrameMat);
    cord.position.set(side * 0.052, 0.49, 0.205);
    cord.rotation.x = -0.05;
    cord.rotation.z = side * -0.03;
    upperBody.add(cord);

    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.007, 0.022, 8), cargoPocketMat);
    tip.position.set(side * 0.055, 0.382, 0.21);
    upperBody.add(tip);
  });

  // Helper: Anatomically Sculpted Hand (wrist + palm + 4 multi-jointed fingers + thumb)
  function createDetailedHand(side) {
    const handPivot = new THREE.Group();
    handPivot.position.set(0, -0.245, 0);
    // At rest, palm faces inward toward body; when waving, lerps to 0 so palm faces camera
    handPivot.rotation.y = side * (-Math.PI / 2);

    // Wrist bridge
    const wrist = new THREE.Mesh(
      new THREE.CylinderGeometry(0.033, 0.031, 0.024, 12),
      skinMat
    );
    wrist.scale.set(1.05, 1.0, 0.72);
    wrist.position.y = -0.008;
    handPivot.add(wrist);

    // Sculpted palm (rounded metacarpal block + thenar pad at thumb base)
    const palmGeo = new THREE.SphereGeometry(0.042, 16, 14);
    palmGeo.scale(0.92, 1.02, 0.36);
    const palm = new THREE.Mesh(palmGeo, skinMat);
    palm.position.set(0, -0.046, 0);
    handPivot.add(palm);

    const thenarGeo = new THREE.SphereGeometry(0.024, 12, 10);
    thenarGeo.scale(0.85, 1.15, 0.65);
    const thenar = new THREE.Mesh(thenarGeo, skinMat);
    thenar.position.set(side * 0.02, -0.038, 0.008);
    handPivot.add(thenar);

    // 4 multi-segment fingers (Index, Middle, Ring, Pinky) fanned across palm X
    const fingerSpecs = [
      { x: side * 0.026, y: -0.078, len: 0.056, r: 0.0076, spread: side * 0.14 },
      { x: side * 0.009, y: -0.083, len: 0.064, r: 0.0078, spread: side * 0.04 },
      { x: side * -0.009, y: -0.08, len: 0.058, r: 0.0074, spread: side * -0.05 },
      { x: side * -0.025, y: -0.072, len: 0.045, r: 0.0066, spread: side * -0.15 },
    ];

    const fingerGroups = [];
    fingerSpecs.forEach((f) => {
      const fPivot = new THREE.Group();
      fPivot.position.set(f.x, f.y, 0);
      fPivot.rotation.z = f.spread;
      fPivot.rotation.x = 0.14; // slight natural forward curl

      const seg1Len = f.len * 0.56;
      const seg2Len = f.len * 0.44;

      const seg1 = new THREE.Mesh(
        new THREE.CapsuleGeometry(f.r, seg1Len, 5, 8),
        skinMat
      );
      seg1.position.y = -seg1Len * 0.5;
      fPivot.add(seg1);

      const knucklePivot = new THREE.Group();
      knucklePivot.position.y = -seg1Len;
      knucklePivot.rotation.x = 0.18; // gentle curl at middle knuckle

      const seg2 = new THREE.Mesh(
        new THREE.CapsuleGeometry(f.r * 0.88, seg2Len, 5, 8),
        skinMat
      );
      seg2.position.y = -seg2Len * 0.5;
      knucklePivot.add(seg2);

      fPivot.add(knucklePivot);
      handPivot.add(fPivot);
      fingerGroups.push({ fPivot, knucklePivot, baseSpread: f.spread });
    });

    // Articulated Opposable Thumb (2 segments angled cleanly outward)
    const thumbPivot = new THREE.Group();
    thumbPivot.position.set(side * 0.033, -0.042, 0.008);
    thumbPivot.rotation.z = side * 0.68;
    thumbPivot.rotation.x = 0.22;

    const thumbSeg1 = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.0092, 0.026, 5, 8),
      skinMat
    );
    thumbSeg1.position.y = -0.015;
    thumbPivot.add(thumbSeg1);

    const thumbTip = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.008, 0.022, 5, 8),
      skinMat
    );
    thumbTip.position.set(0, -0.039, 0.004);
    thumbTip.rotation.x = 0.2;
    thumbPivot.add(thumbTip);

    handPivot.add(thumbPivot);

    return { handPivot, fingerGroups, thumbPivot };
  }

  // Helper: Relaxed Sleeves & Hands-in-Pockets Pose (matching full-body reference!)
  function createHoodieArm(side) {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.275, 0.55, 0);

    // Relaxed drop-shoulder cap
    armPivot.add(new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 14), hoodieMat));

    // Upper sleeve angled slightly outward
    const upperSleevePivot = new THREE.Group();
    upperSleevePivot.rotation.z = side * 0.18;
    upperSleevePivot.rotation.x = 0.08;

    const sleeveUpperGeo = new THREE.CylinderGeometry(0.086, 0.094, 0.27, 16);
    const sleeveUpper = new THREE.Mesh(sleeveUpperGeo, hoodieMat);
    sleeveUpper.position.y = -0.135;
    upperSleevePivot.add(sleeveUpper);

    // Pushed-up forearm cuff + exposed forearm tucking into kangaroo pocket!
    const forearmPivot = new THREE.Group();
    forearmPivot.position.set(0, -0.26, 0);
    forearmPivot.rotation.z = side * -0.46; // angled inward toward pocket
    forearmPivot.rotation.x = -0.52;         // angled forward toward kangaroo pocket

    // Bunched hoodie cuff
    const bunchGeo = new THREE.TorusGeometry(0.072, 0.024, 10, 16);
    bunchGeo.rotateX(Math.PI / 2);
    const bunch = new THREE.Mesh(bunchGeo, hoodieShadowMat);
    bunch.position.y = -0.03;
    forearmPivot.add(bunch);

    // Exposed forearm skin
    const forearmGeo = new THREE.CylinderGeometry(0.054, 0.038, 0.21, 14);
    const forearm = new THREE.Mesh(forearmGeo, skinMat);
    forearm.position.y = -0.14;
    forearmPivot.add(forearm);

    // Black Smartwatch on his LEFT wrist (side === 1)
    if (side === 1) {
      const strapGeo = new THREE.TorusGeometry(0.042, 0.0085, 8, 16);
      strapGeo.rotateX(Math.PI / 2);
      const strap = new THREE.Mesh(strapGeo, watchMat);
      strap.position.y = -0.21;
      forearmPivot.add(strap);

      const dialGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.014, 16);
      dialGeo.rotateZ(Math.PI / 2);
      const dial = new THREE.Mesh(dialGeo, glassesFrameMat);
      dial.position.set(0.036, -0.21, 0.014);
      forearmPivot.add(dial);
    }

    const handRig = createDetailedHand(side);
    forearmPivot.add(handRig.handPivot);

    upperSleevePivot.add(forearmPivot);
    armPivot.add(upperSleevePivot);
    return { armPivot, upperSleevePivot, forearmPivot, handRig };
  }

  const leftArm = createHoodieArm(-1); // character's right arm
  const rightArm = createHoodieArm(1); // character's left arm (with watch!)
  upperBody.add(leftArm.armPivot, rightArm.armPivot);

  // Neck
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.068, 0.14, 16),
    skinMat
  );
  neck.position.set(0, 0.69, 0.008);
  upperBody.add(neck);

  // 3. Detailed Head, Glasses & Tousled Curly Hair
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.85, 0.015);

  const headGeo = new THREE.SphereGeometry(0.155, 28, 24);
  const hPos = headGeo.attributes.position;
  for (let i = 0; i < hPos.count; i++) {
    let x = hPos.getX(i);
    let y = hPos.getY(i);
    let z = hPos.getZ(i);
    if (y < 0) {
      const jawT = Math.min(1, -y / 0.155);
      x *= 1 - jawT * 0.28;
      z = z > 0 ? z * (1 - jawT * 0.1) + jawT * 0.022 : z * (1 - jawT * 0.28);
    }
    hPos.setXYZ(i, x * 0.88, y * 1.1, z * 0.96);
  }
  headGeo.computeVertexNormals();
  headPivot.add(new THREE.Mesh(headGeo, skinMat));

  // Ears
  [-1, 1].forEach((side) => {
    const earGeo = new THREE.SphereGeometry(0.028, 10, 10);
    earGeo.scale(0.55, 1.12, 0.75);
    const ear = new THREE.Mesh(earGeo, skinMat);
    ear.position.set(side * 0.136, -0.008, -0.012);
    headPivot.add(ear);
  });

  // Sculpted Nose + Confident Warm Smile
  const noseGeo = new THREE.ConeGeometry(0.018, 0.052, 10);
  noseGeo.rotateX(Math.PI * 0.2);
  const nose = new THREE.Mesh(noseGeo, skinMat);
  nose.position.set(0, -0.014, 0.148);
  headPivot.add(nose);

  const mouthGeo = new THREE.TorusGeometry(0.028, 0.0045, 6, 14, Math.PI * 0.6);
  mouthGeo.rotateZ(Math.PI * 1.2);
  const mouth = new THREE.Mesh(mouthGeo, lipMat);
  mouth.position.set(0, -0.06, 0.136);
  headPivot.add(mouth);

  // Warm Brown Eyes + Expressive Brows
  [-1, 1].forEach((side) => {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), scleraMat);
    sclera.scale.set(1.18, 0.85, 0.58);
    sclera.position.set(side * 0.048, 0.016, 0.13);
    headPivot.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.0115, 10, 10), irisMat);
    iris.scale.set(1.0, 1.0, 0.55);
    iris.position.set(side * 0.048, 0.016, 0.138);
    headPivot.add(iris);

    const gleam = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 6, 6), eyeHighlightMat);
    gleam.position.set(side * 0.048 + 0.004, 0.02, 0.145);
    headPivot.add(gleam);

    const browGeo = new THREE.CapsuleGeometry(0.006, 0.036, 4, 8);
    browGeo.rotateZ(Math.PI / 2 + side * -0.09);
    const brow = new THREE.Mesh(browGeo, hairMat);
    brow.position.set(side * 0.048, 0.046, 0.133);
    headPivot.add(brow);
  });

  // Signature Black Rectangular Glasses (frames + bridge + lenses + temple arms)
  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.016, 0.152);

  [-1, 1].forEach((side) => {
    const cx = side * 0.052;
    const fw = 0.072;
    const fh = 0.048;
    const barT = 0.0075;

    // Top, bottom, left, right frame bars
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(fw, barT, 0.01), glassesFrameMat);
    topBar.position.set(cx, fh / 2, 0);
    const botBar = new THREE.Mesh(new THREE.BoxGeometry(fw, barT * 0.8, 0.01), glassesFrameMat);
    botBar.position.set(cx, -fh / 2, 0);
    const leftBar = new THREE.Mesh(new THREE.BoxGeometry(barT, fh, 0.01), glassesFrameMat);
    leftBar.position.set(cx - fw / 2, 0, 0);
    const rightBar = new THREE.Mesh(new THREE.BoxGeometry(barT, fh, 0.01), glassesFrameMat);
    rightBar.position.set(cx + fw / 2, 0, 0);

    // Subtle glass lens
    const lens = new THREE.Mesh(new THREE.PlaneGeometry(fw - barT, fh - barT), glassesLensMat);
    lens.position.set(cx, 0, 0);

    // Temple arm stretching back to ear
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.006, 0.16), glassesFrameMat);
    arm.position.set(side * 0.095, 0.008, -0.078);
    arm.rotation.y = side * -0.22;

    glassesGroup.add(topBar, botBar, leftBar, rightBar, lens, arm);
  });

  // Nose bridge connecting frames
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.007, 0.01), glassesFrameMat);
  bridge.position.set(0, 0.012, 0);
  glassesGroup.add(bridge);
  headPivot.add(glassesGroup);

  // Tousled Fluffy Curly Dark-Brown Hair (24+ sculpted curls!)
  const hairBaseGeo = new THREE.SphereGeometry(0.158, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.58);
  hairBaseGeo.scale(0.95, 1.08, 1.02);
  const hairBase = new THREE.Mesh(hairBaseGeo, hairMat);
  hairBase.position.set(0, 0.025, -0.015);
  hairBase.rotation.x = -0.22;
  headPivot.add(hairBase);

  const curlClusters = [
    // Front messy forehead fringe & curls
    [-0.08, 0.115, 0.105, 0.052, 0.35, 0.2],
    [-0.035, 0.135, 0.115, 0.058, 0.1, 0.15],
    [0.02, 0.14, 0.118, 0.06, -0.12, 0.12],
    [0.075, 0.12, 0.102, 0.052, -0.35, 0.18],
    [-0.06, 0.095, 0.128, 0.036, 0.45, 0.3],
    [0.005, 0.105, 0.132, 0.038, -0.15, 0.35],
    [0.062, 0.092, 0.125, 0.034, -0.45, 0.32],
    // Fluffy crown volume
    [-0.075, 0.175, 0.02, 0.064, 0.25, 0.0],
    [0.0, 0.192, 0.025, 0.072, -0.05, 0.0],
    [0.078, 0.172, 0.015, 0.062, -0.28, 0.0],
    [-0.05, 0.185, -0.055, 0.064, 0.2, -0.2],
    [0.045, 0.182, -0.058, 0.062, -0.2, -0.2],
    // Sides & tousled temple curls
    [-0.132, 0.095, 0.04, 0.048, 0.4, 0.0],
    [0.132, 0.095, 0.04, 0.048, -0.4, 0.0],
    [-0.138, 0.042, 0.02, 0.038, 0.2, 0.1],
    [0.138, 0.042, 0.02, 0.038, -0.2, 0.1],
    [-0.13, 0.085, -0.045, 0.052, 0.15, -0.1],
    [0.13, 0.085, -0.045, 0.052, -0.15, -0.1],
    // Back curls
    [-0.065, 0.11, -0.125, 0.06, 0.1, -0.35],
    [0.0, 0.125, -0.132, 0.064, 0.0, -0.4],
    [0.065, 0.108, -0.125, 0.058, -0.1, -0.35],
    [0.0, 0.045, -0.14, 0.052, 0.0, -0.25],
  ];

  curlClusters.forEach(([cx, cy, cz, r, rz, rx]) => {
    const cGeo = new THREE.SphereGeometry(r, 12, 10);
    cGeo.scale(1.18, 0.82, 1.05);
    const curl = new THREE.Mesh(cGeo, hairMat);
    curl.position.set(cx, cy, cz);
    curl.rotation.set(rx, 0, rz);
    headPivot.add(curl);
  });

  upperBody.add(headPivot);
  character.add(upperBody);
  root.add(character);

  // 4. Dedicated 3-Point Lighting
  const charKeyLight = new THREE.SpotLight('#fff7ed', 28, 22, Math.PI / 4, 0.6, 1.0);
  charKeyLight.position.set(2.4, 5.8, 3.8);
  charKeyLight.target = character;
  root.add(charKeyLight);

  const charFillLight = new THREE.PointLight('#bae6fd', 9.5, 12);
  charFillLight.position.set(-2.4, 2.6, 3.0);
  root.add(charFillLight);

  const charRimLight = new THREE.PointLight('#38bdf8', 15, 12);
  charRimLight.position.set(0, 2.8, -2.5);
  root.add(charRimLight);

  const nightBoulderCol = new THREE.Color('#1e334d');
  const dayBoulderCol = new THREE.Color('#4d6887');

  // Invisible generous hit-cylinder around character so clicking feels effortless
  const hitProxy = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 1.95, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitProxy.position.set(0, 1.0, 0);
  character.add(hitProxy);

  const characterHitMeshes = [];
  character.traverse((obj) => {
    if (obj.isMesh) {
      characterHitMeshes.push(obj);
    }
  });

  // Jump + One-Hand Wave state
  let waveStartTime = -999;
  let latestTime = 0;
  const WAVE_DURATION = 1.85;
  const JUMP_DURATION = 0.68;
  const headAnchorWorld = new THREE.Vector3();

  return {
    group: root,
    character,
    characterHitMeshes,
    triggerWave() {
      waveStartTime = latestTime;
    },
    getHeadScreenPosition(camera, width, height) {
      headAnchorWorld.set(0, 2.22, 0);
      character.localToWorld(headAnchorWorld);
      headAnchorWorld.project(camera);
      return {
        x: (headAnchorWorld.x * 0.5 + 0.5) * width,
        y: (-headAnchorWorld.y * 0.5 + 0.5) * height,
        visible: headAnchorWorld.z < 1,
      };
    },
    update(time, blendedTheme) {
      latestTime = time;
      const elapsedSinceWave = time - waveStartTime;
      const isWaving = elapsedSinceWave >= 0 && elapsedSinceWave < WAVE_DURATION;

      // Parabolic jump arc during the first 0.68s
      let jumpY = 0;
      if (isWaving && elapsedSinceWave < JUMP_DURATION) {
        const jT = elapsedSinceWave / JUMP_DURATION;
        jumpY = Math.sin(jT * Math.PI) * 0.42;
      }
      character.position.y = 0.9 + jumpY;

      // Shrink contact shadow subtly during jump
      const shadowScale = 1 - jumpY * 0.65;
      shadowMesh.scale.setScalar(shadowScale);
      shadowMesh.material.opacity = 1 - jumpY * 0.9;

      // Smooth envelope for raising & lowering the waving arm
      let waveEnv = 0;
      if (isWaving) {
        const rise = THREE.MathUtils.smoothstep(elapsedSinceWave, 0, 0.22);
        const fall = 1 - THREE.MathUtils.smoothstep(elapsedSinceWave, WAVE_DURATION - 0.38, WAVE_DURATION);
        waveEnv = rise * fall;
      }

      upperBody.position.y = 0.91 + Math.sin(time * 1.45) * 0.011;
      headPivot.rotation.y = Math.sin(time * 0.5) * 0.1;
      headPivot.rotation.x = Math.sin(time * 0.75) * 0.025 - 0.04 + waveEnv * -0.06;
      headPivot.rotation.z = waveEnv * -0.08;

      // Idle sway on resting arm
      leftArm.armPivot.rotation.z = Math.sin(time * 1.1) * 0.015;

      // Raise & wave one hand (character's left arm / viewer's right)
      const idleRightZ = -Math.sin(time * 1.1) * 0.015;
      const waveOsc = Math.sin(elapsedSinceWave * 13.5) * 0.32;
      rightArm.armPivot.rotation.z = THREE.MathUtils.lerp(idleRightZ, 2.32, waveEnv);
      rightArm.armPivot.rotation.x = THREE.MathUtils.lerp(0, -0.22, waveEnv);
      rightArm.upperSleevePivot.rotation.z = THREE.MathUtils.lerp(0.18, 0.04, waveEnv);
      rightArm.forearmPivot.rotation.x = THREE.MathUtils.lerp(-0.52, -0.08, waveEnv);
      rightArm.forearmPivot.rotation.z = THREE.MathUtils.lerp(-0.46, -0.08 + waveOsc, waveEnv);

      // Rotate open palm toward the camera & splay fingers when waving
      rightArm.handRig.handPivot.rotation.y = THREE.MathUtils.lerp(-Math.PI / 2, 0.05, waveEnv);
      rightArm.handRig.handPivot.rotation.z = waveOsc * 0.35 * waveEnv;
      rightArm.handRig.fingerGroups.forEach(({ fPivot, knucklePivot, baseSpread }) => {
        fPivot.rotation.x = THREE.MathUtils.lerp(0.28, 0.04, waveEnv);
        knucklePivot.rotation.x = THREE.MathUtils.lerp(0.38, 0.06, waveEnv);
        fPivot.rotation.z = baseSpread * THREE.MathUtils.lerp(0.65, 1.35, waveEnv);
      });

      if (blendedTheme) {
        const dayT = blendedTheme.isDay;
        charKeyLight.color.copy(blendedTheme.dirColor);
        charKeyLight.intensity = THREE.MathUtils.lerp(26, 35, dayT);
        charFillLight.intensity = THREE.MathUtils.lerp(8.5, 14, dayT);
        charRimLight.color.copy(blendedTheme.rimColor);
        charRimLight.intensity = THREE.MathUtils.lerp(15, 10, dayT);
        boulderMat.color.lerpColors(nightBoulderCol, dayBoulderCol, dayT);
      }
    },
    dispose() {
      shadowTex.dispose();
      hoodieTex.dispose();
      root.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry.dispose();
          obj.material.dispose();
        }
      });
    },
  };
}
