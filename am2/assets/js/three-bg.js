/* ============================================
   THREE.JS 3D BACKGROUND
   Particle field + floating geometric shapes
   + mouse-reactive parallax
   ============================================ */

(function () {
  "use strict";

  if (typeof THREE === "undefined") return;

  const canvas = document.getElementById("bg-canvas");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 30;

  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance"
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  /* ---------- PARTICLE FIELD ---------- */
  const PARTICLE_COUNT = window.innerWidth < 768 ? 700 : 1600;
  const particlesGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const colorChoices = [
    new THREE.Color(0x00f5ff),
    new THREE.Color(0x8b5cf6),
    new THREE.Color(0xff4d8d)
  ];
  const colors = new Float32Array(PARTICLE_COUNT * 3);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 90;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 90;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 90;

    const c = colorChoices[Math.floor(Math.random() * colorChoices.length)];
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  particlesGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  particlesGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const particlesMat = new THREE.PointsMaterial({
    size: 0.16,
    vertexColors: true,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const particles = new THREE.Points(particlesGeo, particlesMat);
  scene.add(particles);

  /* ---------- FLOATING GEOMETRIC OBJECTS ---------- */
  const shapes = [];
  const geometries = [
    new THREE.IcosahedronGeometry(2.2, 0),
    new THREE.OctahedronGeometry(2, 0),
    new THREE.TorusGeometry(1.6, 0.5, 16, 60),
    new THREE.TetrahedronGeometry(2.4, 0)
  ];
  const shapeColors = [0x00f5ff, 0x8b5cf6, 0xff4d8d, 0x00f5ff];

  const shapeCount = window.innerWidth < 768 ? 4 : 7;
  for (let i = 0; i < shapeCount; i++) {
    const geo = geometries[i % geometries.length];
    const mat = new THREE.MeshBasicMaterial({
      color: shapeColors[i % shapeColors.length],
      wireframe: true,
      transparent: true,
      opacity: 0.35
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(
      (Math.random() - 0.5) * 50,
      (Math.random() - 0.5) * 50,
      (Math.random() - 0.5) * 30 - 10
    );
    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    mesh.userData.rotSpeedX = (Math.random() - 0.5) * 0.004;
    mesh.userData.rotSpeedY = (Math.random() - 0.5) * 0.004;
    mesh.userData.floatOffset = Math.random() * Math.PI * 2;
    mesh.userData.baseY = mesh.position.y;
    scene.add(mesh);
    shapes.push(mesh);
  }

  /* ---------- LIGHTS (subtle, for depth) ---------- */
  const ambient = new THREE.AmbientLight(0xffffff, 0.4);
  scene.add(ambient);

  /* ---------- MOUSE PARALLAX ---------- */
  let mouseX = 0, mouseY = 0;
  let targetRotX = 0, targetRotY = 0;

  window.addEventListener("mousemove", (e) => {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  }, { passive: true });

  /* ---------- RESIZE ---------- */
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  /* ---------- ANIMATE ---------- */
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    if (!reduceMotion) {
      particles.rotation.y = t * 0.015;
      particles.rotation.x = t * 0.008;

      shapes.forEach((mesh) => {
        mesh.rotation.x += mesh.userData.rotSpeedX;
        mesh.rotation.y += mesh.userData.rotSpeedY;
        mesh.position.y = mesh.userData.baseY + Math.sin(t * 0.4 + mesh.userData.floatOffset) * 1.5;
      });

      targetRotX += (mouseY * 0.15 - targetRotX) * 0.04;
      targetRotY += (mouseX * 0.15 - targetRotY) * 0.04;
      scene.rotation.x = targetRotX * 0.3;
      scene.rotation.y = targetRotY * 0.3;

      camera.position.x += (mouseX * 2 - camera.position.x) * 0.02;
      camera.position.y += (mouseY * 2 - camera.position.y) * 0.02;
      camera.lookAt(0, 0, 0);
    }

    renderer.render(scene, camera);
  }

  animate();

  /* expose for potential cleanup / debug */
  window.__heroScene = { scene, camera, renderer };
})();
