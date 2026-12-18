import * as THREE from "three";

export type SceneKey =
  | "mood-default"
  | "mood-great"
  | "mood-good"
  | "mood-okay"
  | "mood-stressed"
  | "mood-overwhelmed"
  | "mood-unsure"
  | "understanding-workload"
  | "understanding-priorities"
  | "understanding-team"
  | "understanding-blockers"
  | "understanding-outside"
  | "understanding-nothing"
  | "understanding-else"
  | "support-break"
  | "support-write"
  | "support-priorities"
  | "support-talk"
  | "support-unblock"
  | "support-space"
  | "support-good"
  | "reflection-synthesis";

export type StageMaterials = {
  glass: THREE.MeshPhysicalMaterial;
  aquaGlass: THREE.MeshPhysicalMaterial;
  satinWhite: THREE.MeshPhysicalMaterial;
  cyanAccent: THREE.MeshPhysicalMaterial;
  slateMetal: THREE.MeshStandardMaterial;
  glowCyan: THREE.MeshStandardMaterial;
  coolSlate: THREE.MeshPhysicalMaterial;
  obsidianRim: THREE.MeshStandardMaterial;
};

export function createStageMaterials(): StageMaterials {
  return {
    // High-clarity architectural glass with rich fresnel specular reflections
    glass: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xe6f8fe),
      roughness: 0.08,
      metalness: 0.08,
      transparent: true,
      opacity: 0.64,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      iridescence: 0.55,
      iridescenceIOR: 1.38,
      reflectivity: 0.95,
      envMapIntensity: 1.75,
    }),
    // Deep luminous aqua crystal for primary refractive silhouettes
    aquaGlass: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x52d4f4),
      roughness: 0.1,
      metalness: 0.12,
      transparent: true,
      opacity: 0.84,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      iridescence: 0.65,
      iridescenceIOR: 1.45,
      reflectivity: 0.92,
      envMapIntensity: 1.7,
    }),
    // Pearlescent architectural ceramic for structural contrast
    satinWhite: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xf6fbfe),
      roughness: 0.2,
      metalness: 0.08,
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.45,
    }),
    // Vivid Showtime Cyan metallic finish
    cyanAccent: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x06b6e4),
      roughness: 0.16,
      metalness: 0.42,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.8,
    }),
    // Brushed architectural titanium/slate for executive precision trim
    slateMetal: new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x1b3444),
      roughness: 0.24,
      metalness: 0.78,
      envMapIntensity: 1.6,
    }),
    // Self-luminous inner energy core
    glowCyan: new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x88ebff),
      emissive: new THREE.Color(0x00bce8),
      emissiveIntensity: 0.92,
      roughness: 0.14,
      metalness: 0.15,
    }),
    // Frosted cool steel-blue structural accents
    coolSlate: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x8bbad0),
      roughness: 0.2,
      metalness: 0.28,
      clearcoat: 0.8,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.5,
    }),
    // Fine precision dark rim rings
    obsidianRim: new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x122634),
      roughness: 0.18,
      metalness: 0.85,
      envMapIntensity: 1.7,
    }),
  };
}

export function disposeStageMaterials(mats: StageMaterials): void {
  Object.values(mats).forEach((mat) => mat.dispose());
}

export function disposeGroupGeometries(group: THREE.Object3D): void {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.geometry) {
      obj.geometry.dispose();
    }
  });
}

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function createRoundedSlab(
  w: number,
  h: number,
  d: number,
  r: number,
): THREE.ExtrudeGeometry {
  const geo = new THREE.ExtrudeGeometry(createRoundedRectShape(w, h, r), {
    depth: d,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.024,
    bevelThickness: 0.024,
  });
  geo.center();
  return geo;
}

function createCrescentArc(
  innerR: number,
  outerR: number,
  startAngle: number,
  endAngle: number,
  depth: number,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerR, startAngle, endAngle, false);
  shape.absarc(0, 0, innerR, endAngle, startAngle, true);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.016,
    bevelThickness: 0.016,
    curveSegments: 36,
  });
  geo.center();
  return geo;
}

function createTubeArc(
  points: THREE.Vector3[],
  radius: number,
  tubularSegments = 40,
): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.TubeGeometry(curve, tubularSegments, radius, 14, false);
}

function createHelixTube(
  radius: number,
  height: number,
  turns: number,
  tubeRadius: number,
  phase = 0,
): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  const count = 48;
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const angle = t * Math.PI * 2 * turns + phase;
    pts.push(
      new THREE.Vector3(
        Math.cos(angle) * radius,
        (t - 0.5) * height,
        Math.sin(angle) * radius,
      ),
    );
  }
  return new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(pts),
    72,
    tubeRadius,
    12,
    false,
  );
}

// ── Screen 1: Employee Mood Kinetic Sculptures ───────────────────────────────

function buildMoodDefaultGroup(mats: StageMaterials): THREE.Group {
  // Sculpted Crystal Astrolabe: trefoil glass knot + diamond core + precision gimbals
  const group = new THREE.Group();

  const knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.56, 0.11, 140, 24, 2, 3),
    mats.aquaGlass,
  );

  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.28, 0),
    mats.glowCyan,
  );

  const outerGimbal = new THREE.Mesh(
    new THREE.TorusGeometry(1.18, 0.022, 18, 96),
    mats.slateMetal,
  );
  outerGimbal.rotation.set(0.45, 0.25, 0);

  const innerGimbal = new THREE.Mesh(
    new THREE.TorusGeometry(0.96, 0.016, 16, 84),
    mats.cyanAccent,
  );
  innerGimbal.rotation.set(-0.6, 0.5, 0.2);

  const satellites = [0, Math.PI * 0.66, Math.PI * 1.33].map((a) => {
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 20, 20),
      mats.cyanAccent,
    );
    orb.userData.baseAngle = a;
    group.add(orb);
    return orb;
  });

  group.add(knot, core, outerGimbal, innerGimbal);

  group.userData.animate = (elapsed: number) => {
    const floatY = Math.sin(elapsed * 1.15) * 0.06;
    knot.position.y = floatY;
    knot.rotation.y = elapsed * 0.28;
    knot.rotation.x = Math.sin(elapsed * 0.55) * 0.18;

    core.position.y = floatY;
    core.rotation.y = -elapsed * 0.5;
    core.scale.setScalar(1 + Math.sin(elapsed * 1.9) * 0.06);

    outerGimbal.rotation.z = elapsed * 0.22;
    outerGimbal.rotation.x = 0.45 + Math.sin(elapsed * 0.4) * 0.08;
    innerGimbal.rotation.z = 0.2 - elapsed * 0.34;

    satellites.forEach((s, idx) => {
      const a = (s.userData.baseAngle as number) + elapsed * 0.58;
      const r = 1.18;
      s.position.set(
        Math.cos(a) * r,
        floatY + Math.sin(a * 2 + idx) * 0.24,
        Math.sin(a) * r * 0.65,
      );
    });
  };
  return group;
}

function buildMoodGreatGroup(mats: StageMaterials): THREE.Group {
  // Ascending Radiant Helices around a luminous diamond crystal crown
  const group = new THREE.Group();

  const crown = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.42, 0),
    mats.glowCyan,
  );
  crown.position.y = 0.22;

  const crystalShell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.62, 0),
    mats.glass,
  );
  crystalShell.position.y = 0.22;

  const helixA = new THREE.Mesh(
    createHelixTube(0.82, 1.75, 1.25, 0.042, 0),
    mats.cyanAccent,
  );
  const helixB = new THREE.Mesh(
    createHelixTube(0.82, 1.75, 1.25, 0.036, Math.PI),
    mats.aquaGlass,
  );

  const halo1 = new THREE.Mesh(
    new THREE.TorusGeometry(1.16, 0.022, 18, 84),
    mats.slateMetal,
  );
  halo1.rotation.set(Math.PI * 0.38, 0.22, 0);

  const halo2 = new THREE.Mesh(
    new THREE.TorusGeometry(1.38, 0.018, 18, 84),
    mats.cyanAccent,
  );
  halo2.rotation.set(-Math.PI * 0.32, -0.3, 0.4);

  const pearls = [0, 1, 2, 3].map((idx) => {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 20, 20),
      idx % 2 === 0 ? mats.glowCyan : mats.satinWhite,
    );
    p.userData.idx = idx;
    group.add(p);
    return p;
  });

  group.add(crown, crystalShell, helixA, helixB, halo1, halo2);

  group.userData.animate = (elapsed: number) => {
    const lift = Math.sin(elapsed * 1.45) * 0.075 + 0.1;
    crown.position.y = lift + 0.14;
    crown.rotation.y = elapsed * 0.65;
    crystalShell.position.y = lift + 0.14;
    crystalShell.rotation.y = -elapsed * 0.32;
    crystalShell.rotation.z = Math.sin(elapsed * 0.7) * 0.14;

    helixA.rotation.y = elapsed * 0.48;
    helixB.rotation.y = elapsed * 0.48;
    helixA.position.y = lift * 0.5;
    helixB.position.y = lift * 0.5;

    halo1.rotation.z = elapsed * 0.28;
    halo2.rotation.z = -elapsed * 0.22;

    pearls.forEach((p, idx) => {
      const a = elapsed * 0.85 + idx * (Math.PI / 2);
      const y = -0.4 + ((elapsed * 0.25 + idx * 0.25) % 1) * 1.25;
      p.position.set(Math.cos(a) * 1.05, y, Math.sin(a) * 1.05);
    });
  };
  return group;
}

function buildMoodGoodGroup(mats: StageMaterials): THREE.Group {
  // Solaris Fluid Gyroscope: sculptural glass crescent arcs orbiting a glowing pearl
  const group = new THREE.Group();

  const innerCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 36, 36),
    mats.glowCyan,
  );
  const outerPearl = new THREE.Mesh(
    new THREE.SphereGeometry(0.52, 44, 44),
    mats.aquaGlass,
  );

  const arcGeo = createCrescentArc(0.84, 1.02, 0.2, Math.PI * 1.35, 0.08);
  const arcA = new THREE.Mesh(arcGeo, mats.glass);
  arcA.rotation.set(0.42, 0.2, 0);

  const arcB = new THREE.Mesh(arcGeo, mats.cyanAccent);
  arcB.rotation.set(-0.38, -0.45, Math.PI * 0.85);
  arcB.scale.setScalar(1.16);

  const slateRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.32, 0.02, 18, 92),
    mats.slateMetal,
  );
  slateRing.rotation.set(Math.PI * 0.44, 0.15, 0);

  group.add(innerCore, outerPearl, arcA, arcB, slateRing);

  group.userData.animate = (elapsed: number) => {
    const floatY = Math.sin(elapsed * 1.2) * 0.055 + 0.04;
    innerCore.position.y = floatY;
    outerPearl.position.y = floatY;
    innerCore.scale.setScalar(1 + Math.sin(elapsed * 1.6) * 0.05);

    arcA.rotation.z = elapsed * 0.36;
    arcB.rotation.z = -elapsed * 0.26;
    slateRing.rotation.z = elapsed * 0.14;
  };
  return group;
}

function buildMoodOkayGroup(mats: StageMaterials): THREE.Group {
  // Kinetic Horizon Equilibrium: brushed slate fulcrum + poised cantilevered glass beam
  // with opposing suspended aqua prism & luminous pearl oscillating in calm balance
  const group = new THREE.Group();

  const baseRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.022, 18, 84),
    mats.slateMetal,
  );
  baseRing.rotation.x = Math.PI * 0.48;
  baseRing.position.y = -0.86;

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.12, 0.96, 32),
    mats.slateMetal,
  );
  stem.position.y = -0.36;

  const fulcrumHub = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.18, 0),
    mats.cyanAccent,
  );
  fulcrumHub.position.y = 0.14;

  const beamGroup = new THREE.Group();
  beamGroup.position.y = 0.14;

  const glassBeam = new THREE.Mesh(
    createRoundedSlab(2.26, 0.08, 0.28, 0.035),
    mats.glass,
  );
  const cyanSpine = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.018, 2.04, 6, 16),
    mats.cyanAccent,
  );
  cyanSpine.rotation.z = Math.PI / 2;
  cyanSpine.position.y = 0.05;

  const leftWeight = new THREE.Mesh(
    new THREE.SphereGeometry(0.27, 36, 36),
    mats.aquaGlass,
  );
  leftWeight.position.set(-0.92, -0.26, 0);

  const leftCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 24, 24),
    mats.glowCyan,
  );
  leftCore.position.set(-0.92, -0.26, 0);

  const rightPrism = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.28, 0),
    mats.satinWhite,
  );
  rightPrism.position.set(0.92, -0.24, 0);

  const wireGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.24, 12);
  const wireL = new THREE.Mesh(wireGeo, mats.slateMetal);
  wireL.position.set(-0.92, -0.1, 0);
  const wireR = new THREE.Mesh(wireGeo, mats.slateMetal);
  wireR.position.set(0.92, -0.1, 0);

  beamGroup.add(
    glassBeam,
    cyanSpine,
    leftWeight,
    leftCore,
    rightPrism,
    wireL,
    wireR,
  );

  const crownOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 32, 32),
    mats.glowCyan,
  );
  crownOrb.position.y = 0.62;

  const haloArc = new THREE.Mesh(
    createCrescentArc(0.86, 0.94, 0.15, Math.PI * 0.85, 0.04),
    mats.aquaGlass,
  );
  haloArc.position.y = 0.26;
  haloArc.rotation.y = 0.2;

  group.add(baseRing, stem, fulcrumHub, beamGroup, crownOrb, haloArc);

  group.userData.animate = (elapsed: number) => {
    beamGroup.rotation.z = Math.sin(elapsed * 0.95) * 0.095;
    beamGroup.rotation.y = Math.sin(elapsed * 0.42) * 0.12;
    rightPrism.rotation.y = elapsed * 0.45;
    crownOrb.position.y = 0.62 + Math.sin(elapsed * 1.15) * 0.045;
    haloArc.rotation.z = Math.sin(elapsed * 0.65) * 0.08;
  };
  return group;
}

function buildMoodStressedGroup(mats: StageMaterials): THREE.Group {
  // Compressed Tension Ribs & Oscillating Gyroscopic Core
  const group = new THREE.Group();

  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32, 1),
    mats.glowCyan,
  );

  const ringInner = new THREE.Mesh(
    new THREE.TorusGeometry(0.56, 0.025, 16, 72),
    mats.cyanAccent,
  );
  const ringMid = new THREE.Mesh(
    new THREE.TorusGeometry(0.78, 0.02, 16, 72),
    mats.slateMetal,
  );

  const ribs = [0, 1, 2, 3].map((idx) => {
    const angle = (idx / 4) * Math.PI * 2;
    const rib = new THREE.Mesh(
      createTubeArc(
        [
          new THREE.Vector3(0, -1.02, 0),
          new THREE.Vector3(Math.cos(angle) * 0.85, 0, Math.sin(angle) * 0.85),
          new THREE.Vector3(0, 1.02, 0),
        ],
        0.042,
      ),
      idx % 2 === 0 ? mats.aquaGlass : mats.slateMetal,
    );
    rib.userData.angle = angle;
    group.add(rib);
    return rib;
  });

  const capTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.24, 0.12, 32),
    mats.slateMetal,
  );
  capTop.position.y = 1.04;
  const capBot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.18, 0.12, 32),
    mats.slateMetal,
  );
  capBot.position.y = -1.04;

  group.add(core, ringInner, ringMid, capTop, capBot);

  group.userData.animate = (elapsed: number) => {
    const pulse = Math.sin(elapsed * 2.1) * 0.065;
    core.scale.setScalar(1 + pulse);
    core.rotation.y = elapsed * 0.8;
    ringInner.rotation.x = elapsed * 0.7;
    ringInner.rotation.y = elapsed * 0.45;
    ringMid.rotation.z = -elapsed * 0.55;
    ringMid.rotation.x = 0.65;

    ribs.forEach((r, idx) => {
      const compress = 1 - Math.sin(elapsed * 1.9 + idx * 0.5) * 0.075;
      r.scale.set(compress, 1 + (1 - compress) * 0.35, compress);
    });
    group.rotation.y = elapsed * 0.18;
  };
  return group;
}

function buildMoodOverwhelmedGroup(mats: StageMaterials): THREE.Group {
  // Converging Layered Architectural Planes orbiting a protected cyan center
  const group = new THREE.Group();

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 36, 36),
    mats.glowCyan,
  );
  const cage = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.52, 0),
    mats.cyanAccent,
  );
  group.add(core, cage);

  const slabGeo = createRoundedSlab(1.12, 0.68, 0.065, 0.09);
  const planeConfigs: Array<[number, number, number, number, number, number]> = [
    [-0.58, 0.34, 0.38, 0.45, 0.55, 0.22],
    [0.64, 0.26, -0.32, -0.35, -0.48, -0.3],
    [0.06, -0.48, 0.48, 0.92, 0.2, -0.18],
    [-0.44, -0.22, -0.52, -0.65, 0.4, 0.45],
    [0.44, 0.66, 0.14, 0.55, -0.35, -0.5],
    [-0.18, 0.68, -0.42, 0.25, 0.72, 0.35],
    [0.52, -0.42, -0.22, -0.45, 0.25, -0.65],
  ];

  const planes = planeConfigs.map(([x, y, z, rx, ry, rz], idx) => {
    const mat =
      idx % 3 === 0 ? mats.glass : idx % 3 === 1 ? mats.aquaGlass : mats.coolSlate;
    const mesh = new THREE.Mesh(slabGeo, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.userData.base = { x, y, z, rx, ry, rz };
    group.add(mesh);
    return mesh;
  });

  group.userData.animate = (elapsed: number) => {
    const breathe = Math.sin(elapsed * 0.95) * 0.055;
    core.scale.setScalar(1 + Math.sin(elapsed * 1.4) * 0.06);
    cage.rotation.y = elapsed * 0.25;
    cage.rotation.x = elapsed * 0.16;

    planes.forEach((p, idx) => {
      const b = p.userData.base as {
        x: number;
        y: number;
        z: number;
        rx: number;
        ry: number;
        rz: number;
      };
      p.position.set(
        b.x * (1 + breathe),
        b.y * (1 + breathe) + Math.sin(elapsed * 0.8 + idx) * 0.035,
        b.z * (1 + breathe),
      );
      p.rotation.z = b.rz + Math.sin(elapsed * 0.55 + idx * 0.8) * 0.08;
    });
    group.rotation.y = elapsed * 0.14;
  };
  return group;
}

function buildMoodUnsureGroup(mats: StageMaterials): THREE.Group {
  // Kaleidoscope Optical Aperture: tilting diamond prism inside rotating iris louvres
  const group = new THREE.Group();

  const prism = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.48, 0),
    mats.aquaGlass,
  );
  const inner = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    mats.glowCyan,
  );

  const blades: THREE.Mesh[] = [];
  const bladeGeo = createCrescentArc(0.76, 0.94, 0, Math.PI * 0.36, 0.05);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const b = new THREE.Mesh(
      bladeGeo,
      i % 2 === 0 ? mats.glass : mats.coolSlate,
    );
    b.rotation.set(0.25, 0.15, a);
    b.userData.baseAngle = a;
    blades.push(b);
    group.add(b);
  }

  const meridian = new THREE.Mesh(
    new THREE.TorusGeometry(1.18, 0.022, 18, 84),
    mats.slateMetal,
  );
  meridian.rotation.set(0.55, 0.35, 0);

  const cyanRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.36, 0.016, 16, 84),
    mats.cyanAccent,
  );
  cyanRing.rotation.set(-0.48, -0.25, 0.3);

  group.add(prism, inner, meridian, cyanRing);

  group.userData.animate = (elapsed: number) => {
    prism.rotation.y = elapsed * 0.34;
    prism.rotation.x = Math.sin(elapsed * 0.65) * 0.25;
    inner.rotation.y = -elapsed * 0.52;
    blades.forEach((b, idx) => {
      b.rotation.z =
        (b.userData.baseAngle as number) +
        elapsed * 0.22 +
        Math.sin(elapsed * 0.9 + idx) * 0.08;
    });
    meridian.rotation.z = -elapsed * 0.18;
    cyanRing.rotation.z = elapsed * 0.14;
  };
  return group;
}

// ── Screen 2: Understanding / Headspace Architectures ────────────────────────

function buildWorkloadGroup(mats: StageMaterials): THREE.Group {
  // Cantilevered Chronos Stack: staggered bevelled glass shelves + sweeping bezel
  const group = new THREE.Group();

  const slabGeo = createRoundedSlab(1.56, 0.14, 0.96, 0.08);
  const trimGeo = createRoundedSlab(1.48, 0.035, 0.06, 0.015);
  const slabs: THREE.Group[] = [];

  [0, 1, 2, 3].forEach((idx) => {
    const tray = new THREE.Group();
    const slab = new THREE.Mesh(
      slabGeo,
      idx % 2 === 0 ? mats.glass : mats.aquaGlass,
    );
    const edge = new THREE.Mesh(
      trimGeo,
      idx === 3 ? mats.glowCyan : mats.cyanAccent,
    );
    edge.position.set(0, 0, 0.49);
    tray.add(slab, edge);
    tray.position.set((idx % 2 === 0 ? -1 : 1) * 0.08, -0.78 + idx * 0.26, 0);
    tray.rotation.y = (idx - 1.5) * 0.11;
    tray.userData.baseX = tray.position.x;
    slabs.push(tray);
    group.add(tray);
  });

  const chrono = new THREE.Group();
  chrono.position.set(0, 0.62, 0.08);
  const bezel = new THREE.Mesh(
    new THREE.TorusGeometry(0.56, 0.055, 22, 84),
    mats.slateMetal,
  );
  const dialRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.46, 0.014, 14, 64),
    mats.cyanAccent,
  );
  const face = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.5, 0.06, 48),
    mats.glass,
  );
  face.rotation.x = Math.PI / 2;

  const sweepPivot = new THREE.Group();
  sweepPivot.position.z = 0.065;
  const sweepHand = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.018, 0.36, 6, 12),
    mats.cyanAccent,
  );
  sweepHand.position.y = 0.16;
  sweepPivot.add(sweepHand);

  const hub = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 20, 20),
    mats.slateMetal,
  );
  hub.position.z = 0.075;

  chrono.add(bezel, dialRing, face, sweepPivot, hub);
  group.add(chrono);

  group.userData.animate = (elapsed: number) => {
    group.position.y = Math.sin(elapsed * 1.1) * 0.045;
    group.rotation.y = -0.2 + Math.sin(elapsed * 0.48) * 0.12;
    sweepPivot.rotation.z = -elapsed * 1.05;
    slabs.forEach((s, idx) => {
      s.position.x =
        (s.userData.baseX as number) +
        Math.sin(elapsed * 1.15 + idx * 0.65) * 0.04;
    });
  };
  return group;
}

function buildCompassGroup(mats: StageMaterials): THREE.Group {
  // Multi-Gimbal Wayfinder Compass
  const group = new THREE.Group();

  const outerGimbal = new THREE.Mesh(
    new THREE.TorusGeometry(1.24, 0.032, 20, 92),
    mats.slateMetal,
  );
  outerGimbal.rotation.set(0.32, 0.25, 0);

  const housing = new THREE.Mesh(
    new THREE.TorusGeometry(0.98, 0.07, 24, 84),
    mats.obsidianRim,
  );
  const glassLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 0.9, 0.07, 56),
    mats.glass,
  );
  glassLens.rotation.x = Math.PI / 2;
  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.7, 0.016, 16, 72),
    mats.cyanAccent,
  );
  group.add(outerGimbal, housing, glassLens, innerRing);

  const markerGeo = new THREE.BoxGeometry(0.05, 0.14, 0.06);
  [0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach((a, idx) => {
    const mark = new THREE.Mesh(
      markerGeo,
      idx === 0 ? mats.glowCyan : mats.cyanAccent,
    );
    mark.position.set(Math.sin(a) * 0.8, Math.cos(a) * 0.8, 0.06);
    mark.rotation.z = -a;
    group.add(mark);
  });

  const needle = new THREE.Group();
  needle.position.z = 0.095;
  const north = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.62, 4),
    mats.cyanAccent,
  );
  north.position.y = 0.31;
  const south = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.62, 4),
    mats.slateMetal,
  );
  south.rotation.z = Math.PI;
  south.position.y = -0.31;
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.085, 0.06, 24),
    mats.satinWhite,
  );
  hub.rotation.x = Math.PI / 2;
  needle.add(north, south, hub);
  group.add(needle);

  group.userData.animate = (elapsed: number) => {
    group.rotation.x = 0.22;
    group.rotation.y = Math.sin(elapsed * 0.5) * 0.18;
    outerGimbal.rotation.y = 0.25 + elapsed * 0.24;
    needle.rotation.z =
      Math.sin(elapsed * 1.15) * 0.6 + Math.cos(elapsed * 0.45) * 0.35;
  };
  return group;
}

function buildDialogueArcsGroup(mats: StageMaterials): THREE.Group {
  // Resonant Twin Acoustic Shells & Dual Signal Streams
  const group = new THREE.Group();

  const shellGeo = new THREE.SphereGeometry(
    0.78,
    36,
    36,
    0,
    Math.PI * 0.82,
    0.45,
    Math.PI - 0.9,
  );
  const leftShell = new THREE.Mesh(shellGeo, mats.glass);
  leftShell.position.set(-0.62, 0, 0);
  leftShell.rotation.y = -Math.PI * 0.42;

  const rightShell = new THREE.Mesh(shellGeo, mats.aquaGlass);
  rightShell.position.set(0.62, 0, 0);
  rightShell.rotation.y = Math.PI * 0.58;

  const upperWave = new THREE.Mesh(
    createTubeArc(
      [
        new THREE.Vector3(-0.74, 0.12, 0),
        new THREE.Vector3(-0.22, 0.38, 0.14),
        new THREE.Vector3(0.22, -0.18, -0.14),
        new THREE.Vector3(0.74, 0.12, 0),
      ],
      0.024,
    ),
    mats.cyanAccent,
  );

  const lowerWave = new THREE.Mesh(
    createTubeArc(
      [
        new THREE.Vector3(-0.74, -0.12, 0),
        new THREE.Vector3(-0.22, -0.34, -0.14),
        new THREE.Vector3(0.22, 0.22, 0.14),
        new THREE.Vector3(0.74, -0.12, 0),
      ],
      0.018,
    ),
    mats.slateMetal,
  );

  const pulseNodes = [-0.32, 0, 0.32].map((x) => {
    const n = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 22, 22),
      mats.glowCyan,
    );
    n.position.set(x, 0, 0);
    group.add(n);
    return n;
  });

  group.add(leftShell, rightShell, upperWave, lowerWave);

  group.userData.animate = (elapsed: number) => {
    group.rotation.y = Math.sin(elapsed * 0.45) * 0.22;
    pulseNodes.forEach((n, idx) => {
      const wave = Math.sin(elapsed * 2.6 - idx * 0.85);
      n.scale.setScalar(0.85 + Math.max(0, wave) * 0.5);
      n.position.y = wave * 0.08;
    });
  };
  return group;
}

function buildBlockerGateGroup(
  mats: StageMaterials,
  clearing: boolean,
): THREE.Group {
  // Architectural interlocking monolith gates: locked obstruction vs parted open channel
  const group = new THREE.Group();
  const blockGeo = createRoundedSlab(0.82, 1.38, 0.24, 0.08);
  const trimGeo = createRoundedSlab(0.06, 1.18, 0.28, 0.02);

  const leftWrap = new THREE.Group();
  const leftBlock = new THREE.Mesh(blockGeo, mats.slateMetal);
  const leftTrim = new THREE.Mesh(trimGeo, mats.cyanAccent);
  leftTrim.position.x = 0.34;
  leftWrap.add(leftBlock, leftTrim);

  const rightWrap = new THREE.Group();
  const rightBlock = new THREE.Mesh(blockGeo, mats.aquaGlass);
  const rightTrim = new THREE.Mesh(trimGeo, mats.glass);
  rightTrim.position.x = -0.34;
  rightWrap.add(rightBlock, rightTrim);

  const offset = clearing ? 1.06 : 0.44;
  leftWrap.position.set(-offset, 0, clearing ? -0.12 : 0.08);
  leftWrap.rotation.y = clearing ? -0.34 : 0.06;
  rightWrap.position.set(offset, 0, clearing ? -0.12 : -0.08);
  rightWrap.rotation.y = clearing ? 0.34 : -0.06;

  const primaryStream = new THREE.Mesh(
    createTubeArc(
      [
        new THREE.Vector3(0, -0.38, -1.25),
        new THREE.Vector3(0, 0.06, 0),
        new THREE.Vector3(0, 0.28, 1.25),
      ],
      clearing ? 0.08 : 0.035,
    ),
    clearing ? mats.glowCyan : mats.cyanAccent,
  );

  const haloRing = new THREE.Mesh(
    new THREE.TorusGeometry(clearing ? 0.92 : 0.65, 0.018, 16, 72),
    mats.cyanAccent,
  );

  group.add(leftWrap, rightWrap, primaryStream, haloRing);

  group.userData.animate = (elapsed: number) => {
    group.rotation.y = Math.sin(elapsed * 0.48) * 0.16;
    if (clearing) {
      primaryStream.scale.setScalar(1 + Math.sin(elapsed * 1.8) * 0.06);
      haloRing.rotation.z = elapsed * 0.35;
      haloRing.scale.setScalar(1 + Math.sin(elapsed * 1.2) * 0.05);
    } else {
      const pulse = Math.sin(elapsed * 1.6) * 0.03;
      leftWrap.position.x = -offset + pulse;
      rightWrap.position.x = offset - pulse;
      haloRing.rotation.z = -elapsed * 0.25;
    }
  };
  return group;
}

function buildHorizonWavesGroup(mats: StageMaterials): THREE.Group {
  // Architectural Window Frame + Floating Cloud/Wave Contours + Rising Horizon Orb
  const group = new THREE.Group();

  const frame = new THREE.Mesh(
    new THREE.TorusGeometry(1.2, 0.03, 18, 4),
    mats.slateMetal,
  );
  frame.rotation.z = Math.PI / 4;
  frame.position.z = -0.35;
  group.add(frame);

  const waveGeo = createRoundedSlab(1.88, 0.4, 0.065, 0.14);
  const waves = [-0.42, 0, 0.42].map((y, idx) => {
    const w = new THREE.Mesh(
      waveGeo,
      idx === 1 ? mats.aquaGlass : mats.glass,
    );
    w.position.set((idx - 1) * 0.2, y, idx * 0.18 - 0.14);
    w.rotation.x = Math.PI * 0.36;
    group.add(w);
    return w;
  });

  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 36, 36),
    mats.glowCyan,
  );
  beacon.position.set(0.46, 0.56, -0.25);

  const beaconRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.015, 16, 64),
    mats.cyanAccent,
  );
  beaconRing.position.copy(beacon.position);

  group.add(beacon, beaconRing);

  group.userData.animate = (elapsed: number) => {
    waves.forEach((w, idx) => {
      w.position.x =
        (idx - 1) * 0.2 + Math.sin(elapsed * 0.9 + idx * 0.85) * 0.095;
    });
    const lift = Math.sin(elapsed * 1.1) * 0.055;
    beacon.position.y = 0.56 + lift;
    beaconRing.position.y = 0.56 + lift;
    beaconRing.rotation.x = elapsed * 0.4;
    beaconRing.rotation.y = elapsed * 0.3;
  };
  return group;
}

function buildClearHorizonGroup(mats: StageMaterials): THREE.Group {
  // Zen Liquid Crown Ripple Pedestal & Hovering Crystal Drop ("Nothing in particular")
  const group = new THREE.Group();

  // Lathe fluid wave dish instead of flat cylinder
  const profile: THREE.Vector2[] = [];
  for (let i = 0; i <= 24; i++) {
    const r = (i / 24) * 1.38;
    const wave =
      Math.cos(r * 4.5) * 0.055 * Math.exp(-r * 0.65) - 0.52;
    profile.push(new THREE.Vector2(r, wave));
  }
  const rippleDish = new THREE.Mesh(
    new THREE.LatheGeometry(profile, 64),
    mats.aquaGlass,
  );

  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.36, 0.02, 18, 92),
    mats.slateMetal,
  );
  outerRing.rotation.x = Math.PI / 2;
  outerRing.position.y = -0.5;

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.76, 0.016, 16, 72),
    mats.cyanAccent,
  );
  innerRing.rotation.x = Math.PI / 2;
  innerRing.position.y = -0.44;

  // Sculpted teardrop / poised crystal sphere
  const dropProfile = [
    new THREE.Vector2(0, -0.32),
    new THREE.Vector2(0.24, -0.22),
    new THREE.Vector2(0.32, 0.0),
    new THREE.Vector2(0.2, 0.26),
    new THREE.Vector2(0.05, 0.44),
    new THREE.Vector2(0, 0.48),
  ];
  const drop = new THREE.Mesh(
    new THREE.LatheGeometry(dropProfile, 48),
    mats.glass,
  );
  drop.position.y = 0.2;

  const dropCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 28, 28),
    mats.glowCyan,
  );
  dropCore.position.y = 0.14;

  group.add(rippleDish, outerRing, innerRing, drop, dropCore);

  group.userData.animate = (elapsed: number) => {
    const floatY = Math.sin(elapsed * 0.95) * 0.065;
    drop.position.y = 0.2 + floatY;
    dropCore.position.y = 0.14 + floatY;
    innerRing.scale.setScalar(1 + Math.sin(elapsed * 0.95) * 0.08);
    outerRing.rotation.z = elapsed * 0.12;
  };
  return group;
}

function buildCrystalPrismGroup(mats: StageMaterials): THREE.Group {
  // Asymmetric Refractive Geodesic Cluster
  const group = new THREE.Group();

  const prism = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.64, 0),
    mats.aquaGlass,
  );
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.32, 0),
    mats.glowCyan,
  );

  const meridian = new THREE.Mesh(
    new THREE.TorusGeometry(1.2, 0.022, 18, 84),
    mats.slateMetal,
  );
  meridian.rotation.set(0.55, 0.25, 0);

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.96, 0.018, 16, 72),
    mats.cyanAccent,
  );
  innerRing.rotation.set(-0.45, 0.6, 0.2);

  const shards = [0, 1, 2].map((idx) => {
    const s = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14, 0),
      idx === 0 ? mats.satinWhite : mats.cyanAccent,
    );
    s.userData.phase = idx * ((Math.PI * 2) / 3);
    group.add(s);
    return s;
  });

  group.add(prism, core, meridian, innerRing);

  group.userData.animate = (elapsed: number) => {
    prism.rotation.y = elapsed * 0.34;
    prism.rotation.z = Math.sin(elapsed * 0.55) * 0.16;
    core.rotation.y = -elapsed * 0.5;
    innerRing.rotation.z = 0.2 + elapsed * 0.25;
    shards.forEach((s) => {
      const a = (s.userData.phase as number) + elapsed * 0.65;
      s.position.set(
        Math.cos(a) * 1.02,
        Math.sin(a * 1.5) * 0.35,
        Math.sin(a) * 1.02,
      );
      s.rotation.y = elapsed;
    });
  };
  return group;
}

// ── Screen 3: Support & Restoration Sculptures ───────────────────────────────

function buildResetBasinGroup(mats: StageMaterials): THREE.Group {
  // Guided Breathing Acoustic Sanctuary Waves
  const group = new THREE.Group();

  const rings = [0.62, 0.98, 1.34].map((r, idx) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.024 - idx * 0.003, 18, 84),
      idx === 0
        ? mats.cyanAccent
        : idx === 1
          ? mats.aquaGlass
          : mats.slateMetal,
    );
    ring.rotation.x = Math.PI * 0.46;
    ring.position.y = -0.44 + idx * 0.02;
    group.add(ring);
    return ring;
  });

  const petalGeo = createCrescentArc(0.55, 0.72, 0.1, Math.PI * 0.85, 0.05);
  const petals = [0, 1, 2].map((idx) => {
    const p = new THREE.Mesh(petalGeo, mats.glass);
    const a = (idx / 3) * Math.PI * 2;
    p.rotation.set(0.35, a, 0.2);
    p.userData.angle = a;
    group.add(p);
    return p;
  });

  const pearl = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 40, 40),
    mats.aquaGlass,
  );
  pearl.position.y = 0.22;
  const innerCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 28, 28),
    mats.glowCyan,
  );
  innerCore.position.y = 0.22;

  group.add(pearl, innerCore);

  group.userData.animate = (elapsed: number) => {
    // Calm 4-second inhale / exhale rhythm
    const breath = Math.sin(elapsed * 0.85);
    const lift = breath * 0.09;
    pearl.position.y = 0.22 + lift;
    innerCore.position.y = 0.22 + lift;
    innerCore.scale.setScalar(1 + breath * 0.12);

    petals.forEach((p, idx) => {
      p.rotation.y = (p.userData.angle as number) + elapsed * 0.18;
      p.scale.setScalar(1 + Math.sin(elapsed * 0.85 - idx * 0.4) * 0.08);
    });

    rings.forEach((r, idx) => {
      r.scale.setScalar(1 + Math.sin(elapsed * 0.85 - idx * 0.75) * 0.085);
    });
  };
  return group;
}

function buildArchitecturalFolioGroup(mats: StageMaterials): THREE.Group {
  // Architectural Open Folio & Kinetic Stylus
  const group = new THREE.Group();

  const pageGeo = createRoundedSlab(1.04, 1.36, 0.055, 0.06);
  const leftPage = new THREE.Mesh(pageGeo, mats.satinWhite);
  leftPage.position.set(-0.56, -0.06, 0);
  leftPage.rotation.set(-0.46, 0.22, 0);

  const rightPage = new THREE.Mesh(pageGeo, mats.glass);
  rightPage.position.set(0.56, -0.06, 0);
  rightPage.rotation.set(-0.46, -0.22, 0);

  // Subtle etched cyan guide rules on pages
  const lineGeo = new THREE.BoxGeometry(0.62, 0.02, 0.02);
  [-0.25, 0, 0.25].forEach((yOffset) => {
    const line = new THREE.Mesh(lineGeo, mats.cyanAccent);
    line.position.set(0.54, -0.04 + yOffset, 0.14 - yOffset * 0.48);
    line.rotation.set(-0.46, -0.22, 0);
    group.add(line);
  });

  const spine = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.05, 1.28, 8, 16),
    mats.slateMetal,
  );
  spine.position.set(0, -0.06, -0.08);
  spine.rotation.x = -0.46;

  const stylus = new THREE.Group();
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.048, 1.18, 24),
    mats.slateMetal,
  );
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.054, 0.054, 0.14, 24),
    mats.cyanAccent,
  );
  band.position.y = 0.28;
  const nib = new THREE.Mesh(
    new THREE.ConeGeometry(0.048, 0.22, 24),
    mats.glowCyan,
  );
  nib.rotation.z = Math.PI;
  nib.position.y = -0.68;
  stylus.add(barrel, band, nib);
  stylus.position.set(0.45, 0.36, 0.54);
  stylus.rotation.set(0.28, 0, -0.46);

  group.add(leftPage, rightPage, spine, stylus);

  group.userData.animate = (elapsed: number) => {
    group.rotation.y = Math.sin(elapsed * 0.42) * 0.12;
    stylus.position.x = 0.42 + Math.sin(elapsed * 1.45) * 0.16;
    stylus.position.y = 0.34 + Math.cos(elapsed * 2.9) * 0.03;
  };
  return group;
}

function buildAlignedFocusGroup(mats: StageMaterials): THREE.Group {
  // Converging Priority Matrix: concentric rings locking along a laser focal axis
  const group = new THREE.Group();

  const outer = new THREE.Mesh(
    new THREE.TorusGeometry(1.12, 0.048, 20, 84),
    mats.glass,
  );
  const mid = new THREE.Mesh(
    new THREE.TorusGeometry(0.74, 0.04, 20, 72),
    mats.aquaGlass,
  );
  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.022, 16, 64),
    mats.slateMetal,
  );
  const centerNode = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.22, 0),
    mats.glowCyan,
  );

  const axis = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 2.48, 16),
    mats.cyanAccent,
  );
  axis.rotation.z = -Math.PI * 0.25;

  group.add(outer, mid, innerRing, centerNode, axis);

  group.userData.animate = (elapsed: number) => {
    group.rotation.y = -0.16 + Math.sin(elapsed * 0.55) * 0.16;
    outer.rotation.x = Math.sin(elapsed * 0.8) * 0.15;
    mid.rotation.y = Math.sin(elapsed * 1.05) * 0.24;
    innerRing.rotation.z = elapsed * 0.38;
    centerNode.rotation.y = elapsed * 0.6;
    centerNode.scale.setScalar(1 + Math.sin(elapsed * 1.8) * 0.06);
  };
  return group;
}

function buildTwinColumnsGroup(mats: StageMaterials): THREE.Group {
  // Connected Dual Monoliths & Twin Sinusoidal Communication Streams
  const group = new THREE.Group();

  const makePillar = (mat: THREE.Material, x: number, h: number) => {
    const p = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.3, h, 36),
      mat,
    );
    p.position.set(x, -0.18, 0);
    return p;
  };

  const left = makePillar(mats.slateMetal, -0.82, 1.24);
  const right = makePillar(mats.aquaGlass, 0.82, 1.24);

  const capGeo = new THREE.SphereGeometry(0.22, 32, 32);
  const capL = new THREE.Mesh(capGeo, mats.glass);
  capL.position.set(-0.82, 0.64, 0);
  const capR = new THREE.Mesh(capGeo, mats.glowCyan);
  capR.position.set(0.82, 0.64, 0);

  const bridgeA = new THREE.Mesh(
    createTubeArc(
      [
        new THREE.Vector3(-0.82, 0.64, 0),
        new THREE.Vector3(-0.26, 1.08, 0.16),
        new THREE.Vector3(0.26, 0.92, -0.16),
        new THREE.Vector3(0.82, 0.64, 0),
      ],
      0.028,
    ),
    mats.cyanAccent,
  );

  const bridgeB = new THREE.Mesh(
    createTubeArc(
      [
        new THREE.Vector3(-0.82, 0.64, 0),
        new THREE.Vector3(-0.26, 0.86, -0.16),
        new THREE.Vector3(0.26, 1.12, 0.16),
        new THREE.Vector3(0.82, 0.64, 0),
      ],
      0.02,
    ),
    mats.glass,
  );

  const baseRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.36, 0.02, 18, 84),
    mats.slateMetal,
  );
  baseRing.rotation.x = Math.PI * 0.47;
  baseRing.position.y = -0.84;

  group.add(left, right, capL, capR, bridgeA, bridgeB, baseRing);

  group.userData.animate = (elapsed: number) => {
    capL.position.y = 0.64 + Math.sin(elapsed * 1.25) * 0.055;
    capR.position.y = 0.64 + Math.sin(elapsed * 1.25 + 1.0) * 0.055;
    group.rotation.y = Math.sin(elapsed * 0.42) * 0.18;
  };
  return group;
}

function buildSanctuaryDomeGroup(mats: StageMaterials): THREE.Group {
  // Airy Architectural Sanctuary Ribs around a serene floating cyan core
  const group = new THREE.Group();

  const baseRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.18, 0.032, 20, 84),
    mats.slateMetal,
  );
  baseRing.rotation.x = Math.PI * 0.48;
  baseRing.position.y = -0.58;

  const ribs = [0, 1, 2, 3].map((idx) => {
    const a = (idx / 4) * Math.PI;
    const rib = new THREE.Mesh(
      createTubeArc(
        [
          new THREE.Vector3(-Math.cos(a) * 1.15, -0.56, -Math.sin(a) * 1.15),
          new THREE.Vector3(0, 0.92, 0),
          new THREE.Vector3(Math.cos(a) * 1.15, -0.56, Math.sin(a) * 1.15),
        ],
        0.032,
      ),
      idx % 2 === 0 ? mats.glass : mats.aquaGlass,
    );
    group.add(rib);
    return rib;
  });

  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 36, 36),
    mats.glowCyan,
  );
  orb.position.y = 0.02;

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.016, 16, 72),
    mats.cyanAccent,
  );
  halo.rotation.x = Math.PI * 0.46;
  halo.position.y = 0.02;

  group.add(baseRing, orb, halo);

  group.userData.animate = (elapsed: number) => {
    const floatY = Math.sin(elapsed * 0.95) * 0.06;
    orb.position.y = floatY;
    halo.position.y = floatY;
    halo.rotation.z = elapsed * 0.22;
    group.rotation.y = elapsed * 0.14;
    ribs.forEach((r, idx) => {
      r.scale.setScalar(1 + Math.sin(elapsed * 0.8 + idx) * 0.02);
    });
  };
  return group;
}

function buildSolarApertureGroup(mats: StageMaterials): THREE.Group {
  // Solaris Radiance Iris: 12 sculpted radial crystal vanes around luminous core
  const group = new THREE.Group();

  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.56, 44, 44),
    mats.aquaGlass,
  );
  const innerOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 36, 36),
    mats.glowCyan,
  );
  const glassHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.026, 18, 84),
    mats.slateMetal,
  );

  const bladesGroup = new THREE.Group();
  const bladeGeo = createRoundedSlab(0.12, 0.38, 0.055, 0.04);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const blade = new THREE.Mesh(
      bladeGeo,
      i % 2 === 0 ? mats.cyanAccent : mats.satinWhite,
    );
    blade.position.set(Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0);
    blade.rotation.z = a + Math.PI / 2;
    blade.rotation.y = 0.26;
    bladesGroup.add(blade);
  }

  group.add(orb, innerOrb, glassHalo, bladesGroup);

  group.userData.animate = (elapsed: number) => {
    group.position.y = Math.sin(elapsed * 1.15) * 0.055;
    bladesGroup.rotation.z = elapsed * 0.24;
    innerOrb.scale.setScalar(1 + Math.sin(elapsed * 1.6) * 0.06);
  };
  return group;
}

function buildReflectionSynthesisGroup(mats: StageMaterials): THREE.Group {
  const group = new THREE.Group();
  const heights = [0.88, 1.32, 1.06];
  const xs = [-0.68, 0, 0.68];
  const colMats = [mats.aquaGlass, mats.glass, mats.satinWhite];

  heights.forEach((h, idx) => {
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.26, h, 36),
      colMats[idx],
    );
    col.position.set(xs[idx], -0.42 + h / 2, idx === 1 ? 0.12 : 0);
    group.add(col);
  });

  const pearl = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 36, 36),
    mats.glowCyan,
  );
  pearl.position.set(0, 1.15, 0.12);

  const datumRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.32, 0.02, 18, 84),
    mats.slateMetal,
  );
  datumRing.rotation.x = Math.PI * 0.47;
  datumRing.position.y = -0.46;

  group.add(pearl, datumRing);

  group.userData.animate = (elapsed: number) => {
    pearl.position.y = 1.15 + Math.sin(elapsed * 0.75) * 0.03;
  };
  return group;
}

export function buildSceneForKey(
  key: SceneKey,
  mats: StageMaterials,
): THREE.Group {
  switch (key) {
    case "mood-great":
      return buildMoodGreatGroup(mats);
    case "mood-good":
      return buildMoodGoodGroup(mats);
    case "mood-okay":
      return buildMoodOkayGroup(mats);
    case "mood-stressed":
      return buildMoodStressedGroup(mats);
    case "mood-overwhelmed":
      return buildMoodOverwhelmedGroup(mats);
    case "mood-unsure":
      return buildMoodUnsureGroup(mats);
    case "understanding-workload":
      return buildWorkloadGroup(mats);
    case "understanding-priorities":
      return buildCompassGroup(mats);
    case "understanding-team":
      return buildDialogueArcsGroup(mats);
    case "understanding-blockers":
      return buildBlockerGateGroup(mats, false);
    case "understanding-outside":
      return buildHorizonWavesGroup(mats);
    case "understanding-nothing":
      return buildClearHorizonGroup(mats);
    case "understanding-else":
      return buildCrystalPrismGroup(mats);
    case "support-break":
      return buildResetBasinGroup(mats);
    case "support-write":
      return buildArchitecturalFolioGroup(mats);
    case "support-priorities":
      return buildAlignedFocusGroup(mats);
    case "support-talk":
      return buildTwinColumnsGroup(mats);
    case "support-unblock":
      return buildBlockerGateGroup(mats, true);
    case "support-space":
      return buildSanctuaryDomeGroup(mats);
    case "support-good":
      return buildSolarApertureGroup(mats);
    case "reflection-synthesis":
      return buildReflectionSynthesisGroup(mats);
    default:
      return buildMoodDefaultGroup(mats);
  }
}
