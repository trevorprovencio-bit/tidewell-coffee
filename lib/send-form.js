import { FORM_ENDPOINT } from './site';

// Sends a form (FormData) to the shop's inbox through Formspree. True only when Formspree says it has it.
// The visitor's "email" field becomes the reply-to address, and "subject" the subject line.
export async function sendForm(data, subject) {
  data.set('subject', subject);
  try {
    const r = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { Accept: 'application/json' }, body: data, signal: AbortSignal.timeout(15000) });
    return r.ok;
  } catch { return false; }
}
