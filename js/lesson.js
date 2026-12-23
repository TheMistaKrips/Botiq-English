// Экран занятия: шапка, список заданий, содержание шага, помощник и нижняя панель
import { esc, ic, pic, chip } from './ui.js';
import { live } from './live.js';
import { WORDS } from './data.js';
import { load, save, doneCount, guideOn, setGuide } from './store.js';
import { flow, TABS, nextLabel, guideText } from './flow.js';
import { mountTask, teacherAnswer } from './tasks.js';
import { player, mountPlayer } from './player.js';
import { sayWord, canSay, recorded, stop } from './audio.js';

const mm = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
export const ruleBlock = r => `<div class="rules">${r.cols.map((c, i) => `<section class="card ${i ? 'o' : ''}">${chip(esc(c.label))}<h2>${esc(c.head)}</h2><div class="rp">${c.pics.map(p => pic(p)).join('')}</div><p><b>${esc(c.ex)}</b></p><p>${esc(c.note)}</p></section>`).join('')}</div><section class="card extra"><h2>${esc(r.extra.title)}</h2><ul>${r.extra.rows.map(([a, b, c]) => `<li><b>${esc(a)}</b><span>${esc(b)}</span><span>${esc(c)}</span></li>`).join('')}</ul></section>`;

const slides = {
  warm: l => ({ html: `<div class="warm"><div><h1 class="big">${esc(l.warm.title)}</h1><p>${esc(l.warm.sub)}</p><div class="bubble">${esc(l.warm.example)}</div></div>${live('hello')}</div><div class="six">${l.warm.pics.map(p => pic(p)).join('')}</div>`, hint: l.warm.hint }),
  words: l => ({
    html: `<div class="words"><section class="card one"><div class="ph"></div><h1 class="big"></h1><div><button type="button" class="btn blue say">${ic('volume-2')}Послушать</button><button type="button" class="btn tr"></button></div></section><section class="grid" aria-label="Слова урока">${l.words.map(w => `<button type="button" data-w="${w}">${pic(w)}<span>${esc(WORDS[w].en)}</span></button>`).join('')}</section></div>`,
    hint: 'Нажмите на картинку, и слово откроется крупно и прозвучит. Сначала повторяйте вместе, потом пусть ученик назовёт слово сам. 8 минут.',
    mount(el) {
      let cur = l.words[0], ru = false; const tr = el.querySelector('.tr'), sy = el.querySelector('.say');
      const paint = () => {
        el.querySelector('.ph').innerHTML = pic(cur); el.querySelector('h1').textContent = WORDS[cur].en; tr.textContent = ru ? WORDS[cur].ru : 'Показать перевод';
        sy.toggleAttribute('data-needs-voice', !recorded(cur)); sy.hidden = !canSay(cur);
        el.querySelectorAll('.grid button').forEach(b => { b.classList.toggle('on', b.dataset.w === cur); });
      };
      el.querySelectorAll('.grid button').forEach(b => { b.onclick = () => { cur = b.dataset.w; ru = false; b.classList.add('seen'); paint(); sayWord(cur); }; });
      tr.onclick = () => { ru = !ru; paint(); }; sy.onclick = () => sayWord(cur); paint();
    }
  }),
  video: (l, role) => ({
    html: `<h1>${esc(l.video.title)}</h1><div class="video ${role}">${player(l.video)}<section class="card pad"><h2>Посмотри и ответь</h2><ol>${l.video.questions.map((q, i) => `<li><i>${i + 1}</i>${esc(q)}</li>`).join('')}</ol></section></div>`,
    hint: `Ответы: ${esc(l.video.answers)}. Первый раз смотрите целиком, второй раз ставьте на паузу и повторяйте фразы. 4 минуты.`,
    mount: el => mountPlayer(el.querySelector('.player'), l.video)
  }),
  rule: l => ({ html: `<h1>${esc(l.rule.title)}</h1>${ruleBlock(l.rule)}`, hint: esc(l.rule.hint) })
};

export function lesson(root, user, l, stepId, go) {
  const role = user.role, T = role === 'teacher', steps = flow(role, l), at = steps.findIndex(s => s.id === stepId), s = steps[at], prev = steps[at - 1], next = steps[at + 1];
  const p = load(role, l.id), base = `#/${role}/${l.id}/`, put = () => save(role, l.id, p), isTask = s.n >= 0, t = isTask && l.tasks[s.n];
  p.step = s.id; if (p.finished) p.finished = false; put();
  const link = x => x.kind === 'video' ? 'Видео' : esc(l.tasks[x.n].name), isDone = x => x.n >= 0 && p.tasks[l.tasks[x.n].id]?.done;
  const firstOpen = () => (steps.find(x => x.kind === 'task' && !isDone(x)) || steps.find(x => x.kind === 'task')).id;
  const tabs = T ? `<nav class="tabs">${TABS.map(([n, i]) => `<a href="${base}${n === 'Задания' ? firstOpen() : steps.find(x => x.tab === n).id}" ${s.tab === n ? 'aria-current="step"' : ''}>${ic(i, 17)}${n}</a>`).join('')}</nav>` : '';
  const bar = steps.filter(x => x.n >= 0 || (!T && x.kind === 'video'));
  const side = isTask && !(T && s.kind === 'speak') || (!T) ? `<aside class="side"><h2>Задания урока</h2><ol>${bar.map(x => `<li><a href="${base}${x.id}" class="${isDone(x) ? 'done' : ''}" ${x === s ? 'aria-current="step"' : ''}><i>${isDone(x) && x !== s ? ic('check', 14) : x.kind === 'video' ? ic('play', 12) : x.n + 1}</i>${link(x)}</a></li>`).join('')}</ol></aside>` : '';
  const g = guideText(role, l, s, next), slide = isTask ? null : slides[s.kind](l, role);
  root.innerHTML = `<div class="lesson"><header class="lhead"><a class="sq" href="${T ? '#/teacher' : '#/student/' + l.id}" aria-label="${T ? 'К урокам' : 'К плану урока'}">${ic('arrow-left', 20)}</a><strong>Урок ${l.number}. ${esc(l.title)}</strong>${tabs}<span class="grow"></span>${T ? `<span class="time">${ic('timer')}<time>${mm(p.sec)}</time></span>` : `<span class="time dn">Готово ${doneCount(p)} из 12</span>`}</header>
  <div class="lbody">${side}<main><div class="in ${isTask ? 'task' + (t.text || t.table ? ' wide-in' : '') : 'slide'}">${slide ? slide.html : ''}</div>
  <div class="bottom"><section class="guide" aria-label="Помощник" ${guideOn() ? '' : 'hidden'}>${live('hello')}<p><b>Сейчас:</b> ${esc(g.now)} <b>Потом:</b> ${esc(g.then)}</p><a class="wide" href="${base}start">Весь порядок</a><button type="button" class="sq" aria-label="Скрыть помощника">${ic('x')}</button></section>
  <footer class="foot"><div class="hint" hidden></div><div><button type="button" class="btn back">${ic('arrow-left')}<span class="wide3">Назад</span></button>${T ? `<button type="button" class="btn hb" aria-expanded="false">${ic('lightbulb')}Подсказка</button>` : t.rule ? `<button type="button" class="btn rb">${ic('book-open')}Правило</button>` : ''}<button type="button" class="btn gb" ${guideOn() ? 'hidden' : ''}>${ic('layers')}<span class="wide3">Помощник</span></button><span class="grow"></span><button type="button" class="btn pri nx"></button></div></footer></div></main></div>${t.rule ? `<dialog class="rdlg"><div><h2>${esc(l.rule.title)}</h2><button type="button" class="sq" aria-label="Закрыть">${ic('x', 20)}</button></div>${ruleBlock(l.rule)}</dialog>` : ''}</div>`;
  const $ = q => root.querySelector(q), box = $('.in'), nx = $('.nx'), hint = $('.hint');
  let eng = null, off = null;
  const label = (st = {}) => {
    const last = !isTask || t.type === 'speak' || st.end, txt = st.check && !st.ready ? 'Проверить' : isTask && !st.ready ? 'Пропустить' : last ? nextLabel(next) : 'Дальше';
    nx.innerHTML = esc(txt) + ic(txt === 'Проверить' ? 'check' : 'arrow-right'); nx.classList.toggle('pri', txt !== 'Пропустить');
    if (T && isTask) { const a = teacherAnswer(t, st.end ? null : st.item); hint.innerHTML = `${a ? `<b>Ответ: ${esc(a)}.</b> ` : ''}${esc(t.hint)}`; }
    if (!T) $('.dn').textContent = `Готово ${doneCount(p)} из 12`;
  };
  const forward = () => { if (eng?.next()) return; if (next.kind === 'done') { p.finished = true; put(); } go(base + next.id); };
  nx.onclick = forward;
  $('.back').onclick = () => { if (eng?.back()) return; go(prev ? base + prev.id : T ? base + 'start' : '#/student/' + l.id); };
  if ($('.hb')) $('.hb').onclick = e => { hint.hidden = !hint.hidden; e.currentTarget.setAttribute('aria-expanded', !hint.hidden); };
  const showGuide = v => { setGuide(v); $('.guide').hidden = !v; $('.gb').hidden = v; };
  $('.guide .sq').onclick = () => showGuide(false); $('.gb').onclick = () => showGuide(true);
  const dlg = $('.rdlg');
  if (dlg) { if ($('.rb')) $('.rb').onclick = () => dlg.showModal(); dlg.querySelector('.sq').onclick = () => dlg.close(); dlg.onclick = e => { if (e.target === dlg) dlg.close(); }; }
  if (isTask) {
    const saved = p.tasks[t.id] ??= { i: 0, res: [], miss: [], done: false };
    eng = mountTask(box, { task: t, n: s.n, saved, save: put, changed: label, top: () => scrollTo({ top: 0 }) });
  } else { hint.innerHTML = slide.hint; off = slide.mount?.(box); label(); }
  $('.tabs [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });

  const tick = T && setInterval(() => { if (document.hidden) return; p.sec++; root.querySelector('.time time').textContent = mm(p.sec); if (p.sec % 5 === 0) put(); }, 1000);
  const keys = e => {
    if (dlg?.open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter' && !/^(BUTTON|A)$/.test(e.target.tagName)) { if (!nx.classList.contains('pri')) return; e.preventDefault(); forward(); }
    if (/^[1-4]$/.test(e.key) && e.target.tagName !== 'INPUT') eng?.key(+e.key);
  };
  addEventListener('keydown', keys);
  return () => { clearInterval(tick); removeEventListener('keydown', keys); stop(); off?.(); if (T) put(); };
}
