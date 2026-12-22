import { describe, expect, it } from 'vitest';
import { clock, nearest, ring, route, secretListener, turn } from '@/lib/town';

describe('ruta por la calle', () => {
  it('va por el lado más corto, también cruzando el punto cero', () => {
    expect(route(ring[2], ring[46])).toEqual([ring[2], ring[1], ring[0], ring[47], ring[46]]);
    expect(route(ring[46], ring[2])).toHaveLength(5);
  });
  it('nunca pasa de media vuelta y termina en el destino', () => {
    for (let a = 0; a < ring.length; a += 5)
      for (let b = 0; b < ring.length; b++) {
        const path = route(ring[a], ring[b]);
        expect(path.length).toBeLessThanOrEqual(ring.length / 2 + 1);
        expect(path.at(-1)).toBe(ring[b]);
      }
  });
  it('encuentra el punto de calle más cercano', () => expect(nearest({ x: 9, z: 0.1 })).toBe(0));
});

it('gira por el lado corto', () => {
  expect(turn(3, -3)).toBeCloseTo(Math.PI * 2 - 6);
  expect(turn(0, Math.PI * 4 + 1)).toBeCloseTo(1);
});

it('escribe el tiempo', () => {
  expect([0, 9.96, 59.99, 60, 83.42].map(clock)).toEqual(['0:00.0', '0:09.9', '0:59.9', '1:00.0', '1:23.4']);
});

describe('códigos secretos', () => {
  const run = (keys: string[]) => {
    const press = secretListener();
    return keys.map(press).filter(Boolean).length;
  };
  it('reconoce pura vida, con espacio y mayúsculas', () => {
    expect(run([...'pura vida'])).toBe(1);
    expect(run([...'xxPURAVIDA'])).toBe(1);
    expect(run([...'pura vid'])).toBe(0);
  });
  it('reconoce el código Konami', () => {
    const konami = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a'.split(' ');
    expect(run(konami)).toBe(1);
    expect(run(['ArrowUp', ...konami])).toBe(1);
  });
});
