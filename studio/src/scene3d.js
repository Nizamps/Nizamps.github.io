import * as THREE from 'three';

/**
 * Refined Three.js 3D Studio Stage.
 * Keeps content 100% crisp and legible: a sleek 3D cinema showcase rig sits
 * cleanly in the hero stage and smoothly clears out on scroll, leaving a calm,
 * dark architectural 3D grid and subtle atmospheric depth behind the content.
 */
export function init3DStage() {
  const canvas = document.getElementById('webgl-stage');
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch {
    return null;
  }

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x06070c, 0.068);

  const camera = new THREE.PerspectiveCamera(
    42,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 0.25, 9.6);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  // ---------- Restrained Studio Lighting ----------
  const ambientLight = new THREE.AmbientLight(0x8fa8ff, 0.42);
  scene.add(ambientLight);

  const keyLight = new THREE.PointLight(0xff4d6d, 18, 28, 1.6);
  keyLight.position.set(4.8, 3.0, 5.8);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0x00e5ff, 18, 28, 1.6);
  rimLight.position.set(-4.5, -1.6, 4.5);
  scene.add(rimLight);

  // ---------- Subtle Architectural Horizon Grid ----------
  const gridGroup = new THREE.Group();
  const floorGrid = new THREE.GridHelper(80, 52, 0x1e2b4d, 0x101629);
  floorGrid.position.y = -3.35;
  floorGrid.material.transparent = true;
  floorGrid.material.opacity = 0.22;
  gridGroup.add(floorGrid);
  scene.add(gridGroup);

  // ---------- Clean Hero 3D Cinema Sculpture (Right Column Only) ----------
  const heroRig = new THREE.Group();
  heroRig.position.set(2.4, 0.05, 0.6);
  scene.add(heroRig);

  const texLoader = new THREE.TextureLoader();

  function createFrameSlab(w, h, posterUrl, rimColor, dimOpacity = 1) {
    const group = new THREE.Group();

    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, 0.09),
      new THREE.MeshPhysicalMaterial({
        color: 0x0b0d14,
        metalness: 0.85,
        roughness: 0.22,
        clearcoat: 1.0,
        clearcoatRoughness: 0.12
      })
    );
    group.add(chassis);

    const tex = texLoader.load(posterUrl);
    tex.colorSpace = THREE.SRGBColorSpace;
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(w * 0.93, h * 0.93),
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: dimOpacity < 1,
        opacity: dimOpacity
      })
    );
    screen.position.z = 0.05;
    group.add(screen);

    const edge = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.025, h + 0.025, 0.1)),
      new THREE.LineBasicMaterial({
        color: rimColor,
        transparent: true,
        opacity: 0.55
      })
    );
    group.add(edge);

    return group;
  }

  // Primary vertical reel slab + subtle recessed side depth planes
  const mainSlab = createFrameSlab(2.1, 3.73, 'media/gta6-clip-hostage.jpg', 0x00e5ff, 0.96);
  mainSlab.position.set(0, 0, 0.35);
  heroRig.add(mainSlab);

  const backLeftSlab = createFrameSlab(1.25, 2.22, 'media/stick3d-dancing-plague.jpg', 0xf59e0b, 0.72);
  backLeftSlab.position.set(-1.55, 0.3, -0.85);
  backLeftSlab.rotation.y = 0.3;
  heroRig.add(backLeftSlab);

  const backRightSlab = createFrameSlab(2.1, 1.18, 'media/film-20000-years.jpg', 0xff4d6d, 0.72);
  backRightSlab.position.set(1.5, -0.75, -0.95);
  backRightSlab.rotation.y = -0.32;
  heroRig.add(backRightSlab);

  // Single refined studio halo ring
  const haloRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.55, 0.014, 14, 96),
    new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      emissive: 0x00e5ff,
      emissiveIntensity: 0.35,
      metalness: 0.9,
      roughness: 0.2,
      transparent: true,
      opacity: 0.55
    })
  );
  haloRing.rotation.x = 1.22;
  haloRing.rotation.y = 0.2;
  heroRig.add(haloRing);

  // ---------- Subtle Distant Studio Particles ----------
  const particleCount = 320;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 34;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 16;
    pPos[i * 3 + 2] = 2 - Math.random() * 34;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));

  const pMat = new THREE.PointsMaterial({
    size: 0.045,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // ---------- Responsive Layout & Pointer Parallax ----------
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  function handleResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);

    if (w < 960) {
      heroRig.visible = false;
    } else {
      heroRig.position.set(2.4, 0.05, 0.6);
      heroRig.scale.setScalar(1);
    }
  }
  handleResize();
  window.addEventListener('resize', handleResize);

  window.addEventListener('pointermove', (e) => {
    pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    pointer.ty = -(e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  // ---------- Render Loop ----------
  const clock = new THREE.Clock();
  let rafId = 0;

  function animate() {
    rafId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;

    const scrollFrac = Math.min(
      1,
      Math.max(0, window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight))
    );

    // Subtle camera drift along Z-depth; never erratic
    const targetZ = 9.6 - scrollFrac * 14.0;
    const targetX = pointer.x * 0.38;
    const targetY = 0.25 - scrollFrac * 0.4 + pointer.y * 0.22;

    camera.position.x += (targetX - camera.position.x) * 0.05;
    camera.position.y += (targetY - camera.position.y) * 0.05;
    camera.position.z += (targetZ - camera.position.z) * 0.05;
    camera.lookAt(pointer.x * 0.2, pointer.y * 0.12, camera.position.z - 9.0);

    // Hero 3D rig stays strictly in Hero viewport & clears out cleanly when scrolling
    const isDesktop = window.innerWidth >= 960;
    const heroFade = Math.max(0, 1 - window.scrollY / 420);
    heroRig.visible = isDesktop && heroFade > 0.02;

    if (heroRig.visible) {
      heroRig.position.z = 0.6 + (1 - heroFade) * 14;
      heroRig.position.y = 0.05 + (1 - heroFade) * 2.8;
      heroRig.rotation.y = pointer.x * 0.18 + Math.sin(t * 0.4) * 0.05;
      heroRig.rotation.x = pointer.y * 0.1 + Math.cos(t * 0.32) * 0.03;

      mainSlab.position.y = Math.sin(t * 1.0) * 0.06;
      backLeftSlab.position.y = 0.3 + Math.cos(t * 0.85) * 0.07;
      backRightSlab.position.y = -0.75 + Math.sin(t * 1.1 + 1.0) * 0.06;
      haloRing.rotation.z = t * 0.14;
    }

    particles.rotation.y = t * 0.01;
    gridGroup.position.z = (scrollFrac * 14) % 3;

    renderer.render(scene, camera);
  }
  animate();

  return {
    setSectionTheme(keyColor, rimColor) {
      keyLight.color.setHex(keyColor);
      rimLight.color.setHex(rimColor);
    },
    destroy() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    }
  };
}
