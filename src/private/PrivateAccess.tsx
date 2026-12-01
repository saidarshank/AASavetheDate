import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { ParrotLoader } from '../guest/ParrotLoader';
import { eventConfig } from '../shared/eventConfig';

export function PrivateAccess({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const ready = useCallback(() => setLoading(false), []);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/private/session', { signal: controller.signal, cache: 'no-store' })
      .then((response) => response.json()).then((data) => setAuthenticated(data.authenticated === true))
      .catch(() => {}).finally(() => setChecking(false));
    return () => controller.abort();
  }, []);
  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/private/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: data.get('userId'), password: data.get('password') }) });
      const result = await response.json();
      if (!response.ok || !result.authenticated) throw new Error(result.error || 'Unable to sign in. Please try again.');
      setAuthenticated(true);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to sign in. Please try again.'); }
    finally { setBusy(false); }
  }
  if (loading || checking) return <main className="receiver-shell"><ParrotLoader onReady={ready} /></main>;
  if (authenticated) return children;
  return <main className="private-login"><form onSubmit={(event) => void login(event)}>
    <div className="login-monogram-ring"><span><img src={eventConfig.monogram} alt="AA" width="368" height="338" /></span></div>
    <h1>All the love</h1><p>Just for Anjana &amp; Aravindh</p>
    <label htmlFor="userId">User ID</label><input id="userId" name="userId" autoComplete="username" required maxLength={100} autoCapitalize="none" spellCheck={false} />
    <label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required maxLength={200} />
    {error && <p role="alert">{error}</p>}
    <button type="submit" disabled={busy}>{busy ? 'Opening…' : 'Open our wishes'}</button>
  </form></main>;
}
