'use client';
import { useRef, useState } from 'react';
import { FORM_ENDPOINT } from '@/lib/site';
import { sendForm } from '@/lib/send-form';
import { InstagramLink } from './CheckedForm';

// Sends the address to the shop's inbox (lib/send-form.js), where it gets added to the mailing list.
export default function Newsletter() {
  const [msg, setMsg] = useState('');
  const [sending, setSending] = useState(false);
  const busy = useRef(false); // stops a double tap from sending twice

  if (!FORM_ENDPOINT) return <p><InstagramLink>Follow tidewellcoffeeco on Instagram</InstagramLink></p>;

  const submit = async e => {
    e.preventDefault();
    if (busy.current) return;
    const form = e.currentTarget, v = form.elements.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { setMsg('That email looks off. Check the address and try again.'); return; }
    busy.current = true; setSending(true); setMsg('Sending…');
    const sent = await sendForm(new FormData(form), 'Newsletter sign-up');
    busy.current = false; setSending(false);
    if (sent) { form.reset(); setMsg(`You are on the list, ${v}.`); }
    else setMsg('That did not go through. Try again in a minute.');
  };
  return (
    <>
      <label className="news-label" htmlFor="news-email">Email address</label>
      <form className="news" noValidate onSubmit={submit} aria-busy={sending}>
        <input id="news-email" name="email" type="email" placeholder="you@email.com" autoComplete="email" required />
        <input name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: 'none' }} />
        <button className="btn sm">Sign me up</button>
      </form>
      <p className="news-msg" role="status">{msg}</p>
    </>
  );
}
