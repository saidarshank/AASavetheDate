import { createRoot } from 'react-dom/client';
import { BackgroundMusic } from './audio/BackgroundMusic';
import { ArtworkFilters } from './shared/ArtworkFilters';
import { BackgroundPattern } from './background/BackgroundPattern';
import { App } from './App';
import { applyTheme } from './theme/applyTheme';
import { defaultTheme } from './theme/defaultTheme';
import { eventConfig } from './shared/eventConfig';
import './styles/base.css';
import './styles/guest.css';
import './styles/private.css';

applyTheme(defaultTheme, document.documentElement);
document.documentElement.style.setProperty('--motion-morph-ms', `${eventConfig.morphMs}ms`);
function viewport() {
  const height = window.visualViewport?.height ?? window.innerHeight;
  const root = document.documentElement;
  root.style.setProperty('--visual-height', `${height}px`);
  root.style.setProperty('--visual-top', `${window.visualViewport?.offsetTop ?? 0}px`);
  // Keyboard-driven resizes need the compact form even when layout media queries
  // continue reporting the full iOS layout viewport height.
  root.dataset.compactViewport = String(height < 420);
  root.dataset.tinyViewport = String(height < 280);
}
viewport();
window.visualViewport?.addEventListener('resize', viewport);
window.visualViewport?.addEventListener('scroll', viewport);
window.addEventListener('resize', viewport);
createRoot(document.getElementById('root')!).render(<><BackgroundMusic /><ArtworkFilters /><BackgroundPattern /><App /></>);
