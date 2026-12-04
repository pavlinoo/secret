import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { claimOwnership } from '../lib/api';
import { LoginPage } from './LoginPage';
import { Dashboard } from './Dashboard';
import { HeartShape } from '../components/Icons';
import { Btn } from './ui';

type Access = 'checking' | 'owner' | 'denied' | 'error';

export function AdminApp() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [access, setAccess] = useState<Access>('checking');
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Admin · Love Confession';
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id;
  useEffect(() => {
    if (!userId) return;
    setAccess('checking');
    claimOwnership()
      .then((ok) => setAccess(ok ? 'owner' : 'denied'))
      .catch((e: Error) => {
        setError(e.message);
        setAccess('error');
      });
  }, [userId]);

  if (session === undefined || (session && access === 'checking')) {
    return (
      <div className="grid h-full place-items-center bg-rose-50">
        <HeartShape size={40} className="heartbeat text-rose-400" />
      </div>
    );
  }

  if (!session) return <LoginPage />;

  if (access !== 'owner') {
    return (
      <div className="grid h-full place-items-center bg-rose-50 px-6">
        <div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-xl shadow-rose-100">
          <HeartShape size={32} className="mx-auto text-rose-400" />
          <h1 className="mt-3 text-xl font-semibold text-stone-800">
            {access === 'denied' ? 'This account isn’t the owner' : 'Something went wrong'}
          </h1>
          <p className="mt-2 text-sm text-stone-500">
            {access === 'denied'
              ? 'Only the website owner can open the dashboard. Please sign in with the owner account.'
              : error || 'Could not verify access. Did you run the SQL setup in Supabase?'}
          </p>
          <Btn variant="primary" className="mt-6" onClick={() => supabase.auth.signOut()}>
            Sign out
          </Btn>
        </div>
      </div>
    );
  }

  return <Dashboard email={session.user.email ?? ''} />;
}
