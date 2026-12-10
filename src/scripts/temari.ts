/**
 * Temari: a Japanese thread ball drawn as an icosahedral wireframe on canvas.
 * Each of the 20 spherical panels can link to an item; hovering one maps the
 * item's image onto the curved panel. Used by the hero (full ball) and the
 * footer (dome cut by the bottom edge).
 */
import { motion, visibleLoop, cssVar, sizeCanvas, clamp } from './lib/core';

export type TemariItem = { name: string; role: string; href: string; img?: string; slug?: string };

type V3 = [number, number, number];
type Face = { a: V3; b: V3; c: V3; cen: V3; rings: V3[][]; item: TemariItem | null };
type Options = {
  items: TemariItem[];
  /** face index -> item index (null = plain stitched panel) */
  faceMap?: (number | null)[];
  dome?: boolean;
  /** Clicking a panel pulls it straight out of the ball, wherever it sits, before `onOpen` fires. */
  unravel?: boolean;
  onFront?: (item: TemariItem, hovered: boolean) => void;
  /** `origin` is where the pulled-out panel ended up, in client coordinates. */
  onOpen?: (item: TemariItem, origin?: { x: number; y: number }) => void;
  onInteract?: () => void;
};

const norm = (v: V3): V3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; };
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const slerp = (a: V3, b: V3, t: number) => norm(lerp(a, b, t));
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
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

export function mountTemari(stage: HTMLElement, canvas: HTMLCanvasElement, opts: Options) {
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
  let W = 0, H = 0, R = 0, CX = 0, CY = 0, padX = 0, padY = 0;
  let hover: Face | null = null;
  let pointer: { x: number; y: number } | null = null;
  let drag: { x: number; y: number } | null = null;
  let moved = 0;
  const idle = { x: 0.0022, y: 0.0007 };
  let vel = { x: idle.x, y: idle.y };
  let dirty = true;
  let lastFront: TemariItem | null = null;
  /** 0 = whole ball, 1 = pulled apart. `picked` is the panel that stays in front. */
  let burst = 0;
  let burstVel = 0;
  let burstTarget = 0;
  let picked: Face | null = null;
  let anim: { face: Face; opened: boolean } | null = null;
  const busy = () => picked !== null;

  const resize = () => {
    const r = stage.getBoundingClientRect();
    if (opts.dome) {
      W = r.width; H = r.height; padX = padY = 0;
      ctx = sizeCanvas(canvas, W, H);
      R = Math.min(W * 0.4, H * 0.92); CX = W / 2; CY = H + R * 0.08;
    } else {
      // the canvas reaches past the stage so a pulled-out panel has room to fly
      padX = r.width * 0.3; padY = r.height * 0.3;
      W = r.width + padX * 2; H = r.height + padY * 2;
      canvas.style.cssText = `position:absolute;left:${-padX}px;top:${-padY}px;width:${W}px;height:${H}px;pointer-events:none`;
      ctx = sizeCanvas(canvas, W, H);
      R = Math.min(r.width, r.height) * 0.4; CX = W / 2; CY = H / 2;
    }
    dirty = true;
  };
  const scr = (p: V3): V3 => [CX + p[0] * R, CY - p[1] * R, p[2]];
  /**
   * Rotates a point into view space. The picked panel peels off the ball: its far edge leaves first,
   * the corner nearest `a` lets go last, and it turns towards the viewer as it rises.
   */
  const view = (v: V3, f?: Face): V3 => {
    const q = rot(v);
    if (!f || f !== picked || burst === 0) return q;
    const c = rot(f.cen);
    const ea = sub(rot(f.a), c);
    const along = ((q[0] - c[0]) * ea[0] + (q[1] - c[1]) * ea[1] + (q[2] - c[2]) * ea[2]) / (ea[0] * ea[0] + ea[1] * ea[1] + ea[2] * ea[2]);
    // never below 0: a panel can sit flush with the ball but must not sink into it
    const lb = clamp((burst - clamp(along * 0.5 + 0.5, 0, 1) * 0.35) / 0.65, 0, 1.08);
    const grow = 1 + lb * (0.2 + 0.5 * Math.max(0, c[2]));
    const lift = scale(c, lb * 0.7);
    // turn the panel part of the way towards the viewer (axis = c x z)
    const sine = Math.hypot(c[0], c[1]);
    let o: V3 = [q[0] - c[0], q[1] - c[1], q[2] - c[2]];
    if (sine > 1e-4) {
      const k: V3 = [c[1] / sine, -c[0] / sine, 0];
      const th = Math.min(lb, 1) * 0.55 * Math.atan2(sine, c[2]);
      const cs = Math.cos(th), sn = Math.sin(th), d = k[0] * o[0] + k[1] * o[1];
      o = [o[0] * cs + (k[1] * o[2]) * sn + k[0] * d * (1 - cs), o[1] * cs + (-k[0] * o[2]) * sn + k[1] * d * (1 - cs), o[2] * cs + (k[0] * o[1] - k[1] * o[0]) * sn];
    }
    return [c[0] + lift[0] + o[0] * grow, c[1] + lift[1] + o[1] * grow, c[2] + lift[2] + o[2] * grow];
  };
  const arc = (a: V3, b: V3, steps: number, f?: Face) => Array.from({ length: steps + 1 }, (_, i) => scr(view(slerp(a, b, i / steps), f)));
  const facePath = (f: Face) => { const n = f === picked ? 20 : 10; return [...arc(f.a, f.b, n, f), ...arc(f.b, f.c, n, f), ...arc(f.c, f.a, n, f)]; };
  const ringPath = (f: Face, ring: V3[], steps = 8) => [...arc(ring[0], ring[1], steps, f), ...arc(ring[1], ring[2], steps, f), ...arc(ring[2], ring[0], steps, f)];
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
      if (side < 0 && !back) continue;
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
    const n = anim ? 5 : 8; // fewer sub-triangles while it moves, finer once it rests
    const iw = img.naturalWidth, ih = img.naturalHeight;
    // cover-crop: the triangle (0.5,0)-(0,1)-(1,1) inside a square crop of the image
    const s = Math.min(iw, ih), ox = (iw - s) / 2, oy = (ih - s) / 2;
    const uv = (u: number, v: number, w: number): [number, number] => {
      const x = u * 0.5 + v * 0 + w * 1, y = u * 0 + v * 1 + w * 1;
      return [ox + x * s, oy + y * s];
    };
    const pt = (u: number, v: number, w: number) => scr(view(norm(add(add(scale(f.a, u), scale(f.b, v)), scale(f.c, w))), f));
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

  const trace = (pts: V3[]) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); };

  /** The picked panel, peeled off the ball with its image on it. */
  function drawPiece(f: Face) {
    const b = Math.max(0, Math.min(1, burst));
    const pts = facePath(f);
    const img = f.item?.img ? images.get(f.item.img) : undefined;
    const c = rot(f.cen);
    // the shadow falls on the ball only (clipped to it), away from the light at its heart.
    // A few stacked, growing copies read as a soft edge without the cost of a blur.
    ctx.save();
    ctx.beginPath();
    ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.clip();
    for (let i = 3; i >= 1; i--) {
      ctx.save();
      ctx.translate(c[0] * 13 * b * i, -c[1] * 13 * b * i + 4 * b * i);
      trace(pts);
      ctx.fillStyle = `rgba(22,20,15,${0.11 * b})`;
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    ctx.save();
    trace(pts);
    ctx.clip();
    if (img && img.complete && img.naturalWidth) drawPanelImage(f, img);
    // light from the centre catches the underside, the rim stays in shade
    const mid = scr(view(f.cen, f));
    const g = ctx.createRadialGradient(CX, CY, 0, CX, CY, Math.hypot(mid[0] - CX, mid[1] - CY) + R * 0.5);
    g.addColorStop(0, `rgba(255,236,190,${0.3 * b})`);
    g.addColorStop(1, `rgba(22,20,15,${0.22 * b})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    trace(pts);
    ctx.strokeStyle = alpha(PAPER, 0.9);
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  /** Light from the heart of the ball, spilling through the hole and across the rising panel. */
  function drawLight(f: Face) {
    const b = Math.max(0, Math.min(1, burst));
    if (b <= 0) return;
    const lifted = facePath(f);
    const target = scr(view(f.cen, f));
    ctx.save();
    ctx.beginPath();
    ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.clip();
    const g = ctx.createRadialGradient(CX, CY, 0, CX, CY, R);
    g.addColorStop(0, `rgba(255,232,170,${0.55 * b})`);
    g.addColorStop(0.6, `rgba(255,214,150,${0.16 * b})`);
    g.addColorStop(1, 'rgba(255,214,150,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    // beam from the centre of the ball out to the corners of the panel, feathered so it reads as light
    const corners = [lifted[0], lifted[20], lifted[40]];
    const bg = ctx.createLinearGradient(CX, CY, target[0], target[1]);
    bg.addColorStop(0, `rgba(255,226,160,${0.5 * b})`);
    bg.addColorStop(1, `rgba(255,226,160,${0.04 * b})`);
    ctx.fillStyle = bg;
    for (const k of [0, 0.22, 0.44]) {
      // narrower copies stacked on the wide one give the beam a soft edge
      ctx.beginPath();
      ctx.moveTo(CX, CY);
      for (const p of corners) ctx.lineTo(p[0] + (target[0] - p[0]) * k, p[1] + (target[1] - p[1]) * k);
      ctx.closePath();
      ctx.globalAlpha = k ? 0.55 : 0.45;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawHover(f: Face) {
    const pts = facePath(f);
    const img = f.item?.img ? images.get(f.item.img) : undefined;
    ctx.save();
    trace(pts);
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.clip();
    if (img && img.complete && img.naturalWidth) drawPanelImage(f, img);
    else {
      ctx.strokeStyle = alpha(PAPER, 0.35);
      ctx.lineWidth = 1;
      for (let k = -H; k < W + H; k += 6) { ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k - H, H); ctx.stroke(); }
    }
    ctx.restore();
    trace(pts);
    ctx.strokeStyle = SEAL;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.fillStyle = alpha(RAISED, 0.88);
    ctx.fill();

    const lit = picked;
    if (hover && !lit) drawHover(hover);

    for (const f of faces) {
      if (f === hover && !lit) continue;
      if (f === lit) {
        // the socket the panel came out of
        ctx.save();
        trace((() => { const s = picked; picked = null; const p = facePath(f); picked = s; return p; })());
        ctx.fillStyle = alpha(INK, 0.9 * Math.max(0, Math.min(1, burst * 1.5)));
        ctx.fill();
        ctx.restore();
        continue;
      }
      for (const ring of f.rings) stroke(ringPath(f, ring), alpha(INK, 0.5), 0.9, alpha(INK, 0.07), 0.8);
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
      const hot = hover && !lit && (hover.a === v || hover.b === v || hover.c === v);
      ctx.fillStyle = hot ? SEAL : INK;
      ctx.beginPath();
      ctx.arc(p[0], p[1], hot ? 4.5 : 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    if (lit) { drawLight(lit); drawPiece(lit); }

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

  const local = (e: PointerEvent) => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left + padX, y: e.clientY - r.top + padY }; };
  const setHover = (f: Face | null) => {
    if (f === hover) return;
    hover = f;
    dirty = true;
    stage.dataset.cursor = f?.item ? `Click to view ${f.item.name}` : 'Drag to spin';
    front();
  };
  const spin = (dx: number, dy: number) => { M = mul(rotX(dy), mul(rotY(dx), M)); dirty = true; };

  /** Turns the clicked panel to the front, then pulls the ball apart around it. */
  const activate = (f: Face) => {
    if (!f.item || busy()) return;
    if (!opts.unravel || motion.off) { opts.onOpen?.(f.item); return; }
    picked = f;
    anim = { face: f, opened: false };
    burst = 0; burstTarget = 1;
    burstVel = 0;
    setHover(null);
    opts.onInteract?.();
  };

  /** A damped spring drives the pull: it eases out of rest, overshoots a touch and settles. */
  const stepAnim = (dt: number) => {
    if (!anim || !picked) return;
    const opening = burstTarget === 1;
    const k = opening ? 17 : 24, damp = opening ? 7.4 : 9.8;
    const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
    for (let i = 0; i < n; i++) {
      burstVel += (k * (burstTarget - burst) - damp * burstVel) * h;
      burst += burstVel * h;
    }
    if (!opening) burst = Math.max(0, burst);
    if (opening && !anim.opened && burst > 0.92) {
      anim.opened = true;
      const r = stage.getBoundingClientRect();
      const o = scr(view(anim.face.cen, anim.face));
      if (anim.face.item) opts.onOpen?.(anim.face.item, { x: r.left - padX + o[0], y: r.top - padY + o[1] });
    }
    if (Math.abs(burst - burstTarget) < 0.002 && Math.abs(burstVel) < 0.004) {
      burst = burstTarget; burstVel = 0; anim = null;
      if (!opening) { picked = null; vel = { x: idle.x, y: idle.y }; }
    }
    dirty = true;
  };

  /** Brings the ball back together. `instant` skips the animation (used when the page scrolls away). */
  const reassemble = (instant = false) => {
    if (!picked) return;
    if (instant || motion.off) {
      burst = 0; burstVel = 0; burstTarget = 0; picked = null; anim = null; vel = { x: idle.x, y: idle.y }; dirty = true; draw();
      return;
    }
    burstTarget = 0;
    anim = { face: picked, opened: true };
  };

  const onDown = (e: PointerEvent) => {
    if (busy()) return;
    loadImages();
    stage.setPointerCapture(e.pointerId);
    drag = local(e); moved = 0;
    stage.classList.add('is-dragging');
  };
  const onMove = (e: PointerEvent) => {
    if (busy()) return;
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
    if (click && !busy()) { const f = pick(local(e).x, local(e).y); if (f) activate(f); }
  };
  const onCancel = () => { drag = null; stage.classList.remove('is-dragging'); };
  const onLeave = () => { pointer = null; setHover(null); if (motion.off) draw(); };
  const onKey = (e: KeyboardEvent) => {
    if (busy()) return;
    const k = 0.2;
    if (e.key === 'ArrowLeft') spin(-k, 0);
    else if (e.key === 'ArrowRight') spin(k, 0);
    else if (e.key === 'ArrowUp') spin(0, -k);
    else if (e.key === 'ArrowDown') spin(0, k);
    else if (e.key === 'Enter') {
      const f = faces.filter((x) => x.item).sort((a, b) => rot(b.cen)[2] - rot(a.cen)[2])[0];
      if (f) activate(f);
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

  const stopLoop = visibleLoop(stage, (dt) => {
    stepAnim(dt);
    if (!drag && picked) {
      // the ball glides to rest while the panel leaves
      const k = dt * 60;
      if (Math.hypot(vel.x, vel.y) > 1e-5) { spin(vel.x * k, vel.y * k); vel = { x: vel.x * Math.pow(0.9, k), y: vel.y * Math.pow(0.9, k) }; }
    }
    if (!drag && !busy()) {
      const k = dt * 60;
      if (Math.hypot(vel.x, vel.y) > 0.0003) {
        spin(vel.x * k, vel.y * k);
        vel = { x: vel.x * 0.965 + idle.x * 0.035, y: vel.y * 0.965 + idle.y * 0.035 };
      }
    }
    if (pointer && !drag && !busy() && dirty) setHover(pick(pointer.x, pointer.y));
    if (dirty) { draw(); if (!hover) front(); }
  });
  const unsub = motion.subscribe((off) => { if (off) reassemble(true); else draw(); });
  // Images load after the first idle moment so they never compete with the page's first paint.
  const idleId = 'requestIdleCallback' in window ? (window as any).requestIdleCallback(loadImages, { timeout: 2500 }) : setTimeout(loadImages, 1500);

  const destroy = () => {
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
  return Object.assign(destroy, { reassemble });
}
