/**
 * Letters hop away from the cursor, fall back with a small bounce and settle.
 * Put `data-hop-letters` on any heading: the text is split into letters once, and
 * the heading keeps an aria-label with its original text.
 */
import { motion, finePointer } from './core';

function split(root: HTMLElement) {
  const label = (root.innerText || root.textContent || '').replace(/\s+/g, ' ').trim();
  if (label && !root.getAttribute('aria-label')) root.setAttribute('aria-label', label);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  nodes.forEach((node) => {
    const text = node.textContent ?? '';
    if (!text.trim()) return;
    const frag = document.createDocumentFragment();
    text.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { frag.append(document.createTextNode(' ')); return; }
      const word = document.createElement('span');
      word.className = 'hop-word';
      word.setAttribute('aria-hidden', 'true');
      Array.from(part).forEach((c) => {
        const ch = document.createElement('span');
        ch.className = 'hop-ch';
        ch.textContent = c;
        word.append(ch);
      });
      frag.append(word);
    });
    node.replaceWith(frag);
  });
}

export function mountHop(el: HTMLElement): () => void {
  if (!finePointer()) return () => {};
  if (!el.dataset.hopSplit) { split(el); el.dataset.hopSplit = '1'; }
  const chars = Array.from(el.querySelectorAll<HTMLElement>('.hop-ch'));
  const st = chars.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0 }));
  let centers: { x: number; y: number }[] = [];
  let raf = 0;
  let last: { x: number; y: number } | null = null;
  const reveal = el.closest('[data-reveal]') ?? (el.hasAttribute('data-reveal') ? el : null);

  const measure = () => {
    const b = el.getBoundingClientRect();
    centers = chars.map((c) => {
      const r = c.getBoundingClientRect();
      return { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2 };
    });
  };
  const loop = () => {
    let energy = 0;
    st.forEach((p, i) => {
      p.vx += -p.x * 0.08; p.vy += -p.y * 0.08 + 0.5; p.vr += -p.r * 0.09;
      p.vx *= 0.84; p.vy *= 0.84; p.vr *= 0.82;
      p.x += p.vx; p.y += p.vy; p.r += p.vr;
      if (p.y >= 0 && p.vy >= 0) { p.y = 0; p.vy = p.vy > 1.5 ? -p.vy * 0.35 : 0; }
      energy += Math.abs(p.x) + Math.abs(p.y) + Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(p.r) * 0.2;
      chars[i].style.transform = p.x || p.y || p.r ? `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${p.r.toFixed(1)}deg)` : '';
    });
    raf = energy > 0.4 ? requestAnimationFrame(loop) : 0;
    if (!raf) chars.forEach((c, i) => { Object.assign(st[i], { x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0 }); c.style.transform = ''; });
  };
  const onMove = (e: PointerEvent) => {
    if (motion.off || (reveal && !reveal.classList.contains('is-in'))) return;
    el.classList.add('hop-live');
    if (!centers.length) measure();
    const b = el.getBoundingClientRect();
    const x = e.clientX - b.left, y = e.clientY - b.top;
    const speed = last ? Math.min(60, Math.hypot(x - last.x, y - last.y)) : 0;
    last = { x, y };
    const fs = parseFloat(getComputedStyle(el).fontSize) || 32;
    const R = fs * 0.9;
    centers.forEach((c, i) => {
      const p = st[i];
      const dx = c.x + p.x - x, dy = c.y + p.y - y, d = Math.hypot(dx, dy) || 1;
      if (d > R) return;
      const f = 1 - d / R;
      p.vy -= f * (fs * 0.07 + speed * 0.3);
      p.vx += (dx / d) * f * (fs * 0.04 + speed * 0.1);
      p.vr += (dx > 0 ? 1 : -1) * f * (5 + speed * 0.3);
    });
    if (!raf) raf = requestAnimationFrame(loop);
  };
  const reset = () => { centers = []; last = null; };
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerleave', reset);
  addEventListener('resize', reset);
  addEventListener('scroll', reset, { passive: true });
  return () => {
    cancelAnimationFrame(raf);
    el.removeEventListener('pointermove', onMove);
    el.removeEventListener('pointerleave', reset);
    removeEventListener('resize', reset);
    removeEventListener('scroll', reset);
  };
}
