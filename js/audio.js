// Озвучка: записанные файлы, а для слов без записи английский голос браузера (если он есть)
import { WORDS } from './data.js';
let now = null, voice = null;
const synth = window.speechSynthesis;
const pickVoice = () => { const v = synth ? synth.getVoices().filter(x => /^en/i.test(x.lang)) : []; voice = v.find(x => /en[-_]GB/i.test(x.lang)) || v[0] || null; };
if (synth) { pickVoice(); synth.addEventListener?.('voiceschanged', () => { pickVoice(); document.querySelectorAll('[data-needs-voice]').forEach(b => { b.hidden = !voice; }); }); }

export function stop() { if (now) { now.pause(); now = null; } synth?.cancel(); }
export function play(src) { stop(); now = new Audio(src); const a = now; return a.play().then(() => a).catch(() => null); }
export const recorded = id => !!WORDS[id]?.audio;
export const canSay = id => recorded(id) || !!voice;
export function sayWord(id) {
  if (recorded(id)) return play(WORDS[id].audio);
  if (!voice) return;
  stop(); const u = new SpeechSynthesisUtterance(WORDS[id].en); u.voice = voice; u.lang = voice.lang; u.rate = .85; synth.speak(u);
}
// звук задания: id слова или путь вида phrases/listen-1-1
export const playClip = a => a.includes('/') ? play(`audio/${a}.mp3`) : sayWord(a);
