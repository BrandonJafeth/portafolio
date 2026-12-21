interface Turnstile {
  render(el: HTMLElement, options: Record<string, unknown>): string;
  reset(id: string): void;
}
declare global {
  interface Window {
    turnstile?: Turnstile;
    onTurnstileReady?: () => void;
  }
}

export function setupContactForm(form: HTMLFormElement) {
  const submit = form.querySelector<HTMLButtonElement>('[data-submit]')!;
  const status = form.querySelector<HTMLElement>('[data-status]')!;
  const box = form.querySelector<HTMLElement>('[data-turnstile-box]');
  const submitLabel = submit.textContent;
  let widget: string | undefined;

  // La validación nativa muestra mensajes en el idioma del navegador; aquí van en el de la página
  form.noValidate = true;

  // Turnstile se carga cuando alguien empieza a usar el formulario, no al abrir la página
  if (box) {
    form.addEventListener(
      'focusin',
      () => {
        window.onTurnstileReady = () => {
          widget = window.turnstile!.render(box, {
            sitekey: form.dataset.turnstile,
            theme: 'dark',
            size: 'flexible',
            language: form.dataset.lang,
            appearance: 'interaction-only',
          });
        };
        const script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onTurnstileReady';
        script.async = true;
        document.head.append(script);
      },
      { once: true },
    );
  }

  const setFieldError = (name: string, invalid: boolean) => {
    form.querySelector<HTMLElement>(`[data-error="${name}"]`)!.hidden = !invalid;
    form.querySelectorAll(`[name="${name}"]`).forEach((el) => {
      if (invalid) el.setAttribute('aria-invalid', 'true');
      else el.removeAttribute('aria-invalid');
    });
  };
  const showError = (key: string | null) =>
    form.querySelectorAll<HTMLElement>('[data-form-error]').forEach((el) => (el.hidden = el.dataset.formError !== key));
  const showInvalid = (names: string[]) => {
    for (const name of ['name', 'email', 'reason', 'message']) setFieldError(name, names.includes(name));
    showError(names.length ? 'form' : null);
    if (names.length) form.querySelector<HTMLElement>(`[name="${names[0]}"]`)?.focus();
  };

  form.addEventListener('input', (event) => {
    const field = event.target as HTMLInputElement;
    if (field.getAttribute('aria-invalid') && field.checkValidity()) setFieldError(field.name, false);
    status.textContent = '';
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    status.textContent = '';
    // Los espacios no cuentan, igual que en el servidor
    for (const el of form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('#name, #email, #message')) {
      el.value = el.value.trim();
    }
    const min: Record<string, number> = { name: 2, message: 10 };
    const invalid = [...form.querySelectorAll<HTMLInputElement>('#name, #email, [name="reason"]:first-of-type, #message')]
      // minlength nativo solo cuenta lo tecleado, no lo autocompletado ni lo recortado
      .filter((el) => !el.checkValidity() || el.value.length < (min[el.name] ?? 0))
      .map((el) => el.name);
    showInvalid([...new Set(invalid)]);
    if (invalid.length) return;

    submit.disabled = true;
    submit.textContent = submit.dataset.sending!;
    let result: { ok: boolean; error?: string; fields?: string[] };
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new URLSearchParams(new FormData(form) as unknown as Record<string, string>),
      });
      result = await response.json();
    } catch {
      result = { ok: false, error: 'send' };
    }
    submit.disabled = false;
    submit.textContent = submitLabel;
    // Cada token de Turnstile sirve una sola vez
    if (widget) window.turnstile?.reset(widget);

    if (result.ok) {
      form.reset();
      status.textContent = status.dataset.success!;
    } else if (result.fields) {
      showInvalid(result.fields);
    } else {
      showError(result.error ?? 'send');
    }
  });
}
