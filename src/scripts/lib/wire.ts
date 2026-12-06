/** Tiny 3D wireframe helpers for the bracket-framed section icons. */

export type Vec3 = [number, number, number];
export type Shape = { v: Vec3[]; e: [number, number][]; fill?: number[] };

const box = (w: number, h: number, d: number, ox = 0, oy = 0, oz = 0): Shape => {
  const v: Vec3[] = [];
  for (const x of [-w, w]) for (const y of [-h, h]) for (const z of [-d, d]) v.push([x + ox, y + oy, z + oz]);
  const e: [number, number][] = [
    [0, 1], [2, 3], [4, 5], [6, 7],
    [0, 2], [1, 3], [4, 6], [5, 7],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  return { v, e };
};

const merge = (...shapes: Shape[]): Shape => {
  const out: Shape = { v: [], e: [] };
  for (const s of shapes) {
    const o = out.v.length;
    out.v.push(...s.v);
    out.e.push(...s.e.map(([a, b]) => [a + o, b + o] as [number, number]));
  }
  return out;
};

const ring = (r: number, y: number, n = 16, axis: 'y' | 'z' = 'y'): Shape => {
  const v: Vec3[] = [];
  const e: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    v.push(axis === 'y' ? [Math.cos(t) * r, y, Math.sin(t) * r] : [Math.cos(t) * r, Math.sin(t) * r, y]);
    e.push([i, (i + 1) % n]);
  }
  return { v, e };
};

const PHI = (1 + Math.sqrt(5)) / 2;

export const shapes: Record<string, Shape> = {
  /* hero: the seal cube */
  seal: { ...box(1, 1, 1), fill: [1, 3, 7, 5] },
  /* projects: a browser window, front pane + depth */
  browser: merge(box(1.25, 0.9, 0.12), { v: [[-1.25, 0.55, 0.12], [1.25, 0.55, 0.12]], e: [[0, 1]] }),
  /* services: three stacked layers */
  layers: merge(box(1, 0.08, 1, 0, -0.7), box(1, 0.08, 1, 0, 0), box(1, 0.08, 1, 0, 0.7)),
  /* experiments: a flask (cone + neck) */
  flask: (() => {
    const base = ring(1, -0.9, 12);
    const neck = ring(0.32, 0.35, 12);
    const top = ring(0.32, 0.95, 12);
    const s = merge(base, neck, top);
    for (let i = 0; i < 12; i += 3) s.e.push([i, 12 + i], [12 + i, 24 + i]);
    return s;
  })(),
  /* skills: a card */
  card: merge(box(0.75, 1.1, 0.06), { v: [[-0.75, 0.7, 0.06], [0.75, 0.7, 0.06], [-0.75, -0.7, 0.06], [0.75, -0.7, 0.06]], e: [[0, 1], [2, 3]] }),
  /* places: a globe */
  globe: merge(ring(1, 0, 18), ring(0.7, 0.7, 14), ring(0.7, -0.7, 14), ring(1, 0, 18, 'z')),
  /* about: an icosahedron */
  ico: (() => {
    const v: Vec3[] = [
      [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0], [0, -1, PHI], [0, 1, PHI],
      [0, -1, -PHI], [0, 1, -PHI], [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
    ].map(([x, y, z]) => [x / 1.9, y / 1.9, z / 1.9] as Vec3);
    const e: [number, number][] = [];
    for (let i = 0; i < 12; i++)
      for (let j = i + 1; j < 12; j++) {
        const d = Math.hypot(v[i][0] - v[j][0], v[i][1] - v[j][1], v[i][2] - v[j][2]);
        if (Math.abs(d - 2 / 1.9) < 0.05) e.push([i, j]);
      }
    return { v, e };
  })(),
  /* contact: an envelope */
  envelope: merge(box(1.2, 0.8, 0.1), { v: [[-1.2, 0.8, 0.1], [0, 0, 0.1], [1.2, 0.8, 0.1]], e: [[0, 1], [1, 2]] }),
};

export function drawShape(
  ctx: CanvasRenderingContext2D,
  shape: Shape,
  size: number,
  ay: number,
  ax: number,
  ink: string,
  accent: string,
): void {
  const c = Math.cos(ay), s = Math.sin(ay), ct = Math.cos(ax), st = Math.sin(ax);
  const k = size * 0.3;
  const p = shape.v.map(([x, y, z]) => {
    const x1 = x * c + z * s, z1 = -x * s + z * c;
    const y1 = y * ct - z1 * st;
    return [size / 2 + x1 * k, size / 2 - y1 * k] as [number, number];
  });
  ctx.clearRect(0, 0, size, size);
  if (shape.fill) {
    ctx.beginPath();
    shape.fill.forEach((i, n) => (n ? ctx.lineTo(...p[i]) : ctx.moveTo(...p[i])));
    ctx.closePath();
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.9;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.strokeStyle = ink;
  ctx.lineWidth = Math.max(1.2, size / 40);
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (const [a, b] of shape.e) {
    ctx.moveTo(...p[a]);
    ctx.lineTo(...p[b]);
  }
  ctx.stroke();
}
