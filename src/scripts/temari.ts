/**
 * Temari: a Japanese thread ball drawn as an icosahedral wireframe on canvas.
 * Each of the 20 spherical panels can link to an item; hovering one maps the
 * item's image onto the curved panel. Used by the hero (full ball) and the
 * footer (dome cut by the bottom edge).
 */
import { motion, visibleLoop, cssVar, sizeCanvas } from './lib/core';

export type TemariItem = { name: string; role: string; href: string; img?: string };

type V3 = [number, number, number];
type Face = { a: V3; b: V3; c: V3; cen: V3; rings: V3[][]; item: TemariItem | null };
type Options = {
  items: TemariItem[];
  /** face index -> item index (null = plain stitched panel) */
  faceMap?: (number | null)[];
  dome?: boolean;
  onFront?: (item: TemariItem, hovered: boolean) => void;
  onOpen?: (item: TemariItem) => void;
  onInteract?: () => void;
};

const norm = (v: V3): V3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; };
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const slerp = (a: V3, b: V3, t: number) => norm(lerp(a, b, t));
const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];

const P = (1 + Math.sqrt(5)) / 2;
const VERTS: V3[] = ([
  [-1, P, 0], [1, P, 0], [-1, -P, 0], [1, -P, 0], [0, -1, P], [0, 1, P],
  [0, -1, -P], [0, 1, -P], [P, 0, -1], [P, 0, 1], [-P, 0, -1], [-P, 0, 1],
] as V3[]).map(norm);
const FACES = [
  [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
  [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
];
const EDGES: [number, number][] = [];
for (const f of FACES)
  for (const [a, b] of [[f[0], f[1]], [f[1], f[2]], [f[2], f[0]]] as [number, number][])
    if (!EDGES.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) EDGES.push([a, b]);

/* The red obi: two threads circling the ball on a tilted axis. */
const OBI: V3[][] = (() => {
  const axis = norm([0.35, 1, 0.15]);
  const p1 = norm([axis[1], -axis[0], 0]);
  const p2: V3 = [axis[1] * p1[2] - axis[2] * p1[1], axis[2] * p1[0] - axis[0] * p1[2], axis[0] * p1[1] - axis[1] * p1[0]];
  return [-0.05, 0.05].map((h) => {
    const r = Math.sqrt(1 - h * h);
    return Array.from({ length: 97 }, (_, i) => {
      const t = (i / 96) * Math.PI * 2;
      return add(add(scale(axis, h), scale(p1, Math.cos(t) * r)), scale(p2, Math.sin(t) * r));
    });
  });
})();

type M3 = number[];
const mul = (A: M3, B: M3): M3 => {
  const C: number[] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) C[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
  return C;
};
const rotY = (t: number): M3 => [Math.cos(t), 0, Math.sin(t), 0, 1, 0, -Math.sin(t), 0, Math.cos(t)];
const rotX = (t: number): M3 => [1, 0, 0, 0, Math.cos(t), -Math.sin(t), 0, Math.sin(t), Math.cos(t)];

const DEFAULT_MAP = [0, null, 1, null, 2, 3, null, 4, null, 5, 6, null, 7, null, 8, null, 9, null, null, null];

export function mountTemari(stage: HTMLElement, canvas: HTMLCanvasElement, opts: Options): () => void {
  const map = opts.faceMap ?? DEFAULT_MAP;
  const faces: Face[] = FACES.map((f, i) => {
    const [a, b, c] = f.map((k) => VERTS[k]) as [V3, V3, V3];
    const cen = norm(add(add(a, b), c));
    const ring = (t: number) => [a, b, c].map((v) => norm(lerp(v, cen, t)));
    const idx = map[i];
    return { a, b, c, cen, rings: [ring(0.38), ring(0.7)], item: idx == null ? null : opts.items[idx] ?? null };
  });

  const INK = cssVar('--ink'), SEAL = cssVar('--seal'), PAPER = cssVar('--paper'), RAISED = cssVar('--paper-raised');
  const images = new Map<string, HTMLImageElement>();
  const loadImages = () => {
    for (const it of opts.items)
      if (it.img && !images.has(it.img)) {
        const im = new Image();
        im.decoding = 'async';
        im.src = it.img;
        im.onload = () => { dirty = true; };
        images.set(it.img, im);
      }
  };

  let M: M3 = mul(rotX(opts.dome ? -0.55 : -0.35), rotY(0.5));
  const rot = (v: V3): V3 => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];

  let ctx: CanvasRenderingContext2D;
  let W = 0, H = 0, R = 0, CX = 0, CY = 0;
  let hover: Face | null = null;
  let pointer: { x: number; y: number } | null = null;
  let drag: { x: number; y: number } | null = null;
  let moved = 0;
  let vel = { x: 0.0022, y: 0.0007 };
  let dirty = true;
  let lastFront: TemariItem | null = null;

  const resize = () => {
    const r = stage.getBoundingClientRect();
    W = r.width; H = r.height;
    ctx = sizeCanvas(canvas, W, H);
    if (opts.dome) { R = Math.min(W * 0.4, H * 0.92); CX = W / 2; CY = H + R * 0.08; }
    else { R = Math.min(W, H) * 0.4; CX = W / 2; CY = H / 2; }
    dirty = true;
  };
  const scr = (p: V3): V3 => [CX + p[0] * R, CY - p[1] * R, p[2]];
  const arc = (a: V3, b: V3, steps: number) => Array.from({ length: steps + 1 }, (_, i) => scr(rot(slerp(a, b, i / steps))));
  const facePath = (f: Face) => [...arc(f.a, f.b, 10), ...arc(f.b, f.c, 10), ...arc(f.c, f.a, 10)];
  const inside = (pts: V3[], x: number, y: number) => {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  };

  function stroke(pts: V3[], front: string, frontW: number, back: string, backW: number) {
    for (const side of [-1, 1]) {
      ctx.beginPath();
      let on = false;
      for (const p of pts) {
        const vis = side > 0 ? p[2] >= 0 : p[2] < 0;
        if (vis) { on ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); on = true; } else on = false;
      }
      ctx.strokeStyle = side > 0 ? front : back;
      ctx.lineWidth = side > 0 ? frontW : backW;
      ctx.stroke();
    }
  }

  /** Map an image onto a spherical triangle with affine sub-triangles. */
  function drawPanelImage(f: Face, img: HTMLImageElement) {
    const n = 5;
    const iw = img.naturalWidth, ih = img.naturalHeight;
    // cover-crop: the triangle (0.5,0)-(0,1)-(1,1) inside a square crop of the image
    const s = Math.min(iw, ih), ox = (iw - s) / 2, oy = (ih - s) / 2;
    const uv = (u: number, v: number, w: number): [number, number] => {
      const x = u * 0.5 + v * 0 + w * 1, y = u * 0 + v * 1 + w * 1;
      return [ox + x * s, oy + y * s];
    };
    const pt = (u: number, v: number, w: number) => scr(rot(norm(add(add(scale(f.a, u), scale(f.b, v)), scale(f.c, w)))));
    const tri = (p: V3[], t: [number, number][]) => {
      const [x0, y0] = t[0], [x1, y1] = t[1], [x2, y2] = t[2];
      const d = x0 * (y1 - y2) + x1 * (y2 - y0) + x2 * (y0 - y1);
      if (!d) return;
      const a = (p[0][0] * (y1 - y2) + p[1][0] * (y2 - y0) + p[2][0] * (y0 - y1)) / d;
      const b = (p[0][1] * (y1 - y2) + p[1][1] * (y2 - y0) + p[2][1] * (y0 - y1)) / d;
      const c = (p[0][0] * (x2 - x1) + p[1][0] * (x0 - x2) + p[2][0] * (x1 - x0)) / d;
      const dd = (p[0][1] * (x2 - x1) + p[1][1] * (x0 - x2) + p[2][1] * (x1 - x0)) / d;
      const e = (p[0][0] * (x1 * y2 - x2 * y1) + p[1][0] * (x2 * y0 - x0 * y2) + p[2][0] * (x0 * y1 - x1 * y0)) / d;
      const g = (p[0][1] * (x1 * y2 - x2 * y1) + p[1][1] * (x2 * y0 - x0 * y2) + p[2][1] * (x0 * y1 - x1 * y0)) / d;
      // expand the clip slightly to hide hairline seams between sub-triangles
      const cxm = (p[0][0] + p[1][0] + p[2][0]) / 3, cym = (p[0][1] + p[1][1] + p[2][1]) / 3;
      ctx.save();
      ctx.beginPath();
      p.forEach((q, i) => {
        const ex = q[0] + (q[0] - cxm) * 0.06, ey = q[1] + (q[1] - cym) * 0.06;
        i ? ctx.lineTo(ex, ey) : ctx.moveTo(ex, ey);
      });
      ctx.closePath();
      ctx.clip();
      ctx.transform(a, b, c, dd, e, g);
      ctx.drawImage(img, 0, 0);
      ctx.restore();
    };
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n - i; j++) {
        const k = n - i - j;
        const A: [number, number, number] = [i / n, j / n, k / n];
        const B: [number, number, number] = [(i + 1) / n, j / n, (k - 1) / n];
        const C: [number, number, number] = [i / n, (j + 1) / n, (k - 1) / n];
        tri([pt(...A), pt(...B), pt(...C)], [uv(...A), uv(...B), uv(...C)]);
        if (k > 1) {
          const D: [number, number, number] = [(i + 1) / n, (j + 1) / n, (k - 2) / n];
          tri([pt(...B), pt(...D), pt(...C)], [uv(...B), uv(...D), uv(...C)]);
        }
      }
  }

  const alpha = (hex: string, a: number) => `color-mix(in srgb, ${hex} ${Math.round(a * 100)}%, transparent)`;

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.fillStyle = alpha(RAISED, 0.88);
    ctx.fill();

    if (hover) {
      const pts = facePath(hover);
      const img = hover.item?.img ? images.get(hover.item.img) : undefined;
      ctx.save();
      ctx.beginPath();
      pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.closePath();
      ctx.fillStyle = INK;
      ctx.fill();
      ctx.clip();
      if (img && img.complete && img.naturalWidth) drawPanelImage(hover, img);
      else {
        ctx.strokeStyle = alpha(PAPER, 0.35);
        ctx.lineWidth = 1;
        for (let k = -H; k < W + H; k += 6) { ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k - H, H); ctx.stroke(); }
      }
      ctx.restore();
      ctx.beginPath();
      pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.closePath();
      ctx.strokeStyle = SEAL;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    for (const f of faces) {
      if (f === hover) continue;
      for (const ring of f.rings) {
        const pts = [...arc(ring[0], ring[1], 8), ...arc(ring[1], ring[2], 8), ...arc(ring[2], ring[0], 8)];
        stroke(pts, alpha(INK, 0.5), 0.9, alpha(INK, 0.07), 0.8);
      }
    }
    for (const [a, b] of EDGES) stroke(arc(VERTS[a], VERTS[b], 18), INK, 1.25, alpha(INK, 0.12), 1);
    for (const ring of OBI) stroke(ring.map((p) => scr(rot(p))), SEAL, 2, alpha(SEAL, 0.16), 1.2);

    ctx.beginPath();
    ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.25;
    ctx.stroke();

    for (const v of VERTS) {
      const p = scr(rot(v));
      if (p[2] < 0) continue;
      const hot = hover && (hover.a === v || hover.b === v || hover.c === v);
      ctx.fillStyle = hot ? SEAL : INK;
      ctx.beginPath();
      ctx.arc(p[0], p[1], hot ? 4.5 : 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    if (opts.dome) {
      // fade the lower part of the dome into the page
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      const g = ctx.createLinearGradient(0, H * 0.45, 0, H);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,0,0,0.92)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    dirty = false;
  }

  function front() {
    let best: Face | null = null, bz = -2;
    for (const f of faces) if (f.item) { const z = rot(f.cen)[2]; if (z > bz) { bz = z; best = f; } }
    const item = hover?.item ?? best?.item ?? null;
    if (item && item !== lastFront) { lastFront = item; opts.onFront?.(item, Boolean(hover)); }
  }

  function pick(x: number, y: number): Face | null {
    let best: Face | null = null, bz = 0.05;
    for (const f of faces) {
      if (!f.item) continue;
      const z = rot(f.cen)[2];
      if (z < bz) continue;
      if (inside(facePath(f), x, y)) { best = f; bz = z; }
    }
    return best;
  }

  const local = (e: PointerEvent) => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const setHover = (f: Face | null) => {
    if (f === hover) return;
    hover = f;
    dirty = true;
    stage.dataset.cursor = f?.item ? `Click to view ${f.item.name}` : 'Drag to spin';
    front();
  };
  const spin = (dx: number, dy: number) => { M = mul(rotX(dy), mul(rotY(dx), M)); dirty = true; };

  const onDown = (e: PointerEvent) => {
    loadImages();
    stage.setPointerCapture(e.pointerId);
    drag = local(e); moved = 0;
    stage.classList.add('is-dragging');
  };
  const onMove = (e: PointerEvent) => {
    loadImages();
    const p = local(e); pointer = p;
    if (drag) {
      const dx = p.x - drag.x, dy = p.y - drag.y;
      moved += Math.abs(dx) + Math.abs(dy);
      vel = { x: dx * 0.009, y: dy * 0.009 };
      spin(vel.x, vel.y);
      drag = p;
      if (moved > 6) opts.onInteract?.();
      if (motion.off) draw();
    }
    setHover(pick(p.x, p.y));
    if (motion.off && dirty) draw();
  };
  const onUp = (e: PointerEvent) => {
    stage.classList.remove('is-dragging');
    const click = moved < 6;
    drag = null;
    if (click) { const f = pick(local(e).x, local(e).y); if (f?.item) opts.onOpen?.(f.item); }
  };
  const onCancel = () => { drag = null; stage.classList.remove('is-dragging'); };
  const onLeave = () => { pointer = null; setHover(null); if (motion.off) draw(); };
  const onKey = (e: KeyboardEvent) => {
    const k = 0.2;
    if (e.key === 'ArrowLeft') spin(-k, 0);
    else if (e.key === 'ArrowRight') spin(k, 0);
    else if (e.key === 'ArrowUp') spin(0, -k);
    else if (e.key === 'ArrowDown') spin(0, k);
    else if (e.key === 'Enter') {
      const f = faces.filter((x) => x.item).sort((a, b) => rot(b.cen)[2] - rot(a.cen)[2])[0];
      if (f?.item) opts.onOpen?.(f.item);
      return;
    } else return;
    e.preventDefault();
    vel = { x: 0, y: 0 };
    opts.onInteract?.();
    front();
    draw();
  };

  stage.addEventListener('pointerdown', onDown);
  stage.addEventListener('pointermove', onMove);
  stage.addEventListener('pointerup', onUp);
  stage.addEventListener('pointercancel', onCancel);
  stage.addEventListener('pointerleave', onLeave);
  stage.addEventListener('keydown', onKey);
  stage.dataset.cursor = 'Drag to spin';

  const ro = new ResizeObserver(() => { resize(); draw(); });
  ro.observe(stage);
  resize();
  draw();
  front();

  const idle = { x: 0.0022, y: 0.0007 };
  const stopLoop = visibleLoop(stage, (dt) => {
    if (!drag) {
      const k = dt * 60;
      if (Math.hypot(vel.x, vel.y) > 0.0003) {
        spin(vel.x * k, vel.y * k);
        vel = { x: vel.x * 0.965 + idle.x * 0.035, y: vel.y * 0.965 + idle.y * 0.035 };
      }
    }
    if (pointer && !drag && dirty) setHover(pick(pointer.x, pointer.y));
    if (dirty) { draw(); if (!hover) front(); }
  });
  const unsub = motion.subscribe(() => draw());
  // Images load after the first idle moment so they never compete with the page's first paint.
  const idleId = 'requestIdleCallback' in window ? (window as any).requestIdleCallback(loadImages, { timeout: 2500 }) : setTimeout(loadImages, 1500);

  return () => {
    stopLoop();
    unsub();
    ro.disconnect();
    if ('cancelIdleCallback' in window) (window as any).cancelIdleCallback(idleId); else clearTimeout(idleId);
    stage.removeEventListener('pointerdown', onDown);
    stage.removeEventListener('pointermove', onMove);
    stage.removeEventListener('pointerup', onUp);
    stage.removeEventListener('pointercancel', onCancel);
    stage.removeEventListener('pointerleave', onLeave);
    stage.removeEventListener('keydown', onKey);
  };
}
