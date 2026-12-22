import {
  Box3,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { calm, gsap } from './motion';
import { reveal } from './secrets';

const { damp, clamp } = MathUtils;

/** El monograma extruido desde el mismo trazo del logo. Se gira arrastrando; con cinco toques se desarma. */
export function mountMark(host: HTMLElement) {
  const canvas = host.querySelector('canvas')!;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  const svg = host.querySelector('svg')!.outerHTML;
  const face = new MeshStandardMaterial({ color: '#8cd6af', roughness: 0.42, metalness: 0.05 });
  const side = new MeshStandardMaterial({ color: '#2f6b4f', roughness: 0.6 });
  const mark = new Group();
  const letters = new SVGLoader().parse(svg).paths.flatMap((path) =>
    path.toShapes().map((shape) => {
      const geometry = new ExtrudeGeometry(shape, { depth: 120, bevelThickness: 9, bevelSize: 6, bevelSegments: 4, curveSegments: 10 });
      const center = new Box3().setFromBufferAttribute(geometry.attributes.position as never).getCenter(new Vector3());
      geometry.translate(-center.x, -center.y, -center.z);
      const mesh = new Mesh(geometry, [face, side]);
      mesh.position.set(center.x - 890, center.y - 465, 0);
      mark.add(mesh);
      return mesh;
    }),
  );
  mark.scale.set(0.01, -0.01, 0.01);
  const homes = letters.map((mesh) => mesh.position.clone());

  const scene = new Scene();
  const rig = new Group();
  rig.add(mark);
  const key = new DirectionalLight('#ffffff', 3);
  key.position.set(-5, 6, 8);
  const rim = new DirectionalLight('#ffd9a6', 1.6);
  rim.position.set(7, -2, 3);
  scene.add(rig, key, rim, new HemisphereLight('#dff3e8', '#1f4a36', 1.3));
  const camera = new PerspectiveCamera(30, 1.4, 1, 60);
  camera.position.z = 17.5;

  const REST = { x: 0.24, y: -0.5 };
  const pose = { x: REST.x, y: REST.y, vy: 0 };
  let drag: { x: number; y: number; moved: boolean } | undefined;
  let taps = 0;
  let apart: gsap.core.Timeline | undefined;
  let visible = false;
  let frame = 0;
  let last = 0;
  let scrolled = 0;

  function draw(now: number) {
    frame = 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!drag) {
      // Al soltarlo sigue girando y vuelve de frente a la vuelta más cercana
      pose.y += pose.vy * dt;
      pose.vy = damp(pose.vy, 0, 1.8, dt);
      const full = Math.round((pose.y - REST.y) / (Math.PI * 2)) * Math.PI * 2;
      if (Math.abs(pose.vy) < 1.4) pose.y = damp(pose.y, REST.y + full + scrolled, 3, dt);
      pose.x = damp(pose.x, REST.x, 3, dt);
    }
    rig.rotation.set(pose.x, pose.y, 0);
    renderer.render(scene, camera);
    const settled = !drag && Math.abs(pose.vy) < 0.01 && Math.abs(pose.x - REST.x) < 0.001 && Math.abs(Math.sin((pose.y - REST.y - scrolled) / 2)) < 0.001;
    if (visible && (!settled || apart?.isActive())) wake();
  }
  function wake() {
    if (frame) return;
    if (performance.now() - last > 100) last = performance.now();
    frame = requestAnimationFrame(draw);
  }

  function breakApart() {
    if (apart?.isActive()) return;
    reveal('monograma');
    if (calm) return;
    // De frente, para que las piezas se separen dentro del cuadro
    pose.vy = 0;
    apart = gsap.timeline({ onUpdate: wake, onComplete: wake });
    letters.forEach((mesh, i) => {
      const away = (i - (letters.length - 1) / 2) * 130;
      apart!
        .to(mesh.position, { x: homes[i].x + away, y: homes[i].y + (i % 2 ? 80 : -80), z: 0, duration: 0.7, ease: 'expo.out' }, 0)
        .to(mesh.rotation, { x: i % 2 ? 4 : -4, y: Math.PI * 2, z: 1, duration: 1.5, ease: 'power2.out' }, 0)
        .to(mesh.position, { x: homes[i].x, y: homes[i].y, z: 0, duration: 0.9, ease: 'expo.inOut' }, 1.3)
        .to(mesh.rotation, { x: 0, y: Math.PI * 2, z: 0, duration: 0.9, ease: 'expo.inOut' }, 1.3)
        .set(mesh.rotation, { y: 0 });
    });
  }

  canvas.addEventListener('pointerdown', (event) => {
    drag = { x: event.clientX, y: event.clientY, moved: false };
    canvas.setPointerCapture(event.pointerId);
    wake();
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    pose.y += dx * 0.011;
    pose.x = clamp(pose.x + dy * 0.007, -0.8, 0.9);
    pose.vy = calm ? 0 : clamp(dx * 0.5, -11, 11);
    Object.assign(drag, { x: event.clientX, y: event.clientY });
    wake();
  });
  const release = () => {
    if (drag && !drag.moved) {
      pose.vy = calm ? 0 : 5.2;
      if (++taps % 5 === 0) breakApart();
    }
    drag = undefined;
    wake();
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    wake();
  }).observe(canvas);
  if (!calm)
    addEventListener(
      'scroll',
      () => {
        if (!visible) return;
        const box = canvas.getBoundingClientRect();
        scrolled = clamp((box.top + box.height / 2) / innerHeight - 0.5, -0.6, 0.6) * 1.5;
        wake();
      },
      { passive: true },
    );
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  }).observe(canvas);
  host.setAttribute('data-ready', '');
}
