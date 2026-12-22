import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/projects/**/*.webp', { eager: true });

export function getShot(src: string): ImageMetadata {
  const file = files[`/src/assets/projects/${src}`];
  if (!file) throw new Error(`No existe la captura src/assets/projects/${src}`);
  return file.default;
}

/** Ancho entre alto. Menos de 1 es una captura de celular. */
export const ratio = (src: string) => getShot(src).width / getShot(src).height;

/** Captura larga del sitio (`largo.webp`, `movil-largo.webp`), si existe. */
export const longShot = (slug: string, phone = false) => {
  const src = `${slug}/${phone ? 'movil-largo' : 'largo'}.webp`;
  return files[`/src/assets/projects/${src}`] ? src : undefined;
};
