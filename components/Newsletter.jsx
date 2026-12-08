'use client';
import { useState } from 'react';

// Front end only for now: nothing is sent yet.
export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const submit = e => {
    e.preventDefault();
    const v = email.trim();
    setMsg(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? `You are on the list, ${v}.` : 'That email looks off. Check the address and try again.');
  };
  return (
    <>
      <label className="news-label" htmlFor="news-email">Email address</label>
      <form className="news" noValidate onSubmit={submit}>
        <input id="news-email" type="email" placeholder="you@email.com" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
        <button className="btn sm">Sign me up</button>
      </form>
      <p className="news-msg" role="status">{msg}</p>
    </>
  );
}
