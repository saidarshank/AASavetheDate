import { defaultTheme, type ThemeConfig } from './defaultTheme';
import { fontCatalog } from './fontCatalog';

function rgb(hex: string) { return [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)); }
function luminance(channels: number[]) {
  return channels.map((c) => c / 255).map((c) => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
}
export function contrast(a: string, b: string) {
  const x = luminance(rgb(a)), y = luminance(rgb(b));
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
function composite(foreground: string, background: string, alpha: number) {
  return '#' + rgb(foreground).map((c, i) => Math.round(c * alpha + rgb(background)[i] * (1 - alpha)).toString(16).padStart(2, '0')).join('');
}
const sameKeys = (a: object, b: object) => Object.keys(a).sort().join() === Object.keys(b).sort().join();
export function validateTheme(input: unknown): input is ThemeConfig {
  if (!input || typeof input !== 'object' || !sameKeys(input, defaultTheme)) return false;
  const theme = input as ThemeConfig;
  if (theme.schemaVersion !== 1 || !theme.palette || !theme.typography ||
    !sameKeys(theme.palette, defaultTheme.palette) || !sameKeys(theme.typography, defaultTheme.typography)) return false;
  const p = theme.palette;
  for (const [key, value] of Object.entries(p)) {
    if (key === 'panelAlpha') { if (typeof value !== 'number' || value < 0 || value > 1 || !Number.isFinite(value)) return false; }
    else if (typeof value !== 'string' || !/^#[a-f0-9]{6}$/i.test(value)) return false;
  }
  if (Object.values(theme.typography).some((font) => !Object.hasOwn(fontCatalog, font))) return false;
  const surfaces = [p.paper, composite(p.panel, p.paper, p.panelAlpha), p.tray];
  return surfaces.every((surface) => contrast(p.ink, surface) >= 4.5 && contrast(p.muted, surface) >= 4.5 && contrast(p.focus, surface) >= 3) &&
    contrast(p.input, surfaces[1]) >= 4.5 && contrast(p.submit, p.onSubmit) >= 4.5;
}
export function applyTheme(input: unknown, root: HTMLElement) {
  const theme = validateTheme(input) ? input : defaultTheme;
  for (const [key, value] of Object.entries(theme.palette)) {
    const cssName = key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
    root.style.setProperty(`--color-${cssName}`, String(value));
  }
  root.style.setProperty('--font-display', fontCatalog[theme.typography.displayFontId].family);
  root.style.setProperty('--font-date', fontCatalog[theme.typography.dateFontId].family);
  root.style.setProperty('--font-body', fontCatalog[theme.typography.bodyFontId].family);
  return theme;
}
