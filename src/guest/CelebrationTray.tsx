import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { reactions, type ReactionId } from '../reactions/types';
export function CelebrationTray({ disabled, onReact, onWish }: {
  disabled: boolean; onReact: (id: ReactionId) => void; onWish: () => void;
}) {
  const [tilts] = useState(() => Array.from({ length: 5 }, () => (Math.random() > .5 ? 1 : -1) * (9 + Math.random() * 9)));
  const animations = useRef(new Map<HTMLElement, Animation>());
  useEffect(() => {
    const current = animations.current;
    return () => { current.forEach(animation => animation.cancel()); current.clear(); };
  }, []);
  const pop = (button: HTMLButtonElement) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const emoji = button.firstElementChild as HTMLElement;
    animations.current.get(emoji)?.cancel();
    const tilt = (Math.random() > .5 ? 1 : -1) * (16 + Math.random() * 10);
    const animation = emoji.animate([
      { transform: 'translateY(0) rotate(0deg) scale(1)' },
      { transform: `translateY(-10px) rotate(${tilt}deg) scale(1.5)`, offset: .42 },
      { transform: 'translateY(0) rotate(0deg) scale(1)' },
    ], { duration: 480, easing: 'cubic-bezier(.2,.8,.25,1)' });
    animations.current.set(emoji, animation);
    animation.onfinish = () => animations.current.delete(emoji);
  };
  return <div className="reaction-tray" role="group" aria-label="Celebrate with Anjana and Aravindh">
    {[...reactions, { id: 'wish', emoji: '📝', label: 'Write a wish' }].map((reaction, index) =>
      <button key={reaction.id} className={`reaction-button ${reaction.id === 'wish' ? 'note-button' : ''}`} aria-label={reaction.label} disabled={disabled}
        style={{ '--emoji-tilt': `${tilts[index]}deg`, '--emoji-delay': `${index * .43}s` } as CSSProperties}
        onClick={event => { pop(event.currentTarget); if (reaction.id === 'wish') onWish(); else onReact(reaction.id as ReactionId); }}>
        <span className="tray-emoji" aria-hidden="true">{reaction.emoji}</span>
      </button>)}
  </div>;
}
