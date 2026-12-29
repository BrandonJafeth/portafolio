import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { colones, prices } from '@/data/prices';
import { serviceDetails } from '@/data/service-pages';
import { waLink } from '@/data/site';

it('la landing básica cuesta ₡50 000 y la automatización básica sigue en ₡75 000', () => {
  expect(prices[1][0]).toBe(50_000);
  expect(prices[4][0]).toBe(75_000);
});

describe('páginas de servicio', () => {
  it.each(serviceDetails.map((p) => [p.path, p] as const))('%s está completa', (_, page) => {
    expect(page.description.length).toBeLessThanOrEqual(155);
    expect(page.title.length).toBeLessThanOrEqual(60);
    expect(page.faq.length).toBeGreaterThanOrEqual(3);
    expect(page.faq.length).toBeLessThanOrEqual(5);
    for (const { slug, shot } of page.projects) {
      expect(existsSync(`src/content/projects/es/${slug}.md`), slug).toBe(true);
      if (shot) expect(existsSync(`src/assets/projects/${shot}`), shot).toBe(true);
    }
    // Un servicio sin precios publicados tiene que decirlo
    if (!page.priceGroups.length) expect(page.priceNote).toBeTruthy();
    for (const group of page.priceGroups) expect(prices[group]).toBeDefined();
  });

  it('cada una tiene su mensaje de WhatsApp y sus propias preguntas', () => {
    expect(new Set(serviceDetails.map((p) => waLink(p.wa))).size).toBe(serviceDetails.length);
    const questions = serviceDetails.flatMap((p) => p.faq.map(([question]) => question));
    expect(new Set(questions).size).toBe(questions.length);
  });

  it('los precios de la pregunta frecuente salen de la fuente', () => {
    const [, answer] = serviceDetails[0].faq[0];
    for (const group of prices.slice(0, 3)) expect(answer).toContain(colones(group[0], 'es'));
  });
});
