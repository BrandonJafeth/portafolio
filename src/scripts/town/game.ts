import {
  AmbientLight,
  Color,
  DirectionalLight,
  HemisphereLight,
  MathUtils,
  PerspectiveCamera,
  Plane,
  Raycaster,
  Scene,
  SpotLight,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { route, turn, type Point } from '@/lib/town';
import { buildTown, ISLAND } from './build';

interface Options {
  canvas: HTMLCanvasElement;
  sites: { slug: string; image: string }[];
  /** Movimiento reducido: nada se mueve solo y la cámara y el pickup saltan a su lugar */
  calm: boolean;
  onOnline(index: number, count: number): void;
  onWin(seconds: number): void;
  onTime(seconds: number): void;
  onGarrobo(): void;
  /** Tocaron el guanacaste tres veces */
  onTree(): void;
  onPick(index: number): void;
}
export type Game = Awaited<ReturnType<typeof createGame>>;

const { damp, lerp, clamp } = MathUtils;
const HOME = { x: 0, y: 0.7, z: 0.1, dist: 23.4 };
const PITCH = 0.68;
const YAW = 0.13;
const MAX_SPEED = 3.7;
const SUNNY = new Color('#fff0d2');

export async function createGame(o: Options) {
  const renderer = new WebGLRenderer({ canvas: o.canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  // Leer el registro de cada shader obliga a esperar a la GPU: solo sirve al desarrollar
  renderer.debug.checkShaderErrors = import.meta.env.DEV;

  const loader = new TextureLoader();
  const textures = await Promise.all(o.sites.map(({ image }) => loader.loadAsync(image)));
  for (const texture of textures) {
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  }
  const town = buildTown(o.sites.map(({ slug }, i) => ({ slug, texture: textures[i] })));
  const { shops, truck, body, wheels, cones, garrobo, crown, flock, birds, poof } = town;

  const scene = new Scene();
  scene.add(town.root);
  const sky = new HemisphereLight('#a9cfc0', '#26352e', 1.15);
  const fill = new AmbientLight('#8fb5a6', 0.35);
  const sun = new DirectionalLight('#d5e6ff', 2);
  sun.position.set(-6, 10, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 26 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  const beam = new SpotLight('#ffe3b0', 16, 4.5, 0.5, 0.7, 1.6);
  beam.position.set(0, 0.3, 0.45);
  beam.target.position.set(0, 0, 2.4);
  truck.add(beam, beam.target);
  scene.add(sky, fill, sun);

  const camera = new PerspectiveCamera(28, 1.25, 1, 60);

  // ——— Estado ———
  const car = { x: 0, z: 1.6, heading: Math.PI / 2, speed: 0 };
  let path: Point[] = [];
  let focus = -1;
  let playing = false;
  let started = false;
  let seconds = 0;
  let day = 0;
  let dayGoal = 0;
  let clock = 0;
  let runaway = 0;
  let tilt = { x: 0, y: 0 };
  let orbit = 0;
  let orbitGoal = 0;
  let scroll = 0;
  let awakeUntil = 0;
  let treeTaps = 0;
  let lookYaw = YAW;
  let lookPitch = PITCH;
  const keys = new Set<string>();
  const view = { ...HOME };

  function resize() {
    const { clientWidth: w, clientHeight: h } = o.canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    wake();
  }

  /** Lugar al que quiere ir el pickup, ya sea por teclas, por toque o por ruta. */
  function wish(): { x: number; z: number; far: number } | null {
    const kx = Number(keys.has('right')) - Number(keys.has('left'));
    const kz = Number(keys.has('down')) - Number(keys.has('up'));
    if (kx || kz) {
      path = [];
      // Las teclas mandan según la pantalla, no según hacia dónde mira el pickup
      const angle = YAW + orbit;
      return { x: kx * Math.cos(angle) + kz * Math.sin(angle), z: kz * Math.cos(angle) - kx * Math.sin(angle), far: 9 };
    }
    while (path.length) {
      const dx = path[0].x - car.x;
      const dz = path[0].z - car.z;
      const d = Math.hypot(dx, dz);
      if (d > (path.length > 1 ? 0.42 : 0.16)) return { x: dx, z: dz, far: d + (path.length - 1) * 0.3 };
      path.shift();
    }
    return null;
  }

  function drive(dt: number) {
    const go = wish();
    let steer = 0;
    if (go) {
      if (playing) started = true;
      const off = turn(car.heading, Math.atan2(go.x, go.z));
      steer = clamp(off, -1, 1);
      car.heading += clamp(off, -5.2 * dt, 5.2 * dt);
      const top = Math.min(playing ? MAX_SPEED : 2.1, 0.5 + go.far * 2.4) * Math.max(0.22, Math.cos(off));
      car.speed = damp(car.speed, top, 5, dt);
    } else car.speed = damp(car.speed, 0, 7, dt);
    if (Math.abs(car.speed) < 0.01) car.speed = 0;

    car.x += Math.sin(car.heading) * car.speed * dt;
    car.z += Math.cos(car.heading) * car.speed * dt;

    // Choques: círculos alrededor de los negocios y del árbol; el borde de la isla frena
    for (const { x, z, r } of [...shops.map((s) => ({ ...s.position, r: s.radius })), { x: 0, z: 0, r: 0.55 }]) {
      const dx = car.x - x;
      const dz = car.z - z;
      const d = Math.hypot(dx, dz) || 1;
      if (d < r) {
        car.x = x + (dx / d) * r;
        car.z = z + (dz / d) * r;
        car.speed *= 0.9;
        // Contra una pared la ruta de un toque no llega nunca: se suelta
        if (path.length === 1) path = [];
      }
    }
    car.x = clamp(car.x, -ISLAND.x + 0.5, ISLAND.x - 0.5);
    car.z = clamp(car.z, -ISLAND.z + 0.5, ISLAND.z - 0.5);

    truck.position.set(car.x, Math.sin(clock * 31) * 0.003 * car.speed, car.z);
    truck.rotation.y = car.heading;
    body.rotation.z = damp(body.rotation.z, steer * car.speed * 0.035, 8, dt);
    for (const wheel of wheels) wheel.rotation.x += (car.speed * dt) / 0.11;
  }

  function hitCones(dt: number) {
    for (const cone of cones) {
      const { group } = cone;
      const dx = group.position.x - car.x;
      const dz = group.position.z - car.z;
      if (car.speed > 0.5 && Math.hypot(dx, dz) < 0.42 && group.position.y < 0.2) {
        const d = Math.hypot(dx, dz) || 1;
        cone.vx = (dx / d) * car.speed * 0.8;
        cone.vz = (dz / d) * car.speed * 0.8;
        cone.vy = 1.7;
        cone.spin = 9;
        cone.down = true;
      }
      if (!cone.vx && !cone.vz && !cone.vy) continue;
      cone.vy -= 9 * dt;
      group.position.x = clamp(group.position.x + cone.vx * dt, -ISLAND.x + 0.2, ISLAND.x - 0.2);
      group.position.z = clamp(group.position.z + cone.vz * dt, -ISLAND.z + 0.2, ISLAND.z - 0.2);
      group.position.y += cone.vy * dt;
      group.rotation.x += cone.spin * dt;
      if (group.position.y <= 0.08 && cone.vy < 0) {
        group.position.y = 0.08;
        cone.vx = cone.vy = cone.vz = cone.spin = 0;
        group.rotation.x = Math.PI / 2;
      }
    }
  }

  function burst({ x, z }: Point) {
    if (o.calm) return;
    for (const p of poof) {
      const angle = Math.random() * Math.PI * 2;
      p.bit.position.set(x, 0.5, z);
      p.vx = Math.cos(angle) * (0.6 + Math.random());
      p.vz = Math.sin(angle) * (0.6 + Math.random());
      p.vy = 2.4 + Math.random() * 1.6;
      p.life = 1.2;
      p.bit.visible = true;
    }
  }

  function connect() {
    if (!playing) return;
    shops.forEach((shop, i) => {
      if (shop.online || Math.hypot(car.x - shop.stop.x, car.z - shop.stop.z) > 0.62) return;
      shop.online = true;
      burst(shop.stop);
      const count = shops.filter((s) => s.online).length;
      o.onOnline(i, count);
      if (count === shops.length) {
        playing = started = false;
        keys.clear();
        path = [];
        o.onWin(seconds);
      }
    });
  }

  function dress(dt: number) {
    const snap = o.calm ? 60 : 1;
    day = damp(day, dayGoal, 1.6 * snap, dt);
    const lit = shops.reduce((sum, s) => sum + s.power, 0) / shops.length;
    // De noche manda la luna; sin negocios en línea el pueblo queda casi a oscuras
    sky.intensity = lerp(lerp(0.55, 1.15, lit), 2.3, day);
    fill.intensity = lerp(0.35, 0.8, day);
    sun.intensity = lerp(lerp(1.1, 2, lit), 3.6, day);
    sun.color.set('#d5e6ff').lerp(SUNNY, day);
    beam.intensity = lerp(16, 0, day);
    for (const shop of shops) {
      shop.power = damp(shop.power, shop.online ? 1 : 0, (shop.online ? 7 : 4) * snap, dt);
      shop.screen.color.setScalar(lerp(0.035, 1, shop.power));
      shop.glow.emissiveIntensity = shop.power * lerp(1.1, 0.35, day);
      shop.light.intensity = shop.power * lerp(3.4, 0.4, day);
      const waiting = playing && !shop.online ? 1 : 0;
      shop.pad.material.opacity = damp(shop.pad.material.opacity, waiting, 8, dt);
      shop.beacon.material.opacity = shop.pad.material.opacity;
      shop.beacon.position.y = 1.05 + (o.calm ? 0 : Math.sin(clock * 3.4) * 0.09);
      shop.beacon.rotation.y = o.calm ? 0 : clock * 1.6;
    }
    for (const p of poof) {
      if (p.life <= 0) continue;
      p.life -= dt;
      p.vy -= 6 * dt;
      p.bit.position.x += p.vx * dt;
      p.bit.position.y += p.vy * dt;
      p.bit.position.z += p.vz * dt;
      p.bit.rotation.set(p.life * 7, p.life * 9, 0);
      p.bit.visible = p.life > 0 && p.bit.position.y > 0;
    }
    if (!o.calm) {
      crown.rotation.y = Math.sin(clock * 0.5) * 0.035;
      crown.rotation.z = Math.sin(clock * 0.7) * 0.012;
    }

    // Garrobo: corre hasta el otro extremo y se queda ahí
    if (runaway > 0) {
      runaway = Math.max(0, runaway - dt / (o.calm ? 0.01 : 1.5));
      const t = 1 - runaway;
      garrobo.position.x = lerp(0.62, -1.55, t);
      garrobo.position.z = 3.95 + Math.sin(t * Math.PI * 5) * 0.08;
      garrobo.rotation.y = -Math.PI / 2 + Math.sin(t * 60) * 0.18;
    }

    flock.visible = day > 0.05;
    birds.forEach(({ bird, wings, phase }) => {
      const a = clock * 0.55 - phase * 0.45;
      bird.position.set(Math.cos(a) * 4.6, 3 + Math.sin(a * 2 + phase) * 0.35 + (1 - day) * 5, Math.sin(a) * 2.9);
      bird.rotation.y = -a;
      wings[0].rotation.z = Math.sin(clock * 9 + phase * 5) * 0.7;
      wings[1].rotation.z = -wings[0].rotation.z;
    });
  }

  function look(dt: number) {
    const rate = o.calm ? 200 : 3.2;
    const shop = playing ? undefined : shops[focus];
    // Al elegir un negocio la cámara se acerca hasta que la captura se lee
    const goal = shop ? { x: shop.position.x * 0.86, y: 1.15, z: shop.position.z * 0.9, dist: 12.2 } : HOME;
    view.x = damp(view.x, goal.x, rate, dt);
    view.y = damp(view.y, goal.y, rate, dt);
    view.z = damp(view.z, goal.z, rate, dt);
    view.dist = damp(view.dist, goal.dist, rate, dt);
    orbit = damp(orbit, playing ? 0 : orbitGoal, o.calm ? 200 : 6, dt);
    // A los de atrás se les ve desde el centro: de frente los tapa el negocio que tienen delante
    const facing = shop ? shop.group.rotation.y * (shop.position.z < 0 ? 3 : 0.9) : YAW;
    lookYaw = damp(lookYaw, facing, rate, dt);
    const yaw = lookYaw + orbit + tilt.x * 0.09 - scroll * 0.35;
    lookPitch = damp(lookPitch, shop ? 0.42 : PITCH, rate, dt);
    const pitch = lookPitch - tilt.y * 0.05 + scroll * 0.22;
    camera.position.set(view.x + Math.sin(yaw) * Math.cos(pitch) * view.dist, view.y + Math.sin(pitch) * view.dist, view.z + Math.cos(yaw) * Math.cos(pitch) * view.dist);
    camera.lookAt(view.x, view.y, view.z);
  }

  // ——— Reloj: solo dibuja cuando se ve y hay algo que mover ———
  let frame = 0;
  let last = 0;
  let visible = false;
  const busy = () => playing || path.length > 0 || car.speed > 0 || dayGoal > 0 || runaway > 0 || performance.now() < awakeUntil;
  function tick(now: number) {
    frame = 0;
    const dt = Math.min((now - last) / 1000 || 0.016, 0.05);
    last = now;
    clock += dt;
    if (started) {
      seconds += dt;
      o.onTime(seconds);
    }
    drive(dt);
    hitCones(dt);
    connect();
    dress(dt);
    look(dt);
    renderer.render(scene, camera);
    if (visible && busy()) frame = requestAnimationFrame(tick);
  }
  function wake(ms = 1800) {
    awakeUntil = Math.max(awakeUntil, performance.now() + ms);
    if (!frame && visible) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  // ——— Entradas ———
  const ray = new Raycaster();
  const floor = new Plane(new Vector3(0, 1, 0), 0);
  function pick(clientX: number, clientY: number) {
    const rect = o.canvas.getBoundingClientRect();
    ray.setFromCamera(new Vector2(((clientX - rect.left) / rect.width) * 2 - 1, 1 - ((clientY - rect.top) / rect.height) * 2), camera);
    if (runaway === 0 && ray.intersectObject(garrobo).length) return { kind: 'garrobo' as const };
    if (ray.intersectObject(town.tree).length) return { kind: 'tree' as const };
    const index = shops.findIndex((shop) => ray.intersectObject(shop.group).length);
    if (index >= 0) return { kind: 'shop' as const, index };
    const point = ray.ray.intersectPlane(floor, new Vector3());
    if (point && Math.abs(point.x) < ISLAND.x && Math.abs(point.z) < ISLAND.z) return { kind: 'ground' as const, point };
    return null;
  }

  function visit(index: number) {
    focus = index;
    const { stop } = shops[index];
    if (o.calm) {
      Object.assign(car, stop);
      path = [];
    } else path = route(car, stop);
    wake();
  }

  function reset() {
    Object.assign(car, { x: 0, z: 1.6, heading: Math.PI / 2, speed: 0 });
    path = [];
    keys.clear();
    for (const cone of cones) {
      cone.group.position.set(cone.home.x, 0, cone.home.z);
      cone.group.rotation.set(0, 0, 0);
      cone.vx = cone.vy = cone.vz = cone.spin = 0;
    }
  }

  const observer = new ResizeObserver(resize);
  observer.observe(o.canvas);
  resize();
  // Primero se ubica la cámara; los shaders se compilan en paralelo y las imágenes suben de una en una, sin trabar la página
  dress(0);
  look(1);
  for (const texture of textures) {
    renderer.initTexture(texture);
    await new Promise((done) => setTimeout(done));
  }
  await renderer.compileAsync(scene, camera);
  visible = true;
  tick(performance.now());

  return {
    visit,
    /** Vista general, sin negocio elegido */
    overview() {
      focus = -1;
      wake();
    },
    start() {
      reset();
      playing = true;
      started = false;
      seconds = 0;
      focus = -1;
      orbitGoal = 0;
      for (const shop of shops) shop.online = false;
      wake();
    },
    stop() {
      playing = started = false;
      keys.clear();
      path = [];
      for (const shop of shops) shop.online = true;
      wake();
    },
    key(name: string, down: boolean) {
      if (down) keys.add(name);
      else keys.delete(name);
      wake();
    },
    tap(clientX: number, clientY: number) {
      const hit = pick(clientX, clientY);
      if (!hit) return;
      if (hit.kind === 'garrobo') {
        runaway = 1;
        o.onGarrobo();
      } else if (hit.kind === 'tree') {
        if (++treeTaps % 3 === 0) o.onTree();
      } else if (hit.kind === 'shop') {
        if (playing) path = route(car, shops[hit.index].stop);
        else o.onPick(hit.index);
      } else if (playing) path = [{ x: hit.point.x, z: hit.point.z }];
      wake();
    },
    hover: (clientX: number, clientY: number) => pick(clientX, clientY)?.kind,
    tilt(x: number, y: number) {
      tilt = { x, y };
      // El paralaje va directo a la cámara; un cuadro basta
      wake(60);
    },
    orbit(delta: number) {
      orbitGoal = clamp(orbitGoal + delta, -0.75, 0.75);
      wake(700);
    },
    scroll(value: number) {
      scroll = value;
      wake(60);
    },
    sunrise() {
      dayGoal = dayGoal ? 0 : 1;
      wake(4000);
    },
    show(on: boolean) {
      visible = on;
      if (on) wake(100);
      else keys.clear();
    },
    get playing() {
      return playing;
    },
    get driving() {
      return path.length > 0;
    },
  };
}
