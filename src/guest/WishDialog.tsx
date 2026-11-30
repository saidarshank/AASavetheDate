import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { eventConfig } from '../shared/eventConfig';
import { characterCount, validateWish } from '../shared/validation';
import { getRepository } from '../data/repository';
import { createId } from '../shared/createId';

export type WishDialogHandle = { open: () => void };
export const WishDialog = forwardRef<WishDialogHandle, { onSuccess: () => void }>(function WishDialog({ onSuccess }, ref) {
  const dialog = useRef<HTMLDialogElement>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const [message, setMessage] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const sending = useRef(false);
  const identity = useRef<{ id: string; body: string } | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const chars = characterCount(message);
  const close = () => { if (!sending.current) dialog.current?.close(); };
  useImperativeHandle(ref, () => ({ open: () => {
    opener.current = document.activeElement as HTMLElement;
    setError('');
    dialog.current?.showModal();
    textarea.current?.focus({ preventScroll: true });
  } }), []);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending.current) return;
    try {
      const clean = validateWish(name, message);
      const body = JSON.stringify(clean);
      if (identity.current?.body !== body) identity.current = { id: createId(), body };
      sending.current = true; setSubmitting(true); setError('');
      const repository = await getRepository();
      await repository.submitWish({ wishId: identity.current.id, ...clean });
      dialog.current?.close();
      setMessage(''); setName(''); identity.current = null;
      onSuccess();
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Could not save your wish. Please retry.'); }
    finally { sending.current = false; setSubmitting(false); }
  };
  return <dialog ref={dialog} className="wish-dialog" aria-labelledby="wish-title" aria-describedby="wish-privacy"
    onCancel={(e) => { if (sending.current) e.preventDefault(); }}
    onClose={() => opener.current?.focus({ preventScroll: true })}
    onClick={(e) => { if (e.target === e.currentTarget) { const rect = e.currentTarget.getBoundingClientRect(); if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) close(); } }}>
    <form onSubmit={submit} noValidate>
      <button className="close-button" type="button" aria-label="Close wish composer" onClick={close} disabled={submitting}>×</button>
      <h2 id="wish-title">{eventConfig.copy.wishPrompt}</h2>
      <div className="wish-field">
      <label className="sr-only" htmlFor="wish-message">Your wish</label>
      <textarea id="wish-message" ref={textarea} name="message" value={message} onChange={(e) => { setMessage(e.target.value); setError(''); }}
        placeholder="A little wish for their forever…" rows={3} disabled={submitting} aria-invalid={chars > 150} aria-describedby="wish-counter wish-error" />
      <p id="wish-counter" className={`character-counter ${chars > 150 ? 'is-error' : ''}`}>{chars} / 150</p>
      </div>
      <div className="wish-signoff">
        <div className="wish-name"><label htmlFor="wish-name">With love,</label><input id="wish-name" name="name" autoComplete="name" placeholder="Your name" value={name} onChange={(e) => { setName(e.target.value); setError(''); }} disabled={submitting} /></div>
        <button className="submit-wish" type="submit" aria-label={submitting ? 'Saving your wish' : 'Send your wish'} disabled={submitting || chars > 150}>
          {submitting ? <span className="submitting-dot">···</span> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m21 3-7 18-4-7-7-4L21 3Z" /><path d="m10 14 11-11" /></svg>}
        </button>
      </div>
      <p id="wish-error" className="form-error" role="status">{error}</p>
      <p id="wish-privacy" className="privacy-note">{import.meta.env.DEV ? 'Local preview · your wish is saved only in this browser.' : 'Visual preview · shared delivery is not connected yet.'}</p>
    </form>
  </dialog>;
});
