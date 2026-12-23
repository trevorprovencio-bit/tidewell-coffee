'use client';
import { useRef, useState } from 'react';
import { FORM_ENDPOINT, INSTAGRAM } from '@/lib/site';
import { sendForm } from '@/lib/send-form';

// A form that checks its required fields, sends them to the shop (lib/send-form.js) and answers in place.
// "kind" picks the wording. The thank you only shows once the message has really gone.
// While FORM_ENDPOINT is empty the fields are not shown at all, so nobody types a message that goes nowhere.
const KINDS = {
  contact: {
    subject: name => `Website message from ${name}`,
    thanks: (name, email) => `Thanks, ${name}. Your message is in and we will reply to ${email}.`,
    off: 'Our message form is not open yet. Send us a message on Instagram and we will write back.',
  },
  quote: {
    subject: name => `Catering quote request from ${name}`,
    thanks: (name, email) => `Thanks, ${name}. Your request is in and we will send your quote to ${email}.`,
    off: 'Our quote form is not open yet. Message us on Instagram with your date, place and guest count and we will take it from there.',
  },
};

export const InstagramLink = ({ children, ...rest }) => <a {...rest} href={INSTAGRAM} target="_blank" rel="noopener">{children}</a>;

export default function CheckedForm({ kind, msgClass, children, className, ...rest }) {
  const [msg, setMsg] = useState('');
  const [sending, setSending] = useState(false);
  const busy = useRef(false); // stops a double tap from sending twice
  const { subject, thanks, off } = KINDS[kind];

  if (!FORM_ENDPOINT) return (
    <div className={className} {...rest} role="group">
      <p className={msgClass}>{off}</p>
      <InstagramLink className="btn">Message us on Instagram<i className="ph ph-arrow-up-right"></i></InstagramLink>
    </div>
  );

  const submit = async e => {
    e.preventDefault();
    if (busy.current) return;
    const form = e.currentTarget;
    const bad = [...form.querySelectorAll('[required]')].filter(f => {
      const no = !f.value.trim() || (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim()));
      f.setAttribute('aria-invalid', no);
      return no;
    });
    if (bad.length) { setMsg(`${bad.length === 1 ? 'One field needs' : bad.length + ' fields need'} a look. Check the ones outlined in red.`); bad[0].focus(); return; }
    const name = form.elements.name.value.trim(), email = form.elements.email.value.trim();
    busy.current = true; setSending(true); setMsg('Sending…');
    const sent = await sendForm(new FormData(form), subject(name));
    busy.current = false; setSending(false);
    if (sent) { form.reset(); setMsg(thanks(name.split(' ')[0], email)); }
    else setMsg(<>That did not send, and what you typed is still here. Try again in a minute, or <InstagramLink>message us on Instagram</InstagramLink>.</>);
  };
  return (
    <form noValidate onSubmit={submit} className={className} {...rest} aria-busy={sending}>
      {children}
      {/* Spam trap: people never see it, so anything typed here came from a bot */}
      <input name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: 'none' }} />
      <p className={msgClass} role="status">{msg}</p>
    </form>
  );
}
