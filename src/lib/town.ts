/** Lógica del pueblo que no depende de Three.js. */
export type Point = { x: number; z: number };

/** La calle es una elipse alrededor del guanacaste. */
export const ROAD = { rx: 2.95, rz: 1.6, width: 0.95 };
const STEPS = 48;

export const ring: Point[] = Array.from({ length: STEPS }, (_, i) => {
  const angle = (i / STEPS) * Math.PI * 2;
  return { x: Math.cos(angle) * ROAD.rx, z: Math.sin(angle) * ROAD.rz };
});

export function nearest(point: Point): number {
  let best = 0;
  let min = Infinity;
  ring.forEach((p, i) => {
    const d = (p.x - point.x) ** 2 + (p.z - point.z) ** 2;
    if (d < min) [min, best] = [d, i];
  });
  return best;
}

/** Puntos de la calle entre dos lugares, por el lado más corto. */
export function route(from: Point, to: Point): Point[] {
  const start = nearest(from);
  const end = nearest(to);
  const ahead = (end - start + STEPS) % STEPS;
  const step = ahead <= STEPS / 2 ? 1 : -1;
  const count = step === 1 ? ahead : STEPS - ahead;
  return Array.from({ length: count + 1 }, (_, i) => ring[(start + step * i + STEPS) % STEPS]);
}

/** Diferencia entre dos ángulos, en el rango [-π, π]. */
export function turn(from: number, to: number): number {
  const d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) return d - Math.PI * 2;
  if (d < -Math.PI) return d + Math.PI * 2;
  return d;
}

/** 83.42 s → "1:23.4" */
export function clock(seconds: number): string {
  const tenths = Math.floor(seconds * 10 + 1e-6);
  const minutes = Math.floor(tenths / 600);
  return `${minutes}:${String(Math.floor((tenths % 600) / 10)).padStart(2, '0')}.${tenths % 10}`;
}

const SECRETS = [
  [...'puravida'],
  ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'],
];

/** Recibe teclas y avisa cuando las últimas forman un código. Los espacios no cuentan. */
export function secretListener(): (key: string) => boolean {
  let typed: string[] = [];
  return (key) => {
    if (key === ' ') return false;
    typed = [...typed, key.toLowerCase()].slice(-10);
    const hit = SECRETS.some((code) => code.every((k, i) => typed[typed.length - code.length + i] === k));
    if (hit) typed = [];
    return hit;
  };
}
