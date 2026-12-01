import * as THREE from 'three';
import { PROJECTS } from '../data/projects';
import { getProjectTexture } from '../utils/cardArtwork';

/**
 * Builds a subtly curved rectangular card geometry whose edges curve toward +Z
 * so it wraps smoothly along circular rings and the 3D cylindrical gallery.
 */
function createCurvedCardGeometry(width, height, curveRadius = 8.5) {
  const geo = new THREE.PlaneGeometry(width, height, 14, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = (x * x) / (2 * curveRadius);
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

export function createCardGallery() {
  const group = new THREE.Group();
  const cards = [];
  const hitMeshes = [];

  // Tile PROJECTS cleanly across 10 inner-ring cards + 12 outer-ring cards
  // so the rings always look full even with 4–6 projects
  const INNER_COUNT = 10;
  const OUTER_COUNT = 12;

  const innerSpecs = Array.from({ length: INNER_COUNT }, (_, i) => ({
    project: PROJECTS[i % PROJECTS.length],
    variant: 'detail',
    ring: 0,
    index: i,
    total: INNER_COUNT,
  }));

  const outerSpecs = Array.from({ length: OUTER_COUNT }, (_, i) => ({
    project: PROJECTS[i % PROJECTS.length],
    variant: i >= PROJECTS.length && i % 2 === 1 ? 'detail' : 'hero',
    ring: 1,
    index: i,
    total: OUTER_COUNT,
  }));

  const allSpecs = [...innerSpecs, ...outerSpecs];

  allSpecs.forEach((spec) => {
    const isOuter = spec.ring === 1;
    const width = isOuter ? 2.95 : 2.28;
    const height = isOuter ? 1.82 : 1.42;
    const geometry = createCurvedCardGeometry(width, height, isOuter ? 9.5 : 7.0);

    const texture = getProjectTexture(spec.project, spec.variant);
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.96,
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.order = 'YXZ';
    mesh.userData = {
      project: spec.project,
      variant: spec.variant,
      ring: spec.ring,
    };

    // Subtle glowing border frame behind card
    const frameGeo = createCurvedCardGeometry(width + 0.06, height + 0.06, isOuter ? 9.5 : 7.0);
    const frameMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(spec.project.palette[2]),
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
    });
    const frameMesh = new THREE.Mesh(frameGeo, frameMat);
    frameMesh.position.z = -0.025;
    mesh.add(frameMesh);

    group.add(mesh);
    hitMeshes.push(mesh);

    cards.push({
      mesh,
      frameMat,
      ring: spec.ring,
      baseAngle: (spec.index / spec.total) * Math.PI * 2,
      index: spec.index,
      hoverAmount: 0,
      project: spec.project,
    });
  });

  return {
    group,
    hitMeshes,
    update({ time, scrollT, galleryRotation, hoveredMesh, aboutBlend = 0 }) {
      const smoothT = THREE.MathUtils.smoothstep(scrollT, 0, 1);
      const cardFade = 1 - aboutBlend * 0.82;

      cards.forEach((card) => {
        const isOuter = card.ring === 1;
        const isHovered = hoveredMesh === card.mesh && aboutBlend < 0.2;

        // Smooth hover state
        const targetHover = isHovered ? 1 : 0;
        card.hoverAmount = THREE.MathUtils.lerp(card.hoverAmount, targetHover, 0.14);

        // Ring auto-rotation fades seamlessly into manual gallery rotation when zoomed in
        const autoSpeed = isOuter ? -0.055 : 0.07;
        const autoAngle = time * autoSpeed * (1 - smoothT * 0.75);
        const manualAngle = galleryRotation * (isOuter ? 1.0 : 0.92);
        const theta = card.baseAngle + autoAngle + manualAngle;

        // Radius morphs from concentric ring -> panoramic cylinder around island
        const radiusA = isOuter ? 6.65 : 4.35;
        const radiusB = isOuter ? 10.6 : 8.95;
        const radius =
          THREE.MathUtils.lerp(radiusA, radiusB, smoothT) -
          card.hoverAmount * 0.42 * smoothT +
          aboutBlend * 2.4;

        // Height morphs from flat ring plane -> staggered 2-tier 3D gallery wall
        const yA = (isOuter ? 2.8 : 2.65) + card.hoverAmount * 0.35;
        const stagger = Math.sin(card.index * 1.4) * 0.32;
        const yB = (isOuter ? 4.35 : 2.15) + stagger + card.hoverAmount * 0.22;
        const y = THREE.MathUtils.lerp(yA, yB, smoothT);

        card.mesh.position.set(Math.sin(theta) * radius, y, Math.cos(theta) * radius);

        // Tilt morphs from horizontal flat-facing-up (-PI/2) -> upright facing center (0.04)
        card.mesh.rotation.y = theta + Math.PI;
        card.mesh.rotation.x = THREE.MathUtils.lerp(-Math.PI / 2, 0.04, smoothT);

        // Subtle scale pop on hover + gentle expansion in 3D view
        const baseScale = THREE.MathUtils.lerp(1.0, isOuter ? 1.06 : 1.02, smoothT);
        const scale = baseScale * (1 + card.hoverAmount * 0.09);
        card.mesh.scale.setScalar(scale);

        card.mesh.material.opacity = 0.96 * cardFade;
        card.frameMat.opacity = (0.12 + card.hoverAmount * 0.45) * cardFade;
      });
    },
    dispose() {
      cards.forEach((c) => {
        c.mesh.geometry.dispose();
        c.mesh.material.dispose();
        c.frameMat.dispose();
      });
    },
  };
}
