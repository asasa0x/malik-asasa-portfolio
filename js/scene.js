/* ==========================================================================
   Malik Asasa – AI & Machine Learning Engineer
   Three.js r128 Animated TorusKnot + 100 Instanced Gold Sparks
   ========================================================================== */

(function initPortfolioThreeScene() {
  'use strict';

  const container = document.getElementById('canvas-container');
  if (!container || typeof THREE === 'undefined') {
    return;
  }

  // Scene & Depth Fog matching #050505
  const BG_HEX = 0x050505;
  const GOLD_HEX = 0xd4af37;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG_HEX);
  scene.fog = new THREE.FogExp2(BG_HEX, 0.017);

  // Camera
  const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );

  function getResponsiveCameraZ(width) {
    if (width < 480) return 48;
    if (width < 768) return 42;
    if (width < 1024) return 36;
    return 30;
  }
  camera.position.z = getResponsiveCameraZ(window.innerWidth);

  // Renderer
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    console.warn('WebGL initialization failed:', err);
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(BG_HEX, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  renderer.domElement.style.pointerEvents = 'none';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.appendChild(renderer.domElement);

  // Sculptural Studio Lighting (Creates luminous depth for mix-blend-overlay headings)
  const ambientLight = new THREE.AmbientLight(0x2a2620, 1.4);
  scene.add(ambientLight);

  const keyLight = new THREE.PointLight(0xf3d478, 3.2, 120);
  keyLight.position.set(18, 16, 26);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0xffffff, 2.2, 110);
  rimLight.position.set(-22, -12, 18);
  scene.add(rimLight);

  const goldUnderLight = new THREE.PointLight(GOLD_HEX, 2.6, 100);
  goldUnderLight.position.set(0, -18, 14);
  scene.add(goldUnderLight);

  // Subtle Ambient Radial Halo Behind Knot (Keeps edges pure #050505 while enriching overlay contrast)
  function createAtmosphericBackdrop() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(256, 256, 10, 256, 256, 256);
    grad.addColorStop(0.0, 'rgba(212, 175, 55, 0.22)');
    grad.addColorStop(0.32, 'rgba(130, 110, 68, 0.11)');
    grad.addColorStop(0.65, 'rgba(32, 28, 22, 0.04)');
    grad.addColorStop(1.0, 'rgba(5, 5, 5, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    const texture = new THREE.CanvasTexture(canvas);
    const mat = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(78, 52), mat);
    plane.position.z = -18;
    return plane;
  }

  const atmosphericHalo = createAtmosphericBackdrop();
  scene.add(atmosphericHalo);

  // Main Group holding TorusKnot + Wireframe + 100 Instanced Gold Sparks
  const knotGroup = new THREE.Group();
  scene.add(knotGroup);

  // Exact Specification Geometry: TorusKnotGeometry(9, 2.5, 120, 16)
  const RADIUS = 9;
  const TUBE = 2.5;
  const TUBULAR_SEGMENTS = 120;
  const RADIAL_SEGMENTS = 16;

  const torusGeo = new THREE.TorusKnotGeometry(
    RADIUS,
    TUBE,
    TUBULAR_SEGMENTS,
    RADIAL_SEGMENTS
  );

  // 1. Sculpted Dark Metallic Core Mesh (Gives 3D occlusion & champagne specular highlights)
  const coreMaterial = new THREE.MeshStandardMaterial({
    color: 0x1c1a17,
    emissive: 0x141008,
    emissiveIntensity: 0.45,
    metalness: 0.88,
    roughness: 0.28,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const coreMesh = new THREE.Mesh(torusGeo, coreMaterial);
  knotGroup.add(coreMesh);

  // 2. Crisp Architectural Wireframe Shell
  const wireframeMaterial = new THREE.MeshBasicMaterial({
    color: 0x9b8648,
    wireframe: true,
    transparent: true,
    opacity: 0.34,
  });
  const wireframeMesh = new THREE.Mesh(torusGeo, wireframeMaterial);
  wireframeMesh.scale.setScalar(1.004);
  knotGroup.add(wireframeMesh);

  // 3. 100 Instanced Gold Sparks running along the TorusKnot segments
  const SPARK_COUNT = 100;
  const sparkGeo = new THREE.BoxGeometry(0.11, 0.11, 0.95);
  const sparkMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.96,
    blending: THREE.AdditiveBlending,
    depthTest: false,
    depthWrite: false,
  });

  const sparksMesh = new THREE.InstancedMesh(sparkGeo, sparkMaterial, SPARK_COUNT);
  sparksMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  sparksMesh.frustumCulled = false;

  const posAttr = torusGeo.attributes.position;
  const normAttr = torusGeo.attributes.normal;
  const ringStride = RADIAL_SEGMENTS + 1;

  // Deterministic-feeling rich gold palette for sparks
  const sparkPalette = [
    new THREE.Color(0xd4af37), // Classic Metallic Gold
    new THREE.Color(0xf4d571), // Luminous Champagne Gold
    new THREE.Color(0xfff0b3), // White-Hot Gold Core
    new THREE.Color(0xe5c158), // Warm Artisan Gold
  ];

  const sparkData = [];
  for (let i = 0; i < SPARK_COUNT; i++) {
    const radialIdx = i % RADIAL_SEGMENTS;
    const progress = (i / SPARK_COUNT) * TUBULAR_SEGMENTS + Math.random() * 2.5;
    const speed = (6.5 + Math.random() * 11.5) * (i % 5 === 0 ? -1 : 1);
    const lengthScale = 0.75 + Math.random() * 1.15;
    const thicknessScale = 0.85 + Math.random() * 0.55;
    const pulseSpeed = 2.0 + Math.random() * 3.5;
    const pulsePhase = Math.random() * Math.PI * 2;

    sparkData.push({
      radialIdx,
      progress: ((progress % TUBULAR_SEGMENTS) + TUBULAR_SEGMENTS) % TUBULAR_SEGMENTS,
      speed,
      lengthScale,
      thicknessScale,
      pulseSpeed,
      pulsePhase,
    });

    sparksMesh.setColorAt(i, sparkPalette[i % sparkPalette.length]);
  }
  if (sparksMesh.instanceColor) {
    sparksMesh.instanceColor.needsUpdate = true;
  }

  knotGroup.add(sparksMesh);

  // Reusable math vectors (zero GC churn per frame)
  const dummy = new THREE.Object3D();
  const p0 = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  const n0 = new THREE.Vector3();
  const n1 = new THREE.Vector3();
  const curPos = new THREE.Vector3();
  const curNorm = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();

  function updateSparks(delta, elapsed) {
    for (let i = 0; i < SPARK_COUNT; i++) {
      const s = sparkData[i];
      s.progress += s.speed * delta;
      if (s.progress >= TUBULAR_SEGMENTS) {
        s.progress -= TUBULAR_SEGMENTS;
      } else if (s.progress < 0) {
        s.progress += TUBULAR_SEGMENTS;
      }

      const seg0 = Math.floor(s.progress);
      const seg1 = seg0 + 1;
      const frac = s.progress - seg0;

      const vIdx0 = seg0 * ringStride + s.radialIdx;
      const vIdx1 = seg1 * ringStride + s.radialIdx;

      p0.fromBufferAttribute(posAttr, vIdx0);
      p1.fromBufferAttribute(posAttr, vIdx1);
      n0.fromBufferAttribute(normAttr, vIdx0);
      n1.fromBufferAttribute(normAttr, vIdx1);

      curPos.lerpVectors(p0, p1, frac);
      curNorm.lerpVectors(n0, n1, frac).normalize();

      // Offset slightly outward from surface for luminous wireframe tracking
      curPos.addScaledVector(curNorm, 0.14);

      if (s.speed >= 0) {
        lookTarget.copy(p1).addScaledVector(n1, 0.14);
      } else {
        lookTarget.copy(p0).addScaledVector(n0, 0.14);
      }

      const pulse = 0.78 + 0.35 * Math.sin(elapsed * s.pulseSpeed + s.pulsePhase);

      dummy.position.copy(curPos);
      dummy.lookAt(lookTarget);
      dummy.scale.set(
        s.thicknessScale * pulse,
        s.thicknessScale * pulse,
        s.lengthScale * (0.9 + 0.25 * pulse)
      );
      dummy.updateMatrix();
      sparksMesh.setMatrixAt(i, dummy.matrix);
    }

    sparksMesh.instanceMatrix.needsUpdate = true;
  }

  // Smooth Mouse & Touch Interaction (bound to window so canvas stays pointer-events: none)
  const pointer = {
    targetX: 0,
    targetY: 0,
    currentX: 0,
    currentY: 0,
  };

  function handlePointerMove(clientX, clientY) {
    pointer.targetX = (clientX / window.innerWidth) * 2 - 1;
    pointer.targetY = -(clientY / window.innerHeight) * 2 + 1;
  }

  window.addEventListener(
    'mousemove',
    function onMouseMove(event) {
      handlePointerMove(event.clientX, event.clientY);
    },
    { passive: true }
  );

  window.addEventListener(
    'touchmove',
    function onTouchMove(event) {
      if (event.touches && event.touches.length > 0) {
        handlePointerMove(event.touches[0].clientX, event.touches[0].clientY);
      }
    },
    { passive: true }
  );

  // Responsive Resize Handling
  window.addEventListener('resize', function onResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    camera.aspect = width / height;
    camera.position.z = getResponsiveCameraZ(width);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
  });

  // Subtle scroll-linked parallax drift as user explores portfolio sections
  let scrollProgress = 0;
  function updateScrollProgress() {
    const maxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );
    scrollProgress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  // Animation Loop
  const clock = new THREE.Clock();
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let baseRotX = 0.25;
  let baseRotY = 0.35;
  let smoothScroll = 0;
  let frameCount = 0;

  // Initial spark placement before first frame
  updateSparks(0.016, 0);

  function animate() {
    requestAnimationFrame(animate);

    const rawDelta = clock.getDelta();
    const delta = Math.min(rawDelta, 0.05);
    const elapsed = clock.elapsedTime;
    const motionScale = reducedMotionQuery.matches ? 0.15 : 1.0;

    // Autonomous sculpted drift
    baseRotX += 0.11 * delta * motionScale;
    baseRotY += 0.17 * delta * motionScale;

    // Smooth inertia damping toward mouse/touch coordinates and scroll position
    pointer.currentX += (pointer.targetX - pointer.currentX) * 0.055;
    pointer.currentY += (pointer.targetY - pointer.currentY) * 0.055;
    smoothScroll += (scrollProgress - smoothScroll) * 0.06;

    knotGroup.rotation.x = baseRotX - pointer.currentY * 0.55 + smoothScroll * 0.45 * motionScale;
    knotGroup.rotation.y = baseRotY + pointer.currentX * 0.65 + smoothScroll * 0.6 * motionScale;
    knotGroup.rotation.z = Math.sin(elapsed * 0.25) * 0.08 * motionScale;

    // Subtle parallax shift on key light & halo
    keyLight.position.x = 18 + pointer.currentX * 10;
    keyLight.position.y = 16 + pointer.currentY * 8;
    atmosphericHalo.position.x = pointer.currentX * 3.5;
    atmosphericHalo.position.y = pointer.currentY * 2.5;

    updateSparks(delta * motionScale, elapsed);

    renderer.render(scene, camera);
    frameCount += 1;
  }

  animate();

  // Lightweight inspection handle for verification
  const sceneStatusHandle = {
    getStatus: function () {
      return {
        threeRevision: THREE.REVISION,
        sparkCount: sparksMesh.count,
        geometryParams: {
          radius: RADIUS,
          tube: TUBE,
          tubularSegments: TUBULAR_SEGMENTS,
          radialSegments: RADIAL_SEGMENTS,
        },
        rotation: {
          x: Number(knotGroup.rotation.x.toFixed(4)),
          y: Number(knotGroup.rotation.y.toFixed(4)),
          z: Number(knotGroup.rotation.z.toFixed(4)),
        },
        pointer: {
          targetX: Number(pointer.targetX.toFixed(4)),
          targetY: Number(pointer.targetY.toFixed(4)),
          currentX: Number(pointer.currentX.toFixed(4)),
          currentY: Number(pointer.currentY.toFixed(4)),
        },
        cameraZ: camera.position.z,
        frameCount: frameCount,
      };
    },
  };
  window.__PORTFOLIO_SCENE__ = sceneStatusHandle;
})();
