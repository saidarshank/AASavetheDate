import { lazy, Suspense, useEffect, useState } from 'react';
import { PrivateAccess } from './private/PrivateAccess';
import { ReceiverShell } from './guest/ReceiverShell';

const PrivatePage = lazy(() => import('./private/PrivatePage'));
export function App() {
  const [visit, setVisit] = useState(0);
  useEffect(() => {
    const restore = (event: PageTransitionEvent) => { if (event.persisted) setVisit((value) => value + 1); };
    window.addEventListener('pageshow', restore);
    return () => window.removeEventListener('pageshow', restore);
  }, []);
  if (location.pathname === '/private') {
    return <PrivateAccess key={visit}><Suspense fallback={<p className="loading-copy">Gathering all the love…</p>}><PrivatePage /></Suspense></PrivateAccess>;
  }
  if (location.pathname !== '/') return <main className="unavailable-page"><h1>This page isn’t available</h1><p>Please return to the invitation.</p><a className="text-button" href="/">Back to the invitation</a></main>;
  return <ReceiverShell key={visit} />;
}
