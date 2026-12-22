import { expect, it } from 'vitest';
import { colones, prices, serviceGroups } from '@/data/prices';
import { t } from '@/i18n';
import { quoteMessage } from '@/lib/quote';

it.each(['es', 'en'] as const)('toda combinación del cotizador da un mensaje completo (%s)', (lang) => {
  const { template, groups } = t(lang).services.quote;
  const [need, today, when] = groups.map(({ options }) => options.map(([, text]) => text));
  for (const a of need)
    for (const b of today)
      for (const c of when) {
        const message = quoteMessage(template, [a, b, c]);
        expect(message).not.toMatch(/[{}]|undefined| {2}|\.\./);
        for (const part of [a, b, c]) expect(message).toContain(part);
      }
});

it.each(['es', 'en'] as const)('cada nivel tiene su precio y el cotizador sigue el mismo orden (%s)', (lang) => {
  const { prices: text, quote, list } = t(lang).services;
  expect(text.groups.map(({ rows }) => rows.length)).toEqual(prices.map((group) => group.length));
  expect(quote.groups[0].options.map(([name]) => name)).toEqual(text.groups.slice(0, 6).map(({ title }) => title));
  // La pregunta frecuente repite los precios de sitio, landing y tienda
  const cost = t(lang).services.faq.items[1][1];
  for (const group of prices.slice(0, 3)) expect(cost).toContain(colones(group[0], lang));
  for (const group of prices) expect(group[0]).toBe(Math.min(...group));
  expect(serviceGroups).toHaveLength(list.length);
  expect(serviceGroups.flat().sort()).toEqual(prices.map((_, i) => i));
});

it('escribe los colones como se usan en cada idioma', () => {
  expect(colones(75_000, 'es')).toBe('₡75\u00a0000');
  expect(colones(1_500_000, 'en')).toBe('₡1,500,000');
});
