import type { Lang } from '@/i18n';

/**
 * Precios de partida en colones. Los grupos van en el mismo orden que `services.prices.groups`,
 * y los seis primeros en el de las opciones de «¿Qué necesitas?» del cotizador.
 */
export const prices = [
  [250_000, 400_000, 550_000, 800_000],
  [75_000, 150_000, 250_000, 400_000],
  [450_000, 700_000, 1_200_000, 2_500_000],
  [300_000, 550_000, 1_200_000, 2_500_000],
  [75_000, 175_000, 350_000, 400_000],
  [50_000, 125_000],
  [300_000, 1_800_000],
];
/** Grupo que se cobra cada mes */
export const MONTHLY = 5;

/** Grupos que cubre cada servicio de `services.list`, para los datos estructurados */
export const serviceGroups = [[0, 1, 2], [3, 6], [4], [5]];

/** ₡75 000 en español, con espacio que no se corta; ₡75,000 en inglés. */
export const colones = (amount: number, lang: Lang) => `₡${String(amount).replace(/\B(?=(\d{3})+$)/g, lang === 'es' ? '\u00a0' : ',')}`;
