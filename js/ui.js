// Маленькие кирпичики интерфейса
import { ICONS } from './icons.js';
import { WORDS } from './data.js';
import { DEMO } from './access.js';
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const ic = (n, s = 18) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
export const chip = (t, c = '', i = '') => `<span class="chip ${c}">${i ? ic(i, 14) : ''}${t}</span>`;
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const plural = (n, a, b, c) => { const x = n % 100, y = n % 10; return x > 10 && x < 20 ? c : y === 1 ? a : y > 1 && y < 5 ? b : c; };
// картинка: 'tablet', 'tablet*3' (три штуки) или 'scene:map'
export function pic(spec, cls = '') {
  if (spec.startsWith('scene:')) return `<span class="pic view ${cls}"><img src="img/scenes/${spec.slice(6)}.webp" alt="" width="640" height="480"></span>`;
  const [id, n = 1] = spec.split('*'), w = WORDS[id];
  return `<span class="pic ${w.kind} ${n > 1 ? 'many' : ''} ${cls}">${`<img src="${w.img}" alt="" width="240" height="${w.kind === 'view' ? 180 : 240}">`.repeat(n)}</span>`;
}
export const logo = `<a class="logo" href="#/"><svg width="32" height="32" viewBox="0 0 30 30" aria-hidden="true"><rect width="30" height="30" rx="9" fill="#1d5fe0"/><rect x="5" y="8" width="20" height="14" rx="6" fill="#16204a"/><circle cx="11" cy="15" r="2.4" fill="#ff9331"/><circle cx="19" cy="15" r="2.4" fill="#ff9331"/></svg><span>Botiq <em>English</em></span></a>`;
export const demoChip = DEMO ? chip('Демо-режим', 'warn') : '';
export const topbar = user => `<header class="topbar"><div>${logo}${demoChip}<nav class="wide"><a href="#/">Главная</a><a href="#/${user.role}" aria-current="page">Уроки</a></nav><span class="grow"></span><span class="who"><b>${user.name[0]}</b><span class="wide">${esc(user.name)}</span></span><a class="btn" href="#/">Выйти</a></div></header>`;
