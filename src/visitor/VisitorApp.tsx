import { useEffect, useState } from 'react';
import { fetchPublished } from '../lib/api';
import { DEFAULT_CONTENT, fill } from '../lib/defaults';
import { themeStyle } from '../lib/theme';
import type { SiteContent } from '../lib/types';
import { useMediaUrls } from '../hooks/useMediaUrls';
import { Experience } from './Experience';
import { FloatingHearts } from '../components/FloatingHearts';
import { HeartShape } from '../components/Icons';

function Screen({ children, content = DEFAULT_CONTENT }: { children: React.ReactNode; content?: SiteContent }) {
  return (
    <div className="love-bg relative grid h-full place-items-center overflow-hidden px-6 text-center" style={themeStyle(content.design)}>
      <FloatingHearts intensity="subtle" sparkles />
      <div className="relative z-10 max-w-md">{children}</div>
    </div>
  );
}

export function VisitorApp() {
  const [state, setState] = useState<
    { kind: 'loading' } | { kind: 'error'; message: string } | { kind: 'empty' } | { kind: 'ready'; content: SiteContent }
  >({ kind: 'loading' });

  const load = () => {
    setState({ kind: 'loading' });
    fetchPublished()
      .then((r) => setState(r ? { kind: 'ready', content: r.content } : { kind: 'empty' }))
      .catch((e: Error) => setState({ kind: 'error', message: e.message }));
  };

  useEffect(load, []);

  const content = state.kind === 'ready' ? state.content : null;
  const { urls } = useMediaUrls(content);

  useEffect(() => {
    if (content) document.title = fill(content.settings.siteTitle, content);
  }, [content]);

  if (state.kind === 'loading') {
    return (
      <Screen>
        <HeartShape size={56} className="heartbeat mx-auto text-primary" />
        <p className="mt-5 font-heading text-xl text-accent/80">Opening something special…</p>
      </Screen>
    );
  }
  if (state.kind === 'error') {
    return (
      <Screen>
        <HeartShape size={44} className="mx-auto text-primary/70" />
        <p className="mt-4 font-heading text-2xl text-accent">Oops, the page couldn’t load.</p>
        <p className="mt-2 text-sm text-accent/60">Please check your connection and try again.</p>
        <button type="button" onClick={load} className="btn-love mt-6 rounded-full px-6 py-2.5 text-sm font-semibold">
          Try again
        </button>
      </Screen>
    );
  }
  if (state.kind === 'empty') {
    return (
      <Screen>
        <HeartShape size={56} className="heartbeat mx-auto text-primary" />
        <p className="mt-5 font-letter text-3xl text-accent">Something special is being prepared for you… come back soon ♡</p>
      </Screen>
    );
  }
  return (
    <div className="h-full">
      <Experience content={state.content} media={urls} mode="visitor" />
    </div>
  );
}
