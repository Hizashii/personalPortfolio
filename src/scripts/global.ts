import { onPage, motion, finePointer, cssVar, sizeCanvas, scramble, watchVisibility, afterTransition, sound } from './lib/core';
import { shapes, drawShape } from './lib/wire';
import { mountHop } from './lib/hop';
import { mountRipple } from './ripple';

/* ------------------------------------------------------------------ */
/* Display panel: Animations + Readable mode (persisted per browser)   */
/* ------------------------------------------------------------------ */
function displayPanel() {
  const root = document.documentElement;
  let off = root.classList.contains('motion-off');
  try { root.classList.toggle('readable-mode', localStorage.getItem('portfolio-readable') === 'on'); } catch {}
  const panel = document.querySelector<HTMLElement>('[data-a11y]');
  const toggle = document.querySelector<HTMLButtonElement>('[data-a11y-toggle]');
  const motionBtn = document.querySelector<HTMLButtonElement>('[data-motion-toggle]');
  const readBtn = document.querySelector<HTMLButtonElement>('[data-readable-toggle]');
  const soundBtn = document.querySelector<HTMLButtonElement>('[data-sound-toggle]');
  const note = document.querySelector<HTMLElement>('[data-motion-note]');
  const setText = (sel: string, v: string) => { const el = document.querySelector(sel); if (el) el.textContent = v; };
  const render = () => {
    root.classList.toggle('motion-off', off);
    motionBtn?.setAttribute('aria-pressed', String(off));
    setText('[data-motion-label]', off ? 'Off' : 'On');
    const readable = root.classList.contains('readable-mode');
    readBtn?.setAttribute('aria-pressed', String(readable));
    setText('[data-readable-label]', readable ? 'On' : 'Off');
    soundBtn?.setAttribute('aria-pressed', String(sound.on));
    setText('[data-sound-label]', sound.on ? 'On' : 'Off');
  };
  /* Show the option's label for a moment after it changes, like a toast. */
  const flash = (btn: HTMLElement | null) => {
    if (!btn) return;
    btn.classList.add('flash');
    setTimeout(() => btn.classList.remove('flash'), 1400);
    if (note) note.textContent = btn.querySelector('.tip')?.textContent ?? '';
  };
  render();
  const setOpen = (v: boolean) => {
    panel?.classList.toggle('open', v);
    toggle?.setAttribute('aria-expanded', String(v));
  };
  const onToggle = () => setOpen(!panel?.classList.contains('open'));
  const onMotion = () => {
    off = !off;
    try { localStorage.setItem('portfolio-motion', off ? 'off' : 'on'); } catch {}
    render(); flash(motionBtn);
  };
  const onRead = () => {
    root.classList.toggle('readable-mode');
    try { localStorage.setItem('portfolio-readable', root.classList.contains('readable-mode') ? 'on' : 'off'); } catch {}
    render(); flash(readBtn);
  };
  const onSound = () => { sound.on = !sound.on; render(); flash(soundBtn); sound.play('click'); };
  const onDoc = (e: Event) => { if (panel && !panel.contains(e.target as Node)) setOpen(false); };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
  toggle?.addEventListener('click', onToggle);
  motionBtn?.addEventListener('click', onMotion);
  readBtn?.addEventListener('click', onRead);
  soundBtn?.addEventListener('click', onSound);
  document.addEventListener('pointerdown', onDoc);
  document.addEventListener('keydown', onKey);
  return () => {
    toggle?.removeEventListener('click', onToggle);
    motionBtn?.removeEventListener('click', onMotion);
    readBtn?.removeEventListener('click', onRead);
    soundBtn?.removeEventListener('click', onSound);
    document.removeEventListener('pointerdown', onDoc);
    document.removeEventListener('keydown', onKey);
  };
}

/* ------------------------------------------------------------------ */
/* UI sound: soft ticks on interactive elements when Sound is on       */
/* ------------------------------------------------------------------ */
function uiSound() {
  let last: Element | null = null;
  const over = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const t = (e.target as Element).closest('a, button, summary, [data-cursor]');
    if (t && t !== last) sound.play('tick');
    last = t;
  };
  const down = (e: PointerEvent) => { if ((e.target as Element).closest('a, button, summary')) sound.play('click'); };
  document.addEventListener('pointerover', over);
  document.addEventListener('pointerdown', down);
  return () => { document.removeEventListener('pointerover', over); document.removeEventListener('pointerdown', down); };
}

/* ------------------------------------------------------------------ */
/* Dot grid: fixed canvas behind paper sections; dots lean from cursor */
/* ------------------------------------------------------------------ */
function dotGrid() {
  const canvas = document.querySelector<HTMLCanvasElement>('[data-dot-grid]');
  if (!canvas) return;
  let w = 0, h = 0, ctx: CanvasRenderingContext2D;
  let mx = -999, my = -999, raf = 0;
  const pitch = 22;
  const ink = cssVar('--ink');
  const draw = () => {
    raf = 0;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = ink;
    for (let y = pitch / 2; y < h; y += pitch)
      for (let x = pitch / 2; x < w; x += pitch) {
        const dx = x - mx, dy = y - my;
        const d = Math.hypot(dx, dy);
        const k = Math.max(0, 1 - d / 150);
        const r = 0.9 + k * 1.1;
        const ox = k ? (dx / (d || 1)) * k * 6 : 0;
        const oy = k ? (dy / (d || 1)) * k * 6 : 0;
        ctx.globalAlpha = 0.13 + k * 0.5;
        ctx.fillRect(x - r + ox, y - r + oy, r * 2, r * 2);
      }
    ctx.globalAlpha = 1;
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(draw); };
  const resize = () => { w = innerWidth; h = innerHeight; ctx = sizeCanvas(canvas, w, h); queue(); };
  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || motion.off) return;
    mx = e.clientX; my = e.clientY; queue();
  };
  const off = () => { mx = my = -999; queue(); };
  resize();
  addEventListener('resize', resize);
  addEventListener('pointermove', move, { passive: true });
  const unsub = motion.subscribe(off);
  return () => {
    cancelAnimationFrame(raf);
    removeEventListener('resize', resize);
    removeEventListener('pointermove', move);
    unsub();
  };
}

/* ------------------------------------------------------------------ */
/* Cursor label: follows the pointer over [data-cursor] elements       */
/* ------------------------------------------------------------------ */
function cursorLabel() {
  const label = document.querySelector<HTMLElement>('[data-cursor-label]');
  if (!label || !finePointer()) return;
  let x = 0, y = 0, tx = 0, ty = 0, raf = 0, active: HTMLElement | null = null;
  const loop = () => {
    x += (tx - x) * 0.25; y += (ty - y) * 0.25;
    label.style.transform = `translate3d(${x + 16}px, ${y + 16}px, 0)`;
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(loop) : 0;
  };
  const move = (e: PointerEvent) => {
    tx = e.clientX; ty = e.clientY;
    const target = (e.target as Element | null)?.closest<HTMLElement>('[data-cursor]') ?? null;
    if (target !== active) {
      active = target;
      if (target) { x = tx; y = ty; }
    }
    const text = active?.dataset.cursor || '';
    if (label.textContent !== text) label.textContent = text;
    label.classList.toggle('is-on', Boolean(text));
    if (motion.off) { x = tx; y = ty; label.style.transform = `translate3d(${x + 16}px, ${y + 16}px, 0)`; return; }
    if (!raf) raf = requestAnimationFrame(loop);
  };
  const leave = () => { active = null; label.classList.remove('is-on'); };
  addEventListener('pointermove', move, { passive: true });
  document.addEventListener('pointerleave', leave);
  return () => {
    cancelAnimationFrame(raf);
    removeEventListener('pointermove', move);
    document.removeEventListener('pointerleave', leave);
  };
}

/* ------------------------------------------------------------------ */
/* Scroll pill: a small fixed indicator of page progress               */
/* ------------------------------------------------------------------ */
function scrollPill() {
  const dot = document.querySelector<HTMLElement>('[data-scroll-dot]');
  if (!dot) return;
  let raf = 0;
  const update = () => {
    raf = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? scrollY / max : 0;
    dot.style.transform = `translateX(${p * 34}px)`;
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
  update();
  addEventListener('scroll', onScroll, { passive: true });
  return () => removeEventListener('scroll', onScroll);
}

/* ------------------------------------------------------------------ */
/* Reveals, label scrambles and section icons                          */
/* ------------------------------------------------------------------ */
function reveals() {
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }),
    { threshold: 0.2, rootMargin: '0px 0px -8% 0px' },
  );
  afterTransition(() => items.forEach((el) => io.observe(el)));
  // Labels scramble into place the first time they are seen.
  const labels = Array.from(document.querySelectorAll<HTMLElement>('[data-scramble]'));
  const lio = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target as HTMLElement;
        scramble(el, el.dataset.scramble || el.textContent || '', 520);
        lio.unobserve(el);
      }),
    { threshold: 0.6 },
  );
  labels.forEach((el) => { el.dataset.scramble ||= el.textContent || ''; });
  afterTransition(() => labels.forEach((el) => lio.observe(el)));
  return () => { io.disconnect(); lio.disconnect(); };
}

function sectionIcons() {
  const cleanups: (() => void)[] = [];
  document.querySelectorAll<HTMLCanvasElement>('canvas[data-icon]').forEach((canvas) => {
    const shape = shapes[canvas.dataset.icon || 'seal'] ?? shapes.seal;
    const size = 48;
    const ctx = sizeCanvas(canvas, size, size);
    const onBand = canvas.closest('[data-band]') !== null;
    const ink = onBand ? cssVar('--on-band') : cssVar('--ink');
    const accent = onBand ? cssVar('--seal-on-dark') : cssVar('--seal');
    let a = 0.6 + Math.random();
    let raf = 0, visible = false;
    const render = () => drawShape(ctx, shape, size, a, -0.45, ink, accent);
    const loop = () => {
      a += 0.012;
      render();
      raf = visible && !motion.off ? requestAnimationFrame(loop) : 0;
    };
    render();
    const stop = watchVisibility(canvas, (v) => {
      visible = v;
      if (v && !raf && !motion.off) raf = requestAnimationFrame(loop);
    });
    const unsub = motion.subscribe((off) => { if (!off && visible && !raf) raf = requestAnimationFrame(loop); });
    cleanups.push(() => { cancelAnimationFrame(raf); stop(); unsub(); });
  });
  return () => cleanups.forEach((c) => c());
}

/* ------------------------------------------------------------------ */
/* Mobile menu sheet                                                   */
/* ------------------------------------------------------------------ */
function menuSheet() {
  const dialog = document.querySelector<HTMLDialogElement>('.menu-sheet');
  if (!dialog) return;
  const ease = 'cubic-bezier(.7,0,.2,1)';
  const items = () => Array.from(dialog.querySelectorAll<HTMLElement>('nav > *, .sheet-foot'));
  let closing = false;
  const open = () => {
    if (dialog.open) return;
    dialog.showModal();
    sound.play('swoosh');
    if (motion.off) return;
    dialog.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], { duration: 520, easing: ease });
    items().forEach((el, i) =>
      el.animate([{ opacity: 0, transform: 'translateY(40px) skewY(4deg)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: 200 + i * 60, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }),
    );
  };
  const close = async () => {
    if (!dialog.open || closing) return;
    closing = true;
    if (!motion.off) {
      await dialog.animate([{ clipPath: 'inset(0 0 0% 0)' }, { clipPath: 'inset(100% 0 0 0)' }], { duration: 420, easing: ease, fill: 'forwards' }).finished.catch(() => {});
    }
    dialog.close();
    dialog.getAnimations().forEach((a) => a.cancel());
    closing = false;
  };
  const openBtn = document.querySelector('[data-menu-open]');
  const closeBtn = document.querySelector('[data-menu-close]');
  const onCancel = (e: Event) => { e.preventDefault(); void close(); };
  const onLink = () => { dialog.close(); };
  openBtn?.addEventListener('click', open);
  closeBtn?.addEventListener('click', close);
  dialog.addEventListener('cancel', onCancel);
  const links = Array.from(dialog.querySelectorAll('a'));
  links.forEach((a) => a.addEventListener('click', onLink));
  return () => {
    openBtn?.removeEventListener('click', open);
    closeBtn?.removeEventListener('click', close);
    dialog.removeEventListener('cancel', onCancel);
    links.forEach((a) => a.removeEventListener('click', onLink));
  };
}

/* Letters that hop away from the cursor, and water ripples on any [data-ripple] media. */
function hopAndRipple() {
  const offs = [
    ...Array.from(document.querySelectorAll<HTMLElement>('[data-hop-letters]')).map(mountHop),
    ...Array.from(document.querySelectorAll<HTMLElement>('[data-ripple]')).map(mountRipple),
  ];
  return () => offs.forEach((o) => o());
}

onPage(() => {
  const cleanups = [displayPanel(), hopAndRipple(), uiSound(), dotGrid(), cursorLabel(), scrollPill(), reveals(), sectionIcons(), menuSheet()];
  return () => cleanups.forEach((c) => c && c());
});
