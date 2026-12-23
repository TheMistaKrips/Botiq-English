// Проверка содержания: node tools/check.mjs. Запускай после добавления или правки урока
import { readFileSync, existsSync } from 'node:fs';
const root = new URL('../', import.meta.url), at = p => new URL(p, root), json = p => JSON.parse(readFileSync(at(p), 'utf8'));
const W = json('data/words.json'), cat = json('data/catalog.json'), bad = [];
const file = (p, w) => { if (p && !existsSync(at(p))) bad.push(`${w}: нет файла ${p}`); };
const word = (id, w) => { if (!W[id]) bad.push(`${w}: нет слова «${id}» в data/words.json`); };
const pic = (s, w) => s.startsWith('scene:') ? file(`img/scenes/${s.slice(6)}.webp`, w) : word(s.split('*')[0], w);
for (const [id, x] of Object.entries(W)) { file(x.img, id); file(x.audio, id); }
for (const id of cat.levels.flatMap(l => l.sections.flatMap(s => s.lessons))) {
  if (!cat.lessons[id]) bad.push(`${id}: нет описания в catalog.json`);
  const l = json(`data/lessons/${id}.json`);
  l.words.forEach(w => word(w, id));
  [...l.warm.pics, ...l.rule.cols.flatMap(c => c.pics)].forEach(p => pic(p, id));
  [l.video.src, l.video.audio, l.video.cover, l.cover].forEach(f => file(f, id));
  if (l.tasks.length !== 12) bad.push(`${id}: заданий ${l.tasks.length}, а нужно 12`);
  for (const t of l.tasks) t.items.forEach((it, i) => {
    const w = `${id}, ${t.name}, вопрос ${i + 1}`;
    if (t.type === 'match') return it.forEach(x => word(x, w));
    if (it.img) pic(it.img, w);
    if (it.word) word(it.word, w);
    if (it.audio) it.audio.includes('/') ? file(`audio/${it.audio}.mp3`, w) : word(it.audio, w);
    if (it.gap && it.gap.split('___').length !== 2) bad.push(w + ': в предложении нужен один пропуск ___');
    if (t.type === 'pick') {
      if (!it.opts[it.a]) bad.push(w + ': нет верного ответа');
      if (new Set(it.opts).size !== it.opts.length) bad.push(w + ': ответы повторяются');
      it.opts.filter(o => o[0] === '@').forEach(o => word(o.slice(1), w));
      if (!it.say) bad.push(w + ': нет текста say');
    }
    if (t.type === 'order' && !/[.?!]$/.test(it.say)) bad.push(w + ': предложению нужен знак в конце');
  });
}
console.log(bad.length ? bad.join('\n') : `Всё в порядке: уроков ${Object.keys(cat.lessons).length}, слов ${Object.keys(W).length}`);
process.exit(bad.length ? 1 : 0);
