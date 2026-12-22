import { expect, it } from 'vitest';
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
