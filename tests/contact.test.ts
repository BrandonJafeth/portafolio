import { beforeEach, describe, expect, it, vi } from 'vitest';
import { escapeHtml, handleContact, type ContactEnv } from '@/lib/contact';

const valid = { name: 'Ana Mora', email: 'ana@example.com', reason: 'project', message: 'Necesito un sitio web.', lang: 'es' };
type Mail = { to: string[]; subject: string; html: string; text: string; reply_to: string };

let mails: Mail[];
let captcha: boolean;
let resendOk: boolean;
let env: ContactEnv;

beforeEach(() => {
  mails = [];
  captcha = true;
  resendOk = true;
  vi.spyOn(console, 'error').mockImplementation(() => {});
  env = {
    resendKey: 're_test',
    turnstileSecret: 'secreto',
    fetch: (async (url: string, init: RequestInit) => {
      if (url.includes('siteverify')) return Response.json({ success: captcha });
      mails.push(JSON.parse(init.body as string));
      return Response.json({}, { status: resendOk ? 200 : 500 });
    }) as typeof fetch,
  };
});

function send(data: Record<string, string>, { js = true, headers = {} as Record<string, string> } = {}) {
  return handleContact(
    new Request('http://localhost/api/contact', {
      method: 'POST',
      headers: { Accept: js ? 'application/json' : 'text/html', ...headers },
      body: new URLSearchParams(data),
    }),
    env,
  );
}

describe('con JavaScript', () => {
  const token = { 'cf-turnstile-response': 'ok' };

  it('manda el correo a Brandon y la confirmación a quien escribe', async () => {
    const response = await send({ ...valid, ...token });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(mails.map((m) => m.to[0])).toEqual(['brandoncarrilloworks@gmail.com', 'ana@example.com']);
    expect(mails[0]).toMatchObject({ subject: 'Proyecto: Ana Mora', reply_to: 'ana@example.com' });
    expect(mails[1]!.subject).toBe('Recibí tu mensaje');
  });

  it('confirma en el idioma de la página', async () => {
    await send({ ...valid, ...token, lang: 'en' });
    expect(mails[1]!.subject).toBe('I got your message');
  });

  it('dice qué campos están mal y no manda nada', async () => {
    const response = await send({ ...token, name: ' a ', email: 'no-es-correo', reason: 'x', message: 'corto' });
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ fields: ['name', 'email', 'reason', 'message'] });
    expect(mails).toEqual([]);
  });

  it('no deja meter saltos de línea en el nombre (va en el asunto)', async () => {
    expect((await send({ ...valid, ...token, name: 'Ana\nBcc: x@y.com' })).status).toBe(400);
  });

  it('rechaza sin token o con token inválido', async () => {
    expect((await send(valid)).status).toBe(403);
    captcha = false;
    expect((await send({ ...valid, ...token })).status).toBe(403);
    expect(mails).toEqual([]);
  });

  it('avisa si Resend falla o falta la clave', async () => {
    resendOk = false;
    expect((await send({ ...valid, ...token })).status).toBe(502);
    env.resendKey = undefined;
    expect((await send({ ...valid, ...token })).status).toBe(502);
  });

  it('escapa el HTML del mensaje', async () => {
    await send({ ...valid, ...token, message: '<img src=x onerror=alert(1)>' });
    expect(mails[0]!.html).not.toContain('<img');
    expect(mails[1]!.html).not.toContain('<img');
    expect(escapeHtml(`<a href="x">'&`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;');
  });

  it('ignora en silencio a los bots que llenan el campo trampa', async () => {
    expect((await send({ ...valid, ...token, website: 'http://spam' })).status).toBe(200);
    expect(mails).toEqual([]);
  });
});

describe('sin JavaScript', () => {
  it('redirige a la página de gracias y marca el mensaje, sin confirmación automática', async () => {
    const response = await send(valid, { js: false });
    expect(response.status).toBe(303);
    expect(response.headers.get('location')).toBe('/contacto/gracias');
    expect(mails).toHaveLength(1);
    expect(mails[0]!.subject).toMatch(/^\[Sin verificar\]/);
  });

  it('vuelve al formulario con el error, en su idioma', async () => {
    const response = await send({ ...valid, lang: 'en', email: '' }, { js: false });
    expect(response.headers.get('location')).toBe('/en/contact#error-form');
  });
});

it('rechaza envíos desde otro sitio', async () => {
  const headers = { origin: 'https://otro.com', host: 'www.brandoncarrillo.dev' };
  expect((await send(valid, { headers })).status).toBe(403);
});
