import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { HeartShape } from '../components/Icons';
import { Btn, Spinner } from './ui';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setInfo('');
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) setError(error.message === 'Invalid login credentials' ? 'Wrong email or password.' : error.message);
  };

  const reset = async () => {
    if (!email.trim()) return setError('Type your email first, then click “Forgot password”.');
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/admin`,
    });
    setBusy(false);
    if (error) setError(error.message);
    else setInfo('Check your inbox for a password reset link.');
  };

  return (
    <div className="grid min-h-full place-items-center bg-gradient-to-br from-rose-50 via-orange-50/40 to-pink-100 px-5 py-12">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl bg-white/90 p-8 shadow-2xl shadow-rose-200/60 backdrop-blur">
        <div className="mb-6 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-rose-100">
            <HeartShape size={28} className="text-rose-500" />
          </div>
          <h1 className="mt-4 text-xl font-semibold text-stone-800">Owner login</h1>
          <p className="mt-1 text-sm text-stone-500">Sign in to edit your love confession</p>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-[0.8rem] font-semibold text-stone-600">Email</span>
          <input className="admin-input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="mt-4 block">
          <span className="mb-1.5 block text-[0.8rem] font-semibold text-stone-600">Password</span>
          <input
            className="admin-input"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        {error && <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        {info && <p className="mt-4 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{info}</p>}

        <Btn type="submit" variant="primary" disabled={busy} className="mt-6 w-full py-2.5">
          {busy ? <Spinner /> : 'Sign in'}
        </Btn>
        <button type="button" onClick={reset} className="mt-3 w-full text-center text-xs text-stone-400 hover:text-rose-500">
          Forgot password?
        </button>
        <a href="/" className="mt-6 block text-center text-xs text-stone-400 hover:text-rose-500">
          ← Back to the website
        </a>
      </form>
    </div>
  );
}
