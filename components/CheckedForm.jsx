'use client';
import { useState } from 'react';

// A form that checks its required fields and answers in place. PLACEHOLDER: nothing is sent anywhere yet.
// "kind" picks the wording of the thank you; "note" is small print shown under the message.
const THANKS = {
  contact: (name, email) => `Thanks, ${name}. Your message is in and we will reply to ${email}.`,
  quote: (name, email) => `Thanks, ${name}. Your request is in and a quote is on its way to ${email}.`,
};

export default function CheckedForm({ kind, msgClass, note, children, ...rest }) {
  const [msg, setMsg] = useState('');
  const submit = e => {
    e.preventDefault();
    const form = e.currentTarget;
    const bad = [...form.querySelectorAll('[required]')].filter(f => {
      const no = !f.value.trim() || (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value));
      f.setAttribute('aria-invalid', no);
      return no;
    });
    if (bad.length) { setMsg(`${bad.length === 1 ? 'One field needs' : bad.length + ' fields need'} a look. Check the ones outlined in red.`); bad[0].focus(); return; }
    setMsg(THANKS[kind](form.elements.name.value.trim().split(' ')[0], form.elements.email.value.trim()));
    if (kind === 'contact') form.elements.message.value = '';
  };
  return (
    <form noValidate onSubmit={submit} {...rest}>
      {children}
      <p className={msgClass} role="status">{msg}</p>
      {note}
    </form>
  );
}
