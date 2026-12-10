/**
 * Hover media: poster by default; on hover the video plays and pointer movement
 * disturbs it like water (a 2D height-field ripple, drawn at half resolution).
 * On touch devices the video plays while at least 45% of it is visible; a tap ripples.
 */
import { motion, finePointer } from './lib/core';

export function mountRipple(root: HTMLElement): () => void {
  const video = root.querySelector<HTMLVideoElement>('video');
  const img = root.querySelector<HTMLImageElement>('img');
  const canvas = root.querySelector<HTMLCanvasElement>('canvas');
  if (!canvas || !img || root.dataset.rippleOn) return () => {};
  root.dataset.rippleOn = '1';
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const off = document.createElement('canvas');
  const octx = off.getContext('2d', { willReadFrequently: true })!;
  if (video) { video.muted = true; video.playsInline = true; }

  let w = 0, h = 0, sx = 1, sy = 1;
  let b1 = new Int16Array(0), b2 = new Int16Array(0);
  let out: ImageData | null = null;
  let running = false, raf = 0, hover = false, visible = false, dead = false;
  let last: { x: number; y: number } | null = null;
  const touch = !finePointer();

  const resize = () => {
    const r = root.getBoundingClientRect();
    if (!r.width) return;
    // Close to full resolution, so the disturbed area stays sharp (capped for speed).
    w = Math.max(80, Math.min(760, Math.round(r.width)));
    h = Math.max(50, Math.round((w * r.height) / r.width));
    sx = w / r.width; sy = h / r.height;
    canvas.width = off.width = w;
    canvas.height = off.height = h;
    b1 = new Int16Array(w * h); b2 = new Int16Array(w * h);
    out = ctx.createImageData(w, h);
  };

  const sync = () => {
    if (!video) return;
    const want = hover || (touch && visible);
    if (want) {
      if (video.preload !== 'auto') video.preload = 'auto';
      video.play().catch(() => {});
      root.classList.add('is-playing');
    } else {
      video.pause();
      root.classList.remove('is-playing');
    }
  };

  const drop = (clientX: number, clientY: number, strength: number, rad: number) => {
    if (motion.off || !w) return;
    const r = root.getBoundingClientRect();
    const cx = Math.round((clientX - r.left) * sx), cy = Math.round((clientY - r.top) * sy);
    for (let y = -rad; y <= rad; y++)
      for (let x = -rad; x <= rad; x++) {
        const px = cx + x, py = cy + y;
        if (px < 1 || py < 1 || px >= w - 1 || py >= h - 1 || x * x + y * y > rad * rad) continue;
        b1[py * w + px] += strength;
      }
    if (!running) { running = true; raf = requestAnimationFrame(loop); }
  };

  const source = (): Uint8ClampedArray | null => {
    const useVideo = video && !video.paused && video.readyState >= 2;
    const el: CanvasImageSource = useVideo ? video! : img;
    const iw = useVideo ? video!.videoWidth : img.naturalWidth;
    const ih = useVideo ? video!.videoHeight : img.naturalHeight;
    if (!iw || !ih) return null;
    const k = Math.max(w / iw, h / ih);
    octx.drawImage(el, (w - iw * k) / 2, (h - ih * k) / 2, iw * k, ih * k);
    return octx.getImageData(0, 0, w, h).data;
  };

  function loop() {
    if (dead) return;
    let energy = 0;
    const a = b1, b = b2;
    for (let y = 1; y < h - 1; y++) {
      let i = y * w + 1;
      for (let x = 1; x < w - 1; x++, i++) {
        let v = ((a[i - 1] + a[i + 1] + a[i - w] + a[i + w]) >> 1) - b[i];
        v -= v >> 4; // fade faster: a short, gentle ripple
        b[i] = v;
        energy += v < 0 ? -v : v;
      }
    }
    b1 = b; b2 = a;
    const src = source();
    if (src && out) {
      const o = out.data;
      for (let y = 1; y < h - 1; y++) {
        let i = y * w + 1;
        for (let x = 1; x < w - 1; x++, i++) {
          const dx = b1[i - 1] - b1[i + 1], dy = b1[i - w] - b1[i + w];
          const k = i * 4;
          const mag = (dx < 0 ? -dx : dx) + (dy < 0 ? -dy : dy);
          // Only the moving water is drawn; everywhere else stays transparent so the sharp image shows.
          if (mag < 6) { o[k + 3] = 0; continue; }
          let px = x + (dx >> 5), py = y + (dy >> 5);
          px = px < 0 ? 0 : px >= w ? w - 1 : px;
          py = py < 0 ? 0 : py >= h ? h - 1 : py;
          const j = (py * w + px) * 4, shade = dx >> 5;
          o[k] = src[j] + shade; o[k + 1] = src[j + 1] + shade; o[k + 2] = src[j + 2] + shade;
          o[k + 3] = mag > 60 ? 255 : (mag * 4.25) | 0;
        }
      }
      ctx.putImageData(out, 0, 0);
    }
    const busy = energy / (w * h) > 0.05;
    canvas!.style.opacity = busy ? '1' : '0';
    if (busy) raf = requestAnimationFrame(loop);
    else running = false;
  }

  const onEnter = (e: PointerEvent) => { if (e.pointerType === 'mouse') { hover = true; sync(); } };
  const onLeave = (e: PointerEvent) => { if (e.pointerType === 'mouse') { hover = false; last = null; sync(); } };
  const onMove = (e: PointerEvent) => {
    const r = root.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const prev = last ?? { x, y };
    const d = Math.hypot(x - prev.x, y - prev.y);
    if (d > 8) { drop(e.clientX, e.clientY, Math.min(240, 70 + d * 4), 5); last = { x, y }; }
    else if (!last) last = { x, y };
  };
  const onDown = (e: PointerEvent) => drop(e.clientX, e.clientY, 380, 7);

  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(root);
  const io = new IntersectionObserver(([entry]) => { visible = entry.intersectionRatio >= 0.45; sync(); }, { threshold: [0, 0.45, 1] });
  io.observe(root);
  root.addEventListener('pointerenter', onEnter);
  root.addEventListener('pointerleave', onLeave);
  root.addEventListener('pointermove', onMove);
  root.addEventListener('pointerdown', onDown);

  return () => {
    delete root.dataset.rippleOn;
    dead = true;
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    video?.pause();
    root.removeEventListener('pointerenter', onEnter);
    root.removeEventListener('pointerleave', onLeave);
    root.removeEventListener('pointermove', onMove);
    root.removeEventListener('pointerdown', onDown);
  };
}
