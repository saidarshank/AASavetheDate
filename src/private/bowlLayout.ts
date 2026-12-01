// A fixed logical canvas is scaled uniformly on every device. Each emoji owns a
// disjoint square; glyphs are clipped to it, including oversized platform glyphs.
export const bowlPolygon: [
    number,
    number
][] = [];
function curve(a: number[], b: number[], c: number[], d: number[]) {
    for (let i = 0; i <= 100; i++) {
        const t = i / 100, u = 1 - t;
        bowlPolygon.push([u ** 3 * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t ** 3 * d[0], u ** 3 * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t ** 3 * d[1]]);
    }
}
curve([22, 55], [27, 187], [83, 244], [200, 244]);
curve([200, 244], [317, 244], [373, 187], [378, 55]);
export function insideBowl(x: number, y: number) {
    let inside = false;
    for (let i = 0, j = bowlPolygon.length - 1; i < bowlPolygon.length; j = i++) {
        const [xi, yi] = bowlPolygon[i], [xj, yj] = bowlPolygon[j];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi)
            inside = !inside;
    }
    return inside;
}
export function layoutBowl(count: number) {
    if (!Number.isInteger(count) || count < 0 || count > 120)
        throw new Error('Bowl capacity exceeded');
    for (let cell = 24; cell >= 12; cell--) {
        const slots: {
            x: number;
            y: number;
            size: number;
        }[] = [];
        const half = cell / 2;
        for (let y = 234 - half; y >= 65 + half; y -= cell)
            for (let x = 30 + half; x <= 370 - half; x += cell) {
                if ([-half, half].every(dx => [-half, half].every(dy => insideBowl(x + dx, y + dy))))
                    slots.push({ x, y, size: cell - 4 });
            }
        if (slots.length >= count)
            return slots.slice(0, count);
    }
    throw new Error('Cannot safely place every emoji');
}
