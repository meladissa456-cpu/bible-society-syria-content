// كل ما يحفظه المستخدم يبقى على جهازه فقط
const Store = (() => {
  const KEY = 'bss.v1';
  const base = { lang: 'ar', theme: 'auto', size: 22, mode: 'ar', ver: { ar: 'vd', en: 'web' }, last: null, fav: {}, hl: {}, notes: {}, words: [], noInstall: false, plan: null, remind: { on: false, time: '08:00' } };
  let d = { ...base };
  try { d = { ...base, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch (e) { return false; } };
  return {
    get: k => d[k],
    set(k, v) { d[k] = v; return save(); },
    put(k, ref, v) { if (v == null || v === '') delete d[k][ref]; else d[k][ref] = v; return save(); },
  };
})();
