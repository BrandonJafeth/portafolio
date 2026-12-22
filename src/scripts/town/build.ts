import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  Path,
  PlaneGeometry,
  PointLight,
  RingGeometry,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  TorusGeometry,
  type BufferGeometry as Geometry,
  type Texture,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ROAD, ring, nearest, type Point } from '@/lib/town';

/** Medidas en unidades de escena: el pickup mide cerca de 0.9. */
export const ISLAND = { x: 5.9, z: 4.7 };

const materials = new Map<string, MeshStandardMaterial>();
function paint(color: string, roughness = 0.82) {
  const key = color + roughness;
  if (!materials.has(key)) materials.set(key, new MeshStandardMaterial({ color, roughness }));
  return materials.get(key)!;
}
function add(parent: Object3D, geometry: Geometry, color: string | MeshStandardMaterial, x = 0, y = 0, z = 0) {
  const mesh = new Mesh(geometry, typeof color === 'string' ? paint(color) : color);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
/** Caja con cantos suaves, apoyada en y. */
const box = (parent: Object3D, w: number, h: number, d: number, color: string | MeshStandardMaterial, x = 0, y = 0, z = 0, r = 0.04) =>
  add(parent, new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), color, x, y + h / 2, z);
const pole = (parent: Object3D, r: number, h: number, color: string, x = 0, y = 0, z = 0) =>
  add(parent, new CylinderGeometry(r, r, h, 12), color, x, y + h / 2, z);

export interface Shop {
  group: Group;
  position: Point;
  /** Punto de la calle donde se estaciona el pickup */
  stop: Point;
  radius: number;
  screen: MeshBasicMaterial;
  glow: MeshStandardMaterial;
  light: PointLight;
  pad: Mesh<RingGeometry, MeshBasicMaterial>;
  beacon: Mesh<ConeGeometry, MeshBasicMaterial>;
  /** 0 apagado, 1 en línea */
  power: number;
  online: boolean;
}

const LOTS = [
  { x: -4, z: -3, yaw: 0.16 },
  { x: -4.05, z: 3.1, yaw: 0.12 },
  { x: 4, z: -3, yaw: -0.16 },
  { x: 4.05, z: 3.1, yaw: -0.12 },
];

type Dress = (group: Group, glow: MeshStandardMaterial) => { y: number; z: number };

/** Librería: toldo rojo, libros y lápices gigantes en el techo. */
const bookshop: Dress = (g, glow) => {
  box(g, 2.5, 1.15, 1.35, '#ddd8c9');
  for (let i = 0; i < 7; i++) {
    const strip = box(g, 0.35, 0.05, 0.5, i % 2 ? '#efe9da' : '#b23a2c', -1.05 + i * 0.35, 0.82, 0.86, 0.02);
    strip.rotation.x = 0.42;
  }
  box(g, 0.95, 0.55, 0.05, glow, -0.62, 0.16, 0.68, 0.02);
  box(g, 0.42, 0.72, 0.05, '#7c2a20', 0.35, 0, 0.68, 0.02);
  box(g, 0.42, 0.5, 0.05, glow, 0.9, 0.2, 0.68, 0.02);
  // Libros acostados junto a la tienda y lápices parados
  ['#c9503f', '#e2b04a', '#4c8f73'].forEach((color, i) => {
    const book = box(g, 0.62 - i * 0.05, 0.13, 0.44, color, -1.02, 1.15 + i * 0.13, -0.3, 0.02);
    book.rotation.y = [0.1, -0.22, 0.3][i];
  });
  [
    ['#e2b04a', 1.5, 0.62, -0.1],
    ['#c9503f', 1.62, 0.4, 0.1],
  ].forEach(([color, x, z, lean]) => {
    const pencil = new Group();
    pencil.position.set(x as number, 0, z as number);
    pencil.rotation.z = lean as number;
    pole(pencil, 0.075, 0.85, color as string);
    add(pencil, new ConeGeometry(0.075, 0.18, 12), '#ecd9b4', 0, 0.94);
    add(pencil, new ConeGeometry(0.028, 0.07, 8), '#1b1f1d', 0, 1);
    g.add(pencil);
  });
  return { y: 1.2, z: -0.05 };
};

/** Caja para eventos: toldo de feria con mostrador y una cámara de fotos. */
const booth: Dress = (g, glow) => {
  for (const x of [-1.15, 1.15]) for (const z of [-0.5, 0.5]) pole(g, 0.035, 0.75, '#8c9690', x, 0, z);
  box(g, 2.2, 0.42, 0.4, '#2f6b4f', 0, 0, 0.45);
  box(g, 2.3, 0.05, 0.5, '#d9ded4', 0, 0.42, 0.45, 0.02);
  // Caja registradora
  box(g, 0.34, 0.12, 0.26, '#343b37', 0.55, 0.47, 0.45, 0.02);
  const display = box(g, 0.3, 0.2, 0.03, glow, 0.55, 0.57, 0.38, 0.01);
  display.rotation.x = -0.3;
  // Cámara en su trípode
  const camera = new Group();
  camera.position.set(1.42, 0, 0.62);
  camera.rotation.y = -0.4;
  for (let i = 0; i < 3; i++) {
    const leg = pole(camera, 0.02, 0.62, '#59635d', Math.sin(i * 2.1) * 0.12, 0, Math.cos(i * 2.1) * 0.12);
    leg.rotation.set(-Math.cos(i * 2.1) * 0.35, 0, Math.sin(i * 2.1) * 0.35);
  }
  box(camera, 0.38, 0.25, 0.2, '#4a5450', 0, 0.58, 0);
  box(camera, 0.14, 0.07, 0.12, '#4a5450', 0, 0.82, 0, 0.02);
  const lens = add(camera, new CylinderGeometry(0.085, 0.095, 0.16, 18), '#c3cbc5', 0, 0.7, 0.16);
  lens.rotation.x = Math.PI / 2;
  g.add(camera);
  box(g, 2.6, 0.08, 1.25, '#8cd6af', 0, 0.75, 0, 0.03);
  return { y: 0.82, z: -0.1 };
};

/** Consultorio: casa de dos aguas, matas y una banca. */
const clinic: Dress = (g, glow) => {
  box(g, 2.3, 1.05, 1.35, '#cfd6cc');
  const roof = new Shape([[-1.32, 0], [1.32, 0], [0, 0.62]].map(([x, y]) => ({ x, y }) as never));
  const gable = add(g, new ExtrudeGeometry(roof, { depth: 1.5, bevelEnabled: false }), '#7a5c9c', 0, 1.05, -0.8);
  gable.receiveShadow = false;
  box(g, 0.44, 0.75, 0.05, '#5a4377', 0, 0, 0.68, 0.02);
  for (const x of [-0.7, 0.7]) {
    box(g, 0.48, 0.42, 0.05, glow, x, 0.36, 0.68, 0.02);
    box(g, 0.6, 0.12, 0.16, '#a9805a', x, 0.2, 0.76, 0.02);
    for (let i = 0; i < 3; i++) add(g, new IcosahedronGeometry(0.09, 0), '#5fae86', x - 0.18 + i * 0.18, 0.37, 0.77);
  }
  // Banca
  box(g, 0.7, 0.05, 0.22, '#a9805a', -1.5, 0.2, 0.55, 0.02);
  for (const x of [-1.76, -1.24]) box(g, 0.05, 0.2, 0.2, '#59635d', x, 0, 0.55, 0.01);
  return { y: 1.32, z: 0.1 };
};

/** Carrera: arco de meta, banderines y piso a cuadros. */
const race: Dress = (g, glow) => {
  for (const x of [-1.42, 1.42]) {
    box(g, 0.26, 0.95, 0.3, '#d97a35', x, 0, -0.05);
    box(g, 0.36, 0.12, 0.42, '#343b37', x, 0, -0.05);
    box(g, 0.07, 0.5, 0.02, glow, x, 0.3, 0.11, 0.01);
  }
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 2; j++) box(g, 0.2, 0.02, 0.2, (i + j) % 2 ? '#eef0ea' : '#1b1f1d', -1.1 + i * 0.2, 0, 0.12 + j * 0.2, 0.005).castShadow = false;
  // Podio
  ([
    [0, 0.34, '#e2b04a'],
    [-0.36, 0.24, '#c3cbc5'],
    [0.36, 0.16, '#b0764a'],
  ] as const).forEach(([x, h, color]) => box(g, 0.34, h, 0.3, color, x, 0, 0.85, 0.02));
  return { y: 0.8, z: -0.05 };
};

const DRESS: Record<string, Dress> = {
  'libreria-bazar-chagui': bookshop,
  'caja-eventos-photographic-chagui': booth,
  'jessica-ramirez-psicologa': clinic,
  'carrera-pueblo-viejo': race,
};

function buildShop(slug: string, texture: Texture, index: number, root: Group): Shop {
  const lot = LOTS[index % LOTS.length];
  const group = new Group();
  group.position.set(lot.x, 0, lot.z);
  group.rotation.y = lot.yaw;
  box(group, 3.1, 0.07, 1.9, '#59635d', 0, 0, 0.05, 0.03);
  const inner = new Group();
  inner.position.y = 0.07;
  group.add(inner);

  const glow = new MeshStandardMaterial({ color: '#2a2b26', emissive: '#ffcf8a', emissiveIntensity: 1.1, roughness: 0.6 });
  const at = (DRESS[slug] ?? bookshop)(inner, glow);

  // Pantalla: la captura real del sitio, 16:10
  const sign = new Group();
  sign.position.set(0, at.y, at.z);
  sign.rotation.x = -0.08;
  box(sign, 2.74, 1.74, 0.14, '#171a19', 0, 0, 0, 0.05);
  const screen = new MeshBasicMaterial({ map: texture, toneMapped: false });
  const face = new Mesh(new PlaneGeometry(2.6, 1.625), screen);
  face.position.set(0, 0.87, 0.076);
  sign.add(face);
  inner.add(sign);

  const light = new PointLight('#ffd9a6', 5, 4.2, 1.8);
  light.position.set(0, 1.05, 1.85);
  group.add(light);
  root.add(group);

  const stop = ring[nearest({ x: lot.x * 0.62, z: lot.z })];
  const pad = new Mesh(new RingGeometry(0.44, 0.52, 40), new MeshBasicMaterial({ color: '#8cd6af', transparent: true, opacity: 0 }));
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(stop.x, 0.035, stop.z);
  const beacon = new Mesh(new ConeGeometry(0.17, 0.3, 4), new MeshBasicMaterial({ color: '#8cd6af', transparent: true, opacity: 0 }));
  beacon.rotation.x = Math.PI;
  beacon.position.set(stop.x, 1.1, stop.z);
  root.add(pad, beacon);
  return { group, position: { x: lot.x, z: lot.z }, stop, radius: 1.45, screen, glow, light, pad, beacon, power: 1, online: true };
}

function buildTruck() {
  const truck = new Group();
  const body = new Group();
  truck.add(body);
  box(body, 0.44, 0.17, 0.95, '#8cd6af', 0, 0.12, 0, 0.05);
  box(body, 0.42, 0.24, 0.36, '#8cd6af', 0, 0.27, 0.06, 0.07);
  box(body, 0.36, 0.14, 0.375, '#182420', 0, 0.32, 0.06, 0.04);
  for (const x of [-0.2, 0.2]) box(body, 0.04, 0.12, 0.4, '#6fbd95', x, 0.27, -0.27, 0.01);
  box(body, 0.42, 0.12, 0.04, '#6fbd95', 0, 0.27, -0.46, 0.01);
  // Carga: el router que lleva a cada negocio
  box(body, 0.2, 0.09, 0.15, '#eef0ea', 0, 0.29, -0.26, 0.02);
  for (const x of [-0.07, 0.07]) pole(body, 0.01, 0.17, '#eef0ea', x, 0.36, -0.31);
  const lamp = new MeshStandardMaterial({ color: '#fff4d9', emissive: '#ffe9bd', emissiveIntensity: 2.4 });
  for (const x of [-0.15, 0.15]) box(body, 0.09, 0.06, 0.03, lamp, x, 0.18, 0.47, 0.01);
  const wheels = [
    [-0.23, 0.29],
    [0.23, 0.29],
    [-0.23, -0.29],
    [0.23, -0.29],
  ].map(([x, z]) => {
    const wheel = new Group();
    wheel.position.set(x, 0.11, z);
    const tire = add(wheel, new CylinderGeometry(0.11, 0.11, 0.08, 18), '#0c0e0d');
    tire.rotation.z = Math.PI / 2;
    const hub = add(wheel, new CylinderGeometry(0.05, 0.05, 0.09, 6), '#aeb8ad');
    hub.rotation.z = Math.PI / 2;
    truck.add(wheel);
    return wheel;
  });
  return { truck, body, wheels };
}

/** Árbol de guanacaste: tronco abierto y copa ancha y plana. */
function buildGuanacaste() {
  const tree = new Group();
  add(tree, new CylinderGeometry(0.1, 0.17, 0.8, 9), '#6d5541', 0, 0.4);
  for (let i = 0; i < 5; i++) {
    const branch = add(tree, new CylinderGeometry(0.035, 0.07, 0.85, 7), '#6d5541');
    const angle = (i / 5) * Math.PI * 2;
    branch.position.set(Math.cos(angle) * 0.28, 0.98, Math.sin(angle) * 0.28);
    branch.rotation.set(Math.sin(angle) * 0.75, 0, -Math.cos(angle) * 0.75);
  }
  const crown = new Group();
  [
    [0, 1.45, 0, 0.72],
    [0.68, 1.32, 0.15, 0.52],
    [-0.66, 1.33, -0.1, 0.55],
    [0.2, 1.32, 0.56, 0.48],
    [-0.22, 1.36, -0.55, 0.5],
    [0.55, 1.4, -0.45, 0.42],
  ].forEach(([x, y, z, r], i) => {
    const leaf = add(crown, new IcosahedronGeometry(r, 1), i % 2 ? '#3f8765' : '#357556', x, y, z);
    leaf.scale.y = 0.46;
    leaf.rotation.y = i;
  });
  tree.add(crown);
  return { tree, crown };
}

function palm(x: number, z: number, h: number, lean: number) {
  const g = new Group();
  g.position.set(x, 0, z);
  g.rotation.set(0, x * 3, lean);
  add(g, new CylinderGeometry(0.035, 0.06, h, 7), '#8b7355', 0, h / 2);
  for (let i = 0; i < 7; i++) {
    const frond = add(g, new ConeGeometry(0.1, 0.72, 4), '#4c9a75');
    const angle = (i / 7) * Math.PI * 2;
    frond.scale.z = 0.25;
    frond.position.set(Math.cos(angle) * 0.3, h - 0.06, Math.sin(angle) * 0.3);
    frond.rotation.set(0, -angle, -1.95, 'YXZ');
  }
  return g;
}

/** Garrobo: el primer secreto. Vive entre las matas y corre si lo tocan. */
function buildGarrobo() {
  const g = new Group();
  const skin = '#8fae5d';
  const body = add(g, new SphereGeometry(0.1, 12, 8), skin, 0, 0.08);
  body.scale.set(0.8, 0.65, 1.7);
  const head = add(g, new SphereGeometry(0.065, 10, 8), skin, 0, 0.12, 0.2);
  head.scale.set(0.85, 0.8, 1.25);
  const tail = add(g, new ConeGeometry(0.05, 0.46, 8), '#6f8b48', 0, 0.06, -0.36);
  tail.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 5; i++) add(g, new ConeGeometry(0.018, 0.06, 4), '#4f6534', 0, 0.165, 0.1 - i * 0.06);
  for (const x of [-0.09, 0.09]) for (const z of [-0.09, 0.09]) box(g, 0.08, 0.03, 0.03, '#6f8b48', x, 0, z, 0.01);
  // Zona de toque más grande que el cuerpo
  const hit = new Mesh(new SphereGeometry(0.32, 8, 6), new MeshBasicMaterial({ visible: false }));
  hit.position.y = 0.1;
  g.add(hit);
  return g;
}

/** Lapas: solo salen de día. */
function buildLapas() {
  const flock = new Group();
  const wing = new BufferGeometry();
  wing.setAttribute('position', new BufferAttribute(new Float32Array([0, 0, 0.09, 0, 0, -0.09, 0.3, 0, -0.06]), 3));
  wing.computeVertexNormals();
  const red = new MeshStandardMaterial({ color: '#d5382c', side: DoubleSide, roughness: 0.8 });
  const blue = new MeshStandardMaterial({ color: '#2f74c0', side: DoubleSide, roughness: 0.8 });
  const birds = Array.from({ length: 5 }, (_, i) => {
    const bird = new Group();
    const body = add(bird, new ConeGeometry(0.045, 0.42, 6), red);
    body.rotation.x = Math.PI / 2;
    const wings = [1, -1].map((side) => {
      const mesh = new Mesh(wing, i % 2 ? red : blue);
      mesh.scale.x = side;
      bird.add(mesh);
      return mesh;
    });
    flock.add(bird);
    return { bird, wings, phase: i * 0.42 };
  });
  flock.visible = false;
  return { flock, birds };
}

export function buildTown(sites: { slug: string; texture: Texture }[]) {
  const root = new Group();

  // Isla: zacate arriba, tierra abajo
  const slab = (x: number, z: number, r: number) => {
    const s = new Shape();
    s.moveTo(-x + r, -z).lineTo(x - r, -z).quadraticCurveTo(x, -z, x, -z + r).lineTo(x, z - r).quadraticCurveTo(x, z, x - r, z);
    s.lineTo(-x + r, z).quadraticCurveTo(-x, z, -x, z - r).lineTo(-x, -z + r).quadraticCurveTo(-x, -z, -x + r, -z);
    return s;
  };
  const ground = add(root, new ExtrudeGeometry(slab(ISLAND.x, ISLAND.z, 1.1), { depth: 0.2, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 10 }), '#3a6350', 0, -0.05);
  ground.rotation.x = Math.PI / 2;
  const soil = add(root, new ExtrudeGeometry(slab(ISLAND.x - 0.08, ISLAND.z - 0.08, 1.05), { depth: 0.42, bevelSize: 0.05, bevelThickness: 0.05, curveSegments: 10 }), '#5b4738', 0, -0.3);
  soil.rotation.x = Math.PI / 2;

  // Calle
  const road = new Shape();
  road.absellipse(0, 0, ROAD.rx + ROAD.width / 2, ROAD.rz + ROAD.width / 2, 0, Math.PI * 2, false, 0);
  const middle = new Path();
  middle.absellipse(0, 0, ROAD.rx - ROAD.width / 2, ROAD.rz - ROAD.width / 2, 0, Math.PI * 2, true, 0);
  road.holes.push(middle);
  const asphalt = add(root, new ShapeGeometry(road, 64), '#454d49', 0, 0.012);
  asphalt.rotation.x = -Math.PI / 2;
  asphalt.castShadow = false;
  ring.forEach((p, i) => {
    if (i % 2) return;
    const next = ring[(i + 1) % ring.length];
    const dash = new Mesh(new BoxGeometry(0.035, 0.006, 0.17), paint('#d9c98f'));
    dash.position.set(p.x, 0.018, p.z);
    dash.rotation.y = Math.atan2(next.x - p.x, next.z - p.z);
    dash.receiveShadow = true;
    root.add(dash);
  });

  const shops = sites.map(({ slug, texture }, i) => buildShop(slug, texture, i, root));

  const { tree, crown } = buildGuanacaste();
  root.add(tree);
  root.add(palm(-5.35, -0.15, 1.5, 0.12), palm(5.4, 0.2, 1.7, -0.1), palm(-1.05, -3.9, 1.35, 0.08), palm(1.35, -4, 1.7, -0.06));
  for (const [x, z, r] of [[-5.2, 1.0, 0.24], [-5.4, 0.7, 0.16], [5.3, -0.9, 0.22], [0.9, 3.9, 0.26], [1.25, 4.05, 0.17], [-1.1, 4, 0.2], [0.2, -3.7, 0.24], [-0.2, -3.9, 0.17]]) {
    const bush = add(root, new IcosahedronGeometry(r, 1), '#4c8f6d', x, r * 0.55, z);
    bush.scale.y = 0.8;
  }

  const truck = buildTruck();
  root.add(truck.truck);

  // Conos: se pueden botar
  const cones = [[-0.55, 2.55], [0, 2.75], [0.55, 2.55], [-0.45, -2.6], [0.45, -2.6]].map(([x, z]) => {
    const group = new Group();
    group.position.set(x, 0, z);
    box(group, 0.2, 0.025, 0.2, '#d9622b', 0, 0, 0, 0.01);
    add(group, new ConeGeometry(0.075, 0.26, 12), '#e8743a', 0, 0.15);
    add(group, new CylinderGeometry(0.041, 0.054, 0.05, 12), '#eef0ea', 0, 0.16);
    root.add(group);
    return { group, home: { x, z }, vx: 0, vy: 0, vz: 0, spin: 0, down: false };
  });

  const garrobo = buildGarrobo();
  garrobo.position.set(0.62, 0, 3.95);
  garrobo.rotation.y = 1.1;
  garrobo.scale.setScalar(1.25);
  root.add(garrobo);

  const { flock, birds } = buildLapas();
  root.add(flock);

  const poof = Array.from({ length: 26 }, () => {
    const bit = new Mesh(new CircleGeometry(0.05, 5), new MeshBasicMaterial({ color: new Color('#8cd6af'), side: DoubleSide }));
    bit.visible = false;
    root.add(bit);
    return { bit, vx: 0, vy: 0, vz: 0, life: 0 };
  });

  // Una rueda de respeto apoyada en el poste, para que la escala se lea
  const spare = add(root, new TorusGeometry(0.13, 0.05, 8, 18), '#0c0e0d', 5.35, 0.17, 1.15);
  spare.rotation.set(-0.25, 0.7, 0);

  return { root, shops, tree, crown, cones, garrobo, flock, birds, poof, ...truck };
}
export type Town = ReturnType<typeof buildTown>;
