export const fontCatalog = {
  'great-vibes': { family: '"Great Vibes", "Apple Chancery", cursive', role: 'display' },
  'cormorant': { family: '"Cormorant Garamond", Georgia, serif', role: 'date' },
  'jost': { family: '"Jost", system-ui, sans-serif', role: 'body' },
  'system-serif': { family: 'Georgia, "Times New Roman", serif', role: 'any' },
  'system-sans': { family: 'system-ui, sans-serif', role: 'any' },
} as const;
export type FontId = keyof typeof fontCatalog;
