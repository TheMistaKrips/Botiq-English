// Видео к уроку. Пока у урока нет файла video.src, играет та же история голосом с обложкой; субтитры общие
import { esc, ic } from './ui.js';
const mm = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export function player(v) {
  const media = v.src ? `<video src="${v.src}" poster="${v.cover}" preload="metadata" playsinline></video>` : `<img src="${v.cover}" alt="" width="960" height="540"><audio src="${v.audio}" preload="metadata"></audio>`;
  return `<div class="player card"><div class="scr">${media}<p class="sub" hidden></p><button type="button" class="bigplay" aria-label="Смотреть">${ic('play', 34)}</button></div><div class="bar"><button type="button" class="round o" aria-label="Смотреть или пауза">${ic('play', 20)}</button><input type="range" min="0" max="100" step="0.1" value="0" aria-label="Перемотка"><time>0:00</time><button type="button" class="btn ru" aria-pressed="false">${ic('languages')}<span class="wide">Перевод</span></button></div></div>`;
}
export function mountPlayer(el, v) {
  const m = el.querySelector('video,audio'), sub = el.querySelector('.sub'), r = el.querySelector('input'), time = el.querySelector('time'), big = el.querySelector('.bigplay'), pl = el.querySelector('.round'), ru = el.querySelector('.ru');
  const total = () => isFinite(m.duration) ? m.duration : v.lines.at(-1)[1];
  let tr = false, was = '';
  const paint = () => {
    const t = m.currentTime, l = v.lines.findLast(x => x[0] - .1 <= t), html = l && (t > 0) && t < l[1] + .9 ? `<span>${esc(l[2])}</span>${tr ? `<small>${esc(l[3])}</small>` : ''}` : '';
    if (html !== was) { was = html; sub.innerHTML = html; sub.hidden = !html; }
    r.value = t / total() * 100; r.style.setProperty('--p', r.value + '%'); time.textContent = `${mm(t)} / ${mm(total())}`;
  };
  const icon = () => { big.hidden = !m.paused; pl.innerHTML = ic(m.paused ? 'play' : 'pause', 20); el.classList.toggle('on', !m.paused); };
  const toggle = () => m.paused ? m.play().catch(() => {}) : m.pause();
  big.onclick = pl.onclick = el.querySelector('.scr').onclick = e => { e.stopPropagation(); toggle(); };
  r.oninput = () => { m.currentTime = r.value / 100 * total(); paint(); };
  ru.onclick = () => { tr = !tr; ru.setAttribute('aria-pressed', tr); was = ''; paint(); };
  m.ontimeupdate = m.onloadedmetadata = paint; m.onplay = m.onpause = m.onended = icon;
  paint();
  return () => m.pause();
}
