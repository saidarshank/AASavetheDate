import type { FontId } from './fontCatalog';
export type ThemeConfig = {
  schemaVersion: 1;
  palette: {
    paper: string; ink: string; accent: string; panel: string; panelAlpha: number;
    outline: string; disc: string; tray: string; submit: string; onSubmit: string;
    input: string; muted: string; focus: string; error: string;
  };
  typography: { displayFontId: FontId; dateFontId: FontId; bodyFontId: FontId };
};
export const defaultTheme: ThemeConfig = {
  schemaVersion: 1,
  palette: {
    paper: '#F5EDE4', ink: '#8B3825', accent: '#A6462C', panel: '#F9D8CA',
    panelAlpha: 0.6, outline: '#C58B73', disc: '#F4BCA5', tray: '#F3BAA2',
    submit: '#953E29', onSubmit: '#FFFFFF', input: '#833621', muted: '#70483D',
    focus: '#75301F', error: '#A12C25',
  },
  typography: { displayFontId: 'great-vibes', dateFontId: 'cormorant', bodyFontId: 'jost' },
};
// A second bundled palette demonstrates config-only theming. Artwork stays original.
export const roseTheme: ThemeConfig = {
  ...defaultTheme,
  palette: { ...defaultTheme.palette, paper: '#F8F0ED', ink: '#743749', accent: '#83384F',
    panel: '#F4D5DF', outline: '#B57D90', disc: '#ECC1D0', tray: '#ECC1D0',
    submit: '#743749', input: '#743749', muted: '#6B4855', focus: '#60283C' },
};
