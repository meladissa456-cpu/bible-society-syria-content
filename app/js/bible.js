// نص الكتاب المقدّس: data/<ترجمة>.json = [سفر][أصحاح][آية]. نفس الترقيم في كل الترجمات.
// كل دالة تقبل لغة ('ar' أو 'en') فتأخذ الترجمة المختارة لها، أو رمز ترجمة محددة مثل 'nav'.
const Bible = (() => {
  const text = {}, loading = {}, index = {};
  const id = l => VERSIONS[l] ? l : VERSIONS[Store.get('ver')[l]] ? Store.get('ver')[l] : versionsOf(l)[0];
  const any = () => Object.values(text)[0];
  function load(l) {
    const lang = id(l);
    return loading[lang] = loading[lang] || fetch(`data/${VERSIONS[lang].file}.json`).then(r => { if (!r.ok) throw Error(r.status); return r.json(); })
      .then(j => (text[lang] = j)).catch(e => { delete loading[lang]; throw e; });
  }
  const parse = ref => { const [b, c, v] = ref.split('.'); return { b: BOOK_AT[b], c: +c, v: +v }; };
  // «^» آية دمجتها الترجمة مع التي قبلها
  const verse = (lang, ref) => { const { b, c, v } = parse(ref), ch = text[id(lang)]?.[b]?.[c - 1], s = ch?.[v - 1]; return (s === '^' ? ch[v - 2] : s) || ''; };
  // يفرّغ من الذاكرة الترجمات غير المختارة بعد المقارنة أو التبديل
  function trim() { for (const k of Object.keys(text)) if (id(VERSIONS[k].lang) !== k) { delete text[k]; delete loading[k]; delete index[k]; } }

  // توحيد الحروف ليجد البحث الكلمة مهما كان التشكيل أو شكل الهمزة.
  // يعيد النص الموحّد مع موقع كل حرف في الأصل كي نلوّن النتيجة.
  const MAP = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي', 'ة': 'ه', 'ؤ': 'و', 'ئ': 'ي', '’': "'", '‘': "'" };
  const SKIP = /[\u064B-\u065F\u0670\u0640\u0610-\u061A«»“”"،؛.,:;!؟?()]/;
  function fold(s) {
    let out = '';
    const pos = [];
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (SKIP.test(ch)) continue;
      if (ch === ' ' && (out === '' || out.endsWith(' '))) continue;
      out += MAP[ch] || ch.toLowerCase(); pos.push(i);
    }
    for (let m; (m = /(^| )يا رب/.exec(out));) {
      const at = m.index + m[1].length + 2;
      out = out.slice(0, at) + out.slice(at + 1); pos.splice(at, 1);
    }
    return { out, pos };
  }
  const FAST = /[\u064B-\u065F\u0670\u0640«»“”"،؛.,:;!؟?()]/g, REST = /[أإآٱىةؤئ’‘]/g;
  const foldFast = s => s.replace(FAST, '').replace(REST, c => MAP[c]).toLowerCase().replace(/ {2,}/g, ' ').replace(/(^| )يا رب/g, '$1يارب').trim();

  // الفهرس يُبنى مرة واحدة على دفعات كي لا تتجمّد الشاشة
  async function buildIndex(l, onProgress) {
    const lang = id(l);
    if (index[lang]) return index[lang];
    const t = await load(lang), rows = [];
    for (let b = 0; b < 66; b++) {
      t[b].forEach((ch, c) => ch.forEach((s, v) => s && s !== '^' && rows.push([foldFast(s), b, c + 1, v + 1])));
      if (b % 6 === 5) { onProgress?.((b + 1) / 66); await new Promise(r => setTimeout(r)); }
    }
    return (index[lang] = rows);
  }
  async function search(q, { lang, part }, onProgress) {
    const nq = foldFast(q), words = nq.split(' ').filter(Boolean);
    if (!words.length) return { hits: [], words };
    const rows = await buildIndex(lang, onProgress), exact = [], rest = [];
    for (const r of rows) {
      if (part === 'ot' && r[1] >= NT || part === 'nt' && r[1] < NT) continue;
      if (!words.every(w => r[0].includes(w))) continue;
      (r[0].includes(nq) ? exact : rest).push(`${BOOKS[r[1]].id}.${r[2]}.${r[3]}`);
    }
    return { hits: exact.concat(rest), words };
  }
  // آيات موضوع يكتبه المستخدم: الكلمة كاملة مع «ال» والضمائر، لا كل كلمة تحوي حروفها.
  // المزامير والأمثال وإشعياء والعهد الجديد أولاً، والآيات القصيرة قبل الطويلة.
  const FIRST = b => b === 18 || b === 19 || b === 22 || b >= NT;
  const AL = /^[اٱ]ل(?=..)/, bare = s => s.replace(/[\u064B-\u065F\u0670\u0640]/g, '');
  // إن كتب المستخدم همزة نلتزم بها، حتى لا تختلط «آلام» مع «الأمان». ونستثني أداة النفي «أَلَمْ» وفعل الأمر «أَمِلْ».
  const strict = s => s.normalize('NFC').replace(/(^|[ «(:])(?:[وف]َ)?(?:أَلَمْ|أَمِلْ)(?= )/g, ' ').replace(FAST, '').replace(/[ٱىة]/g, c => MAP[c]).replace(/ {2,}/g, ' ').trim();
  function wordForms(raw, lang) {
    const plain = bare(raw), hard = /[أإآؤئء]/.test(plain), stem = plain === 'الله' ? plain : plain.replace(AL, '');
    const w = (hard ? strict : foldFast)(stem).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (lang === 'en') return { re: new RegExp(`\\b${w}(?:s|es|ed|ing|ly)?\\b`), w };
    const own = '(?:ي|ك|ه|ها|هم|هن|كم|نا)', end = /ة$/.test(plain) ? `${w.slice(0, -1)}(?:ه|ت${own}?)` : `${w.replace(/ء$/, '[ءئؤ]')}(?:${own}|ا|ات|ون|ين|ان)?`;
    return { re: new RegExp(`(?:^| )[وف]?(?:[بك]?ال|لل?|[بك])?${end}(?= |$)`), hard, w: foldFast(stem) };
  }
  async function topic(q, l, onProgress) {
    const forms = q.trim().split(/\s+/).filter(x => foldFast(x)).map(x => wordForms(bare(x) === 'الم' ? 'ألم' : x, l));
    if (!forms.length) return { hits: [], words: [] };
    const all = await buildIndex(l, onProgress), t = text[id(l)], soft = forms.filter(f => !f.hard), hard = forms.filter(f => f.hard);
    let rows = all.filter(r => soft.every(f => f.re.test(r[0])));
    if (hard.length) rows = rows.filter(r => { const s = strict(t[r[1]][r[2] - 1][r[3] - 1]); return hard.every(f => f.re.test(s)); });
    if (!rows.length) return search(q, { lang: l, part: 'all' });
    const rank = r => (FIRST(r[1]) ? 0 : 1) + (r[0].length > 220 ? 2 : 0);
    return { hits: rows.map(r => [rank(r), r]).sort((a, b) => a[0] - b[0]).map(([, r]) => `${BOOKS[r[1]].id}.${r[2]}.${r[3]}`), words: forms.map(f => f.w) };
  }
  // تقسيم الآية إلى أجزاء [نص، هل هو مطابق]
  function marks(s, words) {
    const { out, pos } = fold(s), on = new Uint8Array(s.length);
    for (const w of words) for (let i = out.indexOf(w); i >= 0; i = out.indexOf(w, i + 1)) {
      const end = pos[i + w.length] ?? s.length;
      on.fill(1, pos[i], end);
    }
    const parts = [];
    for (let i = 0; i < s.length; i++) { const p = parts[parts.length - 1]; if (p && p[1] === on[i]) p[0] += s[i]; else parts.push([s[i], on[i]]); }
    return parts;
  }
  const west = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const ORD = [[/ (الأول|الأولى)$/, '1'], [/ (الثاني|الثانية)$/, '2'], [/ الثالثة$/, '3']];
  const numbered = ar => ORD.filter(([re]) => re.test(ar)).map(([re, n]) => n + ar.replace(re, ''));
  const names = BOOKS.flatMap(b => [b.ar, b.en, ...b.alt, ...numbered(b.ar)].map(n => [foldFast(n).replace(/ /g, ''), b.i])).sort((a, b) => b[0].length - a[0].length);
  // «يوحنا 3:16» أو «مز 23» أو John 3:16
  function reference(q) {
    const m = west(q).trim().match(/^(.*?[^\d\s:.،,])\s*(\d+)(?:\s*[:.،,\s]\s*(\d+))?(?:\s*-\s*\d+)?$/);
    if (!m) return null;
    let n = foldFast(m[1]).replace(/ /g, '').replace(/^(سفر|انجيل|رساله)/, '');
    const hit = names.find(x => x[0] === n) || names.find(x => n.length > 2 && x[0].startsWith(n)) || names.find(x => x[0] === 'ال' + n);
    if (!hit) return null;
    const c = +m[2], v = m[3] ? +m[3] : 0, chs = any()?.[hit[1]];
    if (!chs || c < 1 || c > chs.length || v > chs[c - 1].length) return null;
    return { b: hit[1], c, v };
  }
  return { load, verse, parse, search, topic, marks, reference, trim, version: id, chapter: (l, b, c) => text[id(l)]?.[b]?.[c - 1], chapters: b => any()[b].length, has: l => !!text[id(l)] };
})();
