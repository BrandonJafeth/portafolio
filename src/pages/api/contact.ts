import type { APIRoute } from 'astro';
import { RESEND_API_KEY, RESEND_FROM, TURNSTILE_SECRET_KEY } from 'astro:env/server';
import { handleContact } from '@/lib/contact';

export const prerender = false;

export const POST: APIRoute = ({ request }) =>
  handleContact(request, { resendKey: RESEND_API_KEY, from: RESEND_FROM, turnstileSecret: TURNSTILE_SECRET_KEY });
