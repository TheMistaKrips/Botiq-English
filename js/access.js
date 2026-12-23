// Единственное место, где решается, кто и какой урок может открыть.
// Демо: у пользователя нет плана занятий (plan = null), поэтому открыто всё.
// Релиз: сервер отдаёт вместе с пользователем план от администратора центра:
//   plan = { 'lesson-1': { date: '2027-01-12T15:00', opened: true } }
//   date: когда занятие, opened: преподаватель уже запустил урок и открыл его ученику.
export const DEMO = true;

export function currentUser(role) {
  return { role, name: role === 'teacher' ? 'Преподаватель' : 'Ученик', plan: null };
}

export function lessonAccess(user, lessonId, now = Date.now()) {
  if (!user.plan) return { open: true };
  const p = user.plan[lessonId];
  if (!p) return { open: false, why: 'Урок пока не выдан' };
  if (user.role === 'student') return p.opened ? { open: true } : { open: false, why: 'Урок откроет преподаватель' };
  if (new Date(p.date).setHours(0, 0, 0, 0) > now) {
    return { open: false, why: 'Занятие ' + new Date(p.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) };
  }
  return { open: true };
}
