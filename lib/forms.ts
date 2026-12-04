/**
 * One way out for every public form. The site has no form backend of its own: entries
 * are posted from the browser to a single endpoint, which can be a hosted form service
 * today and our own route later without touching any form.
 */

export type FormKind = 'registration' | 'partnership' | 'contact' | 'tryout';

export type FormFailure = 'not-configured' | 'rejected' | 'network';

export type FormResult = { ok: true } | { ok: false; reason: FormFailure };

const TIMEOUT_MS = 15_000;

/** Where forms are posted. Empty until NEXT_PUBLIC_FORMS_ENDPOINT is set. */
export function formsEndpoint(): string {
  return process.env.NEXT_PUBLIC_FORMS_ENDPOINT?.trim() ?? '';
}

/** Pages link to a form only when this is true, so a form that can't send never ships. */
export function formsEnabled(): boolean {
  return formsEndpoint() !== '';
}

/**
 * Posts `{ kind, ...payload }` as JSON. Any 2xx answer is a success; the form shows its
 * own message for each failure reason.
 */
export async function submitForm(
  kind: FormKind,
  payload: Record<string, unknown>,
  fetchImpl: typeof fetch = fetch,
): Promise<FormResult> {
  const endpoint = formsEndpoint();
  if (!endpoint) return { ok: false, reason: 'not-configured' };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ kind, ...payload }),
      signal: controller.signal,
    });
    return response.ok ? { ok: true } : { ok: false, reason: 'rejected' };
  } catch {
    return { ok: false, reason: 'network' };
  } finally {
    clearTimeout(timer);
  }
}
