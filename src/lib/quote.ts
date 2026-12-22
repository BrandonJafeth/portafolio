/** Arma el mensaje del cotizador: `{0}`, `{1}`… son las respuestas en orden. */
export const quoteMessage = (template: string, answers: string[]) =>
  template.replace(/\{(\d)\}/g, (_, i: string) => answers[Number(i)] ?? '').trim();
