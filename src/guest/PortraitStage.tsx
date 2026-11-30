import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { eventConfig } from '../shared/eventConfig';

// The supplied portrait is an opaque white-background PNG. Build only an alpha
// silhouette for the outline; the original portrait is still rendered unchanged.
// Flooding from the edges preserves enclosed white details in the clothing.
function silhouette(image: HTMLImageElement) {
  const width = 512, height = Math.round(width * 960 / 1025);
  const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return null;
  context.drawImage(image, 0, 0, width, height);
  const pixels = context.getImageData(0, 0, width, height);
  const background = new Uint8Array(width * height);
  const queue = new Uint32Array(width * height);
  let read = 0, write = 0;
  const offer = (index: number) => {
    if (background[index]) return;
    const at = index * 4;
    if (pixels.data[at] < 244 || pixels.data[at + 1] < 244 || pixels.data[at + 2] < 244) return;
    background[index] = 1; queue[write++] = index;
  };
  for (let x = 0; x < width; x++) { offer(x); offer((height - 1) * width + x); }
  for (let y = 0; y < height; y++) { offer(y * width); offer(y * width + width - 1); }
  while (read < write) {
    const at = queue[read++], x = at % width;
    if (x) offer(at - 1);
    if (x < width - 1) offer(at + 1);
    if (at >= width) offer(at - width);
    if (at < width * (height - 1)) offer(at + width);
  }
  for (let index = 0; index < background.length; index++) {
    pixels.data[index * 4] = pixels.data[index * 4 + 1] = pixels.data[index * 4 + 2] = 255;
    pixels.data[index * 4 + 3] = background[index] ? 0 : 255;
  }
  context.putImageData(pixels, 0, 0);
  return canvas.toDataURL();
}

export function PortraitStage({ holding, children }: { holding: boolean; children: ReactNode }) {
  const image = useRef<HTMLImageElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const [mask, setMask] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [outlineScale, setOutlineScale] = useState(1.7);
  const filterId = useId();
  useEffect(() => {
    const element = image.current;
    if (!element) return;
    const prepare = () => { try { setMask(silhouette(element)); } catch { /* Art still works if canvas is unavailable. */ } };
    if (element.complete && element.naturalWidth) prepare();
    else element.addEventListener('load', prepare, { once: true });
    return () => element.removeEventListener('load', prepare);
  }, []);
  useLayoutEffect(() => {
    const measure = () => { if (art.current?.clientWidth) setOutlineScale(512 / art.current.clientWidth); };
    const observer = new ResizeObserver(measure);
    if (art.current) observer.observe(art.current);
    measure(); return () => observer.disconnect();
  }, []);
  return <div className={`portrait-stage ${holding ? 'is-holding' : ''}`}>
    <div className="portrait-art" ref={art}>
      {!failed ? <img ref={image} className="childhood-portrait" src={eventConfig.portrait} width="1025" height="960" alt="Anjana and Aravindh as children, sitting together" fetchPriority="high" onError={() => setFailed(true)} /> : <div className="portrait-fallback">{eventConfig.names}</div>}
      {mask && <svg className="portrait-outline" viewBox="0 0 512 480" aria-hidden="true">
        <defs><filter id={filterId} x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
          <feMorphology in="SourceAlpha" operator="dilate" radius={7.5 * outlineScale} result="outer" />
          <feMorphology in="SourceAlpha" operator="dilate" radius={6 * outlineScale} result="gap" />
          <feComposite in="outer" in2="gap" operator="out" result="ring" />
          <feGaussianBlur in="ring" stdDeviation={.35 * outlineScale} result="smooth-ring" />
          <feFlood className="outline-color" result="ink" /><feComposite in="ink" in2="smooth-ring" operator="in" />
        </filter></defs>
        <image href={mask} width="512" height="480" filter={`url(#${filterId})`} />
      </svg>}
      <img className="portrait-companion portrait-bear" src="/assets/images/teddy-bear.png" alt="" aria-hidden="true" />
      <img className="portrait-companion portrait-flower" src="/assets/images/crayon-daisy.png" alt="" aria-hidden="true" />
      <div className="portrait-hearts" aria-hidden="true">{[0, 1, 2, 3].map((index) => <span key={index} className={`portrait-heart heart-${index}`}>
      <img className={holding ? 'heartbeat-still is-hidden' : 'heartbeat-still'} src={eventConfig.heartbeatStatic} alt="" />
      {holding && <img className="heartbeat-animated" src={eventConfig.heartbeat} alt="" />}
      </span>)}</div>
    </div>
    {children}
  </div>;
}
