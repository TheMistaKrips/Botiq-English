// Адреса страниц: #/  #/teacher  #/teacher/lesson-1/words  #/student/lesson-1/task-3
import { catalog, lesson as loadLesson, words } from './data.js';
import { currentUser, lessonAccess } from './access.js';
import { reset } from './store.js';
import { flow } from './flow.js';
import { lesson } from './lesson.js';
import * as view from './screens.js';

const root = document.getElementById('app');
const go = h => { if (location.hash === h) route(); else location.hash = h; };
let leave = null, turn = 0;

async function route() {
  const my = ++turn; leave?.(); leave = null;
  const [role, id, step] = location.hash.replace(/^#\/?/, '').split('/');
  try {
    const [cat] = await Promise.all([catalog(), words()]);
    if (my !== turn) return;
    document.title = 'Botiq English';
    if (!role) { root.innerHTML = view.home(cat); return top(); }
    if (role !== 'teacher' && role !== 'student') return lost();
    const user = currentUser(role);
    if (!id) { root.innerHTML = view.lessons(user, cat); return top(); }
    if (!cat.lessons[id]) return lost();
    const a = lessonAccess(user, id);
    if (!a.open) { root.innerHTML = view.message('Урок пока закрыт', a.why); return top(); }
    const l = await loadLesson(id);
    if (my !== turn) return;
    document.title = `${l.title} · Botiq English`;
    if (!step) { if (role === 'teacher') return go(`#/teacher/${id}/start`); root.innerHTML = view.plan(user, l); }
    else if (step === 'start') { const s = view.start(user, l); root.innerHTML = s.html; s.mount(root); }
    else if (step === 'done') root.innerHTML = view.done(user, l);
    else if (flow(role, l).some(s => s.id === step)) leave = lesson(root, user, l, step, go);
    else return lost();
    top();
  } catch (e) {
    console.error(e);
    if (my === turn) root.innerHTML = view.message('Не получилось загрузить урок', 'Проверь интернет и обнови страницу.');
  }
}
const top = () => scrollTo(0, 0);
const lost = () => { root.innerHTML = view.message('Такой страницы нет', 'Возможно, ссылка устарела.'); };

root.addEventListener('click', e => {
  const r = e.target.closest('[data-reset]'), to = e.target.closest('[data-to]');
  if (r) { const role = location.hash.split('/')[1]; reset(role, r.dataset.reset); go(`#/${role}/${r.dataset.reset}/start`); }
  if (to) document.getElementById(to.dataset.to).scrollIntoView({ behavior: 'smooth' });
});
root.addEventListener('mousemove', e => {
  const h = e.target.closest('.hero'); if (!h) return;
  const b = h.getBoundingClientRect(); h.style.setProperty('--mx', ((e.clientX - b.left) / b.width - .5) * 2); h.style.setProperty('--my', ((e.clientY - b.top) / b.height - .5) * 2);
});
addEventListener('hashchange', route);
route();
