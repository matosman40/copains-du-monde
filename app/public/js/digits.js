// Reconnaissance des chiffres écrits à la main — petit réseau de neurones exécuté sur la tablette
import { NET } from './net.js';
const dec = o => { const b = atob(o.d), f = new Float32Array(b.length); for (let i = 0; i < b.length; i++) f[i] = (b.charCodeAt(i) << 24 >> 24) * o.s; return f; };
let W; const N = 28;
export function raster(strokes) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const S = [];
  for (let s of strokes) { if (s.length === 1) s = [s[0], [s[0][0] + .01, s[0][1] + .01]]; for (const p of s) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } for (let i = 1; i < s.length; i++) S.push([s[i - 1][0], s[i - 1][1], s[i][0], s[i][1]]); }
  const k = 20 / Math.max(x1 - x0, y1 - y0, 1); let L = 0, cx = 0, cy = 0;
  for (const a of S) { const l = Math.hypot(a[2] - a[0], a[3] - a[1]) + 1e-6; L += l; cx += (a[0] + a[2]) / 2 * l; cy += (a[1] + a[3]) / 2 * l; } cx /= L; cy /= L;
  const im = new Float32Array(N * N);
  for (const a of S) {
    const ax = (a[0] - cx) * k + 13.5, ay = (a[1] - cy) * k + 13.5, bx = (a[2] - cx) * k + 13.5, by = (a[3] - cy) * k + 13.5, dx = bx - ax, dy = by - ay, dd = dx * dx + dy * dy + 1e-9;
    for (let y = Math.max(0, Math.floor(Math.min(ay, by) - 2)); y <= Math.min(27, Math.ceil(Math.max(ay, by) + 2)); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - 2)); x <= Math.min(27, Math.ceil(Math.max(ax, bx) + 2)); x++) {
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / dd)), v = Math.max(0, Math.min(1, 1.75 - Math.hypot(ax + t * dx - x, ay + t * dy - y))); if (v > im[y * N + x]) im[y * N + x] = v;
    }
  }
  return im;
}
function conv(x, H, C, w, b, K, O) { // pas de 2, bords « SAME »
  const M = Math.ceil(H / 2), pad = Math.max((M - 1) * 2 + K - H, 0) >> 1, o = new Float32Array(M * M * O);
  for (let y = 0; y < M; y++) for (let X = 0; X < M; X++) for (let q = 0; q < O; q++) {
    let s = b[q]; for (let i = 0; i < K; i++) { const yy = y * 2 + i - pad; if (yy < 0 || yy >= H) continue; for (let j = 0; j < K; j++) { const xx = X * 2 + j - pad; if (xx < 0 || xx >= H) continue; for (let c = 0; c < C; c++) s += x[(yy * H + xx) * C + c] * w[((i * K + j) * C + c) * O + q]; } }
    o[(y * M + X) * O + q] = s > 0 ? s : 0;
  }
  return o;
}
const dense = (x, w, b, O, relu) => { const o = new Float32Array(O); for (let q = 0; q < O; q++) o[q] = b[q]; for (let i = 0; i < x.length; i++) if (x[i]) for (let q = 0; q < O; q++) o[q] += x[i] * w[i * O + q]; if (relu) for (let q = 0; q < O; q++) if (o[q] < 0) o[q] = 0; return o; };
export function readDigit(strokes) {
  W ||= NET.map(dec); let x = conv(raster(strokes), 28, 1, W[0], W[1], 5, 12); x = conv(x, 14, 12, W[2], W[3], 3, 24); x = dense(x, W[4], W[5], 64, true); x = dense(x, W[6], W[7], 10);
  const m = Math.max(...x), e = x.map(v => Math.exp(v - m)), s = e.reduce((a, b) => a + b); const p = [...e].map(v => v / s); return { p, d: p.indexOf(Math.max(...p)) };
}
