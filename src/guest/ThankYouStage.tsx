import { useEffect, useRef, useState } from 'react';
import { eventConfig } from '../shared/eventConfig';

export function ThankYouStage({ onBack }: { onBack: () => void }) {
  const title = useRef<HTMLHeadingElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => { title.current?.focus({ preventScroll: true }); }, []);
  return <section className="thank-you-stage" aria-labelledby="thank-you-title">
    <h1 ref={title} tabIndex={-1} id="thank-you-title" className="sr-only">Thank you for your wishes. We’ll take this to them.</h1>
    <div className="thank-you-art">
      <svg className="thank-you-lettering" viewBox="0 0 360 420" aria-hidden="true"><defs>
        <path id="thanks-top" d="M 29 170 A 151 151 0 0 1 331 170" />
        <path id="thanks-bottom" d="M 12 220 A 168 153 0 0 0 348 220" />
      </defs>
        <text><textPath href="#thanks-top" startOffset="50%" textAnchor="middle">{eventConfig.copy.thanks}</textPath></text>
        <text><textPath href="#thanks-bottom" startOffset="50%" textAnchor="middle">{eventConfig.copy.delivery}</textPath></text>
      </svg>
      {failed ? <p className="parrot-fallback">With all our love</p> : <img src={eventConfig.parrot} width="670" height="830" alt="A green parrot resting on a pink lotus" onError={() => setFailed(true)} />}
    </div>
    <p className="success-note">{import.meta.env.DEV ? 'Your wish is saved in this local preview.' : 'Your wish has been received.'}</p>
    <button className="text-button back-to-date" onClick={onBack}>Back to the date</button>
  </section>;
}
