import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/projects/**/*.webp', { eager: true });

export function getShot(src: string): ImageMetadata {
  const file = files[`/src/assets/projects/${src}`];
  if (!file) throw new Error(`No existe la captura src/assets/projects/${src}`);
  return file.default;
}
