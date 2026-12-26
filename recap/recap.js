/* Recap: a short ink drawing of Aravind Pradeep's work, the lead picture of the page. No dependencies.
   Recap.mount(el) turns the still in fragment.html into the film, which loops until someone pauses it. Recap.svg(t, square) returns the drawing at any second.
   Two compositions: wide 960x540 and square 480x480 (phones). He stands on the page's own ground line, which is not drawn here. */
(function (root) {
'use strict';
const { sin, cos, hypot, max, min, floor, abs, round, sqrt, exp, atan2, PI } = Math;
/* ---------- maths ---------- */
const f1 = n => (round(n * 10) / 10).toString();
const cl = t => t < 0 ? 0 : t > 1 ? 1 : t;
const E = (t, a, b) => { t = cl((t - a) / (b - a)); return t * t * t * (t * (6 * t - 15) + 10) };   // soft start and stop
const out = (t, a, b) => 1 - (1 - cl((t - a) / (b - a))) ** 3;                                       // quick start, settles
const back = (t, a, b) => { t = cl((t - a) / (b - a)) - 1; return 1 + 2.4 * t * t * t + 1.4 * t * t };       // overshoots a little
const ring = (t, a, f = 16, d = 6) => t < a ? 0 : exp(-d * (t - a)) * sin(f * (t - a));      // shake that dies out
const bump = (t, a, b) => { t = cl((t - a) / (b - a)); return sin(PI * t) };
const num = (a, b, t) => a + (b - a) * t, mix = (a, b, t) => [num(a[0], b[0], t), num(a[1], b[1], t)];
const rng = s => () => { s = s * 16807 % 2147483647; return (s - 1) / 2147483646 };
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const cache = new Map(), memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k) };

/* ---------- ink ---------- */
function resample(p, step) {
  const o = [p[0]]; let d = 0;
  for (let i = 1; i < p.length; i++) {
  const a = p[i - 1], b = p[i], L = hypot(b[0] - a[0], b[1] - a[1]); if (!L) continue;
  let t = step - d; while (t <= L) { o.push(mix(a, b, t / L)); t += step } d = L - (t - step);
  }
  o.push(p[p.length - 1]); return o;
}
function pen(pts, w, seed = 7, { wob = .9, taper = .45, step = 7 } = {}) {
  const r = rng(seed * 7919 + 13), a = r() * 6, b = r() * 6, p = resample(pts, step), n = p.length - 1, L = [], R = [];
  p.forEach((q, i) => {
  const u = p[max(0, i - 1)], v = p[min(n, i + 1)], l = hypot(v[0] - u[0], v[1] - u[1]) || 1,
      nx = -(v[1] - u[1]) / l, ny = (v[0] - u[0]) / l, s = i * step, k = (sin(s / 37 + a) + .5 * sin(s / 15 + b)) * wob,
      end = min(1, taper + (1 - taper) * min(i, n - i) * step / (w * 3)), h = w / 2 * end * (1 + .14 * sin(s / 29 + b));
  L.push([q[0] + nx * (k + h), q[1] + ny * (k + h)]); R.push([q[0] + nx * (k - h), q[1] + ny * (k - h)]);
  });
  return poly(L.concat(R.reverse()));
}
const poly = q => 'M' + q.map(v => f1(v[0]) + ' ' + f1(v[1])).join('L') + 'Z';
const shape = (q, c) => `<path class="rc-${c}" d="${poly(q)}"/>`;
const line = (pts, w, seed, o) => `<path class="rc-${o && o.c || 'i'}" d="${pen(pts, w, seed, o)}"/>`;
const box = (x, y, w, h, k = 1.6) => [[x - k, y], [x + w * .5, y - k * .6], [x + w + k, y + k * .5], [x + w - k * .4, y + h * .5], [x + w, y + h + k * .5], [x + w * .45, y + h - k * .5], [x, y + h], [x + k * .5, y + h * .5], [x, y - k * 2]];
const rect = (x, y, w, h, c) => `<path class="rc-${c}" d="M${f1(x)} ${f1(y)}h${f1(w)}v${f1(h)}h${f1(-w)}Z"/>`;
const card = (x, y, w, h, s, c = 'p', lw = 3.4) => rect(x, y, w, h, c) + line(box(x, y, w, h), lw, s);
const at = (x, y, s, r = 0, sx = 1, sy = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(r)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})">${s}</g>`;
const bz = (a, c, b, n = 14) => seq(n + 1, i => { const t = i / n, s = 1 - t; return [s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]] });
const part = (pts, k) => { const p = resample(pts, 4); return p.slice(0, max(2, round(p.length * k))) };

function smoothPts(p) {
  const o = [];
  for (let i = 0; i < p.length - 1; i++) {
  const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c; if (b[0] === c[0] && b[1] === c[1]) continue;
  for (let j = 0; j < 7; j++) { const t = j / 7, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))) }
  }
  o.push(p[p.length - 1]); return o;
}
// text in the drawing uses the page's typeface. u is a sixteenth of the capital height
function letters(str, x, y, u, { k = 1, mid, c = 't' } = {}) {
  return k > 0 ? `<text class="rc-${c}" x="${f1(x)}" y="${f1(y)}" font-size="${f1(23.5 * u)}"${mid ? ' text-anchor="middle"' : ''}${k < 1 ? ` opacity="${k.toFixed(2)}"` : ''}>${str}</text>` : '';
}

/* ---------- the figure: joints in, drawing out ---------- */
function ik(a, b, l1, l2, side) {
  let d = hypot(b[0] - a[0], b[1] - a[1]) || 1, m = (l1 + l2) * .995; if (d > m) { b = mix(a, b, m / d); d = m }
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = sqrt(max(0, l1 * l1 - x * x)), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  return { j: [a[0] + u[0] * x - u[1] * h * side, a[1] + u[1] * x + u[0] * h * side], e: b };
}
const limb = (a, k, w, s) => { const j = k.j; return line([a, ...bz(mix(j, a, .2), j, mix(j, k.e, .2), 8), k.e], w, s) };
function figure(p, bot) {   // bot: 0 = him, 1 = agent, 2 = the agent that checks
  const S = p.S || 1, D = p.dir || 1, w = 6.8 * S, sp = [p.hip[0] - p.neck[0], p.hip[1] - p.neck[1]], sl = hypot(...sp), n = [-sp[1] / sl, sp[0] / sl];
  const bow = t => -(p.bow || 6) * D * sin(PI * cl(t));
  const on = (t, o) => [p.neck[0] + sp[0] * t - n[0] * (o + bow(t)) * S, p.neck[1] + sp[1] * t - n[1] * (o + bow(t)) * S];
  const sn = on(.14, -D * 3), sf = on(.14, D * 8), an = ik(sn, p.hn, 69 * S, 67 * S, D), af = ik(sf, p.hf, 69 * S, 67 * S, p.bf || D);
  const ln = ik(on(1, -5 * D), [p.fn[0], p.fn[1] - 7 * S], 97 * S, 97 * S, -D), lf = ik(on(1, 5 * D), [p.ff[0], p.ff[1] - 7 * S], 97 * S, 97 * S, -D);
  const shoe = (e, r = 0) => { const c = cos(r * D), s = sin(r * D); return shape([[-8, -7], [4, -8], [12, -2], [23, 1], [27, 5], [26, 8], [-9, 8]].map(([x, y]) => [e[0] + (x * D * c - y * s) * S, e[1] + (x * D * s + y * c) * S]), 'i') };
  const hand = k => { const a = atan2(k.e[1] - k.j[1], k.e[0] - k.j[0]), x = k.e[0] + cos(a) * 3 * S, y = k.e[1] + sin(a) * 3 * S; return `<ellipse class="rc-i" cx="${f1(x)}" cy="${f1(y)}" rx="${f1(8.6 * S)}" ry="${f1(6.6 * S)}" transform="rotate(${f1(a * 57.3)} ${f1(x)} ${f1(y)})"/>` };
  const tint = 'b';
  const sleeve = (a, k, s) => {
  const c = mix(a, k.j, .62), L = hypot(c[0] - a[0], c[1] - a[1]) || 1, q = [-(c[1] - a[1]) / L * S, (c[0] - a[0]) / L * S], o = (m, r) => [m[0] + q[0] * r, m[1] + q[1] * r];
  const t = [o(a, 9.5), o(mix(a, c, .5), 10), o(c, 9.5), o(c, -9.5), o(mix(a, c, .5), -9.5), o(a, -9.5)]; return shape(t, tint) + line(t, 4.2 * S, s, { wob: .4 * S, taper: .7 });
  };
  const b = [on(-.03, -7), on(.09, -19), on(1.06, -15), on(1.07, 14), on(.09, 19), on(-.03, 7)];
  const o = [...bz(b[0], on(0, -15), b[1], 6), ...[.25, .5, .75].map(t => on(t, -17.5 + 3 * t)), b[2], b[3], ...[.75, .5, .25].map(t => on(t, 17 - 3 * t)), ...bz(b[4], on(0, 15), b[5], 6), b[0]];
  const hx = p.neck[0] + 4 * S * D - sp[0] * .06, hy = p.neck[1] - 35 * S;
  const face = bot ? `<circle class="rc-p rc-o" r="25" cx="2" cy="-3" stroke-width="4.6"/>`
  : `<path class="rc-p" d="M-20-4C-22-26-4-32 8-29C18-26 21-16 20-9L26 3L20 6C20 10 19 14 18 18C15 26 6 27 0 23C-5 20-9 17-11 12C-17 9-20 4-20-4Z"/><path class="rc-n rc-o" stroke-width="4.2" d="M19-12C19-10 20-8 20.500-7L26 3L20.500 6C20 10 20 14 18 18C15 25 7 27 0 23C-4 21-7 18-9 14"/><ellipse class="rc-i" cx="11.500" cy="-3" rx="2.300" ry="${f1(3.2 * (p.eye === undefined ? 1 : p.eye))}"/><path class="rc-h rc-o" stroke-width="2.4" d="M21-13C15-19 5-19-1-14C-3-9-3-4-5 1C-9-2-14 1-12 7C-11 10-9 11-8 11L-9 16C-20 13-27 3-26-9C-25-28-8-38 9-35C20-33 25-23 21-13Z"/>`;
  return {
  back: limb(sf, af, w * .92, 21) + sleeve(sf, af, 35),
  body: limb(on(.98, 5 * D), lf, w, 23) + shoe(lf.e, p.rf) + limb(on(.98, -5 * D), ln, w * 1.06, 25) + shoe(ln.e, p.rn) + line([on(.03, 0), [hx - 4 * S * D, hy + 16 * S]], 8 * S, 27, { wob: 0, taper: 1 }) +
      (bot ? shape(o, tint) : shape(o, 'p') + `<path class="rc-b" transform="translate(${f1(3.5 * S)} ${f1(3 * S)})" d="${poly(o)}"/>`) + line(o, 4.6 * S, 28, { wob: .6 * S, taper: .8 }) + `<g transform="translate(${f1(hx)} ${f1(hy)}) rotate(${f1((p.tilt || 0) * D)}) scale(${S * D} ${S})">${face}</g>`,
  front: limb(sn, an, w, 29) + sleeve(sn, an, 36), fist: hand(an), far: hand(af), hn: an.e, hf: af.e
  };
}
// a standing pose: x, y = floor, d = facing, l = lean forward, c = crouch
function stand(x, y, { S = 1, d = 1, l = 0, c = 0, hn, hf, tilt = 0, eye, w = .5 } = {}) {
  const up = max(0, 1 - w) * 15, hip = [x - d * (l * .3 + c * .28) * S, y - (188 + up - c) * S], neck = [x + d * (4 + l + c * .5) * S, y - (310 + up - c * 1.35 - abs(l) * .15) * S];
  return { S, dir: d, hip, neck, tilt, eye, fn: [x + 34 * d * S * w, y], ff: [x - 40 * d * S * w, y], hn: hn || [neck[0] + d * 16 * S, neck[1] + 142 * S], hf: hf || [neck[0] - d * 26 * S, neck[1] + 139 * S], rn: 0, rf: 0 };
}
const lerp = (a, b, t) => { const o = { ...b }; for (const k in b) o[k] = Array.isArray(b[k]) ? mix(a[k], b[k], t) : k === 'dir' || b[k] === undefined ? b[k] : num(a[k] === undefined ? b[k] : a[k], b[k], t); return o };
// legs for a walk. s = distance covered, m = direction of travel. The standing foot stays put on the floor.
function walk(p, s, w, m = p.dir, A = 48) {
  const f = q => { q = ((q % 1) + 1) % 1; if (q < .5) return [m * (A - 4 * A * q), 0, 0]; const u = (q - .5) * 2, e = u * u * (3 - 2 * u); return [m * (2 * A * e - A), -20 * sin(PI * u), .5 * sin(PI * 2 * u) * (m === p.dir ? 1 : -.4)] };
  const q = s / (4 * A), a = f(q), b = f(q + .5), x = p.hip[0], F = p.fn[1], g = max(p.fn[1], p.ff[1]), up = 8 - 5 * abs(sin(2 * PI * q)), sw = cos(2 * PI * q) * 34 * m, o = { ...p };
  o.fn = mix(p.fn, [x + a[0], g + a[1]], w); o.ff = mix(p.ff, [x + b[0], g + b[1]], w); o.rn = -a[2] * w; o.rf = -b[2] * w;
  o.hip = [p.hip[0], p.hip[1] + up * w]; o.neck = [p.neck[0] + 4 * p.dir * w, p.neck[1] + up * w]; o.sw = sw; return o;
}
const swing = (p, w, near = 1, far = 1) => { const N = p.neck, h = (k, on) => [N[0] + p.dir * 10 - k, N[1] + 138 - abs(k) * .22], o = { ...p }; o.hn = mix(p.hn, h(p.sw), w * near); o.hf = mix(p.hf, h(-p.sw), w * far); return o };

/* ---------- things ---------- */
const pile = (x, F, n, h) => { const r = rng(99); return seq(n, i => ({ x: x + (r() - .5) * 16 + sin(i / 7) * 5, y: F - 6 - i * h, w: 164 + (r() - .5) * 12, d: (r() - .5) * 3, i })) };
const sheetLines = (w, h, n, s = 200, c) => seq(n, i => line([[-w / 2 + w * .14, -h / 2 + h * (.2 + i * .62 / max(1, n - 1))], [w / 2 - w * (i % 3 === 2 ? .4 : .14), -h / 2 + h * (.2 + i * .62 / max(1, n - 1))]], 2.8, s + i, { wob: .3, c }));
const page = (w, h, n) => memo(`pg${w}|${h}|${n}`, () => card(-w / 2, -h / 2, w, h, 52) + sheetLines(w, h, n).join(''));
const tick = (x, y, s, k, w = 5, c = 'r') => k > 0 ? line(part([[x, y], [x + s * .35, y + s * .4], [x + s * .36, y + s * .4], [x + s, y - s * .5]], k), w, 88, { c, taper: .7, step: 3 }) : '';
const pin = (x, y) => `<circle class="rc-r" cx="${f1(x)}" cy="${f1(y)}" r="6.500"/>`;

/* ---------- the picture in the paper scene: the cat test photo on a 14 x 14 grid ----------
   DROP: cells his released Fusion checkpoint dropped on this photo (2 = first prune, used here; 3 = second). TONE: mean colour of each of those cells. */
const DROP = '0000002000220020222020000200220000020002203322220000002202333300220022003003302223320233333020230200003332022332000002233303020000000333320000020030323230000000020020000000000000000000000033033300', TONE = '865753853965864853853864864864975a86865976865754753975a86a86b86a76b86976a86975b86a86753853a75975a76a85a75964a75964742864864a85a75863753853';
const PHOTO = 'media/cat.jpg';
const CELLS = (() => { const r = rng(4021); return [...DROP].map((d, i) => ({ d: +d, i, cx: i % 14, cy: floor(i / 14), a: (r() + r() + r()) / 3, b: r(), rot: r() * 300 - 150, j: r() })).filter(c => c.d === 2).map((c, k) => ({ ...c, tone: '#' + TONE.substr(k * 3, 3) })) })();

/* ---------- scenes. Each gets seconds since he arrived and P (square) and returns
   p pose, b behind him, h(g) = [held behind the near arm, in front of it], c in front of all ---------- */
const NONE = () => ['', ''];
const T = .9;   // walk between scenes
const live = t => ({ eye: (t % 2.7) > 2.58 ? .15 : 1 });
const breathe = (p, t) => { const b = sin(t * 2.1) * 1.1; p.neck = [p.neck[0], p.neck[1] + b]; p.hn = [p.hn[0], p.hn[1] + b * .8]; p.hf = [p.hf[0], p.hf[1] + b * .8]; return p };

// what each agent does, drawn on the front of the table: list, lens, pencil, tick
const JOB = [
  () => [-11, 0, 11].map((y, i) => `<circle class="rc-i" cx="-16" cy="${y}" r="2.600"/>` + line([[-8, y], [i === 1 ? 10 : 17, y]], 3, 160 + i, { wob: .3 })).join(''),
  () => line(seq(18, i => [-3 + cos(i / 16 * 2 * PI) * 10.5, -3 + sin(i / 16 * 2 * PI) * 10.5]), 3.2, 164, { wob: .2, step: 4 }) + line([[5, 5], [15, 15]], 5, 165, { wob: .2 }),
  () => line([[12, -13], [-8, 7]], 6.5, 166, { wob: .1 }) + line([[-8, 7], [-14, 13]], 3, 167, { wob: 0, step: 3 }) + line([[-2, 14], [16, 14]], 2.6, 168, { wob: .3 }),
  () => tick(-13, 0, 26, 1, 5, 'i')];
const scenes = [
  /* 1: finger down the pile, stop, brace, pull */
  { d: 3.7, still: 3.4, to: '#p-rag', note: 'Search score 0.690. Keywords alone, 0.652.', alt: 'He pulls one sheet out of a pile taller than he is. Two bars: search score 0.690 with both methods, 0.652 with keywords alone.', f(t, P, F) {
  const x = P ? 104 : 346, px = P ? 236 : 484, n = 36, h = P ? 8.3 : 9.2, hit = 20, A = pile(px, F, n, h), Y = A[hit].y;
  const scan = E(t, .05, .85), grip = E(t, .9, 1.12), lean = grip * 10 * (1 - E(t, 1.12, 1.3)), pull = back(t, 1.18, 1.62), show = E(t, 1.6, 2.1);
  const drop = back(t, 1.5, 1.72), sh = ring(t, 1.3, 22, 5);
  const pose = stand(x, F, { l: num(4 + lean, -13, out(t, 1.18, 1.5)) + 12 * show, w: num(.55, 1.15, grip), tilt: num(-14, 5, scan) - 2 * show, ...live(t) });
  const edge = [px - 4, num(P ? F - 268 : F - 300, Y, scan)], hx = num(edge[0], edge[0] - 82, pull), sc = [num(hx + 44, x + (P ? 116 : 120), show), num(Y, F - 236, show)];
  pose.hn = mix([edge[0] - 2, edge[1]], [hx, Y], cl(pull)); pose.hf = mix(pose.hf, [px - 6, Y + 34], E(t, .75, 1.05) * (1 - E(t, 1.2, 1.5)));
  const W = 92, H = 116, s2 = [sc[0] - W / 2 + 4, sc[1] + 24]; pose.hn = mix(pose.hn, s2, show); pose.hf = mix(pose.hf, [sc[0] - W / 2 + 8, sc[1] - 24], show);
  const stack = A.map(q => {
      if (q.i === hit) return pull > 0 || t > 1.18 ? '' : line([[q.x, q.y], [q.x + q.w, q.y + q.d]], grip > 0 ? num(3, 5, grip) : 3, 60 + q.i, { wob: .5, step: 20, c: grip > .3 ? 'r' : 'i' });
      const up = q.i > hit ? 1 : 0; return `<g transform="translate(${f1(up * sh * (4 + (q.i - hit) * .7) - up * pull * (1 - drop) * 5)} ${f1(up * drop * h)})">${memo('pl' + P + q.i, () => line([[q.x, q.y], [q.x + q.w, q.y + q.d]], q.i % 4 ? 2.2 : 3.8, 60 + q.i, { wob: .5, step: 20 }))}</g>`;
  }).join('');
  // the two search scores as bars from zero, true to length
  const bars = [['0.690', 690, 'f', 'combined'], ['0.652', 652, 'p', 'keywords']].map(([n, v, c, q], i) => {
      const k = E(t, 1.95 + i * .3, 2.55 + i * .3), X = P ? 186 : 712, Y0 = P ? 14 + i * 36 : 206 + i * 116, w = v / 690 * (P ? 170 : 204) * k, hh = P ? 24 : 38; if (!k) return '';
      return card(X, Y0, w, hh, 95 + i, c, 3) + letters(n, P ? X + 184 : X, P ? Y0 + 21 : Y0 + 74, P ? 1.15 : 1.5, { k: E(t, 2.3 + i * .3, 2.8 + i * .3) }) + (P ? '' : letters(q, X + 110, Y0 + 74, 1.1, { k: E(t, 2.3 + i * .3, 2.8 + i * .3) }));
  }).join('');
  const what = P ? '' : letters('search score', 712, 190, 1.1, { k: E(t, 1.95, 2.45) });
  return { p: breathe(pose, t), b: stack + what + bars, h: () => [t > 1.18 ? found(sc[0], sc[1], num(-2, 4, show) * show, max(.045, show), E(t, 2.1, 2.5)) : '', ''], c: '' };
  } },
  /* 2: four agents, the last one sends a line back */
  { d: 4.9, still: 4.7, to: '#more-work', note: 'Four agents. The last one checks sources.', alt: 'A sheet passes along four small figures: plan, research, write, check. The last one compares it with a source and sends one line back.', f(t, P, F) {
  const S = P ? .52 : .62, TY = P ? 350 : 380, X = P ? [58, 162, 264, 362] : [322, 466, 610, 754], gap = X[1] - X[0], off = gap * .33, hx = P ? -112 : 150;
  const sy = TY - 176 * S, stops = [X[0] - off, ...X.map(x => x + (P ? .3 : .33) * gap)], tm = [.15, .55, .95, 1.25, 1.65, 1.95, 2.35, 2.6];
  let sx = num(P ? 24 : hx + 116, stops[0], E(t, 0, .3)), wy = P ? sy : num(F - 236, sy, E(t, 0, .4)); const size = num(1, P ? .54 : .62, E(t, 0, .4));
  [0, 1, 2, 3].forEach(i => { sx = num(sx, stops[i + 1], E(t, tm[i * 2], tm[i * 2 + 1])) });
  const hop = [0, 1, 2, 3].reduce((s, i) => s + bump(t, tm[i * 2], tm[i * 2 + 1]), 0); wy -= hop * 8;
  const red = E(t, 2.95, 3.15), fly = E(t, 3.2, 3.55), ret = E(t, 3.85, 4.15), ok = E(t, 4.1, 4.35), sw = 92 * size, shh = 116 * size;
  // what is on the sheet: plan = points, research = sources, write = lines
  const u = size, ln = (i, k, c) => k > 0 ? line(part([[-32 * u, (-34 + i * 17) * u], [(i % 3 === 2 ? 14 : 34) * u, (-34 + i * 17) * u]], k), 4 * u + .6, 200 + i, { wob: .3, c }) : '';
  const src = sheetLines(92 * u, 116 * u, 5, 200).join('') + line([[-34 * u, 4 * u], [30 * u, 4 * u]], 5 * u, 77, { c: 'r' });
  const wipe = E(t, .15, .5), a1 = E(t, .58, .92), a2 = E(t, 1.28, 1.62), a3 = i => E(t, 1.98 + i * .07, 2.1 + i * .07);
  const gone = fly > 0 && ret < 1;
  const sheet = card(-46 * u, -58 * u, 92 * u, 116 * u, 52, 'p', 3) + (wipe < 1 ? `<g opacity="${(1 - wipe).toFixed(2)}">${src}</g>` : '') +
      [0, 1, 2].map(i => a1 * 3 > i ? `<circle class="rc-i" cx="${f1(-33 * u)}" cy="${f1((-34 + i * 34) * u)}" r="${f1(4 * u * cl(a1 * 3 - i))}"/>` : '').join('') +
      [0, 1, 2].map(i => a2 * 3 > i ? rect(-22 * u, (-40 + i * 34) * u, 14 * u * cl(a2 * 3 - i), 13 * u, 'f') : '').join('') +
      [0, 1, 2, 3, 4].map(i => i === 2 ? (gone ? '' : ln(2, a3(2), red > .2 && !ret ? 'r' : 'i')) : ln(i, a3(i))).join('');
  let fists = ''; const figs = X.map((x, i) => {
      const D = sx > x - 2 || i === 0 && t > .3 ? 1 : -1, fix = i === 2 ? bump(t, 3.4, 4.0) ** .5 : 0, near = 1 - cl((abs(sx - x) - gap * .36) / (gap * .26)), wk = i < 3 ? bump(t, tm[i * 2 + 1] - .05, tm[i * 2 + 1] + .4) : bump(t, 2.6, 3.2);
      const o = stand(x, TY, { S, d: D, l: near * 5 + wk * 3 + fix * 5, tilt: near * 9 + (i === 3 ? -14 * bump(t, 2.65, 2.95) : 0) });
      const e = [sx - sw / 2 * D, wy + 14 * S], jig = sin(t * 34) * 5 * S * wk;
      o.hn = mix(o.hn, [e[0] + jig + (i === 3 ? 0 : wk * 14 * S), e[1] + wk * 8 * S], near); o.hf = mix(o.hf, [e[0], e[1] - 22 * S], near);
      if (fix) { o.hn = mix(o.hn, [x + 62 * S, TY - 190 * S], fix); o.hf = mix(o.hf, [x + 66 * S, TY - 214 * S], fix) }
      const g = figure(o, i === 3 ? 2 : 1); if (near > .5) fists += g.fist; return g.back + g.body + g.front + g.fist;
  });
  const from = [sx, wy + (-34 + 34) * u], to = [X[2] + (P ? 34 : 46), TY - 196 * S], k = fly - ret, arc = sin(PI * k) * (P ? 62 : 78), lp = mix(from, to, k);
  const strip = gone ? at(lp[0], lp[1] - arc, line([[-36 * u, 0], [30 * u, 0]], 8 * u + 1, 202, { c: ret > 0 || t > 3.7 ? 'i' : 'r', wob: .3 }), -10 * sin(PI * k)) : '';
  const names = ['plan', 'research', 'write', 'check'].map((s, i) => letters(s, X[i] + (P ? 2 : 0), TY + 38, P ? 1.08 : 1.2, { mid: 1 })).join('') + memo('job' + P, () => X.map((x, i) => at(x + 2, TY + (P ? 68 : 78), JOB[i](), 0, P ? .82 : 1, P ? .82 : 1)).join(''));
  const L = P ? 14 : 258, R = P ? 474 : 932;
  const table = memo('tb' + P, () => line([[L, TY + 3], [R, TY + 3]], 7, 71) + line([[L + 5, TY + 6], [L + 3, F - 2]], 5, 72) + line([[R - 5, TY + 6], [R - 3, F - 2]], 5, 73));
  // the source: a page on a stand at the end of the table
  const sX = P ? 449 : 888, source = line([[sX, TY - 74], [sX, TY]], 4, 74) + at(sX, sy - (P ? 6 : 4), page(62, 80, 5) + (red > 0 ? line(part([[-22, 0], [22, 0]], red), 5.5, 79, { c: 'r' }) : ''), 0, P ? .74 : 1, P ? .74 : 1);
  const give = E(t, .2, .55), p = stand(hx, F, { l: num(9, 0, give), tilt: num(4, 2, give), ...live(t + 1) }), hd = [sx - 40 * size, wy + 20 * size];
  p.hn = mix(hd, p.hn, give); p.hf = mix([hd[0] + 4, hd[1] - 40 * size], p.hf, give);
  return { p, b: source + table + names + figs.join(''), h: () => ['', ''], c: at(sx, wy, sheet, hop * 3) + fists + strip + tick(sx - 12, wy - shh * .5 - 20, P ? 26 : 32, ok, 6), sheetAt: [sx, wy] };
  } },
  /* 3: one call goes through the gate, a price tag comes out */
  { d: 3.6, still: 3, to: '#p-gateway', note: 'AI calls get a price tag', alt: 'He sends a call through a gate. The gate lifts, and a tag drops out that reads $0.00005.', f(t, P, F) {
  const x0 = P ? 66 : 170, x = P ? x0 + 8 * E(t, 1.7, 2.1) : num(x0, 352, E(t, 1.35, 2.1)), dx = P ? 132 : 246, dy = F - 172, gx = P ? 356 : 640, gw = P ? 92 : 116, by = F - 214;
  const press = E(t, .1, .3) * (1 - E(t, .3, .42)), hit = bump(t, .4, .56), pop = back(t, .46, .72), go = E(t, .75, 1.15) * .46 + E(t, 1.3, 1.75) * .54, lift = back(t, 1.12, 1.4) - E(t, 1.85, 2.1);
  const bub = num(dx + 34, P ? 560 : 887, go), swig = sin(go * 9) * 3;
  const bubble = t > .46 && go < 1 ? at(bub, by - 6 + swig, memo('bub', () => shape(BUB, 'f') + line(BUB, 3.6, 45, { wob: .4 }) + [-14, 1, 16].map(q => `<circle class="rc-i" cx="${q}" cy="-1" r="3.600"/>`).join('')), 0, max(.01, pop), max(.01, pop)) : '';
  const top = P ? 92 : 122;
  const desk = memo('dk' + P, () => card(dx, dy, 74, 13, 31) + line([[dx + 37, dy + 14], [dx + 37, F - 4]], 6, 32) + line([[dx + 12, F - 3], [dx + 62, F - 3]], 6, 33) + line([[dx + 62, dy - 2], [dx + 76, dy - 46]], 6, 34) + line([[dx + 14, dy - 4], [dx + 60, dy - 4]], 5, 35));
  const gate = memo('gt' + P, () => card(gx, top, 18, F - top, 36, 'f') + card(gx + gw, top, 18, F - top, 37, 'f') + card(gx - 10, top - 20, gw + 38, 26, 38, 'f'));
  const arm = at(gx + 9, by + 32, memo('arm' + P, () => rect(0, -7, gw + 8, 14, 'p') + [0, 1, 2].map(i => rect(8 + i * (gw / 3), -7, gw / 6, 14, 'r')).join('') + line(box(0, -7, gw + 8, 14, 1), 3, 39)) + '<circle class="rc-i" r="8"/>', -72 * lift);
  // the tag: out of the slot, swings, he takes it and brings it up to read; at the end it hangs back on the gate
  const slot = [gx - 2, F - 250], o = E(t, 1.7, 2.0), take = E(t, 2.0, 2.45), leave = E(t, 3.25, 3.6), tw = P ? 180 : 178, th = 58;
  const hang = [slot[0] - tw / 2 - 16, F - 196], hold = P ? [x + 130, F - 262] : [x + 142, F - 258], c0 = mix([slot[0] + tw / 2, F - 236], hang, o), c = mix(c0, hold, take - leave), rot = (1 - o) * 0 + ring(t, 1.95, 9, 3.4) * 7 * (1 - take) - 3 * take * (1 - leave) + ring(t, 3.5, 12, 5) * 4;
  const tag = memo('tag' + P, () => { const q = [[-tw / 2, -th / 2], [tw / 2 - 20, -th / 2], [tw / 2, 0], [tw / 2 - 20, th / 2], [-tw / 2, th / 2], [-tw / 2, -th / 2 - 1]]; return shape(q, 's') + line(q, 3.6, 46, { wob: .5, taper: .8 }) + `<circle class="rc-p rc-o" cx="${tw / 2 - 16}" cy="0" r="4.500" stroke-width="2.600"/>` + letters('$0.00005', -tw / 2 + 14, 13, P ? 1.16 : 1.1, { c: 'd' }) });
  const cr = cos(rot / 57.3), hole = [c[0] + (tw / 2 - 16) * cr, c[1] + (tw / 2 - 16) * sin(rot / 57.3)];
  const tagS = o > 0 ? `<g clip-path="url(#rcslot)">${line(bz(hole, [(hole[0] + slot[0]) / 2, max(hole[1], slot[1]) + 14 * (1 - .4 * take)], [slot[0] + 8, slot[1]]), 2.4, 47, { wob: 0 })}${at(c[0], c[1], tag, rot)}</g>` : '';
  let p = stand(x, F, { l: 5 - press * 6 + hit * 9 + 5 * (take - leave), tilt: num(4, -3, E(t, .7, 1.2)) + 9 * (take - leave), ...live(t + 1.9) });
  if (!P) p = walk(p, x - x0, bump(t, 1.35, 2.1) ** .5, 1);
  const key = [dx + 36, dy - 8], r1 = 1 - E(t, .7, 1.1), g2 = take - leave, hx = [c[0] - tw / 2 - 3, c[1] + 23];
  p.hn = mix(mix(p.hn, [key[0] - 4, key[1] - 34 * press - 12 + 14 * hit], r1), hx, E(t, 1.95, 2.3) - leave); p.hf = mix(mix(p.hf, [key[0] - 16, key[1] - 6], r1), [hx[0] + 4, hx[1] - 38], g2);
  return { p: breathe(p, t), b: `<clipPath id="rcslot"><path d="M-900-90H${gx + 5}V700H-900Z"/></clipPath>` + desk + bubble + (P ? '' : model(866, F)) + gate + arm, h: () => [tagS, ''], c: '' };
  } },
  /* 4: squares come off, the cat is still a cat */
  { d: 4, still: 3.8, to: '#demo', note: '31.8% less compute, 0.09 points less accuracy', alt: 'He pulls squares off a photo of a cat, the ones the model dropped first. It still says cat. A sign reads Krakow, DSD 2026.', f(t, P, F) {
  const x = P ? 74 : 262, z = P ? 266 : 294, X = P ? 192 : 398, Y = P ? 34 : 104, c = z / 14, tug = [.75, 1.4, 2.05], hy = Y + z * .52;
  const pull = tug.reduce((s, a) => s + bump(t, a - .02, a + .42) ** .8, 0), ant = tug.reduce((s, a) => s + bump(t, a - .28, a + .02), 0), reach = E(t, .1, .5), done = E(t, 2.6, 3.05), W = 1.1 - .55 * done, h0 = [X + 8, hy];
  const p = stand(x, F, { l: 6 + ant * 8 - pull * 13 - done * 9, w: W, tilt: 3 - pull * 3 - done * 5, ...live(t + .3) }), rest = p.hn;
  p.hn = mix(mix(rest, [h0[0] + ant * 7 - pull * 54, h0[1] - 4 + pull * 40], reach), [p.neck[0] + 28, p.neck[1] + 106], done);
  p.hf = mix(mix(p.hf, [X + 6, Y + z * .27], reach), p.hf, done);
  let holes = '', fly = ''; const FX = X + z * (P ? .5 : .46), S = c - 1.5;
  CELLS.forEach(q => {
      const px = X + q.cx * c, py = Y + q.cy * c, far = hypot(px - h0[0], py - hy) / z, t0 = q.i === FIRST ? tug[0] : tug[q.j > .45 ? 2 : 1] + far * .34; if (t < t0) return;
      holes += `M${f1(px - .3)} ${f1(py - .3)}h${f1(c + .6)}v${f1(c + .6)}h${f1(-c - .6)}Z`;
      const land = FX + (q.a - .5) * z * .92, gh = max(0, 1 - abs(q.a - .5) * 2.3) * q.b * (P ? 34 : 58), ly = F - 9 - gh, T1 = sqrt(2 * (ly - py + 26) / 1500) + .14, s = cl((t - t0) / T1);
      const yy = py + c / 2 + (ly - py - c / 2) * (1.35 * s * s - .35 * s);
      fly += `<path class="rc-chip" fill="${q.tone}" transform="translate(${f1(num(px + c / 2, land, s))} ${f1(yy)}) rotate(${f1(q.rot * s)})" d="M${f1(-S / 2)} ${f1(-S / 2)}h${f1(S)}v${f1(S)}h${f1(-S)}Z"/>`;
  });
  const easel = P ? '' : memo('es', () => line([[X + 60, Y + z], [X + 34, F - 2]], 5, 48) + line([[X + z - 60, Y + z], [X + z - 34, F - 2]], 5, 49));
  const sx = P ? X + 10 : 734, sy = P ? 330 : 330, sw = P ? z - 20 : 186, sh = P ? 44 : 74;
  const sign = memo('sg' + P, () => (P ? '' : line([[sx + sw / 2, sy + sh], [sx + sw / 2, F - 4]], 9, 50) + line([[sx + 40, F - 3], [sx + sw - 40, F - 3]], 7, 53) + line([[sx + sw - 34, sy - 2], [sx + sw - 60, sy - 34]], 4, 56) + `<circle class="rc-i" cx="${sx + sw - 62}" cy="${sy - 36}" r="6"/>`) + card(sx, sy, sw, sh, 51, 'f') +
      (P ? letters('Krakow, DSD 2026', sx + sw / 2, sy + 30, 1.07, { mid: 1 }) : letters('Krakow,', sx + sw / 2, sy + 32, 1.22, { mid: 1 }) + letters('DSD 2026', sx + sw / 2, sy + 62, 1.22, { mid: 1 })));
  const lx = X + z - (P ? 84 : 92), ly = Y + z - 26, lw = 104;
  const label = at(lx, ly, memo('lb', () => card(0, 0, lw, 38, 57, 'p', 3) + letters('cat', 12, 27, 1.35)) + tick(66, 20, 26, E(t, 2.85, 3.15), 6));
  return { p: breathe(p, t), pic: [X, Y, z], b: easel + sign + `<path class="rc-p" d="${holes}"/>` + line(box(X, Y, z, z), 4, 58) + label, h: () => ['', ''], c: fly };
  } },
  /* 5: the limits go up next to the results */
  { d: 3.1, still: 2.9, to: '#more-rag', note: 'I write down where it breaks', alt: 'Next to a results sheet he pins a second one titled: Where it breaks.', f(t, P, F) {
  const x = P ? 72 : 262, w = P ? 160 : 212, h = P ? 190 : 232, X = P ? 172 : 384, Y = P ? 52 : 126, rx = P ? 344 : 624, rw = P ? 122 : 176;
  const gr = E(t, .05, .4), up = back(t, .5, 1.05), pinA = E(t, 1.05, 1.22), hit = E(t, 1.28, 1.36), off = E(t, 1.5, 1.95), c0 = [X + w / 2 + 4, F - h / 2 - 4], c1 = [X + w / 2, Y + h / 2], c = mix(c0, c1, up);
  const rot = num(-7, 0, up) + ring(t, 1.34, 20, 5) * 2.2, dn = gr * (1 - E(t, .45, .85));
  const p = stand(x, F, { c: dn * 52, l: 6 + dn * 14 + (pinA - hit) * -5 + hit * (1 - off) * 7 - off * 8, tilt: dn * 14 - 5 * up, ...live(t + 2.2) }), a = p.hn, b = p.hf;
  const low = [c[0] - w / 2 + 9, c[1] + num(-h * .12, h * .1, cl(up))], top = [c[0] - w / 2 + 12, c[1] - h * .24], P0 = [X + (P ? 16 : 18), Y + 14];
  p.hn = mix(mix(a, low, gr), mix([P0[0] - 40, P0[1] + 26], [P0[0] - 5, P0[1] + 3], hit), pinA); p.hn = mix(p.hn, a, off); p.hf = mix(mix(b, top, gr), b, off);
  const lim = at(c[0], c[1], card(-w / 2, -h / 2, w, h, 61) + memo('lim' + P, () => { const u = P ? 1.42 : 1.86, l = -w / 2 + (P ? 15 : 22); return letters('Where it', l, -h / 2 + 24 + 16 * u, u) + letters('breaks', l, -h / 2 + 24 + 42 * u, u) + letters('one dataset', l, h / 2 - (P ? 44 : 58), P ? .97 : 1.1) + letters('one run', l, h / 2 - (P ? 15 : 24), P ? .97 : 1.1) }) +
      (() => { const u = P ? 1.42 : 1.86, y = -h / 2 + 24 + 49 * u, l = -w / 2 + (P ? 15 : 22), k = E(t, 1.7, 2.1); return k > 0 ? line(part([[l, y], [l + 24 * u, y - 2], [l + 29 * u, y + 5], [l + 32 * u, y - 6], [l + 36 * u, y], [l + 62 * u, y - 1]], k), 5, 62, { c: 'r', step: 3 }) : '' })(), rot);
  const res = memo('rs' + P, () => at(rx + rw / 2, Y + h / 2, card(-rw / 2, -h / 2, rw, h, 63) + letters('Results', -rw / 2 + 14, -h / 2 + (P ? 42 : 48), P ? 1.2 : 1.5) + [690, 652, 645].map((v, i) => rect(-rw / 2 + 14, -h / 2 + h * .36 + i * h * .19, (rw - 28) * v / 720, h * .11, i ? 'f' : 'i')).join('')) + pin(rx + rw / 2, Y + 8));
  return { p: breathe(p, t), b: res + lim + (hit > .5 ? pin(P0[0], P0[1]) : ''), h: g => ['', t > 1 && hit <= .5 && pinA > .2 ? pin(g.hn[0] + 7, g.hn[1] - 5) : ''], c: '' };
  } },
  /* 6: February comes off the calendar, he takes the suitcase */
  { d: 4.3, still: 4.3, to: '#contact', note: 'M.Sc. AI due February 2027. Available from March 2027.', alt: 'He tears February off a calendar. March 2027 is underneath. He stands with a suitcase next to his CV.', f(t, P, F) {
  const x0 = P ? 82 : 252, cx = P ? 178 : 334, cy = P ? 40 : 122, w = P ? 172 : 190, h = P ? 154 : 172;
  const reach = E(t, .05, .45), ant = bump(t, .4, .68), yank = E(t, .64, .92), rel = .86, bend = E(t, 1.35, 1.75), rise = E(t, 1.85, 2.2), dn = bend * (1 - rise), go = P ? 0 : E(t, 2.15, 3.15), x = x0 + go * 330, set = P ? E(t, 2.6, 2.95) : E(t, 3.2, 3.5);
  const heads = (s, days) => memo('cl' + P + s, () => card(0, 0, w, h, 64) + rect(3, 3, w - 6, h * .2, 'r') + letters(s, w / 2, h * .2 + 34, P ? 1.06 : 1.1, { mid: 1 }) + seq(days, i => rect(16 + i % 7 * (w - 32) / 7, h * .53 + floor(i / 7) * h * .09, (w - 32) / 7 * .62, h * .055, 'i')).join(''));
  const L = E(t, rel, rel + .85), q = t < rel ? 0 : t - rel, fx = P ? 118 : cx + 20, py = num(cy + yank * 46, F - 14, L * L * .5 + L * .5), page7 = `<g opacity="${(1 - E(L, .55, .95)).toFixed(2)}">` + at(num(cx + w / 2 - yank * 8, fx + w / 2, L) + sin(q * 8) * 26 * (1 - L), py + h / 2 - 60 * L, `<g transform="translate(${-w / 2} ${-h / 2})">${heads('Feb 2027', 28)}</g>`, (sin(q * 8 + 1) * 14 * cl(q * 4) - 10 * yank) * (1 - L)) + '</g>';
  const circ = E(t, 1.05, 1.4), r1 = [cx + 16 + (w - 32) / 7 * .31, cy + h * .557], cal = `<g transform="translate(${cx} ${cy})">${heads('March 2027', 31)}</g>` + (circ > 0 ? line(part(seq(22, i => { const a = i / 20 * 2 * PI - 1; return [r1[0] + cos(a) * (14 + i * .1), r1[1] + sin(a) * (12 + i * .1)] }), circ), 4, 65, { c: 'r', step: 3, taper: .8 }) : '');
  let p = stand(x, F, { c: dn * 74 + bump(t, P ? 2.5 : 3.1, P ? 3.2 : 3.75) * 58, l: 6 + ant * 5 - yank * (1 - bend) * 9 + dn * 12 - rise * 6 + set * 6 + bump(t, P ? 2.5 : 3.1, P ? 3.2 : 3.75) * 12, tilt: -7 * reach * (1 - yank) + dn * 16, ...live(t + .5) });
  const mv = P ? 0 : bump(t, 2.15, 3.15) ** .5; if (mv) p = walk(p, x - x0, mv, 1);
  const n0 = p.hn, corner = [cx + 12, cy + h - 12], y1 = [corner[0] - 26, corner[1] + 60], Sw = 92, Sh = 92;
  const lift = rise * (1 - set) * 52, cs = [x + num(num(P ? 128 : 116, 26, rise), P ? 104 : 92, set) - Sw / 2, F - Sh - 2 - lift], handle = [cs[0] + Sw / 2, cs[1] - 15];   // carried at his side
  p.hn = mix(mix(mix(n0, [corner[0] + ant * 5, corner[1] - ant * 8], reach), y1, yank), handle, bend); p.hf = mix(p.hf, [corner[0] - 30, corner[1] + 40], reach * (1 - E(t, 1, 1.3)) * .7);
  if (mv) p = { ...p, hf: mix(p.hf, [p.neck[0] + 10 + p.sw, p.neck[1] + 134], mv) };
  p.hn = mix(p.hn, n0, P ? E(t, 2.95, 3.3) : E(t, 3.5, 3.85));
  const suit = at(cs[0], cs[1], memo('sc', () => line(smoothPts([[31, 2], [32, -13], [46, -16], [60, -13], [61, 2]]), 5, 66, { wob: .2 }) + card(0, 0, Sw, Sh, 67, 'f', 4) + line([[17, 2], [17, Sh - 2]], 3.4, 68) + line([[Sw - 17, 2], [Sw - 17, Sh - 2]], 3.4, 69)), ring(t, P ? 2.9 : 3.45, 14, 6) * 2);
  const v = P ? [328, 112, 150] : [756, 136, 184], V = v[0], cw = v[1], ch = v[2];
  const cv = memo('cv' + P, () => card(V, F - ch - 2, cw, ch, 81) + letters('CV', V + cw / 2, F - ch + (P ? 52 : 64), P ? 2 : 2.5, { mid: 1 }) + [0, 1, 2, 3].map(i => line([[V + 14, F - ch + ch * .5 + i * ch * .12], [V + cw - (i === 3 ? 34 : 14), F - ch + ch * .5 + i * ch * .12]], 3, 82 + i, { wob: .3 })).join(''));
  return { p: breathe(p, t), b: cal + cv, h: () => [suit, ''], c: L < 1 ? page7 : '' };
  } }
];
const FIRST = CELLS.reduce((b, c) => c.d === 2 && hypot(c.cx - 0, c.cy - 7) < hypot(b.cx - 0, b.cy - 7) ? c : b, CELLS.find(c => c.d === 2)).i;
// the sheet from the pile: rows of text, the matching one marked
function found(x, y, r, sy, k) { return at(x, y, page(92, 116, 5) + (k > 0 ? line(part([[-34, 4], [30, 4]], k), 5, 77, { c: 'r' }) : ''), r, 1, sy) + (sy < .2 ? line([[x - 46, y], [x + 46, y]], 5, 78, { c: 'r' }) : '') }
const BUB = smoothPts([[-30, -20], [0, -25], [30, -20], [35, 0], [28, 18], [0, 22], [-8, 21], [-8, 21], [-22, 36], [-22, 36], [-20, 19], [-33, 10], [-30, -20]]);
function model(x, F) { return memo('md', () => card(x - 40, F - 268, 122, 266, 91, 'p', 4) + letters('model', x + 21, F - 232, 1.3, { mid: 1 }) + [0, 1, 2].map(i => line([[x - 22, F - 200 + i * 60], [x + 64, F - 200 + i * 60]], 3, 92 + i)).join('')) }

/* ---------- timeline ---------- */
let acc = 0; scenes.forEach((s, i) => { s.at = acc; s.dur = s.d + (i ? T : 0); acc += s.dur; s.hold = s.at + (i ? T : 0) + s.still });
const TOTAL = round(acc * 100) / 100;
const HOLD = 3, LOOP = round((TOTAL + HOLD + T) * 100) / 100;   // the last scene rests, then he walks back to the first
const sceneAt = t => { let i = 0; scenes.forEach((s, j) => { if (t >= s.at - 1e-6) i = j }); return i };
function draw(t, P) {
  t = min(LOOP, max(0, t)); const wrap = t >= TOTAL + HOLD, i = wrap ? 0 : sceneAt(t), W = P ? 480 : 960, F = P ? 446 : 500, s = scenes[i], l = wrap ? min(-1e-6, t - LOOP) : t - s.at - (i ? T : 0);
  let pic = null;
  let v, p, b, c, h;
  if (l >= 0) { v = s.f(l, P, F); pic = v.pic; p = v.p; b = v.b; c = v.c; h = v.h }
  else {   // the wall moves past while he walks to the next station
  const u = 1 + l / T, a = wrap ? scenes[scenes.length - 1] : scenes[i - 1], o = a.f(a.d + (wrap ? HOLD : 0), P, F); v = s.f(0, P, F); const e = E(u, .04, .96), w = E(u, 0, .16) * (1 - E(u, .8, 1)), pan = x => (g => `<g transform="translate(${f1(x)} 0)">${g}</g>`);
  if (o.pic) pic = [o.pic[0] - W * e, ...o.pic.slice(1)]; if (v.pic) pic = [v.pic[0] + W * (1 - e), ...v.pic.slice(1)];
  p = lerp(o.p, v.p, E(u, .05, .95)); p.dir = v.p.dir; const carry = i === 1; p = swing(walk(p, u * 300 + 20, w, 1), w, carry ? 0 : 1, carry ? 0 : 1);
  if (carry) { const N = p.neck, k = E(u, 0, .3); p.hn = mix(o.p.hn, [N[0] + 62, N[1] + 86], k); p.hf = mix(o.p.hf, [N[0] + 66, N[1] + 46], k); if (u > .75) { const z = E(u, .75, 1); p.hn = mix(p.hn, v.p.hn, z); p.hf = mix(p.hf, v.p.hf, z) } }
  b = pan(-W * e)(o.b) + pan(W * (1 - e))(v.b); c = pan(-W * e)(o.c) + (carry ? '' : pan(W * (1 - e))(v.c));
  h = carry ? g => { const z = E(u, .8, 1), m = [g.hn[0] + 42, g.hn[1] - 24], q = mix(m, v.sheetAt, z); return [found(q[0], q[1], 4 * (1 - z), 1, 1), ''] } : NONE;
  if (i === 5) c += pan(W * (1 - e))(v.h({})[0]);
  if (wrap) b += pan(-W * e)(o.h({})[0]);   // the suitcase stays behind
  if (i === 3) b += pan(-W * e)(o.h({})[0]);
  }
  const g = figure(p, 0), H = h(g);
  return { pic, ink: b + g.back + g.far + g.body + H[0] + g.front + g.fist + H[1] + c };
}
const image = (q, src = PHOTO) => q ? `<image href="${src}" x="${f1(q[0])}" y="${q[1]}" width="${q[2]}" height="${q[2]}" preserveAspectRatio="xMidYMid slice"/>` : '';
const svg = (t, P, src) => { const d = draw(t, P); return image(d.pic, src) + d.ink };
const noteAt = t => { if (t >= TOTAL + HOLD) t = 0; const i = sceneAt(t), s = scenes[i], l = t - s.at, z = i < scenes.length - 1 ? s.dur - l : 9; return { i, text: s.note, to: s.to, o: min(i ? E(l, .22, .6) : 1, 1 - E(-z, -.16, 0)) } };

/* ---------- player ---------- */
const ICON = { play: 'M8 5L19 12L8 19Z', pause: 'M7 5h4v14H7ZM13 5h4v14h-4Z' };
const icon = n => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
const vb = P => P ? '0 -12 480 458' : '80 84 880 416';   // both end on the ground line
const LAST = scenes.length - 1, FPS = 30;
/* The still in the page is the first scene, finished. The film starts from exactly that picture, so nothing jumps. */
function mount(el, { start = 1500 } = {}) {
  if (el.recap) return el.recap;
  const calm = root.matchMedia('(prefers-reduced-motion:reduce)').matches, narrow = root.matchMedia('(max-width:559px)');
  const art = el.querySelector('.rc-pic'), link = el.querySelector('.rc-note a'), bar = el.querySelector('.rc-bar');
  let t = scenes[0].hold, playing = false, raf = 0, last = 0, cur = 0, wants = !calm, seen = false, ready = false, fresh = false, held = false;
  let pic, ink, face;
  function takeOver() {   // the still in the page stays until something has to move, so loading does no drawing twice
    art.innerHTML = '<svg role="img"><image preserveAspectRatio="xMidYMid slice" visibility="hidden"></image><g></g></svg>';
    pic = art.querySelector('image'); ink = art.querySelector('g'); face = art.firstChild;
  }
  bar.innerHTML = `<button type="button" class="rc-play"></button><div class="rc-marks" role="group" aria-label="Scenes">${scenes.map((s, i) => `<button type="button" aria-label="Scene ${i + 1}: ${s.note}"><i><b></b></i></button>`).join('')}</div>`;
  const btn = bar.firstChild, marks = [...bar.querySelectorAll('.rc-marks button')];
  function label() { const n = playing ? 'pause' : 'play'; if (btn.dataset.n === n) return; btn.dataset.n = n; btn.innerHTML = icon(n) + `<span>${{ pause: 'Pause', play: 'Play' }[n]}</span>` }
  function render(s) {
    if (!face) takeOver();
    t = max(0, s) % LOOP; const P = narrow.matches, n = noteAt(t), d = draw(t, P);
    face.setAttribute('viewBox', vb(P)); ink.innerHTML = d.ink; pic.setAttribute('visibility', d.pic ? 'visible' : 'hidden');
    if (n.i === 2 && !pic.hasAttribute('href')) pic.setAttribute('href', PHOTO);   // fetched one scene ahead
    if (d.pic) { pic.setAttribute('href', PHOTO); pic.setAttribute('x', f1(d.pic[0])); pic.setAttribute('y', d.pic[1]); pic.setAttribute('width', d.pic[2]); pic.setAttribute('height', d.pic[2]) }
    if (n.i !== cur || !face.hasAttribute('aria-label')) { cur = n.i; link.textContent = n.text; link.setAttribute('href', n.to); face.setAttribute('aria-label', scenes[cur].alt) }
    mark();
  }
  function mark() {
    marks.forEach((b, i) => { b.toggleAttribute('data-now', i === cur); i === cur ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); b.firstChild.firstChild.style.transform = `scaleX(${cl(((t >= TOTAL + HOLD ? 0 : t) - scenes[i].at) / scenes[i].dur).toFixed(3)})` });
  }
  function tick(now) { raf = root.requestAnimationFrame(tick); const dt = (now - last) / 1000; if (dt < 1 / FPS - .004) return; last = now; render(t + min(.1, dt)); }
  function go() { if (playing) return; playing = true; label(); last = root.performance.now(); raf = root.requestAnimationFrame(tick) }
  function stop() { playing = false; root.cancelAnimationFrame(raf); label() }
  const settle = () => wants && seen && ready && !held ? go() : stop();   // plays only while it is wanted and on screen
  function play() { if (fresh) t = scenes[cur].at; fresh = false; ready = seen = wants = true; settle() }
  function pause() { wants = false; stop() }
  function jump(i) { i = max(0, min(LAST, i)); if (playing) render(scenes[i].at); else { fresh = true; wants = false; render(scenes[i].hold); label() } }   // paused: show the finished drawing
  btn.onclick = () => playing ? pause() : play();
  // the caption changes with the scenes. While the keyboard is on it the film rests, so the link does not change under the reader and is not read out again and again
  link.addEventListener('focus', () => { held = link.matches(':focus-visible'); settle() }); link.addEventListener('blur', () => { held = false; settle() });
  marks.forEach((b, i) => b.onclick = () => jump(i));
  bar.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d || e.altKey || e.ctrlKey || e.metaKey) return; e.preventDefault(); jump(cur + d); if (e.target !== btn) marks[cur].focus() });
  narrow.addEventListener('change', () => face && render(t));
  mark(); label();
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; settle() }, { threshold: .2 }).observe(art);
  const begin = () => root.setTimeout(() => { ready = true; settle() }, start);
  root.document.readyState === 'complete' ? begin() : root.addEventListener('load', begin);
  return el.recap = { render: s => { fresh = false; render(s); label() }, play, pause, jump, get time() { return t }, get scene() { return cur }, get playing() { return playing }, duration: TOTAL, loop: LOOP };
}
root.Recap = { art: { figure, stand, line, card, at, box, bz, mix, letters, shape, model }, mount, svg, draw, noteAt, scenes: scenes.map(s => ({ note: s.note, to: s.to, alt: s.alt, start: s.at, still: s.hold })), duration: TOTAL, loop: LOOP, viewBox: vb };
})(typeof window === 'undefined' ? globalThis : window);
