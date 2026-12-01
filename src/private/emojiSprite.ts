// Fit the entire painted glyph inside a circle; never crop it to a circle.
export function glyphPlacement(alpha: Uint8ClampedArray, width: number, height: number, targetSize: number) {
  let left = width, top = height, right = -1, bottom = -1;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (alpha[(y * width + x) * 4 + 3]) {
    left = Math.min(left, x); right = Math.max(right, x);
    top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  if (right < 0) return { scale: 1, x: 0, y: 0 };
  const cx = (left + right + 1) / 2, cy = (top + bottom + 1) / 2;
  let radius = 0;
  for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) if (alpha[(y * width + x) * 4 + 3]) {
    radius = Math.max(radius, Math.hypot(x + .5 - cx, y + .5 - cy) + Math.SQRT1_2);
  }
  const scale = (targetSize / 2 - 1) / Math.max(radius, 1);
  return { scale, x: targetSize / 2 - cx * scale, y: targetSize / 2 - cy * scale };
}
export function makeEmojiSprite(emoji: string, size = 64) {
  const source = document.createElement('canvas');
  const ink = source.getContext('2d', { willReadFrequently: true })!;
  const font = '128px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
  ink.font = font;
  const metrics = ink.measureText(emoji);
  const left = metrics.actualBoundingBoxLeft, right = metrics.actualBoundingBoxRight;
  const ascent = metrics.actualBoundingBoxAscent, descent = metrics.actualBoundingBoxDescent;
  source.width = Math.max(1, Math.ceil(left + right + 40));
  source.height = Math.max(1, Math.ceil(ascent + descent + 40));
  ink.font = font; ink.textAlign = 'left'; ink.textBaseline = 'alphabetic';
  ink.fillText(emoji, 20 + left, 20 + ascent);
  const fit = glyphPlacement(ink.getImageData(0, 0, source.width, source.height).data, source.width, source.height, size);
  const sprite = document.createElement('canvas'); sprite.width = sprite.height = size;
  sprite.getContext('2d')!.drawImage(source, fit.x, fit.y, source.width * fit.scale, source.height * fit.scale);
  return sprite;
}
