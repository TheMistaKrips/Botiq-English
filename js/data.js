// Загрузка содержания. Урок = один файл data/lessons/<id>.json, порядок и папки = data/catalog.json
const cache = {};
const get = url => cache[url] ??= fetch(url).then(r => { if (!r.ok) throw new Error(url + ': ' + r.status); return r.json(); }).catch(e => { delete cache[url]; throw e; });
export const catalog = () => get('data/catalog.json');
export const lesson = id => get(`data/lessons/${id}.json`);
export let WORDS = {};
export const words = async () => (WORDS = await get('data/words.json'));
