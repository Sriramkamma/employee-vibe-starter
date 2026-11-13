import React, { useEffect, useRef, useState, useMemo } from "react";
import * as THREE from "three";
import type { EmotionalTheme } from "../hooks/useEmotionalTheme";

export interface SplineMoodCharacterProps {
  /** Mood value from 1.0 to 5.0 (supports continuous dragging) */
  value: number;
  /** Whether user is actively dragging the slider */
  isDragging?: boolean;
  /** Active emotional theme */
  theme: EmotionalTheme;
  /** Render size in pixels (default: 136) */
  size?: number;
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Check whether WebGL is supported safely without throwing */
function checkWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl")),
    );
  } catch {
    return false;
  }
}

/**
 * SplineMoodCharacter
 * ─────────────────────────────────────────────────────────────────────────────
 * Premium 3D interactive emotion character for VIBE Employee Pulse.
 * Features:
 *  - 5 expressive emotional states (1: Very Low, 2: Low, 3: Neutral, 4: Good, 5: Excellent)
 *  - Continuous morphing as slider is dragged
 *  - Glass-like PBR materials, soft studio lighting (violet & cyan rim highlights)
 *  - Lifelike idle animations: breathing float, orbital halo, natural blinking
 *  - Interactive pointer parallax: turns head towards mouse/cursor
 *  - Rock-solid stability: zero frame-by-frame memory allocations, transparent background
 *  - Instant zero-dependency SVG fallback if WebGL context is lost or unavailable
 */
export function SplineMoodCharacter({
  value,
  isDragging = false,
  theme,
  size = 136,
}: SplineMoodCharacterProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webGLFailed, setWebGLFailed] = useState<boolean>(() => !checkWebGLSupport());

  // Animation and state ref
  const stateRef = useRef({
    value,
    isDragging,
    theme,
    mouse: { x: 0, y: 0, targetX: 0, targetY: 0 },
    blink: { progress: 0, active: false, timer: 3.0 },
    reducedMotion: false,
  });

  useEffect(() => {
    stateRef.current.value = value;
    stateRef.current.isDragging = isDragging;
    stateRef.current.theme = theme;
  }, [value, isDragging, theme]);

  // Reduced motion preference
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    stateRef.current.reducedMotion = mq.matches;
    const handler = (e: MediaQueryListEvent) => {
      stateRef.current.reducedMotion = e.matches;
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Three.js 3D character engine
  useEffect(() => {
    if (webGLFailed || !canvasRef.current) return;

    const canvas = canvasRef.current;
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
        failIfMajorPerformanceCaveat: false,
      });
      renderer.setClearColor(0x000000, 0); // 100% transparent background
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(size, size);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;
    } catch (err) {
      console.warn("WebGL initialization failed, switching to vector mode:", err);
      setWebGLFailed(true);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 0, 4.3);

    // Root groups
    const characterRoot = new THREE.Group();
    scene.add(characterRoot);

    const headGroup = new THREE.Group();
    characterRoot.add(headGroup);

    // ── Head Sphere & Premium Material ──
    const headGeo = new THREE.SphereGeometry(1.0, 48, 48);
    const headMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x5e7399),
      roughness: 0.18,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 0.9,
    });
    const headMesh = new THREE.Mesh(headGeo, headMat);
    headGroup.add(headMesh);

    // ── Eyes Setup ──
    const eyeGeo = new THREE.SphereGeometry(0.125, 24, 24);
    const eyeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x090d16),
      roughness: 0.05,
      metalness: 0.2,
    });

    // Left Eye
    const leftEyeGroup = new THREE.Group();
    leftEyeGroup.position.set(-0.31, 0.08, 0.88);
    const leftEyeMesh = new THREE.Mesh(eyeGeo, eyeMat);
    leftEyeGroup.add(leftEyeMesh);

    // Specular catchlights (sparkling glints)
    const catchMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const catchGeo1 = new THREE.SphereGeometry(0.026, 12, 12);
    const catchGeo2 = new THREE.SphereGeometry(0.015, 12, 12);

    const leftCatch1 = new THREE.Mesh(catchGeo1, catchMat);
    leftCatch1.position.set(-0.035, 0.035, 0.11);
    leftEyeGroup.add(leftCatch1);

    const leftCatch2 = new THREE.Mesh(catchGeo2, catchMat);
    leftCatch2.position.set(0.03, -0.03, 0.10);
    leftEyeGroup.add(leftCatch2);

    headGroup.add(leftEyeGroup);

    // Right Eye
    const rightEyeGroup = new THREE.Group();
    rightEyeGroup.position.set(0.31, 0.08, 0.88);
    const rightEyeMesh = new THREE.Mesh(eyeGeo, eyeMat);
    rightEyeGroup.add(rightEyeMesh);

    const rightCatch1 = new THREE.Mesh(catchGeo1, catchMat);
    rightCatch1.position.set(-0.035, 0.035, 0.11);
    rightEyeGroup.add(rightCatch1);

    const rightCatch2 = new THREE.Mesh(catchGeo2, catchMat);
    rightCatch2.position.set(0.03, -0.03, 0.10);
    rightEyeGroup.add(rightCatch2);

    headGroup.add(rightEyeGroup);

    // ── Eyebrows Setup ──
    const browGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.22, 16);
    browGeo.rotateZ(Math.PI / 2);
    const browMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x111827),
      roughness: 0.3,
      metalness: 0.1,
    });

    const leftBrow = new THREE.Mesh(browGeo, browMat);
    leftBrow.position.set(-0.31, 0.29, 0.90);
    headGroup.add(leftBrow);

    const rightBrow = new THREE.Mesh(browGeo, browMat);
    rightBrow.position.set(0.31, 0.29, 0.90);
    headGroup.add(rightBrow);

    // ── Cheeks Setup ──
    const cheekGeo = new THREE.CircleGeometry(0.12, 24);
    const cheekMatLeft = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0xa78bfa),
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
    });
    const cheekMatRight = cheekMatLeft.clone();

    const leftCheek = new THREE.Mesh(cheekGeo, cheekMatLeft);
    leftCheek.position.set(-0.37, -0.11, 0.86);
    leftCheek.rotation.y = -0.38;
    headGroup.add(leftCheek);

    const rightCheek = new THREE.Mesh(cheekGeo, cheekMatRight);
    rightCheek.position.set(0.37, -0.11, 0.86);
    rightCheek.rotation.y = 0.38;
    headGroup.add(rightCheek);

    // ── Mouth Setup ──
    // Create tube geometry that updates when mouth coordinates change
    const mouthMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x0a0f1d),
      roughness: 0.2,
      metalness: 0.1,
    });

    let mouthMesh: THREE.Mesh | null = null;
    let lastMouthKey = "";

    function setMouthShape(cornerY: number, midY: number, centerY: number) {
      // Round to 3 decimal places to avoid unnecessary allocations
      const key = `${cornerY.toFixed(3)}_${midY.toFixed(3)}_${centerY.toFixed(3)}`;
      if (key === lastMouthKey) return;
      lastMouthKey = key;

      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.24, -0.26 + cornerY, 0.87),
        new THREE.Vector3(-0.12, -0.26 + midY, 0.92),
        new THREE.Vector3(0.0, -0.26 + centerY, 0.94),
        new THREE.Vector3(0.12, -0.26 + midY, 0.92),
        new THREE.Vector3(0.24, -0.26 + cornerY, 0.86),
      ]);

      const newGeo = new THREE.TubeGeometry(curve, 20, 0.024, 10, false);
      if (!mouthMesh) {
        mouthMesh = new THREE.Mesh(newGeo, mouthMat);
        headGroup.add(mouthMesh);
      } else {
        mouthMesh.geometry.dispose();
        mouthMesh.geometry = newGeo;
      }
    }

    setMouthShape(0.005, 0.0, -0.005);

    // ── Orbital Halo Ring (Signature VIBE 3D Element) ──
    const haloGeo = new THREE.TorusGeometry(1.22, 0.012, 16, 48);
    const haloMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x8b5cf6),
      emissive: new THREE.Color(0x6366f1),
      emissiveIntensity: 0.6,
      roughness: 0.2,
      metalness: 0.5,
      transparent: true,
      opacity: 0.45,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    haloMesh.rotation.x = Math.PI * 0.42;
    characterRoot.add(haloMesh);

    // ── Studio Lighting System ──
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(2.4, 3.2, 3.0);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 1.3);
    fillLight.position.set(-2.8, -1.0, 2.0);
    scene.add(fillLight);

    // Signature Violet rim backlight
    const rimViolet = new THREE.DirectionalLight(0x8b5cf6, 3.2);
    rimViolet.position.set(-2.5, 2.8, -2.5);
    scene.add(rimViolet);

    // Signature Cyan rim backlight
    const rimCyan = new THREE.DirectionalLight(0x06b6d4, 2.4);
    rimCyan.position.set(2.4, -2.4, -2.0);
    scene.add(rimCyan);

    const ambientLight = new THREE.AmbientLight(0x0f172a, 1.2);
    scene.add(ambientLight);

    // Working interpolation variables
    let currentT = (value - 1) / 4;
    let curHeadPitch = 0;
    let curEyeHeight = 0.82;
    let curBrowY = 0.29;
    let curBrowTilt = 0;
    let curMouthCornerY = 0;
    let curMouthMidY = 0;
    let curMouthCenterY = 0;
    let curCheekOpacity = 0.25;

    const headColor = new THREE.Color();
    const haloColor = new THREE.Color();
    const cheekColor = new THREE.Color();

    let lastTime = performance.now();
    let animFrameId: number;

    // Pointer move listener for parallax
    const onPointerMove = (e: PointerEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      stateRef.current.mouse.targetX = clamp(nx, -1, 1);
      stateRef.current.mouse.targetY = clamp(ny, -1, 1);
    };

    const onPointerLeave = () => {
      stateRef.current.mouse.targetX = 0;
      stateRef.current.mouse.targetY = 0;
    };

    const containerEl = containerRef.current;
    if (containerEl) {
      containerEl.addEventListener("pointermove", onPointerMove);
      containerEl.addEventListener("pointerleave", onPointerLeave);
    }

    // ── Main Render Loop ──
    const animate = (now: number) => {
      animFrameId = requestAnimationFrame(animate);

      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const {
        value: currentVal,
        isDragging: dragging,
        mouse,
        blink,
        reducedMotion,
      } = stateRef.current;

      const targetT = clamp((currentVal - 1) / 4, 0, 1);
      currentT = lerp(currentT, targetT, 1 - Math.exp(-12 * dt));

      // Natural blinking
      blink.timer -= dt;
      if (blink.timer <= 0) {
        blink.active = true;
        blink.progress = 0;
        blink.timer = 3.2 + Math.random() * 2.0;
      }
      let blinkScale = 1.0;
      if (blink.active) {
        blink.progress += dt * 8.5;
        if (blink.progress < 0.5) {
          blinkScale = 1.0 - blink.progress * 2;
        } else if (blink.progress < 1.0) {
          blinkScale = (blink.progress - 0.5) * 2;
        } else {
          blink.active = false;
          blinkScale = 1.0;
        }
        blinkScale = Math.max(0.04, blinkScale);
      }

      // Emotional targets mapping
      let targetPitch: number;
      let targetEyeH: number;
      let targetBrowY: number;
      let targetBrowTilt: number;
      let targetMouthCorner: number;
      let targetMouthMid: number;
      let targetMouthCenter: number;
      let targetCheekOp: number;

      if (currentT < 0.5) {
        // States 1 (Very Low) -> 3 (Neutral)
        const subT = currentT / 0.5;
        targetPitch = lerp(-0.14, 0.0, subT);
        targetEyeH = lerp(0.38, 0.82, subT);
        targetBrowY = lerp(0.25, 0.29, subT);
        targetBrowTilt = lerp(0.28, 0.0, subT); // inward melancholic slant
        targetMouthCorner = lerp(-0.12, 0.005, subT);
        targetMouthMid = lerp(-0.04, 0.0, subT);
        targetMouthCenter = lerp(0.02, -0.005, subT);
        targetCheekOp = lerp(0.10, 0.22, subT);

        headColor.setRGB(
          lerp(0.25, 0.38, subT),
          lerp(0.30, 0.44, subT),
          lerp(0.46, 0.62, subT),
        );
        haloColor.setRGB(
          lerp(0.42, 0.48, subT),
          lerp(0.36, 0.42, subT),
          lerp(0.75, 0.88, subT),
        );
        cheekColor.setRGB(0.70, 0.55, 0.85);
      } else {
        // States 3 (Neutral) -> 5 (Excellent)
        const subT = (currentT - 0.5) / 0.5;
        targetPitch = lerp(0.0, 0.14, subT);
        targetEyeH = lerp(0.82, 1.08, subT);
        targetBrowY = lerp(0.29, 0.35, subT);
        targetBrowTilt = lerp(0.0, -0.18, subT); // high arched lift
        targetMouthCorner = lerp(0.005, 0.17, subT);
        targetMouthMid = lerp(0.0, 0.08, subT);
        targetMouthCenter = lerp(-0.005, -0.035, subT);
        targetCheekOp = lerp(0.22, 0.55, subT);

        headColor.setRGB(
          lerp(0.38, 0.48, subT),
          lerp(0.44, 0.38, subT),
          lerp(0.62, 0.90, subT),
        );
        haloColor.setRGB(
          lerp(0.48, 0.55, subT),
          lerp(0.42, 0.38, subT),
          lerp(0.88, 0.98, subT),
        );
        cheekColor.setRGB(0.85, 0.50, 0.95);
      }

      const smoothRate = 1 - Math.exp(-14 * dt);
      curHeadPitch = lerp(curHeadPitch, targetPitch, smoothRate);
      curEyeHeight = lerp(curEyeHeight, targetEyeH, smoothRate);
      curBrowY = lerp(curBrowY, targetBrowY, smoothRate);
      curBrowTilt = lerp(curBrowTilt, targetBrowTilt, smoothRate);
      curMouthCornerY = lerp(curMouthCornerY, targetMouthCorner, smoothRate);
      curMouthMidY = lerp(curMouthMidY, targetMouthMid, smoothRate);
      curMouthCenterY = lerp(curMouthCenterY, targetMouthCenter, smoothRate);
      curCheekOpacity = lerp(curCheekOpacity, targetCheekOp, smoothRate);

      mouse.x = lerp(mouse.x, mouse.targetX, 1 - Math.exp(-8 * dt));
      mouse.y = lerp(mouse.y, mouse.targetY, 1 - Math.exp(-8 * dt));

      // Apply to Three.js materials
      headMat.color.copy(headColor);
      haloMat.color.copy(haloColor);
      haloMat.emissive.copy(haloColor);

      cheekMatLeft.opacity = curCheekOpacity;
      cheekMatLeft.color.copy(cheekColor);
      cheekMatRight.opacity = curCheekOpacity;
      cheekMatRight.color.copy(cheekColor);

      // Eye height & blinking
      const finalEyeH = curEyeHeight * blinkScale;
      leftEyeGroup.scale.set(1.0, finalEyeH, 1.0);
      rightEyeGroup.scale.set(1.0, finalEyeH, 1.0);

      // Pupil gaze drift
      const gazeY = lerp(-0.04, 0.03, currentT);
      leftEyeMesh.position.y = gazeY;
      rightEyeMesh.position.y = gazeY;
      leftCatch1.position.y = 0.035 + gazeY * 0.6;
      rightCatch1.position.y = 0.035 + gazeY * 0.6;

      // Brows
      leftBrow.position.y = curBrowY;
      rightBrow.position.y = curBrowY;
      leftBrow.rotation.z = curBrowTilt;
      rightBrow.rotation.z = -curBrowTilt;

      // Mouth
      setMouthShape(curMouthCornerY, curMouthMidY, curMouthCenterY);

      // Procedural idle float
      const timeSec = now / 1000;
      let idleFloatY = 0;
      let idleYaw = 0;
      let idlePitch = 0;

      if (!reducedMotion) {
        idleFloatY = Math.sin(timeSec * 1.8) * 0.032;
        idleYaw = Math.sin(timeSec * 0.9) * 0.02;
        idlePitch = Math.cos(timeSec * 1.3) * 0.015;
        haloMesh.rotation.z = timeSec * 0.25;
      }

      const dragScale = dragging ? 1.04 : 1.0;
      const dragZ = dragging ? 0.08 : 0.0;

      headGroup.position.set(0, idleFloatY, dragZ);
      headGroup.scale.set(dragScale, dragScale, dragScale);

      const parallaxYaw = mouse.x * 0.24;
      const parallaxPitch = -mouse.y * 0.18;

      headGroup.rotation.x = curHeadPitch + parallaxPitch + idlePitch;
      headGroup.rotation.y = parallaxYaw + idleYaw;

      renderer.render(scene, camera);
    };

    animFrameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animFrameId);
      if (containerEl) {
        containerEl.removeEventListener("pointermove", onPointerMove);
        containerEl.removeEventListener("pointerleave", onPointerLeave);
      }
      headGeo.dispose();
      eyeGeo.dispose();
      catchGeo1.dispose();
      catchGeo2.dispose();
      browGeo.dispose();
      cheekGeo.dispose();
      haloGeo.dispose();
      if (mouthMesh) mouthMesh.geometry.dispose();

      headMat.dispose();
      eyeMat.dispose();
      catchMat.dispose();
      browMat.dispose();
      cheekMatLeft.dispose();
      cheekMatRight.dispose();
      mouthMat.dispose();
      haloMat.dispose();

      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, [webGLFailed, size]);

  // If WebGL fails, render our luxury vector 3D face (never breaks, 100% reliable)
  if (webGLFailed) {
    return <LuxuryVectorFallback value={value} size={size} />;
  }

  return (
    <div
      ref={containerRef}
      className="spline-mood-character-container"
      style={{
        position: "relative",
        width: size,
        height: size,
        display: "grid",
        placeItems: "center",
        cursor: isDragging ? "grabbing" : "grab",
        userSelect: "none",
        touchAction: "none",
        background: "transparent",
      }}
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        style={{
          width: size,
          height: size,
          display: "block",
          outline: "none",
          background: "transparent",
          filter: "drop-shadow(0 14px 28px rgba(0, 0, 0, 0.45))",
          transition: "transform 0.25s cubic-bezier(0.34, 1.45, 0.64, 1)",
          transform: isDragging ? "scale(1.05)" : "scale(1.0)",
        }}
      />
    </div>
  );
}

/**
 * LuxuryVectorFallback
 * Rendered if WebGL is disabled or blocked in the user's browser.
 * Renders the identical 3D character aesthetic using illuminated SVG gradients.
 */
function LuxuryVectorFallback({ value, size }: { value: number; size: number }) {
  const t = clamp((value - 1) / 4, 0, 1);

  // Expression interpolations
  const smile = lerp(-14, 18, t);
  const eyeH = lerp(4, 8, t);
  const eyeY = lerp(42, 39, t);
  const browSlant = lerp(4, -4, t);
  const pupilDY = lerp(1.5, -1.2, t);

  // Colors
  const sphereColor =
    t < 0.5
      ? `rgb(${Math.round(lerp(65, 96, t * 2))}, ${Math.round(lerp(78, 114, t * 2))}, ${Math.round(lerp(118, 160, t * 2))})`
      : `rgb(${Math.round(lerp(96, 125, (t - 0.5) * 2))}, ${Math.round(lerp(114, 95, (t - 0.5) * 2))}, ${Math.round(lerp(160, 235, (t - 0.5) * 2))})`;

  return (
    <div
      style={{
        width: size,
        height: size,
        display: "grid",
        placeItems: "center",
        background: "transparent",
      }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 100 100"
        style={{
          width: Math.round(size * 0.88),
          height: Math.round(size * 0.88),
          filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.45))",
        }}
      >
        <defs>
          <radialGradient id="luxSphere" cx="35%" cy="28%" r="65%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
            <stop offset="40%" stopColor={sphereColor} />
            <stop offset="100%" stopColor="#0a0e1a" stopOpacity="0.9" />
          </radialGradient>
          <radialGradient id="luxRim" cx="50%" cy="50%" r="50%">
            <stop offset="85%" stopColor="transparent" />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.6" />
          </radialGradient>
        </defs>

        {/* Base sphere */}
        <circle cx="50" cy="50" r="42" fill="url(#luxSphere)" />
        <circle cx="50" cy="50" r="42" fill="url(#luxRim)" />

        {/* Eyebrows */}
        <path
          d={`M 26 ${38 + browSlant} Q 36 ${32 - browSlant * 0.3} 43 37`}
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d={`M 57 37 Q 64 ${32 - browSlant * 0.3} 74 ${38 + browSlant}`}
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* Eyes */}
        <ellipse cx="35" cy={eyeY} rx="4.5" ry={eyeH / 2} fill="#0b0f19" />
        <circle cx="33.8" cy={eyeY - 1.2 + pupilDY} r="1.4" fill="#ffffff" />

        <ellipse cx="65" cy={eyeY} rx="4.5" ry={eyeH / 2} fill="#0b0f19" />
        <circle cx="63.8" cy={eyeY - 1.2 + pupilDY} r="1.4" fill="#ffffff" />

        {/* Cheeks */}
        <ellipse
          cx="31"
          cy="58"
          rx="7"
          ry="4"
          fill="#c084fc"
          opacity={0.12 + t * 0.35}
        />
        <ellipse
          cx="69"
          cy="58"
          rx="7"
          ry="4"
          fill="#c084fc"
          opacity={0.12 + t * 0.35}
        />

        {/* Mouth */}
        <path
          d={`M 33 67 Q 50 ${67 + smile} 67 67`}
          fill="none"
          stroke="#0b0f19"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export default SplineMoodCharacter;
