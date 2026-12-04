import { HeartShape } from '../components/Icons';

/** Shown when the Supabase environment variables are missing. */
export function SetupNotice() {
  return (
    <div className="grid min-h-full place-items-center bg-rose-50 px-6 py-12">
      <div className="max-w-lg rounded-3xl bg-white p-8 shadow-xl shadow-rose-100">
        <HeartShape size={36} className="text-rose-500" />
        <h1 className="mt-4 text-2xl font-semibold text-stone-800">Almost there — connect Supabase</h1>
        <p className="mt-2 text-stone-600">
          This website needs a Supabase project to store your content and photos. Create a file called{' '}
          <code className="rounded bg-rose-50 px-1.5 text-rose-600">.env.local</code> in the project folder (or set
          these as environment variables on your hosting provider):
        </p>
        <pre className="mt-4 overflow-x-auto rounded-xl bg-stone-900 p-4 text-sm text-rose-100">
{`VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key`}
        </pre>
        <p className="mt-4 text-sm text-stone-500">
          Then run the SQL in <code>supabase/migrations/0001_init.sql</code> and restart / redeploy. Full steps are in the
          README.
        </p>
      </div>
    </div>
  );
}
