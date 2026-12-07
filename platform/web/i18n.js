// Bangla first, English as a setting. Each device keeps its own choice, so one
// phone can read English while the TV and everyone else read Bangla.
// Text that comes in both languages is { bn, en }; tr() picks one.
// Created by S.A.D.A.T.
const KEY = 'arcade.lang';
let cur = (() => { try { return JSON.parse(localStorage.getItem(KEY)) ?? 'bn'; } catch { return 'bn'; } })();

export const lang = () => cur;

export function setLang(l) {
  cur = l === 'en' ? 'en' : 'bn';
  try { localStorage.setItem(KEY, JSON.stringify(cur)); } catch { /* private mode */ }
  try { dispatchEvent(new Event('gn-lang')); } catch { /* not in a browser */ }
}

const both = x => x && typeof x === 'object' && !Array.isArray(x) && ('bn' in x || 'en' in x);
export const tr = x => (x == null ? '' : both(x) ? (cur === 'bn' ? x.bn ?? x.en : x.en ?? x.bn) : x);

const DIGITS = '০১২৩৪৫৬৭৮৯';
export const bnDigits = n => String(n).replace(/\d/g, d => DIGITS[d]);
export const num = n => (cur === 'bn' ? bnDigits(n) : String(n));
export const taka = n => `৳${num(n)}`;

// Platform text in a Bangla game (body.bangla) follows the language setting;
// other games stay in English. Buttons keep their English in data-en for tests.
const bangla = () => { try { return document.body.classList.contains('bangla'); } catch { return false; } };
export const L = (en, bn) => (bangla() && bn ? tr({ en, bn }) : en);
