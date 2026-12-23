'use strict';
// Rude-word filter for everything a player types: hero names, account names, chat, guild name / notes, Vow notes,
// family player names. Our own root lists (Russian mat, English profanity, slurs), checked after undoing the usual
// tricks: latin / greek lookalikes for cyrillic and back, transliteration (xyu, pizda), digits and symbols for letters
// (sh1t, $uka, 3,14здец), stars as hidden letters (х*й, f**k), letters split by spaces or dots (х у й, f.u.c.k),
// stretched letters (fuuuck), accents and invisible characters.
const Profanity = {
  // anywhere inside the text (after the clean-up)
  ru: ['хуи', 'хуе', 'хуя', 'нахую', 'хуел', 'пизд', 'пезд', 'ебан', 'ебат', 'ебал', 'ебуч', 'ебло', 'еблан', 'ебну', 'ебош', 'ебыр', 'ебись', 'ебет',
    'заеб', 'наеб', 'уеба', 'уебо', 'уебк', 'уебищ', 'выеб', 'проеб', 'поеба', 'поебе', 'съеб', 'сьеб', 'отъеб', 'разъеб', 'доеба', 'объеб', 'долбоеб', 'остоеб',
    'бляд', 'сукин', 'мудак', 'мудил', 'мудоз', 'мудох', 'пидор', 'пидар', 'педераст', 'гандон', 'гондон', 'шлюх', 'залуп', 'дроч',
    'мандавош', 'мразь', 'говн', 'гавн', 'дерьм', 'жопа', 'жопу', 'жопе', 'жопой', 'жополиз', 'срака', 'сраку', 'засран', 'обосра', 'обоссан', 'обосса', 'зассан',
    'сиськ', 'малофь', 'малафь', 'шалав', 'ублюд', 'секс', 'минет', 'отсос', 'пососи', 'хуесос', 'ниггер', 'выбляд', 'нахер', 'похер', 'охерен', 'хуин'],
  // only at the start of a word
  ruStart: ['хую', 'блят', 'сучк', 'сучар', 'сучий', 'сучья', 'курва', 'курвы', 'падла', 'падло', 'перд', 'бзде', 'трахн', 'трахат', 'траха', 'писюн', 'письк', 'срать', 'срал', 'порн'],
  // only the whole word
  ruWord: ['манда', 'хер', 'херня', 'педик', 'жид', 'жиды', 'чурка', 'чурки', 'хач', 'хачи', 'хохол', 'хохлы', 'негр', 'негры', 'нигер', 'соси', 'бля', 'сука', 'суки', 'суку', 'суке', 'анал'],
  en: ['fuck', 'fck', 'phuck', 'shit', 'bitch', 'cunt', 'pussy', 'whore', 'slut', 'nigger', 'nigga', 'asshole', 'arsehole', 'bastard', 'penis', 'vagina',
    'boob', 'dildo', 'blowjob', 'handjob', 'jizz', 'hentai', 'porn', 'orgasm', 'retard', 'faggot', 'motherf', 'bollock', 'boner',
    'khuy', 'xuy', 'pizd', 'pisd', 'pezd', 'blyad', 'blyat', 'ebuch', 'pidor', 'pidar', 'mudak', 'gandon', 'gondon', 'zalup', 'govno', 'zhopa',
    'huesos', 'dolboeb', 'shluh', 'shlyuh', 'suchk', 'suchar', 'nahui', 'nahuy', 'nahuj'],
  enStart: ['huy', 'hui', 'huj', 'huya', 'huye', 'xui', 'blya', 'suka', 'ebal', 'eblo', 'ebat', 'eban', 'dick', 'cock', 'rape', 'rapist', 'raping',
    'piss', 'twat', 'wank', 'horny', 'nigg', 'niga', 'fag', 'pedo', 'paedo', 'clit', 'milf', 'orgy', 'hitler', 'sexy', 'cumshot', 'cumming', 'kurva'],
  enWord: ['ass', 'arse', 'sex', 'tit', 'tits', 'titty', 'titties', 'anus', 'anal', 'nude', 'semen', 'negro', 'kike', 'spic', 'coon', 'kys', 'xxx', 'nazi', 'fuk', 'cum', 'fuq'],
  tlRoots: ['пизд', 'пезд', 'ебан', 'ебат', 'ебуч', 'еблан', 'заеб', 'наеб', 'выеб', 'проеб', 'долбоеб', 'бляд', 'мудак', 'мудил', 'пидор', 'пидар', 'педераст', 'гандон', 'гондон', 'шлюх', 'залуп', 'дроч', 'мандавош', 'хуесос', 'сиськ', 'ублюд', 'отсос'],
  lookRu: { a: 'а', b: 'в', c: 'с', d: 'д', e: 'е', h: 'н', k: 'к', m: 'м', n: 'п', o: 'о', p: 'р', r: 'г', t: 'т', u: 'и', x: 'х', y: 'у', 'α': 'а', 'β': 'в', 'γ': 'у', 'ε': 'е', 'η': 'н', 'ι': 'и', 'κ': 'к', 'μ': 'м', 'ο': 'о', 'π': 'п', 'ρ': 'р', 'τ': 'т', 'υ': 'у', 'φ': 'ф', 'χ': 'х', '0': 'о', '1': 'и', '3': 'з', '4': 'ч', '6': 'б', '8': 'в', '@': 'а', '$': 'с' },
  lookEn: { 'а': 'a', 'в': 'b', 'е': 'e', 'к': 'k', 'м': 'm', 'н': 'h', 'о': 'o', 'р': 'p', 'с': 'c', 'т': 't', 'у': 'y', 'х': 'x', 'и': 'u', 'п': 'n', 'г': 'r', 'ш': 'w', 'ь': 'b', 'α': 'a', 'β': 'b', 'ε': 'e', 'ι': 'i', 'κ': 'k', 'ο': 'o', 'ρ': 'p', 'τ': 't', 'υ': 'u', 'χ': 'x', '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b', '@': 'a', '$': 's', '!': 'i', '|': 'l' },
  tr: [['shch', 'щ'], ['sch', 'щ'], ['zh', 'ж'], ['kh', 'х'], ['ch', 'ч'], ['sh', 'ш'], ['ts', 'ц'], ['yo', 'е'], ['yu', 'ю'], ['ya', 'я'], ['ye', 'е'], ['ja', 'я'], ['ju', 'ю'],
    ['a', 'а'], ['b', 'б'], ['v', 'в'], ['w', 'в'], ['g', 'г'], ['d', 'д'], ['e', 'е'], ['z', 'з'], ['i', 'и'], ['j', 'и'], ['y', 'и'], ['k', 'к'], ['q', 'к'], ['l', 'л'], ['m', 'м'],
    ['n', 'н'], ['o', 'о'], ['p', 'п'], ['r', 'р'], ['s', 'с'], ['t', 'т'], ['u', 'у'], ['f', 'ф'], ['h', 'х'], ['x', 'х'], ['c', 'с']],
  hidden: /[*%#?]/,
  // text -> lower case, no accents / invisible characters, й -> и, ё -> е, pi -> пи
  base(t) {
    let s = String(t || '').normalize('NFKC').toLowerCase().replace(/[\p{Cf}\p{Cc}]/gu, '');
    s = s.normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC');
    return s.replace(/3[.,]?14(15)?|π/g, 'пи').replace(/ph/g, 'f').replace(/[ъь'`’ʼ"]/g, m => m === 'ъ' || m === 'ь' ? m : '');
  },
  // words: separators split; runs of 1-2 letter pieces join into one word (х у й, f.u.c.k)
  words(s) {
    const raw = s.split(/[\s.,_\-+~=:;/\\()[\]{}<>^&]+/).filter(Boolean), out = [];
    let run = '';
    for (const w of raw) { if (Array.from(w).length <= 2) run += w; else { if (run) out.push(run); run = ''; out.push(w); } }
    if (run) out.push(run);
    return out;
  },
  mapCh(w, m) { return Array.from(w).map(c => this.hidden.test(c) ? '?' : (m[c] ?? c)).join(''); },
  translit(w) {
    let o = '', i = 0;
    w = w.replace(/[*%#?]/g, '?');
    while (i < w.length) {
      const p = this.tr.find(([a]) => w.startsWith(a, i));
      if (p) { o += p[1]; i += p[0].length; } else { const c = w[i]; o += this.lookRu[c] ?? c; i++; }
    }
    return o;
  },
  forms(w) {
    const ru = new Set([this.mapCh(w, this.lookRu)]), tl = new Set([this.translit(w)]), en = new Set([this.mapCh(w, this.lookEn)]);
    const add = (set) => { for (const x of [...set]) { set.add(x.replace(/(.)\1+/g, '$1')); set.add(x.replace(/[^\p{L}?]/gu, '')); } };
    add(ru); add(tl); add(en);
    return { ru: [...ru], tl: [...tl], en: [...en] };
  },
  // does root r sit in form f at position i (a '?' in f is a hidden letter; first and last letters must be real, at least half real)
  at(f, r, i) {
    let real = 0;
    for (let k = 0; k < r.length; k++) { const c = f[i + k]; if (c === undefined) return false; if (c === r[k]) real++; else if (c !== '?') return false; }
    return real * 2 >= r.length && f[i] !== '?' && f[i + r.length - 1] !== '?';
  },
  has(f, r) {
    for (let i = 0; i + r.length <= f.length; i++) if (this.at(f, r, i) && !(r[0] === 'е' && r[1] === 'б' && i > 0 && /[бвгджзклмнпрстфхцчшщ]/.test(f[i - 1])) && !(r.startsWith('бля') && i > 0 && /[бвгджзклмнпрстфхцчшще]/.test(f[i - 1])) && !(r.startsWith('ху') && f.slice(Math.max(0, i - 2), i) === 'ра')) return true;
    return false;
  },
  hit(fs, inside, start, whole) {
    for (const f of fs) {
      if (inside.some(r => this.has(f, r))) return true;
      if (start.some(r => this.at(f, r, 0))) return true;
      if (whole.some(r => r.length === f.length && this.at(f, r, 0))) return true;
    }
    return false;
  },
  // true when the text holds a rude word
  bad(text) {
    const s = this.base(text);
    if (!s.trim()) return false;
    if (/ёб|🖕/.test(String(text).toLowerCase())) return true;
    const ws = this.words(s);
    // two neighbouring pieces where one is short (пиз да, е бать, bit ch): only the longer roots, so normal phrases pass
    for (let i = 0; i + 1 < ws.length; i++) {
      if (Math.min(Array.from(ws[i]).length, Array.from(ws[i + 1]).length) > 3) continue;
      const f = this.forms(ws[i] + ws[i + 1]);
      if (this.hit(f.ru, this.ruPair || (this.ruPair = this.ru.filter(r => r.length >= 4)), [], [])) return true;
      if (this.hit(f.en, this.enPair || (this.enPair = this.en.filter(r => r.length >= 5)), [], [])) return true;
    }
    for (const w of ws) {
      const f = this.forms(w);
      if (this.hit(f.ru, this.ru, this.ruStart, this.ruWord)) return true;
      // transliterated latin (pizda, blyad): only roots that never hide in English words (gown, hue, her)
      if (this.hit(f.tl, this.tlRoots, [], [])) return true;
      if (this.hit(f.en, this.en, this.enStart, this.enWord)) return true;
    }
    return false;
  },
  // other players' lines: rude words shown as ★★★ (pieces split by spaces, and pairs, are starred together)
  mask(text) {
    const src = String(text || ''), parts = [], re = /[\p{L}\p{N}*%#?@$]+/gu;
    let m; while ((m = re.exec(src))) parts.push({ i: m.index, w: m[0], bad: false });
    for (const p of parts) if (this.bad(p.w)) p.bad = true;
    for (let i = 0; i + 1 < parts.length; i++) if (!parts[i].bad && !parts[i + 1].bad && Math.min(Array.from(parts[i].w).length, Array.from(parts[i + 1].w).length) <= 3 && this.bad(parts[i].w + ' ' + parts[i + 1].w)) parts[i].bad = parts[i + 1].bad = true;
    for (let i = 0; i < parts.length; i++) { let j = i; while (j < parts.length && Array.from(parts[j].w).length <= 2) j++; if (j - i >= 2 && this.bad(parts.slice(i, j).map(p => p.w).join(' '))) for (let k = i; k < j; k++) parts[k].bad = true; }
    let out = '', at = 0;
    for (const p of parts) if (p.bad) { out += src.slice(at, p.i) + '★'.repeat(Math.min(6, Math.max(3, Array.from(p.w).length))); at = p.i + p.w.length; }
    return out + src.slice(at);
  },
  msg: 'Rude words are not allowed. Please write it another way.',
  // contacts and links in chat: e-mail, web or messenger links, phone numbers (keeps children safe, stops scams)
  contact(text) {
    const s = String(text || '').normalize('NFKC').toLowerCase();
    if (/[\w.+-]+@[\w-]+\.[a-zа-я]{2,}/.test(s)) return true;
    if (/(https?:\/\/|www\.|t\.me\/|wa\.me\/|vk\.com|discord\.gg)/.test(s)) return true;
    if (/\b[\w-]+\.(com|ru|net|org|io|me|gg|ly|xyz|app|info|su|рф|tk|link|site|online|shop)\b/.test(s)) return true;
    if (/(telegram|whatsapp|viber|discord|instagram|snapchat|tiktok|телеграм|телега|ватсап|вацап|вайбер|дискорд|инстаграм|инста|тикток)/.test(s)) return true;
    return /(\+?\d[\s().-]*){7,}/.test(s);
  },
  contactMsg: 'For your safety, phone numbers, e-mails and links are not allowed in chat.'
};
if (typeof globalThis !== 'undefined') globalThis.Profanity = Profanity;
if (typeof module !== 'undefined') module.exports = Profanity;
