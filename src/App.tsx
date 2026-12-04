import { isConfigured } from './lib/supabase';
import { VisitorApp } from './visitor/VisitorApp';
import { AdminApp } from './admin/AdminApp';
import { SetupNotice } from './admin/SetupNotice';

/** Tiny router: "/admin" → dashboard, everything else → the public experience. */
export function App() {
  const isAdmin = window.location.pathname.replace(/\/+$/, '').endsWith('/admin');
  if (!isConfigured) return <SetupNotice />;
  return isAdmin ? <AdminApp /> : <VisitorApp />;
}
