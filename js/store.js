// Ответы и ход урока. Сейчас хранятся в этом браузере, в релизе здесь же появится запрос к серверу.
// res: ответы с первой попытки (1 верно, 0 нет), miss: слова, в которых ошиблись
const key = (role, id) => `botiq-english:1:${role}:${id}`;
const empty = () => ({ step: null, sec: 0, finished: false, tasks: {} });
const memory = {};   // запасной вариант, если браузер запрещает хранение

export function load(role, id) {
  const k = key(role, id);
  try { return JSON.parse(localStorage.getItem(k)) || memory[k] || empty(); } catch { return memory[k] || empty(); }
}
export function save(role, id, p) {
  const k = key(role, id); memory[k] = p;
  try { localStorage.setItem(k, JSON.stringify(p)); } catch { /* останется в памяти вкладки */ }
}
export function reset(role, id) {
  const k = key(role, id); delete memory[k];
  try { localStorage.removeItem(k); } catch { /* хранить нечего */ }
}
export const doneCount = p => Object.values(p.tasks).filter(t => t.done).length;
export function score(lesson, p) {
  let ok = 0, all = 0; const miss = new Set();
  for (const t of lesson.tasks) {
    if (t.type === 'speak') continue;
    all += t.items.length;
    const s = p.tasks[t.id];
    if (s) { ok += s.res.filter(x => x === 1).length; s.miss.forEach(w => miss.add(w)); }
  }
  return { ok, all, miss: [...miss] };
}
let guide = true;
export const guideOn = () => guide;
export const setGuide = v => { guide = v; };
