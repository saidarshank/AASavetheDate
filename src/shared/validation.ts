import GraphemeSplitter from 'grapheme-splitter';

const segmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
const fallback = new GraphemeSplitter();
export const graphemes = (text: string): string[] => segmenter
  ? Array.from(segmenter.segment(text), (part) => part.segment)
  : fallback.splitGraphemes(text);
export const characterCount = (text: string) => graphemes(text).length;
export const normalizeText = (text: string) => text.trim().normalize('NFC');

export function validateWish(name: string, message: string) {
  const clean = { name: normalizeText(name), message: normalizeText(message) };
  if (!clean.message) throw new Error('Write a little wish before sending.');
  if (characterCount(clean.message) > 150) throw new Error('Keep your wish within 150 characters.');
  if (!clean.name) throw new Error('Let them know who this wish is from.');
  if (characterCount(clean.name) > 60) throw new Error('Keep your name within 60 characters.');
  if (new TextEncoder().encode(clean.message).length > 4096) throw new Error('This wish is too large. Please shorten it.');
  return clean;
}
