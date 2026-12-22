import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

/**
 * Movimiento compartido: scroll suave con Lenis y ScrollTrigger de GSAP en el mismo reloj.
 * Con movimiento reducido no se carga nada de esto: la página queda quieta y completa.
 */
gsap.registerPlugin(ScrollTrigger);

export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const hover = matchMedia('(hover: hover) and (pointer: fine)').matches;
export { gsap, ScrollTrigger };

/** Corre cuando el navegador queda libre: el movimiento nunca compite con la primera pintura. */
export function whenIdle(task: () => void) {
  if ('requestIdleCallback' in window) requestIdleCallback(task, { timeout: 1200 });
  else setTimeout(task, 200);
}

let started = false;
export function startScroll() {
  if (started || calm) return;
  started = true;
  whenIdle(() => {
    const lenis = new Lenis({ anchors: { offset: -96 }, lerp: 0.11 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  });
}
