// Лендинг, списки уроков, план урока ученика, запуск и итог
import { esc, ic, chip, pic, logo, demoChip, topbar, plural } from './ui.js';
import { live } from './live.js';
import { WORDS } from './data.js';
import { lessonAccess } from './access.js';
import { load, doneCount, score } from './store.js';
import { PLAN, flow, startSteps } from './flow.js';

const tile = (id, cls) => `<div class="px ${cls}"><div class="fl"><div class="wt">${pic(id)}<strong>${WORDS[id].en}</strong></div></div></div>`;
const cloud = c => `<svg class="cl ${c}" viewBox="0 0 240 110"><circle cx="62" cy="68" r="34"/><circle cx="112" cy="46" r="44"/><circle cx="170" cy="66" r="36"/><rect x="28" y="66" width="178" height="36" rx="18"/></svg>`;
const tree = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-8" y="-34" width="16" height="44" rx="6" fill="#8f5427"/><path d="M0-150 46-30H-46Z" fill="${c}" stroke="${c}" stroke-width="18" stroke-linejoin="round"/></g>`;
const enter = (role, i, t, s) => `<a class="cta ${role}" href="#/${role}"><span>${ic(i, 24)}</span><span><b>${t}</b>${s}</span></a>`;
const ordered = cat => cat.levels.flatMap(l => l.sections.flatMap(s => s.lessons)).map(id => ({ id, ...cat.lessons[id] }));

export function home(cat) {
  const stars = [[6, 130, 6], [17, 96, 4], [31, 150, 5], [43, 104, 7], [52, 190, 4], [61, 112, 6], [74, 92, 4], [88, 140, 7], [95, 230, 5], [48, 300, 5]];
  return `<main class="home"><section class="hero"><div aria-hidden="true">${stars.map(([x, y, s], i) => `<i class="st" style="left:${x}%;top:${y}px;width:${s}px;height:${s}px;animation-delay:${i * .37 % 3}s"></i>`).join('')}${cloud('c1')}${cloud('c2')}${cloud('c3')}</div>
  <header class="top"><div>${logo}${demoChip}<span class="grow"></span><nav class="wide"><button type="button" data-to="lessons">Уроки</button><button type="button" data-to="how">Как проходит занятие</button></nav><span class="wide2"><a class="btn" href="#/student">Я ученик</a><a class="btn pri" href="#/teacher">Я преподаватель</a></span></div></header>
  <div class="hin wrap"><div class="htx"><h1>Заговори <span>по-английски<svg viewBox="0 0 320 16" preserveAspectRatio="none" aria-hidden="true"><path d="M5 10Q90 2 160 8T315 6"/></svg></span> вместе с&nbsp;Ботиком</h1><p>Новые слова со звуком, короткое видео и 12 заданий в каждом уроке. С преподавателем или самому.</p><div class="ctas">${enter('teacher', 'presentation', 'Я преподаватель', 'Провести занятие')}${enter('student', 'graduation-cap', 'Я ученик', 'Пройти задания')}</div></div>
  <div class="hsc"><i class="ray"></i><i class="rg"></i><i class="rg b"></i><div class="stage">${tile('headphones', 't1')}${tile('mountain', 't2')}${tile('laptop', 't3')}<div class="px hsay"><span>Hello!</span><span>Let’s go!</span><span>Ready?</span></div><div class="px bot">${live('hello', '', 'Ботик машет рукой')}</div><div class="px tom">${live('tom', '', 'Кот Том')}</div></div></div></div>
  <svg class="hills" viewBox="0 0 1440 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 120Q200 40 420 100T860 90 1440 70V230H0Z" fill="#3f86f5"/><path d="M0 170Q260 90 560 150T1080 110 1440 140V230H0Z" fill="#6fd35a"/>${tree(70, 158, .8, '#2f9e3f')}${tree(150, 146, .6, '#37b04a')}${tree(1385, 146, .85, '#2f9e3f')}${tree(1310, 136, .55, '#37b04a')}<path d="M0 205Q380 140 760 190T1440 180V230H0Z" fill="#46c93a"/><path d="M0 222Q360 196 720 216T1440 210V231H0Z" fill="#f3f7ff"/></svg></section>
  <section class="wrap sec" id="lessons"><h2>Четыре урока</h2><p>Идут по порядку: сначала слова и правило, потом разговор и викторина.</p><div class="cards">${ordered(cat).map(l => `<article class="card lc"><img src="${l.cover}" alt="" width="960" height="540"><div><span style="color:${l.color}">Урок ${l.number}</span><h3>${esc(l.title)}</h3><p>${esc(l.ru)}. ${l.tags.map(esc).join(', ')}</p></div></article>`).join('')}</div></section>
  <section class="wrap sec" id="how"><div class="card pad"><h2>Как проходит занятие</h2><p>Преподаватель и ученик сидят за одним ноутбуком. Самостоятельно ученик проходит видео и те же задания.</p><ol class="steps">${PLAN.map(([t, m, i]) => `<li><span>${ic(i, 20)}</span><span><b>${t}</b>${m} мин</span></li>`).join('')}</ol></div></section></main>`;
}

function row(user, l) {
  const p = load(user.role, l.id), a = lessonAccess(user, l.id), T = user.role === 'teacher', base = `#/${user.role}/${l.id}`, run = p.step && !p.finished;
  const start = run ? `<a class="btn pri" href="${base}/${p.step}">${ic('play', 17)}Продолжить</a><button class="btn" type="button" data-reset="${l.id}">${ic('rotate-ccw', 17)}Начать заново</button>`
    : p.finished ? `<button class="btn" type="button" data-reset="${l.id}">${ic('rotate-ccw', 17)}Пройти заново</button>`
    : `<a class="btn pri" href="${base}/start">${ic('play', 17)}${T ? 'Приступить к занятию' : 'Начать урок'}</a>`;
  return `<li class="card row"><b class="num">${l.number}</b><img class="wide" src="${l.cover}" alt="" width="960" height="540"><div><h3>${esc(l.title)}</h3><p>${esc(l.ru)}</p><div class="chips">${p.finished ? chip('Пройден', 'ok', 'check') : run ? chip(`Готово ${doneCount(p)} из 12`, 'blue') : ''}${l.tags.map(t => chip(esc(t))).join('')}</div></div><div class="act">${a.open ? start : `<span class="shut">${ic('lock', 17)}${esc(a.why)}</span>`}</div></li>`;
}
export function lessons(user, cat) {
  const T = user.role === 'teacher';
  const list = cat.levels.map(v => v.sections.map(s => `<section><h2 class="folder">${ic('folder', 19)}<span>${esc(v.title)}</span>${esc(s.title)}</h2><ol>${s.lessons.map(id => row(user, { id, ...cat.lessons[id] })).join('')}</ol></section>`).join('')).join('');
  return `${topbar(user)}<main class="wrap page"><h1>${T ? 'Уроки' : 'Мои уроки'}</h1><p class="lead">${T ? 'Выберите урок и сразу начинайте занятие. Любой урок можно пройти заново с чистыми ответами.' : 'В каждом уроке видео и 12 заданий. Любой урок можно пройти заново.'}</p><div class="cols"><div class="list">${list}</div>${T ? `<aside class="card pad"><h2>План занятия</h2><p>Одинаковый для всех уроков, 45 минут</p><ol>${PLAN.map(([t, m, i]) => `<li>${ic(i, 19)}<span>${t}</span><small>${m} мин</small></li>`).join('')}</ol></aside>` : ''}</div></main>`;
}

export function plan(user, l) {
  const p = load(user.role, l.id), st = flow('student', l).filter(s => s.kind !== 'done'), cur = p.step || 'task-1', b = `#/student/${l.id}/`;
  return `${topbar(user)}<main class="wrap page"><div class="planhead"><div>${chip('Урок ' + l.number)}<h1>${esc(l.title)}</h1><p class="lead">Готово ${doneCount(p)} из 12 заданий</p></div><button class="btn lg" type="button" data-reset="${l.id}">${ic('rotate-ccw')}Начать сначала</button><a class="btn pri lg" href="${b}${cur}">${ic('play')}${p.step ? 'Продолжить' : 'Начать'}</a></div><ol class="plan">${st.map(s => s.kind === 'video' ? `<li class="v"><a href="${b}video"><img src="${l.cover}" alt="" width="960" height="540"><span><b>${esc(l.video.title)}</b>Видео, 1 минута</span><i>${ic('play', 19)}</i></a></li>` : `<li><a href="${b}${s.id}" class="${p.tasks[l.tasks[s.n].id]?.done ? 'done' : ''} ${s.id === cur ? 'cur' : ''}"><i>${p.tasks[l.tasks[s.n].id]?.done ? ic('check') : s.n + 1}</i>${esc(l.tasks[s.n].name)}</a></li>`).join('')}</ol></main>`;
}

// помощник при запуске: свой у преподавателя и у ученика
export function start(user, l) {
  const S = startSteps(user.role, l), back = load(user.role, l.id).step, first = `#/${user.role}/${l.id}/${back || flow(user.role, l)[0].id}`; let i = 0;
  const html = `<main class="startp"><section class="card start" aria-label="Помощник"><div class="l"><div class="bub" aria-live="polite"><h1></h1><p></p></div>${live('hello')}</div><div class="r"><h2>Порядок урока</h2><ol>${S.map(s => `<li><button type="button"><i>${ic(s[0], 19)}</i><b>${esc(s[1])}</b><small>${s[2]}</small></button></li>`).join('')}</ol><div class="acts"><a class="btn lg" href="${first}">${back ? 'Вернуться к уроку' : 'Пропустить'}</a><span class="grow"></span><button type="button" class="btn pri lg nx">Понятно, дальше${ic('arrow-right')}</button><a class="btn pri lg go" href="${first}">${ic('play')}${back ? 'Продолжить' : user.role === 'teacher' ? 'Начать занятие' : 'Поехали'}</a></div></div></section></main>`;
  const mount = el => {
    const b = el.querySelectorAll('.start li button');
    const paint = () => {
      el.querySelector('.bub h1').textContent = S[i][3]; el.querySelector('.bub p').textContent = S[i][4];
      b.forEach((x, k) => { x.className = k === i ? 'on' : k < i ? 'was' : ''; });
      const end = i === S.length - 1; el.querySelector('.nx').hidden = end; el.querySelector('.acts .btn').hidden = end; el.querySelector('.go').hidden = !end;
    };
    b.forEach((x, k) => { x.onclick = () => { i = k; paint(); }; }); el.querySelector('.nx').onclick = () => { i++; paint(); }; paint();
  };
  return { html, mount };
}

export function done(user, l) {
  const p = load(user.role, l.id), r = score(l, p), T = user.role === 'teacher', miss = r.miss.filter(w => WORDS[w]).slice(0, 8), left = 12 - doneCount(p);
  const again = c => `<button class="btn lg ${c}" type="button" data-reset="${l.id}">${ic('rotate-ccw')}Пройти заново</button>`, back = c => `<a class="btn lg ${c}" href="#/${user.role}">К урокам</a>`;
  return `${topbar(user)}<main class="wrap page"><section class="card donep">${live('cheer')}<div>${chip(`Урок ${l.number}. ${esc(l.title)}`)}<h1 class="big">Урок пройден!</h1><p class="res">Верно с первого раза: ${r.ok} из ${r.all}</p>${left ? `<p class="lead">${left} ${plural(left, 'задание осталось незаконченным', 'задания остались незаконченными', 'заданий остались незаконченными')}. К ${left === 1 ? 'нему' : 'ним'} можно <a href="#/${user.role}/${l.id}/${flow(user.role, l).find(s => s.n >= 0 && !p.tasks[l.tasks[s.n].id]?.done).id}">вернуться</a>.</p>` : ''}
  ${miss.length ? `<h2>Слова, которые стоит повторить</h2><ul>${miss.map(w => `<li>${pic(w)}<span>${WORDS[w].en}<small>${WORDS[w].ru}</small></span></li>`).join('')}</ul>` : r.ok ? '<p class="lead">Все слова ты знаешь, повторять нечего.</p>'.replace('ты знаешь', T ? 'ученик знает' : 'ты знаешь') : ''}<div class="acts">${T ? again('pri') + back('') : back('pri') + again('')}</div><p class="note">${T ? '«Пройти заново» откроет урок с начала с чистыми ответами. Так же начинайте со следующим учеником.' : '«Пройти заново» сотрёт ответы и откроет урок с начала. Проходить можно сколько угодно раз.'}</p></div></section></main>`;
}
export const message = (h, t) => `<main class="wrap page msgp">${live('oops')}<h1>${h}</h1><p>${t}</p><a class="btn pri lg" href="#/">На главную</a></main>`;
