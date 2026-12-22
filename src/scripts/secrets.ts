/** Secretos del sitio: cuáles encontró cada quien y el aviso que sale al encontrarlos. */
const KEY = 'secretos:v1';
const ALL = ['garrobo', 'puravida', 'monograma'] as const;
export type Secret = (typeof ALL)[number];

let found = new Set<string>();
try {
  found = new Set(JSON.parse(localStorage.getItem(KEY) ?? '[]') as string[]);
} catch {
  // Sin almacenamiento: los secretos funcionan igual, solo no se recuerdan
}

let timer = 0;
export function reveal(secret: Secret) {
  const toast = document.querySelector<HTMLElement>('[data-toast]');
  if (!toast) return;
  found.add(secret);
  try {
    localStorage.setItem(KEY, JSON.stringify([...found]));
  } catch {
    // Igual que arriba
  }
  const count = ALL.filter((s) => found.has(s)).length;
  toast.textContent = `${toast.dataset[secret]} ${toast.dataset.count!.replace('{n}', String(count)).replace('{total}', String(ALL.length))}`;
  toast.toggleAttribute('data-open', true);
  clearTimeout(timer);
  timer = window.setTimeout(() => toast.removeAttribute('data-open'), 5200);
}
