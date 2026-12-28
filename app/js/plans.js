// تقسيم الخطة إلى أيام متقاربة الطول بحسب عدد الآيات. يحتاج أن يكون النص العربي محمّلاً.
const Plans = (() => {
  const cache = {};
  function days(id) {
    if (cache[id]) return cache[id];
    const p = PLANS.find(x => x.id === id); if (!p) return null;
    const chs = [];
    for (let b = BOOK_AT[p.from]; b <= BOOK_AT[p.to]; b++) for (let c = 1; c <= Bible.chapters(b); c++) chs.push([`${BOOKS[b].id}.${c}`, Bible.chapter('ar', b, c).length]);
    const total = chs.reduce((s, x) => s + x[1], 0), out = [];
    let i = 0, sum = 0;
    for (let d = 1; d <= p.days; d++) {
      const day = [], goal = total * d / p.days, left = p.days - d;
      // نأخذ الأصحاح إن كان الوقوف بعده أقرب إلى الهدف من الوقوف قبله، ونترك أصحاحاً لكل يوم باقٍ
      while (i < chs.length - left && (!day.length || !left || sum + chs[i][1] / 2 <= goal)) { day.push(chs[i][0]); sum += chs[i][1]; i++; }
      out.push(day);
    }
    return (cache[id] = out);
  }
  const state = () => { const s = Store.get('plan'); return s && PLANS.some(p => p.id === s.id) ? s : null; };
  const isDone = ch => !!state()?.done[ch];
  // أول يوم فيه أصحاح غير مقروء، أو -1 إذا انتهت الخطة
  const current = () => days(state().id).findIndex(d => d.some(ch => !isDone(ch)));
  function mark(ch, on) { const s = state(); if (!s) return false; if (on) s.done[ch] = 1; else delete s.done[ch]; return Store.set('plan', s); }
  // «متى ٥-٧، مرقس ١»
  function label(day, lang, num) {
    const g = [];
    for (const x of day) { const [b, c] = x.split('.'), l = g[g.length - 1]; if (l && l[0] === b) l[2] = c; else g.push([b, c, c]); }
    return g.map(([b, a, z]) => `${BOOKS[BOOK_AT[b]][lang]} ${num(a)}${a === z ? '' : '-' + num(z)}`).join(lang === 'ar' ? '، ' : ', ');
  }
  return { days, state, isDone, current, mark, label, start: id => Store.set('plan', { id, done: {} }), stop: () => Store.set('plan', null) };
})();
