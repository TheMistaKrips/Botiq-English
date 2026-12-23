// Живые персонажи: <canvas data-live="hello">. Один общий цикл рисует всех, кто сейчас виден
import { poses, use } from './kit.js';
const BOX = { hello: [80, 188, 479, 385], listen: [86, 208, 427, 366], cheer: [43, 133, 513, 438], oops: [100, 187, 430, 388], tom: [128, 162, 346, 406] };
const still = matchMedia('(prefers-reduced-motion: reduce)');
export const live = (pose, cls = '', label = '') => {
  const [, , w, h] = BOX[pose];
  return `<canvas data-live="${pose}" class="live ${cls}" width="${w}" height="${h}" style="aspect-ratio:${w}/${h}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}></canvas>`;
};
function draw(c, t) {
  const [x, y, w, h] = BOX[c.dataset.live], r = c.getBoundingClientRect();
  if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
  const k = Math.min(2, devicePixelRatio || 1) * r.width / w, W = Math.round(w * k), H = Math.round(h * k);
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(k, 0, 0, k, -x * k, -y * k);
  use(g); poses[c.dataset.live](t);
}
let last = 0;
function loop(ms) {
  if (ms - last > 30) { last = ms; document.querySelectorAll('canvas[data-live]').forEach(c => draw(c, still.matches ? 1.3 : ms / 1000)); }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
