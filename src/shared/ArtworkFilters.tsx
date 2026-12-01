// Remove only the monogram's white paper, without blending foreground ink with
// the animated background. Transparent filter-region pixels stay transparent.
export function ArtworkFilters() {
  return <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute', pointerEvents: 'none' }}><defs>
    <filter id="monogram-no-paper" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -1 -1 -1 3 0" />
    </filter>
  </defs></svg>;
}
