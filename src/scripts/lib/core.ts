/**
 * Shared helpers for every interactive piece on the site.
 *
 * - `onPage` runs setup on each Astro page load (view transitions) and the
 *   returned cleanup before the next swap, so canvases and timers never leak.
 * - `motion` reflects both the OS setting and the Display panel's "Animations" switch
 *   (`html.motion-off`), and notifies subscribers when it changes.
 */

export type Cleanup = (() => void) | void;

export function onPage(setup: () => Cleanup): void {
  document.addEventListener('astro:page-load', () => {
    const cleanup = setup();
    if (typeof cleanup === 'function') {
      document.addEventListener('astro:before-swap', cleanup, { once: true });
    }
  });
}

const reduceQuery = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
const listeners = new Set<(off: boolean) => void>();

export const motion = {
  get off(): boolean {
    return Boolean(reduceQuery?.matches) || document.documentElement.classList.contains('motion-off');
  },
  subscribe(fn: (off: boolean) => void): () => void {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};

if (typeof document !== 'undefined') {
  let last = motion.off;
  const notify = () => {
    const now = motion.off;
    if (now !== last) {
      last = now;
      listeners.forEach((fn) => fn(now));
    }
  };
  new MutationObserver(notify).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  reduceQuery?.addEventListener('change', notify);
}

export const finePointer = (): boolean => typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Calls `fn(visible)` whenever the element enters or leaves the viewport. */
export function watchVisibility(el: Element, fn: (visible: boolean) => void, rootMargin = '120px'): () => void {
  const io = new IntersectionObserver(([entry]) => fn(entry.isIntersecting), { rootMargin });
  io.observe(el);
  return () => io.disconnect();
}

/**
 * A requestAnimationFrame loop that only runs while the element is visible,
 * the tab is visible and motion is on. `tick` gets the delta in seconds.
 */
export function visibleLoop(el: Element, tick: (dt: number, t: number) => void, opts: { always?: boolean } = {}): () => void {
  let raf = 0;
  let visible = false;
  let last = 0;
  const shouldRun = () => visible && !document.hidden && (opts.always || !motion.off);
  const frame = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    tick(dt, now / 1000);
    raf = shouldRun() ? requestAnimationFrame(frame) : 0;
  };
  const sync = () => {
    if (shouldRun() && !raf) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  };
  const stopVis = watchVisibility(el, (v) => {
    visible = v;
    sync();
  });
  const unsub = motion.subscribe(sync);
  document.addEventListener('visibilitychange', sync);
  return () => {
    cancelAnimationFrame(raf);
    stopVis();
    unsub();
    document.removeEventListener('visibilitychange', sync);
  };
}

export function cssVar(name: string, el: Element = document.documentElement): string {
  return getComputedStyle(el).getPropertyValue(name).trim();
}

export function sizeCanvas(canvas: HTMLCanvasElement, w: number, h: number): CanvasRenderingContext2D {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

const GLYPHS = '!<>-_/[]{}=+*^?#01';

/** Scrambles `el`'s text into `text`. Returns a cancel function. */
export function scramble(el: HTMLElement, text: string, duration = 420): () => void {
  if (motion.off) {
    el.textContent = text;
    return () => {};
  }
  let raf = 0;
  const start = performance.now();
  const step = (now: number) => {
    const k = Math.min(1, (now - start) / duration);
    const n = Math.floor(text.length * k);
    el.textContent =
      text.slice(0, n) +
      Array.from(text.slice(n))
        .map((c) => (c === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
        .join('');
    if (k < 1) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}

/* ------------------------------------------------------------------ */
/* Page transition state: reveals wait until the cover has lifted.     */
/* ------------------------------------------------------------------ */
let transitionBusy = false;
const transitionWaiters: (() => void)[] = [];

export function setTransitionBusy(busy: boolean): void {
  transitionBusy = busy;
  if (!busy) transitionWaiters.splice(0).forEach((fn) => fn());
}

/** Runs `fn` now, or as soon as the page-transition cover starts lifting. */
export function afterTransition(fn: () => void): void {
  if (transitionBusy) transitionWaiters.push(fn);
  else fn();
}

/* ------------------------------------------------------------------ */
/* UI sound: off by default, synthesised with WebAudio (no files).      */
/* ------------------------------------------------------------------ */
let audio: AudioContext | null = null;
let lastTick = 0;
const soundKey = 'portfolio-sound';

export const sound = {
  get on(): boolean {
    try { return localStorage.getItem(soundKey) === 'on'; } catch { return false; }
  },
  set on(v: boolean) {
    try { localStorage.setItem(soundKey, v ? 'on' : 'off'); } catch {}
  },
  /** tick: hover. click: press. stone: go stone. swoosh: page transition. */
  play(kind: 'tick' | 'click' | 'stone' | 'swoosh' = 'tick'): void {
    if (!sound.on) return;
    const now = performance.now();
    if (kind === 'tick' && now - lastTick < 70) return;
    lastTick = now;
    try {
      audio ||= new AudioContext();
      if (audio.state === 'suspended') void audio.resume();
      const t = audio.currentTime;
      const gain = audio.createGain();
      gain.connect(audio.destination);
      if (kind === 'swoosh') {
        const len = Math.floor(audio.sampleRate * 0.45);
        const buf = audio.createBuffer(1, len, audio.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
        const src = audio.createBufferSource();
        const filter = audio.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(400, t);
        filter.frequency.exponentialRampToValueAtTime(2400, t + 0.4);
        src.buffer = buf;
        src.connect(filter).connect(gain);
        gain.gain.value = 0.05;
        src.start(t);
        return;
      }
      const osc = audio.createOscillator();
      const spec = { tick: [1800, 0.018, 0.025], click: [620, 0.05, 0.06], stone: [190, 0.09, 0.16] }[kind];
      osc.type = kind === 'stone' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(spec[0], t);
      if (kind !== 'tick') osc.frequency.exponentialRampToValueAtTime(spec[0] * 0.55, t + spec[2]);
      gain.gain.setValueAtTime(spec[1], t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + spec[2]);
      osc.connect(gain);
      osc.start(t);
      osc.stop(t + spec[2] + 0.02);
    } catch {}
  },
};
