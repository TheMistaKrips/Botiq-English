// Движок заданий. Типы: pick (выбор), match (пары), letters (слово из букв), order (предложение), type (письмо), speak (разговор)
import { esc, ic, pic, shuffle } from './ui.js';
import { live } from './live.js';
import { WORDS } from './data.js';
import { playClip, sayWord, canSay, recorded, stop } from './audio.js';

const clean = s => s.toLowerCase().replace(/[’‘`]/g, "'").replace(/[.,!?]/g, '').replace(/\s+/g, ' ').trim();
const answerOf = it => it.word ? WORDS[it.word].en : '';
export const teacherAnswer = (t, it) => !it || t.type === 'speak' || t.type === 'match' ? ''
  : t.type === 'pick' ? (it.opts[it.a][0] === '@' ? WORDS[it.opts[it.a].slice(1)].en : it.opts[it.a]) : t.type === 'order' ? it.say : it.ans || answerOf(it);

const soundBtn = (id, big) => `<button type="button" class="${big ? 'round' : 'btn'}" data-say="${id}" ${recorded(id) ? '' : `data-needs-voice ${canSay(id) ? '' : 'hidden'}`} aria-label="Послушать">${ic('volume-2', big ? 26 : 18)}${big ? '' : 'Послушать'}</button>`;
const gapText = (s, fill) => { const [a, b] = esc(s).split('___'); return `${a}<span class="gap ${fill ? 'full' : ''}">${fill ? esc(fill) : '&nbsp;'}</span>${b ?? ''}`; };

function textBlock(t) {
  if (t.chat) { const me = t.chat[0][0]; return `<section class="read"><h2>${esc(t.title)}</h2>${t.chat.map(([w, m]) => `<p class="msg ${w === me ? '' : 'me'}"><b>${esc(w)}</b>${esc(m)}</p>`).join('')}</section>`; }
  return `<section class="read"><h2>${esc(t.title)}</h2>${t.body.map(p => `<p>${esc(p)}</p>`).join('')}</section>`;
}
function weekTable(t, on) {
  return `<section class="week"><h2>${esc(t.title)}</h2><div role="table">${t.rows.map((r, i) => `<div role="row" class="${i === on ? 'on' : ''}"><span role="cell"><b>${esc(r.who)}</b> ${esc(r.what)}</span><span role="cell" aria-label="${r.n} из 7 дней">${t.days.map((_, d) => `<i class="${d < r.n ? 'x' : ''}"></i>`).join('')}</span></div>`).join('')}</div><p>${esc(t.key)}</p></section>`;
}

// ctx: {task, saved, save(), changed(state)}; state = {ready: можно идти дальше, check: есть что проверить, last}
export function mountTask(el, ctx) {
  const t = ctx.task, n = t.items.length, st = ctx.saved;
  let i = Math.min(st.i, n - 1), ready = false, check = null, view = st.done ? 'end' : 'item';

  const mark = (ok, words = []) => {
    if (st.res[i] == null) st.res[i] = ok ? 1 : 0;
    if (!ok) words.filter(Boolean).forEach(w => { if (!st.miss.includes(w)) st.miss.push(w); });
    ctx.save();
  };
  const state = (r, c = null) => { ready = r; check = c; ctx.changed({ ready, check: !!c, end: view === 'end', item: t.items[i] }); };
  const say = (ok, text) => {
    const f = el.querySelector('.fb');
    f.innerHTML = `<div class="${ok ? 'good' : 'bad'}">${live(ok ? 'cheer' : 'oops')}<p>${ok ? '<b>Верно!</b> ' : '<b>Пока нет.</b> '}${esc(text || '')}</p></div>`;
    f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  const win = text => { say(true, text); state(true); };
  const frame = body => {
    el.innerHTML = `<div class="prog"><div><i style="width:${i / n * 100}%"></i></div><span>${i + 1} из ${n}</span></div>${body}<div class="fb" aria-live="polite"></div>`;
    el.querySelectorAll('[data-say]').forEach(b => { b.onclick = () => sayWord(b.dataset.say); });
  };
  const head = () => `<div class="thead"><p>Задание ${ctx.n + 1}</p><h1>${esc(t.title)}</h1></div>`;

  const kinds = {
    pick(it) {
      const pics = it.opts[0][0] === '@', opts = it.opts.map((o, k) => ({ o, k })), list = it.keep ? opts : shuffle(opts);
      const side = t.text ? textBlock(t.text) : t.table ? weekTable(t.table, i) : '';
      frame(`${side ? '<div class="split">' + side + '<div>' : ''}${head()}
        ${it.audio ? `<div class="sound"><button type="button" class="round" aria-label="Послушать">${ic('volume-2', 26)}</button><div><b>${it.audio.includes('/') ? 'Слушать фразу' : 'Слушать слово'}</b><span>Можно слушать сколько угодно раз</span></div>${live('listen')}</div>` : ''}
        ${it.img && !side ? pic(it.img, 'main' + (it.img === 'scene:map' ? ' map' : '')) : ''}
        ${it.q ? `<p class="q">${esc(it.q)}</p>` : ''}${it.gap ? `<p class="q g">${gapText(it.gap)}</p>` : ''}
        <div class="opts ${pics ? 'pics p' + it.opts.length : 't' + it.opts.length}">${list.map(({ o, k }, x) => `<button type="button" data-k="${k}" ${pics ? `aria-label="Картинка ${x + 1}"` : ''}>${pics ? pic(o.slice(1)) : esc(o)}</button>`).join('')}</div>${side ? '</div></div>' : ''}`);
      const snd = el.querySelector('.sound button');
      if (snd) { snd.onclick = () => playClip(it.audio); playClip(it.audio); }
      el.querySelectorAll('.opts button').forEach(b => {
        b.onclick = () => {
          if (ready) return;
          const ok = +b.dataset.k === it.a;
          mark(ok, [it.word]); b.classList.add(ok ? 'ok' : 'no');
          if (!ok) { b.disabled = true; return say(false, it.tip || t.tip); }
          if (it.gap) el.querySelector('.q.g').innerHTML = gapText(it.gap, it.opts[it.a]);
          win(it.say);
        };
      });
      state(false);
    },
    match(ids) {
      const left = shuffle(ids), right = shuffle(ids); let a = null, b = null, got = 0, bad = false;
      frame(`${head()}<div class="match"><div>${left.map(w => `<button type="button" data-w="${w}">${esc(WORDS[w].en)}</button>`).join('')}</div><div>${right.map((w, x) => `<button type="button" data-p="${w}" aria-label="Картинка ${x + 1}">${pic(w)}</button>`).join('')}</div></div>`);
      const btn = el.querySelectorAll('.match button');
      btn.forEach(x => {
        x.onclick = () => {
          const word = !!x.dataset.w;
          btn.forEach(y => { y.classList.remove('no'); if (!!y.dataset.w === word) y.classList.remove('on'); });
          x.classList.add('on'); if (word) { a = x; sayWord(x.dataset.w); } else b = x;
          if (!a || !b) return;
          const ok = a.dataset.w === b.dataset.p;
          [a, b].forEach(y => { y.classList.remove('on'); y.classList.add(ok ? 'ok' : 'no'); if (ok) y.disabled = true; });
          if (ok) { got++; el.querySelector('.fb').innerHTML = ''; } else { bad = true; mark(false, [a.dataset.w]); say(false, t.tip); }
          a = b = null;
          if (got === ids.length) { if (!bad) mark(true); win('Все пары собраны.'); }
        };
      });
      state(false);
    },
    letters(it) {
      const w = answerOf(it), ch = shuffle([...w]).map((c, k) => ({ c, k })), line = [];
      if (ch.map(x => x.c).join('') === w) ch.reverse();
      frame(`${head()}<div class="ask">${pic(it.word)}<div><p>${esc(WORDS[it.word].ru)}</p>${soundBtn(it.word)}</div></div><div class="slots"></div><div class="pool letters"></div>`);
      bank(ch, line, w.length, l => l.map(x => x.c).join('') === w, () => { sayWord(it.word); win(`${w} — ${WORDS[it.word].ru}`); }, it, x => x.c);
    },
    order(it) {
      const end = it.say.slice(-1), src = it.say.slice(0, -1).split(' '), low = src.map((x, k) => k || /^(I|Tom)$/.test(x) ? x : x[0].toLowerCase() + x.slice(1));
      let ch = shuffle(low); if (ch.join() === low.join()) ch = ch.reverse();
      const right = [low.join(' '), ...(it.alt || [])].map(clean);
      frame(`${head()}<div class="ask">${pic(it.img)}<p>${esc(it.ru)}</p></div><div class="slots words"></div><div class="pool"></div>`);
      bank(ch.map((c, k) => ({ c, k })), [], src.length, l => right.includes(clean(l.map(x => x.c).join(' '))), () => win(it.say), it, x => x.c, end);
    },
    type(it) {
      const ans = it.ans || answerOf(it); let tries = 0;
      frame(`${head()}<div class="ask">${pic(it.word)}<div><p>${esc(WORDS[it.word].ru)}</p>${soundBtn(it.word)}</div></div>
        <form class="write"><label>${it.gap ? gapText(it.gap) : 'Слово по-английски'}<input type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" lang="en" maxlength="30"></label><p class="mask" aria-live="polite"></p></form>`);
      const inp = el.querySelector('input'), mask = el.querySelector('.mask');
      const go = () => {
        if (ready || !inp.value.trim()) return;
        const ok = clean(inp.value) === clean(ans); mark(ok, [it.word]);
        inp.className = ok ? 'ok' : 'no';
        if (ok) { inp.readOnly = true; mask.textContent = ''; return win(it.gap ? it.gap.replace('___', ans) : `${ans} — ${WORDS[it.word].ru}`); }
        tries++; mask.textContent = tries > 2 ? 'Ответ: ' + ans : [...ans].map((c, k) => k === 0 || (tries > 1 && k % 2 === 0) || c === ' ' ? c : '_').join(' ');
        say(false, tries > 2 ? 'Посмотри на ответ и напиши слово сам.' : t.tip); inp.focus(); inp.select();
      };
      el.querySelector('form').onsubmit = e => { e.preventDefault(); e.stopPropagation(); go(); };
      inp.oninput = () => { inp.className = ''; state(false, inp.value.trim() ? go : null); };
      state(false); if (matchMedia('(pointer: fine)').matches) inp.focus();
    }
  };

  // общая часть для букв и слов: нажал снизу, встало наверх, нажал наверху, вернулось
  function bank(all, line, need, right, won, it, txt, end = '') {
    const top = el.querySelector('.slots'), low = el.querySelector('.pool');
    const paint = cls => {
      top.className = 'slots ' + (end ? 'words ' : '') + (cls || '');
      top.innerHTML = line.map((x, k) => `<button type="button" data-k="${k}">${esc(txt(x))}</button>`).join('') + (end ? '' : '<i></i>'.repeat(need - line.length)) + (end && cls === 'ok' ? `<b>${end}</b>` : '');
      low.innerHTML = all.map((x, k) => `<button type="button" data-k="${k}" ${line.includes(x) ? 'disabled' : ''}>${esc(txt(x))}</button>`).join('');
      if (cls === 'ok') return;
      top.querySelectorAll('button').forEach(b => { b.onclick = () => { line.splice(+b.dataset.k, 1); el.querySelector('.fb').innerHTML = ''; paint(); }; });
      low.querySelectorAll('button').forEach(b => {
        b.onclick = () => {
          line.push(all[+b.dataset.k]);
          if (line.length < need) return paint();
          const ok = right(line); mark(ok, [it.word]); paint(ok ? 'ok' : 'no');
          if (ok) won(); else say(false, (it.tip || t.tip) + ' Нажми на то, что стоит не на месте, и оно вернётся вниз.');
        };
      });
    };
    paint(); state(false);
  }

  function speak() {
    const on = new Set(st.done ? t.items.map((_, k) => k) : st.said || []);
    el.innerHTML = `<div class="thead"><h1 class="big">${esc(t.title)}</h1><p>${esc(t.sub)}</p></div><div class="speak"><ul>${t.items.map((x, k) => `<li><button type="button" aria-pressed="${on.has(k)}"><span>${ic('check', 18)}</span><span><small>${esc(x.q)}</small><b>${esc(x.start)}</b></span></button></li>`).join('')}</ul>${live('listen')}</div>`;
    el.querySelectorAll('.speak button').forEach((b, k) => {
      b.onclick = () => { on.has(k) ? on.delete(k) : on.add(k); b.setAttribute('aria-pressed', on.has(k)); st.said = [...on]; st.done = on.size === t.items.length; ctx.save(); state(st.done); };
    });
    state(st.done);
  }
  function end() {
    const ok = st.res.filter(x => x === 1).length;
    el.innerHTML = `<div class="end">${live('cheer')}<p>Задание ${ctx.n + 1}. ${esc(t.name)}</p><h1>${ok === n ? 'Всё верно!' : 'Готово!'}</h1><p class="res">Верно с первого раза: ${ok} из ${n}</p><button type="button" class="btn">${ic('rotate-ccw')}Ещё раз</button></div>`;
    el.querySelector('.end .btn').onclick = () => { st.i = 0; st.res = []; st.miss = []; st.done = false; ctx.save(); i = 0; view = 'item'; show(); };
    state(true);
  }
  function show() {
    stop();
    if (t.type === 'speak') return speak();
    if (view === 'end') return end();
    kinds[t.type](t.items[i]); ctx.top();
  }
  show();
  return {
    // оранжевая кнопка: проверить, следующий вопрос или false, если задание закончено
    next() {
      if (check && !ready) { check(); return true; }
      if (t.type === 'speak' || view === 'end') return false;
      if (st.res[i] == null) { st.res[i] = 0; if (t.items[i].word) mark(false, [t.items[i].word]); }
      if (i < n - 1) { st.i = ++i; ctx.save(); show(); } else { st.done = true; st.i = 0; view = 'end'; ctx.save(); show(); }
      return true;
    },
    back() { if (t.type === 'speak' || view === 'end' || i === 0) return false; i--; show(); return true; },
    key(k) { const b = el.querySelectorAll('.opts button')[k - 1]; if (b && !b.disabled) b.click(); }
  };
}
