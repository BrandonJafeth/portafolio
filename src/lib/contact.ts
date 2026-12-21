import { z } from 'zod';
import { site } from '../data/site.ts';
import { getPath, t, type Lang } from '../i18n/index.ts';

export const reasons = ['project', 'job', 'other'] as const;
const fields = ['name', 'email', 'reason', 'message'] as const;
type Field = (typeof fields)[number];

const schema = z.object({
  name: z.string().trim().min(2).max(50).regex(/^[^\r\n]*$/),
  email: z.string().trim().max(254).pipe(z.email()),
  reason: z.enum(reasons),
  message: z.string().trim().min(10).max(1000),
});
type Message = z.infer<typeof schema>;

export interface ContactEnv {
  resendKey?: string;
  from?: string;
  turnstileSecret?: string;
  fetch?: typeof fetch;
}

type Result =
  | { ok: true }
  | { ok: false; status: 400; error: 'form'; fields: Field[] }
  | { ok: false; status: 403; error: 'captcha' }
  | { ok: false; status: 502; error: 'send' };

const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (c) => entities[c]!);

const layout = (body: string) =>
  `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#101211;max-width:560px">${body}</div>`;
const paragraphs = (text: string) => escapeHtml(text).replace(/\r?\n/g, '<br>');

function toBrandon({ name, email, reason, message }: Message, lang: Lang, verified: boolean) {
  const label = t('es').contact.form.reasons[reason];
  const rows = [
    ['Nombre', name],
    ['Correo', email],
    ['Motivo', label],
    ['Idioma', lang === 'es' ? 'Español' : 'Inglés'],
    ...(verified ? [] : [['Antispam', 'Sin verificar (enviado sin JavaScript)']]),
  ];
  return {
    to: [site.email],
    reply_to: email,
    subject: `${verified ? '' : '[Sin verificar] '}${label}: ${name}`,
    text: `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${message}`,
    html: layout(
      `${rows.map(([k, v]) => `<strong>${k}:</strong> ${escapeHtml(v!)}`).join('<br>')}<hr style="border:0;border-top:1px solid #b9c2b6;margin:20px 0">${paragraphs(message)}`,
    ),
  };
}

function toSender({ name, email, message }: Message, lang: Lang) {
  const copy = {
    es: {
      subject: 'Recibí tu mensaje',
      hello: `Hola ${name}:`,
      body: 'Recibí tu mensaje y te respondo a este correo. Esto fue lo que me escribiste:',
      sign: 'Brandon Carrillo\nDesarrollador full stack · Nicoya, Costa Rica',
    },
    en: {
      subject: 'I got your message',
      hello: `Hi ${name},`,
      body: 'I got your message and will reply to this address. This is what you wrote:',
      sign: 'Brandon Carrillo\nFull stack developer · Nicoya, Costa Rica',
    },
  }[lang];
  return {
    to: [email],
    reply_to: site.email,
    subject: copy.subject,
    text: `${copy.hello}\n\n${copy.body}\n\n${message}\n\n${copy.sign}\n${site.url}`,
    html: layout(
      `<p>${escapeHtml(copy.hello)}</p><p>${copy.body}</p><blockquote style="margin:20px 0;padding:0 0 0 16px;border-left:1px solid #b9c2b6">${paragraphs(message)}</blockquote><p>${paragraphs(copy.sign)}<br><a href="${site.url}" style="color:#2f6b4f">brandoncarrillo.dev</a></p>`,
    ),
  };
}

async function sendEmail(email: object, env: ContactEnv): Promise<boolean> {
  try {
    const response = await (env.fetch ?? fetch)('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: env.from || 'Brandon Carrillo <contacto@brandoncarrillo.dev>', ...email }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) console.error('Resend respondió', response.status, await response.text());
    return response.ok;
  } catch (error) {
    console.error('Resend no respondió', error);
    return false;
  }
}

async function passesTurnstile(token: string, env: ContactEnv): Promise<boolean> {
  try {
    const response = await (env.fetch ?? fetch)('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: env.turnstileSecret, response: token }),
      signal: AbortSignal.timeout(8000),
    });
    return ((await response.json()) as { success?: boolean }).success === true;
  } catch (error) {
    console.error('Turnstile no respondió', error);
    return false;
  }
}

async function processMessage(data: Record<string, string>, lang: Lang, js: boolean, env: ContactEnv): Promise<Result> {
  // Campo trampa: a los bots se les dice que todo salió bien
  if (data.website) return { ok: true };

  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    const invalid = new Set(parsed.error.issues.map((issue) => issue.path[0]));
    return { ok: false, status: 400, error: 'form', fields: fields.filter((field) => invalid.has(field)) };
  }

  const token = data['cf-turnstile-response'];
  let verified = false;
  if (env.turnstileSecret) {
    // Sin JavaScript no hay token: el mensaje llega marcado y sin confirmación automática,
    // para que nadie use el formulario para mandar correos a terceros.
    if (token) verified = await passesTurnstile(token, env);
    if (!verified && (js || token)) return { ok: false, status: 403, error: 'captcha' };
  }

  if (!env.resendKey) {
    console.error('Falta RESEND_API_KEY');
    return { ok: false, status: 502, error: 'send' };
  }
  if (!(await sendEmail(toBrandon(parsed.data, lang, verified), env))) return { ok: false, status: 502, error: 'send' };
  // Si la confirmación falla, el mensaje ya llegó: no se le muestra un error a quien escribió
  if (verified) await sendEmail(toSender(parsed.data, lang), env);
  return { ok: true };
}

/** POST /api/contact. Con JS responde JSON; sin JS redirige a la página de gracias o de error. */
export async function handleContact(request: Request, env: ContactEnv): Promise<Response> {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (origin && host && (!URL.canParse(origin) || new URL(origin).host !== host)) {
    return new Response('Forbidden', { status: 403 });
  }

  let data: Record<string, string> = {};
  try {
    const form = await request.formData();
    for (const [key, value] of form) if (typeof value === 'string') data[key] = value;
  } catch {
    data = {};
  }
  const lang: Lang = data.lang === 'en' ? 'en' : 'es';
  const js = request.headers.get('accept')?.includes('application/json') ?? false;
  const result = await processMessage(data, lang, js, env);

  if (js) return Response.json(result, { status: result.ok ? 200 : result.status });
  const location = result.ok ? getPath('thanks', lang) : `${getPath('contact', lang)}#error-${result.error}`;
  return new Response(null, { status: 303, headers: { Location: location } });
}
