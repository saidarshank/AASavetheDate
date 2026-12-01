import { useState } from 'react';
import { eventConfig } from '../shared/eventConfig';
import { useSnapshot } from './useSnapshot';
import { BowlOfEmotions } from './BowlOfEmotions';
import { WishesList } from './WishesList';

export default function PrivatePage() {
  const [tab, setTab] = useState<'bowl' | 'wishes'>('bowl');
  const { snapshot, error } = useSnapshot(tab === 'bowl');
  return <main className="private-page">
    <div className="private-layout">
    <div className="private-sidebar">
    <header className="private-header"><img src={eventConfig.monogram} alt="AA" width="368" height="338" /><h1>All the love</h1><p>For {eventConfig.names}</p></header>
    </div>
    <div className="private-main">
    <nav className="private-tabs" aria-label="Your celebrations"><button aria-pressed={tab === 'bowl'} onClick={() => setTab('bowl')}>Bowl of emotions</button><button aria-pressed={tab === 'wishes'} onClick={() => setTab('wishes')}>Little wishes</button></nav>
    <div className="private-panel">
    {tab === 'bowl' ? <>
      {error && <p className="private-error" role="status">{snapshot ? 'Showing the last saved snapshot. ' : ''}{error}</p>}
      {snapshot ? <BowlOfEmotions snapshot={snapshot} /> : !error && <p className="loading-copy" role="status">Gathering all the love…</p>}
    </> : <WishesList />}
    </div>
    </div>
  </div></main>;
}
