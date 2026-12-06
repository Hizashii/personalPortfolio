document.addEventListener('astro:page-load',()=>{

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const reduce = motionPreference.matches;
const palette = getComputedStyle(document.documentElement); const INK = palette.getPropertyValue('--ink').trim(), SEAL = palette.getPropertyValue('--seal').trim(), PAPER = palette.getPropertyValue('--paper').trim();

/* ---------- dot grid that leans toward the cursor ---------- */
const g = document.getElementById('grid'), gx = g.getContext('2d');
let gw = 0, gh = 0, gdpr = 1, mouse = { x: -999, y: -999 }, gridDirty = true;
function sizeGrid() { gdpr = Math.min(2, devicePixelRatio || 1); gw = innerWidth; gh = innerHeight; g.width = gw * gdpr; g.height = gh * gdpr; gridDirty = true; }
function drawGrid() {
  gx.setTransform(gdpr, 0, 0, gdpr, 0, 0); gx.clearRect(0, 0, gw, gh);
  const s = 22;
  for (let y = s / 2; y < gh; y += s) for (let x = s / 2; x < gw; x += s) {
    const dx = x - mouse.x, dy = y - mouse.y, d = Math.hypot(dx, dy), k = Math.max(0, 1 - d / 150);
    gx.fillStyle = `color-mix(in srgb, ${INK} ${(0.14 + k * 0.5)*100}%, transparent)`;
    const r = 0.9 + k * 1.1, ox = k ? (dx / (d || 1)) * k * 5 : 0, oy = k ? (dy / (d || 1)) * k * 5 : 0;
    gx.fillRect(x - r + ox, y - r + oy, r * 2, r * 2);
  }
  gridDirty = false;
}
addEventListener('resize', sizeGrid);
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !reduce) { mouse = { x: e.clientX, y: e.clientY }; gridDirty = true; } });
sizeGrid();

/* ---------- sphere maths ---------- */
const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const slerp = (a, b, t) => norm(lerp(a, b, t));
const P = (1 + Math.sqrt(5)) / 2;
const V = [[-1, P, 0], [1, P, 0], [-1, -P, 0], [1, -P, 0], [0, -1, P], [0, 1, P], [0, -1, -P], [0, 1, -P], [P, 0, -1], [P, 0, 1], [-P, 0, -1], [-P, 0, 1]].map(norm);
const F = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
const E = []; F.forEach((f) => [[f[0], f[1]], [f[1], f[2]], [f[2], f[0]]].forEach(([a, b]) => { if (!E.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) E.push([a, b]); }));

/* Each face is a stitched panel. Ten of them open something; the rest are just thread. */
const items = [
  { name: 'SPECTRE', role: 'security tooling', href: '/work/spectre/' },
  { name: 'Applyer', role: 'product engineer', href: '/work/applyer/' },
  { name: 'Freight desk', role: 'client platform', href: '/work/freight-desk/' },
  { name: 'Kiwi', role: 'desktop + ai', href: '/#experiments' },
  { name: 'DockProof', role: 'hackathon build', href: '/#experiments' },
  { name: 'QWaiter', role: 'full-stack developer', href: '/#experiments' },
  { name: 'Tax helper', role: 'ai tooling', href: '/#experiments' },
  { name: 'Hanko maker', role: 'creative coding', href: '/#experiments' },
  { name: 'About me', role: 'consultant', href: '/#about' },
  { name: 'Contact', role: 'say hello', href: '/#contact' }
];
const faceItem = [0, null, 1, null, 2, 3, null, 4, null, 5, 6, null, 7, null, 8, null, 9, null, null, null];
const faces = F.map((f, i) => {
  const [a, b, c] = f.map((k) => V[k]), cen = norm(add(add(a, b), c));
  const ring = (t) => [a, b, c].map((v) => norm(lerp(v, cen, t)));
  return { a, b, c, cen, inner1: ring(0.38), inner2: ring(0.7), item: faceItem[i] == null ? null : items[faceItem[i]] };
});
/* the red obi: two threads circling the ball */
const obiAxis = norm([0.35, 1, 0.15]);
const perp = norm([obiAxis[1], -obiAxis[0], 0]);
const perp2 = [obiAxis[1] * perp[2] - obiAxis[2] * perp[1], obiAxis[2] * perp[0] - obiAxis[0] * perp[2], obiAxis[0] * perp[1] - obiAxis[1] * perp[0]];
const obi = [-0.05, 0.05].map((h) => { const r = Math.sqrt(1 - h * h), pts = []; for (let i = 0; i <= 96; i++) { const t = (i / 96) * Math.PI * 2; pts.push(add(add(obiAxis.map((x) => x * h), perp.map((x) => x * Math.cos(t) * r)), perp2.map((x) => x * Math.sin(t) * r))); } return pts; });

/* rotation as a 3x3 matrix */
let M = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const mul = (A, B) => { const C = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) C[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]; return C; };
const rotY = (t) => [Math.cos(t), 0, Math.sin(t), 0, 1, 0, -Math.sin(t), 0, Math.cos(t)];
const rotX = (t) => [1, 0, 0, 0, Math.cos(t), -Math.sin(t), 0, Math.sin(t), Math.cos(t)];
const rot = (v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
M = mul(rotX(-0.35), mul(rotY(0.5), M));

/* ---------- temari renderer ---------- */
const stage = document.getElementById('stage'), cv = document.getElementById('temari'), cx = cv.getContext('2d');
const tip = document.getElementById('tip'), hint = document.getElementById('hint'), roleEl = document.getElementById('role');
let W = 0, R = 0, dpr = 1, hover = null, pointer = null, vel = { x: 0.0022, y: 0.0009 }, drag = null, moved = 0, dirty = true, visible = true;
let expansion = 0, expandTarget = 0;
const preview = new Image(); preview.src = '/assets/applyer/applyer-jobs.webp'; preview.onload = () => { dirty = true; };
function size() { const r = stage.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = r.width; R = W * 0.32; cv.width = W * dpr; cv.height = W * dpr; dirty = true; }
new ResizeObserver(size).observe(stage);
const scr = (p) => [W / 2 + p[0] * R, W / 2 - p[1] * R, p[2]];

function arc(a, b, steps) { const out = []; for (let i = 0; i <= steps; i++) out.push(scr(rot(slerp(a, b, i / steps)))); return out; }
function strokeSplit(pts, front, back) {
  for (const side of [-1, 1]) {
    cx.beginPath(); let on = false;
    for (const p of pts) { const vis = side > 0 ? p[2] >= 0 : p[2] < 0; if (vis) { on ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]); on = true; } else on = false; }
    Object.assign(cx, side > 0 ? front : back); cx.stroke();
  }
}
function facePath(f) { const pts = [...arc(f.a, f.b, 10), ...arc(f.b, f.c, 10), ...arc(f.c, f.a, 10)]; return pts; }
function inside(pts, x, y) { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; }

function draw() {
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, W); cx.lineCap = 'round';
  cx.globalAlpha = 1 - expansion * .68;
  cx.beginPath(); cx.arc(W / 2, W / 2, R, 0, Math.PI * 2); cx.fillStyle = palette.getPropertyValue('--paper-raised').trim(); cx.fill();
  const back = { strokeStyle: `color-mix(in srgb, ${INK} 12%, transparent)`, lineWidth: 1 };
  /* hovered panel fill */
  if (hover) {
    const pts = facePath(hover);
    cx.save(); cx.beginPath(); pts.forEach((p, i) => (i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]))); cx.closePath();
    cx.fillStyle = SEAL; cx.fill(); cx.clip();
    if (hover.item.name === 'Applyer' && preview.complete && preview.naturalWidth) {
      const bounds = pts.reduce((b,p)=>({minX:Math.min(b.minX,p[0]),maxX:Math.max(b.maxX,p[0]),minY:Math.min(b.minY,p[1]),maxY:Math.max(b.maxY,p[1])}),{minX:W,maxX:0,minY:W,maxY:0});
      cx.globalAlpha = .78; cx.drawImage(preview,bounds.minX,bounds.minY,bounds.maxX-bounds.minX,bounds.maxY-bounds.minY); cx.globalAlpha = 1;
    } else {
      cx.strokeStyle = `color-mix(in srgb, ${PAPER} 35%, transparent)`; cx.lineWidth = 1;
      for (let k = -W; k < W * 2; k += 6) { cx.beginPath(); cx.moveTo(k, 0); cx.lineTo(k - W, W); cx.stroke(); }
    }
    const c = scr(rot(hover.cen));
    cx.fillStyle = PAPER; cx.font = `700 ${Math.max(12, R * 0.075)}px Archivo, sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.fillText(hover.item.name, c[0], c[1]);
    cx.restore();
  }
  /* inner stitches (temari triangles) */
  for (const f of faces) {
    for (const ring of [f.inner1, f.inner2]) {
      const pts = [...arc(ring[0], ring[1], 8), ...arc(ring[1], ring[2], 8), ...arc(ring[2], ring[0], 8)];
      strokeSplit(pts, { strokeStyle: f === hover ? PAPER : `color-mix(in srgb, ${INK} 55%, transparent)`, lineWidth: 0.9 }, { strokeStyle: `color-mix(in srgb, ${INK} 7%, transparent)`, lineWidth: 0.8 });
    }
  }
  /* main threads */
  for (const [a, b] of E) strokeSplit(arc(V[a], V[b], 18), { strokeStyle: INK, lineWidth: 1.25 }, back);
  /* red obi */
  for (const ring of obi) strokeSplit(ring.map((p) => scr(rot(p))), { strokeStyle: SEAL, lineWidth: 2 }, { strokeStyle: `color-mix(in srgb, ${SEAL} 16%, transparent)`, lineWidth: 1.2 });
  /* outline + knots */
  cx.beginPath(); cx.arc(W / 2, W / 2, R, 0, Math.PI * 2); cx.strokeStyle = INK; cx.lineWidth = 1.25; cx.stroke();
  for (const v of V) { const p = scr(rot(v)); if (p[2] < 0) continue; const hot = hover && [hover.a, hover.b, hover.c].includes(v); cx.fillStyle = hot ? SEAL : INK; cx.beginPath(); cx.arc(p[0], p[1], hot ? 4.5 : 3.2, 0, Math.PI * 2); cx.fill(); }
  cx.globalAlpha = 1;
  if (expansion > .005 && !hover) {
    const visibleFaces = faces.filter(f => rot(f.cen)[2] > .16).sort((a,b) => rot(a.cen)[2] - rot(b.cen)[2]);
    for (const f of visibleFaces) {
      const center = scr(rot(f.cen));
      const directionX = center[0] - W/2, directionY = center[1] - W/2;
      const length = Math.hypot(directionX,directionY) || 1;
      const distance = R * .46 * expansion;
      const dx = directionX / length * distance;
      const dy = directionY / length * distance;
      const points = facePath(f).map(p => [p[0] + dx, p[1] + dy]);
      cx.save(); cx.globalAlpha = expansion * .96; cx.beginPath();
      points.forEach((p,i) => i ? cx.lineTo(p[0],p[1]) : cx.moveTo(p[0],p[1])); cx.closePath();
      cx.shadowColor = `color-mix(in srgb, ${SEAL} 35%, transparent)`; cx.shadowBlur = 20 * expansion;
      cx.fillStyle = f.item ? INK : palette.getPropertyValue('--paper-raised').trim(); cx.fill(); cx.shadowBlur = 0;
      cx.strokeStyle = f === hover ? SEAL : INK; cx.lineWidth = f === hover ? 2 : 1; cx.stroke();
      cx.clip();
      if (f.item?.name === 'Applyer' && preview.complete && preview.naturalWidth) {
        cx.globalAlpha = expansion * .8; cx.drawImage(preview, center[0]+dx-R*.37, center[1]+dy-R*.24, R*.74, R*.48);
      } else if (f.item) {
        cx.globalAlpha = expansion; cx.fillStyle = PAPER; cx.textAlign = 'center'; cx.textBaseline = 'middle';
        cx.font = `700 ${Math.max(11,R*.07)}px Archivo, sans-serif`; cx.fillText(f.item.name,center[0]+dx,center[1]+dy);
      }
      cx.restore();
    }
  }
  dirty = false;
}

/* which panel faces the viewer most: drives the corner label */
let shownRole = '';
function frontRole() {
  let best = null, bz = -2;
  for (const f of faces) if (f.item) { const z = rot(f.cen)[2]; if (z > bz) { bz = z; best = f; } }
  const role = (hover ? hover.item.role : best.item.role);
  if (role !== shownRole) { shownRole = role; scramble(roleEl, role); }
}
function scramble(el, text) {
  if (reduce) { el.textContent = text; return; }
  const chars = '!<>-_/[]{}=+*^?#', start = performance.now();
  const tick = (t) => {
    const k = Math.min(1, (t - start) / 420), n = Math.floor(text.length * k);
    el.textContent = text.slice(0, n) + Array.from(text.slice(n)).map((c) => (c === ' ' ? ' ' : chars[(Math.random() * chars.length) | 0])).join('');
    if (k < 1 && shownRole === text) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function pick(x, y) {
  let best = null, bz = 0.05;
  for (const f of faces) { if (!f.item) continue; const z = rot(f.cen)[2]; if (z < bz) continue; if (inside(facePath(f), x, y)) { best = f; bz = z; } }
  return best;
}
function local(e) { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
stage.querySelectorAll('.temari-fragment').forEach((link) => { ['pointerdown','pointermove','pointerup'].forEach((type) => link.addEventListener(type, (event) => event.stopPropagation())); });
stage.addEventListener('pointerdown', (e) => { stage.setPointerCapture(e.pointerId); drag = local(e); moved = 0; stage.classList.add('drag'); });
stage.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !reduce && !document.documentElement.classList.contains('motion-off')) expandTarget = 1; });
stage.addEventListener('pointermove', (e) => {
  const p = local(e); pointer = p;
  if (drag && !motionPreference.matches && !document.documentElement.classList.contains('motion-off')) {
    const dx = p.x - drag.x, dy = p.y - drag.y; moved += Math.abs(dx) + Math.abs(dy);
    vel = { x: dx * 0.009, y: dy * 0.009 }; M = mul(rotX(vel.y), mul(rotY(vel.x), M)); drag = p; dirty = true;
    if (moved > 6) hint.style.opacity = '0';
  }
  const h = pick(p.x, p.y);
  if (h !== hover) { hover = h; dirty = true; tip.style.opacity = h ? '1' : '0'; if (h) tip.textContent = 'Open ' + h.item.name + ' →'; frontRole(); }
  tip.style.transform = `translate(${p.x + 16}px, ${p.y + 16}px)`;
});
stage.addEventListener('pointercancel', () => { drag = null; stage.classList.remove('drag'); });
stage.addEventListener('pointerup', (e) => {
  stage.classList.remove('drag'); const wasClick = moved < 6; drag = null;
  if (wasClick) { const h = pick(local(e).x, local(e).y); if (h) open(h.item); }
});
stage.addEventListener('pointerleave', () => { expandTarget = 0; hover = null; pointer = null; tip.style.opacity = '0'; dirty = true; frontRole(); });
stage.addEventListener('keydown', (e) => {
  const k = 0.18;
  if (e.key === 'ArrowLeft') M = mul(rotY(-k), M); else if (e.key === 'ArrowRight') M = mul(rotY(k), M);
  else if (e.key === 'ArrowUp') M = mul(rotX(-k), M); else if (e.key === 'ArrowDown') M = mul(rotX(k), M);
  else if (e.key === 'Enter') { const f = faces.filter((f) => f.item).sort((a, b) => rot(b.cen)[2] - rot(a.cen)[2])[0]; open(f.item); return; }
  else return;
  e.preventDefault(); vel = { x: 0, y: 0 }; dirty = true; hint.style.opacity = '0'; frontRole();
});

function open(item) { location.href = item.href; }
document.getElementById('srlist').innerHTML = items.map((i) => `<li><a href="${i.href}">${i.name}</a></li>`).join('');
new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(stage);

/* ---------- small rotating icon: a seal cube ---------- */
const ic = document.getElementById('cube'), icx = ic.getContext('2d');
const CV = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]], CE = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
let ia = 0.6;
function drawIcon() {
  icx.setTransform(1, 0, 0, 1, 0, 0); icx.clearRect(0, 0, 96, 96);
  const c = Math.cos(ia), s = Math.sin(ia), tx = -0.5, ct = Math.cos(tx), st = Math.sin(tx);
  const p = CV.map(([x, y, z]) => { const x1 = x * c + z * s, z1 = -x * s + z * c, y1 = y * ct - z1 * st; return [48 + x1 * 22, 48 + y1 * 22]; });
  icx.strokeStyle = INK; icx.lineWidth = 2; icx.beginPath(); CE.forEach(([a, b]) => { icx.moveTo(...p[a]); icx.lineTo(...p[b]); }); icx.stroke();
  icx.fillStyle = SEAL; icx.beginPath(); [4, 5, 6, 7].forEach((k, i) => (i ? icx.lineTo(...p[k]) : icx.moveTo(...p[k]))); icx.closePath(); icx.globalAlpha = 0.9; icx.fill(); icx.globalAlpha = 1;
}

/* ---------- one loop for everything ---------- */
let lastFrame = 0;
function frame(time = 0) {
  const delta = lastFrame ? Math.min((time - lastFrame) / 16.67, 3) : 1;
  lastFrame = time;
  const allowed = !motionPreference.matches && !document.documentElement.classList.contains('motion-off');
  const target = allowed ? expandTarget : 0;
  if (visible && !document.hidden && Math.abs(expansion-target) > .001) { expansion += (target-expansion)*.16; dirty = true; }
  else if (!allowed && expansion) { expansion = 0; dirty = true; }
  if (visible && !document.hidden && !drag && allowed) {
    const decay = Math.pow(.965, delta);
    vel = { x: vel.x * decay + .0022 * (1-decay), y: vel.y * decay };
    M = mul(rotX(vel.y * delta), mul(rotY(vel.x * delta), M)); dirty = true;
    ia += 0.012; drawIcon();
    if (pointer && dirty) { const h = pick(pointer.x, pointer.y); if (h !== hover && !drag) { hover = h; tip.style.opacity = h ? '1' : '0'; if (h) tip.textContent = 'Open ' + h.item.name + ' →'; } }
  }
  if (dirty) { draw(); if (!hover) frontRole(); }
  if (gridDirty) drawGrid();
  if (document.getElementById('stage') === stage) requestAnimationFrame(frame);
}
drawIcon(); frontRole();
requestAnimationFrame(frame);

});
