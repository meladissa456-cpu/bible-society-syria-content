(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const view = $('#view'), tabs = $('#tabs'), bar = $('#bar'), dlg = $('#dlg'), root = document.documentElement;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lang = () => Store.get('lang');
  const t = k => STR[k][lang() === 'ar' ? 0 : 1];
  const L = o => o?.[lang()] || o?.ar || '';
  const num = n => lang() === 'ar' ? String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(n);
  const inLang = (n, l) => l === 'ar' ? String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(n);
  const refName = (ref, l = lang()) => { const p = Bible.parse(ref); return `${BOOKS[p.b][l]} ${inLang(p.c, l)}:${inLang(p.v, l)}`; };
  // آية مقتبسة لوحدها: نشيل علامة الاقتباس التي بقيت من دون إغلاق
  const quote = s => {
    for (const [a, b] of [['«', '»'], ['“', '”']]) {
      if (s.startsWith(a) && !s.includes(b)) s = s.slice(1);
      if (s.includes(b) && !s.includes(a)) s = s.replace(b, '');
    }
    return s.trim().replace(/[،,]$/, '');
  };

  const I = {
    home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
    bible: '<path d="M12 6c-2-1.6-5-2-8-1.7V18c3-.3 6 .1 8 1.7 2-1.6 5-2 8-1.7V4.3C17 4 14 4.4 12 6zM12 6v13.7"/>',
    saved: '<path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z"/>',
    news: '<path d="M4 5h13v13a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2zM17 9h3v9a2 2 0 0 1-2 2M7.5 9h6M7.5 12.5h6M7.5 16h4"/>',
    shop: '<path d="M5 8h14l-1 12H6zM9 8V7a3 3 0 0 1 6 0v1"/>',
    compare: '<path d="M4 5h6v14H4zM14 5h6v14h-6z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', back: '<path d="M14.5 5.5L8 12l6.5 6.5"/>', go: '<path d="M9.5 5.5L16 12l-6.5 6.5"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="M15.5 15.5L20 20"/>', share: '<path d="M12 15V4M8 7.5L12 4l4 3.5M6 11v8h12v-8"/>', copy: '<path d="M9 9h10v11H9zM15 9V4H5v11h4"/>',
    note: '<path d="M5 19l1-4L16 5l3 3L9 18zM14 7l3 3"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', phone: '<path d="M6 4h3l1.5 4.5-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2L20 15v3a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2z"/>',
    mail: '<path d="M4 6h16v12H4zM4 7l8 6 8-6"/>', web: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c3 3 3 13 0 16M12 4c-3 3-3 13 0 16"/>', plan: '<path d="M5 6h14v14H5zM5 10h14M9 4v4M15 4v4M9 15l2 2 4-4"/>', bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5h4"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    brain: '<path d="M5 12a7 7 0 1 1 2 5M5 12l-2-2M5 12l2-2M12 8v4l3 2"/>',
  };
  const icon = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

  // أشكال شريط الهوية البصرية: دائرة، مربع، معيّن، نصف دائرة، وكبسولة
  function mosaic(seed, cols = 4, rows = 3) {
    const C = ['#f79722', '#7bafde', '#4f92ce', '#a8c8ea', '#2f7dc1'], s = 40, h = s / 2;
    let r = seed, out = '', prev = -1;
    const rnd = n => (r = (r * 16807 + 11) % 2147483647) % n;
    const full = new Set();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (full.has(x + ',' + y)) continue;
      const X = x * s, Y = y * s;
      let c = rnd(C.length); if (c === prev) c = (c + 1) % C.length; prev = c;
      const shapes = [
        `<circle cx="${X + h}" cy="${Y + h}" r="${h}"`,
        `<rect x="${X}" y="${Y}" width="${s}" height="${s}"`,
        `<path d="M${X + h} ${Y}l${h} ${h}-${h} ${h}-${h}-${h}z"`,
        `<path d="M${X} ${Y}h${h}a${h} ${h} 0 0 1 0 ${s}h-${h}z"`,
        `<rect x="${X}" y="${Y}" width="${s}" height="${s * 2}" rx="${h}"`,
      ];
      let k = rnd(y + 1 < rows ? 5 : 4);
      if (k === 4) full.add(x + ',' + (y + 1));
      out += shapes[k] + ` fill="${C[c]}"/>`;
    }
    return `<svg class="mosaic" viewBox="0 0 ${cols * s} ${rows * s}" aria-hidden="true">${out}</svg>`;
  }
  const cover = (p, i) => /^(img\/|https:\/\/)/.test(p.image || '')
    ? `<div class="cover photo"><img src="${esc(p.image)}" alt="" loading="lazy"></div>`
    : `<div class="cover ${esc(p.color || 'blue')}">${mosaic(i * 7919 + 3, 5, 2)}<img src="img/mark-white.png" alt=""><b>${esc(L(p.title))}</b></div>`;
  const photo = (src, cls = '') => /^(img\/|https:\/\/)/.test(src || '') ? `<img class="${cls}" src="${esc(src)}" alt="" loading="lazy">` : `<div class="${cls} ph"><img src="img/mark-white.png" alt=""></div>`;
  const date = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(lang() === 'ar' ? 'ar-SY' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };

  let toastTimer;
  function toast(m) { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => e.classList.remove('on'), 2200); }
  async function copy(s) { try { await navigator.clipboard.writeText(s); toast(t('copied')); } catch (e) { toast(t('copyFail')); } }
  async function share(s) {
    if (window.BSS?.share) return window.BSS.share(s);
    if (navigator.share) { try { await navigator.share({ text: s }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    copy(s);
  }

  // ---- المحتوى: أخبار ومنتجات ومشاريع ----
  let C = null;
  async function loadContent() {
    C = await fetch('content/content.json').then(r => r.json());
    if (!CONFIG.contentUrl) return;
    const use = r => { for (const k of ['news', 'products', 'categories', 'projects']) if (Array.isArray(r?.[k])) C[k] = r[k]; for (const k of ['contact', 'about', 'hour']) if (r?.[k]) C[k] = r[k]; };
    try { use(JSON.parse(localStorage.getItem('bss.content'))); } catch (e) {}
    fetch(CONFIG.contentUrl, { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject()).then(r => {
      use(r); try { localStorage.setItem('bss.content', JSON.stringify(r)); } catch (e) {}
      if (['home', 'news', 'shop', 'projects'].includes(route()[0])) render(true);
    }).catch(() => {});
  }

  // ---- المظهر واللغة ----
  function applyLook() {
    const pref = Store.get('theme'), host = root.dataset.theme;
    const dark = pref === 'dark' || pref === 'auto' && (host ? host === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
    root.dataset.look = dark ? 'dark' : 'light';
    root.lang = lang(); root.dir = lang() === 'ar' ? 'rtl' : 'ltr';
    root.style.setProperty('--read', Store.get('size') + 'px');
    document.title = lang() === 'ar' ? 'دار الكتاب المقدّس - سورية' : 'Bible Society in Syria';
    window.BSS?.theme?.(dark);
  }
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyLook);
  new MutationObserver(applyLook).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  // ---- أجزاء مشتركة ----
  const TABS = ['home', 'bible', 'saved', 'news', 'shop'];
  function drawTabs(on) { tabs.innerHTML = TABS.map(k => `<a href="#${k}" ${on === k ? 'aria-current="page"' : ''}>${icon(k)}<span>${t(k)}</span></a>`).join(''); }
  const head = (title, o = {}) => `<header class="top">${o.back === false ? '' : `<button class="ib" data-do="back" aria-label="${t('back')}">${icon('back', 'flip')}</button>`}<h1>${esc(title)}</h1>${o.end ?? `<a class="ib" href="#more" aria-label="${t('more')}">${icon('menu')}</a>`}</header>`;
  const secHead = (title, href) => `<div class="sh"><h2>${esc(title)}</h2>${href ? `<a href="${href}">${t('viewAll')}</a>` : ''}</div>`;
  const newsRow = n => `<a class="nrow" href="#news-${esc(n.id)}">${photo(n.image, 'th')}<div><h3>${esc(L(n.title))}</h3><time>${date(n.date)}</time></div></a>`;
  const sortedNews = () => [...C.news].sort((a, b) => b.date.localeCompare(a.date));
  const readHref = ref => '#read-' + ref.replace(/\./g, '-');
  const verseText = (ref, l) => quote(Bible.verse(l, ref));
  const shareText = (refs, ls) => ls.map(ver => {
    const V = VERSIONS[Bible.version(ver)], l = V.lang, name = V[l];
    const p = refs.map(Bible.parse), solid = refs.length > 1;
    const body = refs.map((r, i) => (solid ? `(${inLang(p[i].v, l)}) ` : '') + (solid ? Bible.verse(ver, r) : verseText(r, ver))).join(' ');
    return `${body}\n${BOOKS[p[0].b][l]} ${inLang(p[0].c, l)}:${spans(p.map(x => x.v), l)} (${name})`;
  }).join('\n\n') + `\n\n${t('appName')} - ${t('inSyria')}`;
  function spans(vs, l) {
    const o = [];
    for (const v of vs) { const x = o[o.length - 1]; if (x && x[1] === v - 1) x[1] = v; else o.push([v, v]); }
    return o.map(([a, b]) => a === b ? inLang(a, l) : `${inLang(a, l)}-${inLang(b, l)}`).join(l === 'ar' ? '، ' : ', ');
  }
  const verseCard = (ref, extra = '', words) => {
    const l = lang(), s = Bible.verse(l, ref) || Bible.verse(l === 'ar' ? 'en' : 'ar', ref);
    const body = words ? Bible.marks(s, words).map(([x, on]) => on ? `<mark>${esc(x)}</mark>` : esc(x)).join('') : esc(quote(s));
    return `<article class="vc"><a href="${readHref(ref)}"><p class="scr ${l}">${body}</p><b>${refName(ref)}</b></a>${extra}</article>`;
  };
  const favBtn = ref => { const on = Store.get('fav')[ref]; return `<button data-do="fav" data-ref="${ref}" aria-pressed="${!!on}">${icon('saved')}<span>${t(on ? 'savedOne' : 'save')}</span></button>`; };
  function toggleFav(ref) {
    const on = Store.get('fav')[ref], ok = Store.put('fav', ref, on ? null : Date.now());
    toast(t(!ok ? 'notStored' : on ? 'removedToast' : 'savedToast')); return !on;
  }
  const busy = m => `<div class="busy"><img src="img/mark.png" alt=""><p>${m}</p></div>`;
  async function need(...ls) {
    if (ls.every(Bible.has)) return true;
    const my = token; view.innerHTML = head(t('bible')) + busy(t('loading'));
    try { await Promise.all(ls.map(Bible.load)); } catch (e) { if (my === token) view.innerHTML = head(t('bible')) + `<div class="busy"><p>${t('loadFail')}</p><button class="btn" data-do="retry">${t('retry')}</button></div>`; return false; }
    return my === token;
  }

  const verPick = (l, _, ls) => `<label>${ls.length > 1 ? '' : `<span>${t('version')}</span>`}<select id="ver-${l}" data-ver="${l}" aria-label="${t(l + 'Version')}">${versionsOf(l).map(v => `<option value="${v}" ${Bible.version(l) === v ? 'selected' : ''}>${ls.length < 2 && VERSIONS[v].full || VERSIONS[v][lang()]}</option>`).join('')}</select></label>`;
  function setVersion(l, v) {
    Store.set('ver', { ...Store.get('ver'), [l]: v }); Bible.trim();
    if (l === lang() && window.BSS?.remind && Store.get('remind').on) setRemind(true);
    redraw();
  }

  // على الأيفون يُضاف التطبيق من المتصفح إلى الشاشة الرئيسية
  const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const installCard = () => !iOS || window.BSS || self !== top || navigator.standalone || Store.get('noInstall') ? ''
    : `<section class="inst"><h2>${t('instTitle')}</h2><button class="ib" data-do="noinstall" aria-label="${t('close')}">${icon('close')}</button><ol>${/FBAN|FBAV|Instagram/.test(navigator.userAgent) ? `<li>${t('instSafari')}</li>` : ''}<li>${t('inst1').replace('{i}', icon('share'))}</li><li>${t('inst2')}</li><li>${t('inst3')}</li></ol></section>`;

  // ---- الشاشات ----
  const today = () => { const d = new Date(); return DAILY[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % DAILY.length]; };

  const S = {
    async home() {
      if (!await need('ar', lang())) return;
      const ref = today(), last = Store.get('last');
      view.innerHTML = `${installCard()}<section class="hero">
        <div class="brand"><img src="img/brand-white.png" alt="${t('appName')} - ${t('inSyria')}"><a class="ib" href="#more" aria-label="${t('more')}">${icon('menu')}</a></div>
        <h1>${t('dailyVerse')}</h1><a class="dv" href="${readHref(ref)}"><p class="scr ${lang()}">${esc(verseText(ref, lang()))}</p><b>${refName(ref)}</b></a>
        <div class="acts">${favBtn(ref)}<button data-do="share" data-ref="${ref}">${icon('share')}<span>${t('share')}</span></button></div></section>
        <div class="strip" aria-hidden="true"></div>
        <a class="cont" href="${last ? `#read-${last.b}-${last.c}` : '#read-JHN-1'}">${icon('bible')}<span><small>${t(last ? 'continueReading' : 'startReading')}</small><b>${last ? BOOKS[BOOK_AT[last.b]][lang()] + ' ' + num(last.c) : BOOKS[BOOK_AT.JHN][lang()] + ' ' + num(1)}</b></span>${icon('go', 'flip')}</a>
        ${planCard()}${window.BSS?.remind && !Store.get('remind').on ? `<a class="cont" href="#prefs">${icon('bell')}<span><b>${t('remindOffer')}</b></span>${icon('go', 'flip')}</a>` : ''}
        <a class="find" href="#search">${icon('search')}<span>${t('searchBible')}</span></a>
        ${secHead(t('topics'))}<div class="chips">${TOPICS.map(x => `<a href="#topic-${x.id}">${x[lang()]}</a>`).join('')}${Store.get('words').map((w, i) => `<a class="own" href="#word-${i}">${esc(w)}</a>`).join('')}</div>
        <form class="addw"><input id="own-topic" maxlength="40" autocomplete="off" enterkeyhint="go" placeholder="${t('ownTopic')}" aria-label="${t('ownTopic')}"><button class="btn">${t('add')}</button></form>
        ${secHead(t('latestNews'), '#news')}<div class="list">${sortedNews().slice(0, 3).map(newsRow).join('')}</div>
        <section class="hour"><div><h2>${esc(L(C.hour.title))}</h2><p>${esc(L(C.hour.text))}</p><a class="btn dark" href="#contact">${t('contact')}</a></div>${photo(C.hour.image)}</section>
        ${secHead(t('projects'), '#projects')}<div class="list lines">${C.projects.slice(0, 3).map(projRow).join('')}</div>`;
    },
    async bible() {
      if (!await need('ar')) return;
      const nt = S.part ?? (Store.get('last') ? BOOK_AT[Store.get('last').b] >= NT : true);
      view.innerHTML = head(t('bible'), { back: false }) + `<a class="find" href="#search">${icon('search')}<span>${t('searchBible')}</span></a>
        <div class="seg" role="group"><button data-do="part" data-v="0" aria-pressed="${!nt}">${t('ot')}</button><button data-do="part" data-v="1" aria-pressed="${nt}">${t('nt')}</button></div>
        <div class="books">${BOOKS.filter(b => (b.i >= NT) === nt).map(b => `<a href="#book-${b.id}"><b>${b[lang()]}</b><small>${num(Bible.chapters(b.i))}</small></a>`).join('')}</div>`;
    },
    async plans() {
      if (!await need('ar')) return;
      const st = Plans.state();
      view.innerHTML = head(t('plans')) + `<p class="hint">${t('plansHint')}</p><div class="list lines">${PLANS.map(p => { const n = Plans.days(p.id).flat().length;
        return `<a class="prow" href="#plan-${p.id}"><div><h3>${p[lang()]}</h3><p>${st?.id === p.id ? t('active') : `${num(p.days)} ${t('days')}`} · ${num(+(n / p.days).toFixed(1))} ${t('perDay')}</p>${st?.id === p.id ? meter(p.id) : ''}</div>${icon('go', 'flip')}</a>`; }).join('')}</div>`;
    },
    async plan(id) {
      const p = PLANS.find(p => p.id === id); if (!p) return go('plans');
      if (!await need('ar')) return;
      const ds = Plans.days(id), on = Plans.state()?.id === id, cur = on ? Plans.current() : 0;
      const chRow = ch => { const [b, c] = ch.split('.'); return `<li><button class="tick" data-do="tick" data-ch="${ch}" aria-pressed="${Plans.isDone(ch)}" aria-label="${t('markRead')}: ${BOOKS[BOOK_AT[b]][lang()]} ${num(c)}">${icon('check')}</button><a href="#read-${b}-${c}">${BOOKS[BOOK_AT[b]][lang()]} ${num(c)}</a></li>`; };
      view.innerHTML = head(p[lang()]) + (on
        ? `${meter(id)}${cur < 0 ? `<p class="fin">${t('planDone')}</p>` : `<section class="today"><h2>${t('day')} ${num(cur + 1)} ${t('of')} ${num(p.days)}</h2><ul class="ticks">${ds[cur].map(chRow).join('')}</ul></section>`}`
        : `<p class="hint">${num(p.days)} ${t('days')}</p><button class="btn" data-do="startplan" data-v="${id}">${t('startPlan')}</button>`)
        + `<h2 class="ask">${t('allDays')}</h2><ol class="days">${ds.map((d, i) => { const [b, c] = d[0].split('.'), dn = on && d.every(Plans.isDone); return `<li class="${dn ? 'dn' : ''}${on && i === cur ? ' cur' : ''}"><a href="#read-${b}-${c}"><small>${num(i + 1)}</small><span>${Plans.label(d, lang(), num)}</span>${dn ? icon('check') : ''}</a></li>`; }).join('')}</ol>${on ? `<button class="btn ghost" data-do="stopplan">${t('stopPlan')}</button>` : ''}`;
    },
    async book(id) {
      if (!(id in BOOK_AT)) return go('bible');
      if (!await need('ar')) return;
      const b = BOOKS[BOOK_AT[id]], n = Bible.chapters(b.i);
      view.innerHTML = head(b[lang()]) + `<div class="chs">${Array.from({ length: n }, (_, i) => `<a href="#read-${id}-${i + 1}">${num(i + 1)}</a>`).join('')}</div>`;
    },
    async read(id, c, v) {
      const mode = Store.get('mode'), ls = mode === 'both' ? ['ar', 'en'] : [mode];
      if (!(id in BOOK_AT)) return go('bible');
      if (!await need('ar', ...ls)) return;
      const b = BOOKS[BOOK_AT[id]], n = Bible.chapters(b.i); c = Math.min(Math.max(+c || 1, 1), n);
      Store.set('last', { b: id, c });
      const hl = Store.get('hl'), fav = Store.get('fav'), notes = Store.get('notes'), total = Bible.chapter('ar', b.i, c).length;
      const one = (l, i) => { const s = Bible.chapter(l, b.i, c)[i]; return `<sup>${inLang(i + 1, l)}</sup>${s && s !== '^' ? esc(s) : `<i class="om">${t(s ? 'joined' : 'omitted')}</i>`}`; };
      const verses = Array.from({ length: total }, (_, i) => {
        const r = `${id}.${c}.${i + 1}`, cls = `v${hl[r] ? ' h' + hl[r] : ''}${fav[r] ? ' fv' : ''}${notes[r] ? ' nt' : ''}`;
        return mode === 'both'
          ? `<div class="${cls}" data-ref="${r}" role="button" tabindex="0"><p class="scr ar" dir="rtl" lang="ar">${one('ar', i)}</p><p class="scr en" dir="ltr" lang="en">${one('en', i)}</p></div>`
          : `<span class="${cls}" data-ref="${r}" role="button" tabindex="0">${one(mode, i)}</span> `;
      }).join('');
      const nav = (d, k) => { const to = c + d >= 1 && c + d <= n ? [id, c + d] : BOOKS[b.i + d] ? [BOOKS[b.i + d].id, d > 0 ? 1 : Bible.chapters(b.i + d)] : null;
        return to ? `<a class="btn ghost" data-nav="${k}" href="#read-${to[0]}-${to[1]}" data-do="replace">${k === 'prev' ? icon('back', 'flip') : ''}<span>${t(k)}</span>${k === 'next' ? icon('go', 'flip') : ''}</a>` : '<span></span>'; };
      const l1 = mode === 'both' ? lang() : mode;
      view.innerHTML = `<header class="top read"><button class="ib" data-do="back" aria-label="${t('back')}">${icon('back', 'flip')}</button><a class="pick" href="#book-${id}"><b>${b[lang()]} ${num(c)}</b></a><button class="ib txt" data-do="size" data-v="-2" aria-label="${t('smaller')}">${lang() === 'ar' ? 'أ' : 'A'}-</button><button class="ib txt" data-do="size" data-v="2" aria-label="${t('larger')}">${lang() === 'ar' ? 'أ' : 'A'}+</button><a class="ib" href="#search" aria-label="${t('searchBible')}">${icon('search')}</a></header>
        <div class="seg" role="group">${['ar', 'both', 'en'].map(m => `<button data-do="mode" data-v="${m}" aria-pressed="${mode === m}">${t(m)}</button>`).join('')}</div>
        <div class="vers">${ls.map(verPick).join('')}</div>
        <article class="chap"><h2 class="${l1}">${b[l1]} <span>${inLang(c, l1)}</span></h2>
        <div class="${mode === 'both' ? 'dual' : `scr flow ${mode}`}" ${mode === 'both' ? '' : `dir="${mode === 'ar' ? 'rtl' : 'ltr'}" lang="${mode}"`}>${verses}</div></article>
        ${planNext(`${id}.${c}`)}
        <div class="pn">${nav(-1, 'prev')}${nav(1, 'next')}</div>`;
      if (v) { const el = $(`[data-ref="${id}.${c}.${+v}"]`); if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); return true; } }
    },
    async search() {
      view.innerHTML = head(t('searchBible'), { end: '' }) + `<form class="sf" role="search">${icon('search')}<input id="bible-query" type="search" enterkeyhint="search" autocomplete="off" aria-label="${t('searchBible')}" value="${esc(S.q || '')}"></form>
        <div class="seg" role="group">${['all', 'ot', 'nt'].map(p => `<button data-do="spart" data-v="${p}" aria-pressed="${(S.sp || 'all') === p}">${t(p)}</button>`).join('')}</div><div id="res"><p class="hint">${t('searchHint')}</p></div>`;
      const inp = $('#bible-query'); let tm;
      inp.addEventListener('input', () => { S.q = inp.value; clearTimeout(tm); tm = setTimeout(runSearch, 300); });
      $('.sf').addEventListener('submit', e => { e.preventDefault(); inp.blur(); clearTimeout(tm); runSearch(); });
      if (S.q) runSearch(); else inp.focus();
    },
    async saved() {
      if (!await need(lang())) return;
      const tab = S.tab || 'fav', data = Store.get(tab), refs = Object.keys(data);
      tab === 'fav' ? refs.sort((a, b) => data[b] - data[a]) : refs.sort((a, b) => { const x = Bible.parse(a), y = Bible.parse(b); return x.b - y.b || x.c - y.c || x.v - y.v; });
      const card = r => tab === 'fav' ? verseCard(r, `<div class="acts"><a href="#learn-${r.replace(/\./g, '-')}">${icon('brain')}<span>${t('practice')}</span></a><button data-do="share" data-ref="${r}">${icon('share')}<span>${t('share')}</span></button><button data-do="unsave" data-ref="${r}">${icon('close')}<span>${t('remove')}</span></button></div>`)
        : tab === 'hl' ? `<div class="hlc h${data[r]}">${verseCard(r)}</div>`
        : verseCard(r, `<p class="mynote">${esc(data[r])}</p><div class="acts"><button data-do="note" data-ref="${r}">${icon('note')}<span>${t('note')}</span></button></div>`);
      view.innerHTML = head(t('saved'), { back: false }) + `<div class="seg" role="group">${[['fav', 'favs'], ['hl', 'hls'], ['notes', 'notes']].map(([k, s]) => `<button data-do="stab" data-v="${k}" aria-pressed="${tab === k}">${t(s)}</button>`).join('')}</div>
        ${refs.length ? refs.map(card).join('') : `<div class="empty">${mosaic(97, 5, 2)}<p>${t({ fav: 'emptyFav', hl: 'emptyHl', notes: 'emptyNote' }[tab])}</p><a class="btn" href="#bible">${t('startReading')}</a></div>`}`;
    },
    async learn(b, c, v) {
      const ref = `${b}.${c}.${v}`; if (!(b in BOOK_AT)) return go('saved');
      if (!await need(lang())) return;
      const words = verseText(ref, lang()).split(' '); if (!words[0]) return go('saved');
      if (S.lref !== ref) { S.lref = ref; S.lvl = 0; S.seed = 5; }
      let r = S.seed; const rank = words.map((_, i) => [(r = (r * 48271 + i) % 2147483647), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
      const hide = new Set(rank.slice(0, Math.ceil(words.length * [0, .3, .6, 1][S.lvl])));
      view.innerHTML = head(t('practice')) + `<p class="hint">${t('practiceHint')}</p><div class="seg" role="group">${[0, 1, 2, 3].map(i => `<button data-do="lvl" data-v="${i}" aria-pressed="${S.lvl === i}">${t('lvl' + i)}</button>`).join('')}</div>
        <article class="learn"><p class="scr ${lang()}">${words.map((w, i) => hide.has(i) ? `<button class="hid" data-do="reveal">${esc(w)}</button>` : `<span>${esc(w)}</span>`).join(' ')}</p><b>${refName(ref)}</b></article>
        ${S.lvl && S.lvl < 3 ? `<button class="btn ghost" data-do="shuffle">${t('again')}</button>` : ''}`;
    },
    async compare(b, c, v) {
      const ref = `${b}.${c}.${v}`; if (!(b in BOOK_AT)) return go('bible');
      const all = [...versionsOf(lang()), ...versionsOf(lang() === 'ar' ? 'en' : 'ar')];
      if (!await need(...all)) return;
      view.innerHTML = head(t('compareTitle')) + `<h2 class="ask">${refName(ref)}</h2>` + all.map(k => {
        const { lang: l, full } = VERSIONS[k], s = verseText(ref, k), btn = (d, i) => `<button data-do="${d}" data-ver="${k}">${icon(i)}<span>${t(i)}</span></button>`;
        return `<article class="vc"><h3>${full || VERSIONS[k][lang()]}</h3><p class="scr ${l}" dir="${l === 'ar' ? 'rtl' : 'ltr'}" lang="${l}">${s ? esc(s) : `<i class="om">${t('omitted')}</i>`}</p>${s ? `<div class="acts">${btn('sharever', 'share')}${btn('copyver', 'copy')}</div>` : ''}</article>`;
      }).join('');
      S.texts = Object.fromEntries(all.map(k => [k, shareText([ref], [k])])); Bible.trim();
    },
    async topic(id) {
      const x = TOPICS.find(x => x.id === id); if (!x) return go('home');
      if (!await need(lang())) return;
      view.innerHTML = head(x[lang()]) + x.refs.map(r => verseCard(r, `<div class="acts">${favBtn(r)}<button data-do="share" data-ref="${r}">${icon('share')}<span>${t('share')}</span></button></div>`)).join('');
    },
    // موضوع كتبه المستخدم
    async word(i) {
      const w = Store.get('words')[+i]; if (!w) return go('home');
      const l = langOf(w), my = token; if (!await need(lang(), l)) return;
      view.innerHTML = head(w) + `<div id="res"><p class="hint">${t('preparing')}</p></div>`;
      const r = await Bible.topic(w, l, p => { if (my === token) $('#res').innerHTML = `<p class="hint">${t('preparing')} ${num(Math.round(p * 100))}%</p>`; });
      if (my !== token) return;
      const n = S.wordRef === w ? S.wordN : 20, k = r.hits.length; S.wordRef = w; S.wordN = n;
      $('#res').innerHTML = (k ? `<p class="hint">${foundText(k)}</p>` + r.hits.slice(0, n).map(x => hit(x, r.words, l, `<div class="acts">${favBtn(x)}<button data-do="share" data-ref="${x}" data-l="${l}">${icon('share')}<span>${t('share')}</span></button></div>`)).join('') + (k > n ? `<button class="btn ghost" data-do="moreword">${t('showMore')}</button>` : '') : `<p class="hint">${t('noTopic')}</p>`)
        + `<p><button class="btn ghost" data-do="delword" data-v="${+i}">${t('removeTopic')}</button></p>`;
    },
    news(...id) {
      if (!id.length) { const [a, ...rest] = sortedNews();
        view.innerHTML = head(t('news'), { back: false }) + (a ? `<a class="lead" href="#news-${esc(a.id)}">${photo(a.image)}<h2>${esc(L(a.title))}</h2><p>${esc(L(a.summary) || L(a.body).slice(0, 140))}</p><time>${date(a.date)}</time></a>` : '') + `<div class="list">${rest.map(newsRow).join('')}</div>`; return; }
      const n = C.news.find(n => n.id === id.join('-')); if (!n) return go('news');
      const others = sortedNews().filter(x => x !== n).slice(0, 3), body = L(n.body);
      view.innerHTML = head(t('news')) + `<article class="art">${photo(n.image)}<h2>${esc(L(n.title))}</h2><time>${date(n.date)}</time>${body ? body.split(/\n+/).map(p => `<p>${esc(p)}</p>`).join('') : `<p>${t('noBody')}</p><p><a class="lnk" href="${esc(C.contact.site)}">${esc(C.contact.site.replace('https://', ''))}</a></p>`}
        <button class="btn ghost" data-do="sharenews" data-id="${esc(n.id)}">${icon('share')}<span>${t('share')}</span></button></article>${others.length ? secHead(t('moreNews')) + `<div class="list">${others.map(newsRow).join('')}</div>` : ''}`;
    },
    shop() {
      const cat = S.cat || 'all', items = C.products.map((p, i) => [p, i]).filter(([p]) => cat === 'all' || p.category === cat);
      view.innerHTML = head(t('shop'), { back: false }) + `<p class="hint">${t('shopIntro')}</p><div class="chips pick">${[{ id: 'all', name: { ar: STR.all[0], en: STR.all[1] } }, ...C.categories].map(c => `<button data-do="cat" data-v="${esc(c.id)}" aria-pressed="${cat === c.id}">${esc(L(c.name))}</button>`).join('')}</div>
        <div class="grid">${items.map(([p, i]) => `<a href="#product-${esc(p.id)}">${cover(p, i)}${p.image ? `<h3>${esc(L(p.title))}</h3>` : ''}${p.price ? `<small>${esc(L(p.price) || p.price)}</small>` : ''}</a>`).join('')}</div>`;
    },
    product(...id) {
      const i = C.products.findIndex(p => p.id === id.join('-')), p = C.products[i]; if (!p) return go('shop');
      view.innerHTML = head(t('shop')) + `<article class="prod"><div class="stage">${cover(p, i)}</div><h2>${esc(L(p.title))}</h2>${p.price ? `<b class="price">${esc(L(p.price) || p.price)}</b>` : ''}<p>${esc(L(p.description))}</p></article>
        <h2 class="ask">${t('askShop')}</h2>${branches()}<p><a class="btn" href="mailto:${esc(C.contact.email)}?subject=${encodeURIComponent(`${t('emailSubject')}: ${L(p.title)}`)}">${icon('mail')}<span>${t('email')}</span></a></p>`;
    },
    projects() { view.innerHTML = head(t('projects')) + `<div class="list lines">${C.projects.map(projRow).join('')}</div>`; },
    project(...id) {
      const p = C.projects.find(p => p.id === id.join('-')); if (!p) return go('projects');
      const blocks = (b, l) => { let o = '', ul = false; for (const [k, x] of b) { if (k === 'li' && !ul) { o += '<ul>'; ul = true; } if (k !== 'li' && ul) { o += '</ul>'; ul = false; }
        if (k === 'li') { const m = x.match(/^(.{3,60}?)\s*:\s*(.+)$/); o += m ? `<li><b>${esc(m[1])}</b> ${esc(m[2])}</li>` : `<li>${esc(x)}</li>`; } else o += k === 'h' ? `<h3>${esc(x.replace(/:$/, ''))}</h3>` : `<p>${esc(x)}</p>`; } return `<div class="body" lang="${l}" dir="${l === 'ar' ? 'rtl' : 'ltr'}">${o}${ul ? '</ul>' : ''}</div>`; };
      view.innerHTML = head(t('projects')) + `<article class="art proj"><div class="ptop"><h2>${esc(L(p.title))}</h2><p>${esc(L(p.summary))}</p></div>${blocks(p.body[lang()] || [], lang())}${lang() === 'en' ? `<details><summary>${t('projectArabic')}</summary>${blocks(p.body.ar, 'ar')}</details>` : ''}<a class="btn" href="#contact">${t('contact')}</a></article>`;
    },
    more() {
      const row = (h, k) => `<a href="#${h}"><b>${t(k)}</b>${icon('go', 'flip')}</a>`;
      view.innerHTML = head(t('more'), { end: '' }) + `<div class="logo"><img src="img/logo.png" alt="${t('appName')} - ${t('inSyria')}"></div><div class="menu">${row('plans', 'plans')}${row('projects', 'projects')}${row('about', 'about')}${row('contact', 'contact')}${row('prefs', 'prefs')}</div>`;
    },
    about() { view.innerHTML = head(t('about')) + `<div class="logo"><img src="img/logo.png" alt=""></div><article class="art"><p>${esc(L(C.about))}</p><a class="btn" href="#projects">${t('projects')}</a></article>`; },
    contact() {
      const c = C.contact;
      view.innerHTML = head(t('contact')) + `<h2 class="ask">${t('branches')}</h2>${branches()}<dl class="info"><dt>${t('hours')}</dt><dd>${esc(L(c.hours))}</dd><dt>${t('mail')}</dt><dd><a class="lnk" href="mailto:${esc(c.email)}">${esc(c.email)}</a></dd><dt>${t('website')}</dt><dd><a class="lnk" href="${esc(c.site)}">${esc(c.site.replace('https://', ''))}</a></dd></dl>`;
    },
    prefs() {
      const seg = (k, vs) => `<div class="seg" role="group">${vs.map(([v, s]) => `<button data-do="pref" data-k="${k}" data-v="${v}" aria-pressed="${Store.get(k) === v}">${s}</button>`).join('')}</div>`;
      view.innerHTML = head(t('prefs'), { end: '' }) + `<h2 class="ask">${t('language')}</h2>${seg('lang', [['ar', 'العربية'], ['en', 'English']])}<h2 class="ask">${t('theme')}</h2>${seg('theme', [['auto', t('auto')], ['light', t('light')], ['dark', t('dark')]])}
        ${['ar', 'en'].map(l => `<h2 class="ask">${t(l + 'Version')}</h2><div class="seg" role="group">${versionsOf(l).map(v => `<button data-do="ver" data-l="${l}" data-v="${v}" aria-pressed="${Bible.version(l) === v}">${VERSIONS[v][lang()]}</button>`).join('')}</div>`).join('')}
        <h2 class="ask">${t('textSize')}</h2><div class="sz"><button class="btn ghost" data-do="size" data-v="-2">${t('smaller')}</button><button class="btn ghost" data-do="size" data-v="2">${t('larger')}</button></div><p class="scr sample ${lang()}">${lang() === 'ar' ? 'سِرَاجٌ لِرِجْلِي كَلَامُكَ وَنُورٌ لِسَبِيلِي.' : 'Your word is a lamp to my feet, and a light for my path.'}</p>
        ${window.BSS?.remind ? `<h2 class="ask">${t('remind')}</h2><div class="seg" role="group">${[[1, 'on'], [0, 'off']].map(([v, k]) => `<button data-do="remind" data-v="${v}" aria-pressed="${Store.get('remind').on === !!v}">${t(k)}</button>`).join('')}</div>${Store.get('remind').on ? `<label class="tm"><span>${t('time')}</span><input id="remind-time" type="time" required value="${Store.get('remind').time}"></label>` : ''}` : ''}
        <h2 class="ask">${t('texts')}</h2>${t('textsBody').map(x => `<p class="hint">${x}</p>`).join('')}`;
    },
  };
  const meter = id => { const all = Plans.days(id).flat(), n = all.filter(Plans.isDone).length; return `<div class="meter" role="progressbar" aria-valuemin="0" aria-valuemax="${all.length}" aria-valuenow="${n}" aria-label="${t('plans')}"><i style="width:${n / all.length * 100}%"></i></div>`; };
  function planCard() {
    const st = Plans.state(), card = (href, a, b, x = '') => `<a class="cont" href="${href}">${icon('plan')}<span><small>${a}</small><b>${b}</b>${x}</span>${icon('go', 'flip')}</a>`;
    if (!st) return card('#plans', t('plans'), t('pickPlan'));
    const p = PLANS.find(p => p.id === st.id), i = Plans.current(), href = `#plan-${p.id}`;
    return i < 0 ? card(href, p[lang()], t('planDone')) : card(href, `${t('todayReading')} · ${t('day')} ${num(i + 1)} ${t('of')} ${num(p.days)}`, Plans.label(Plans.days(p.id)[i], lang(), num), meter(p.id));
  }
  // زر آخر الأصحاح، يظهر فقط إذا كان الأصحاح من قراءة اليوم
  function planNext(ch) {
    if (!Plans.state()) return '';
    const i = Plans.current(), d = i < 0 ? [] : Plans.days(Plans.state().id)[i];
    return d.includes(ch) && !Plans.isDone(ch) ? `<div class="pdone"><button class="btn" data-do="readch" data-ch="${ch}">${icon('check')}<span>${t('markRead')}</span></button></div>` : '';
  }
  function ask(text, yes, act) {
    dlg.innerHTML = `<form method="dialog"><p>${text}</p><div class="sz"><button class="btn" value="no">${t('keep')}</button><button class="btn ghost" value="yes">${yes}</button></div></form>`;
    dlg.returnValue = ''; dlg.onclose = () => { if (dlg.returnValue === 'yes') act(); }; dlg.showModal();
  }
  // أندرويد يطلب إذن الإشعارات ثم يخبرنا بالنتيجة
  function setRemind(on, time) {
    const cur = Store.get('remind'); time = time || cur.time;
    if (!on) { window.BSS.remindOff(); Store.set('remind', { on: false, time }); return redraw(); }
    window.onRemind = ok => { Store.set('remind', { on: ok, time }); toast(t(ok ? 'remindOn' : 'remindDenied')); if (route()[0] === 'prefs') redraw(); };
    const [h, m] = time.split(':').map(Number); window.BSS.remind(h, m, VERSIONS[Bible.version(lang())].file);
  }
  document.addEventListener('submit', e => {
    if (!e.target.matches('.addw')) return;
    e.preventDefault();
    const w = $('#own-topic').value.trim().replace(/\s+/g, ' '), all = Store.get('words'); if (!w) return $('#own-topic').focus();
    const ready = TOPICS.find(x => x.ar === w || x.en.toLowerCase() === w.toLowerCase()); if (ready) return location.assign('#topic-' + ready.id);
    let i = all.indexOf(w); if (i < 0) { i = all.length; if (!Store.set('words', [...all, w])) toast(t('notStored')); }
    location.assign('#word-' + i);
  });
  document.addEventListener('change', e => { if (e.target.dataset.ver) return setVersion(e.target.dataset.ver, e.target.value); if (e.target.id === 'remind-time' && e.target.value) setRemind(true, e.target.value); });
  const projRow = p => `<a class="prow" href="#project-${esc(p.id)}"><div><h3>${esc(L(p.title))}</h3><p>${esc(L(p.summary))}</p></div>${icon('go', 'flip')}</a>`;
  const branches = () => `<div class="menu">${C.contact.branches.map(b => `<a href="tel:${esc(b.phone.replace(/\s/g, ''))}"><b>${esc(L(b.name))}</b><span dir="ltr">${esc(b.phone)}</span>${icon('phone')}</a>`).join('')}</div>`;

  const langOf = q => /[\u0600-\u06FF]/.test(q) ? 'ar' : 'en';
  const foundText = k => lang() === 'ar' ? `عدد النتائج: ${num(k)}` : `${k} result${k === 1 ? '' : 's'}`;
  let searchRun = 0;
  async function runSearch(more) {
    const box = $('#res'), q = (S.q || '').trim(), my = ++searchRun; if (!box) return;
    if (!q) { box.innerHTML = `<p class="hint">${t('searchHint')}</p>`; return; }
    const l = langOf(q);
    try {
      if (!Bible.has('ar') || !Bible.has(l)) { box.innerHTML = `<p class="hint">${t('loading')}</p>`; await Promise.all([Bible.load('ar'), Bible.load(l)]); }
      const ref = Bible.reference(q);
      const r = ref ? { hits: [], words: [] } : await Bible.search(q, { lang: l, part: S.sp || 'all' }, p => { if (my === searchRun) box.innerHTML = `<p class="hint">${t('preparing')} ${num(Math.round(p * 100))}%</p>`; });
      if (my !== searchRun || !box.isConnected) return;
      if (ref) { const id = BOOKS[ref.b].id; box.innerHTML = `<a class="cont" href="#read-${id}-${ref.c}${ref.v ? '-' + ref.v : ''}">${icon('bible')}<span><small>${t('goTo')}</small><b>${BOOKS[ref.b][lang()]} ${num(ref.c)}${ref.v ? ':' + num(ref.v) : ''}</b></span>${icon('go', 'flip')}</a>` + (ref.v ? hit(`${id}.${ref.c}.${ref.v}`, [], l) : ''); return; }
      const n = more === true ? (S.shown += 60) : (S.shown = 60), k = r.hits.length;
      box.innerHTML = k ? `<p class="hint">${foundText(k)}</p>${r.hits.slice(0, n).map(x => hit(x, r.words, l)).join('')}${k > n ? `<button class="btn ghost" data-do="moreres">${t('showMore')}</button>` : ''}` : `<p class="hint">${t('noResults')}</p>`;
    } catch (e) { if (my === searchRun) box.innerHTML = `<p class="hint">${t('loadFail')}</p>`; }
  }
  const hit = (ref, words, l, extra = '') => `<article class="vc"><a href="${readHref(ref)}" data-lang="${l}"><p class="scr ${l}" dir="${l === 'ar' ? 'rtl' : 'ltr'}">${Bible.marks(Bible.verse(l, ref), words).map(([x, on]) => on ? `<mark>${esc(x)}</mark>` : esc(x)).join('')}</p><b>${refName(ref)}</b></a>${extra}</article>`;

  // ---- تحديد الآيات أثناء القراءة ----
  const picked = () => [...document.querySelectorAll('.v.on')].map(e => e.dataset.ref);
  function drawBar() {
    const p = picked(); bar.hidden = !p.length; document.body.classList.toggle('picking', !!p.length); if (!p.length) return;
    const allFav = p.every(r => Store.get('fav')[r]), anyHl = p.some(r => Store.get('hl')[r]);
    const v = p.map(r => Bible.parse(r).v), b = Bible.parse(p[0]);
    bar.innerHTML = `<div class="r1"><b>${BOOKS[b.b][lang()]} ${num(b.c)}:${spans(v, lang())}</b><span class="cols">${[1, 2, 3, 4].map(i => `<button class="dot h${i}" data-do="hl" data-v="${i}" aria-label="${t('colour')} ${num(i)}"></button>`).join('')}${anyHl ? `<button class="dot none" data-do="hl" data-v="0" aria-label="${t('clearHl')}">${icon('close')}</button>` : ''}</span><button class="ib" data-do="unpick" aria-label="${t('close')}">${icon('close')}</button></div>
      <div class="acts"><button data-do="favs" aria-pressed="${allFav}">${icon('saved')}<span>${t(allFav ? 'savedOne' : 'save')}</span></button><button data-do="note" data-ref="${p[0]}">${icon('note')}<span>${t('note')}</span></button><button data-do="copysel">${icon('copy')}<span>${t('copy')}</span></button><button data-do="sharesel">${icon('share')}<span>${t('share')}</span></button>${p.length === 1 ? `<a href="#compare-${p[0].replace(/\./g, '-')}">${icon('compare')}<span>${t('compare')}</span></a>` : ''}</div>`;
  }
  const unpick = () => { document.querySelectorAll('.v.on').forEach(e => { e.classList.remove('on'); e.setAttribute('aria-pressed', 'false'); }); drawBar(); };
  const readLangs = () => Store.get('mode') === 'both' ? ['ar', 'en'] : [Store.get('mode')];
  const verseEl = ref => $(`.v[data-ref="${ref}"]`);
  function noteDialog(ref) {
    const old = Store.get('notes')[ref] || '';
    dlg.innerHTML = `<form method="dialog"><h2>${t('noteFor')} ${refName(ref)}</h2><textarea id="note-text" rows="5" aria-label="${t('note')}" placeholder="${t('notePh')}">${esc(old)}</textarea><div class="sz"><button class="btn" value="save">${t('saveNote')}</button>${old ? `<button class="btn ghost" value="del">${t('deleteNote')}</button>` : `<button class="btn ghost" value="x">${t('close')}</button>`}</div></form>`;
    dlg.returnValue = '';
    dlg.onclose = () => {
      if (!['save', 'del'].includes(dlg.returnValue)) return;
      const v = dlg.returnValue === 'del' ? '' : $('#note-text').value.trim(), ok = Store.put('notes', ref, v);
      toast(t(ok ? (v ? 'noteSaved' : 'removedToast') : 'notStored')); verseEl(ref)?.classList.toggle('nt', !!v);
      route()[0] === 'saved' ? render(true) : unpick();
    };
    dlg.showModal();
  }

  // ---- الأوامر ----
  const redraw = () => render(true);
  const DO = {
    back: () => { depth > 0 ? history.back() : go('home'); }, retry: redraw,
    fav: (e) => { const on = toggleFav(e.dataset.ref); e.setAttribute('aria-pressed', on); $('span', e).textContent = t(on ? 'savedOne' : 'save'); },
    unsave: e => { toggleFav(e.dataset.ref); redraw(); },
    sharever: e => share(S.texts[e.dataset.ver]), copyver: e => copy(S.texts[e.dataset.ver]),
    share: e => share(shareText([e.dataset.ref], [e.dataset.l || lang()])),
    moreword: () => { S.wordN += 40; redraw(); },
    delword: e => { const w = Store.get('words'); Store.set('words', w.filter((_, i) => i !== +e.dataset.v)); toast(t('topicGone')); go('home'); },
    part: e => { S.part = e.dataset.v === '1'; redraw(); }, spart: e => { S.sp = e.dataset.v; redraw(); }, stab: e => { S.tab = e.dataset.v; redraw(); }, cat: e => { S.cat = e.dataset.v; redraw(); },
    ver: e => setVersion(e.dataset.l, e.dataset.v),
    noinstall: () => { Store.set('noInstall', true); redraw(); },
    mode: e => { Store.set('mode', e.dataset.v); redraw(); },
    size: e => { Store.set('size', Math.min(38, Math.max(16, Store.get('size') + +e.dataset.v))); applyLook(); },
    pref: e => { Store.set(e.dataset.k, e.dataset.v); if (e.dataset.k === 'lang') { Store.set('mode', e.dataset.v); if (window.BSS?.remind && Store.get('remind').on) setRemind(true); } applyLook(); redraw(); },
    remind: e => setRemind(e.dataset.v === '1'),
    startplan: e => { const act = () => { if (!Plans.start(e.dataset.v)) toast(t('notStored')); redraw(); }, st = Plans.state(); st && Object.keys(st.done).length && Plans.current() >= 0 ? ask(t('switchAsk'), t('yesStart'), act) : act(); },
    stopplan: () => ask(t('stopAsk'), t('yesStop'), () => { Plans.stop(); redraw(); }),
    tick: e => { Plans.mark(e.dataset.ch, !Plans.isDone(e.dataset.ch)); redraw(); },
    readch: e => {
      const id = Plans.state().id, day = Plans.days(id)[Plans.current()]; Plans.mark(e.dataset.ch, true);
      const nx = day.find(ch => !Plans.isDone(ch));
      if (nx) return go('read-' + nx.replace('.', '-'));
      toast(t(Plans.current() < 0 ? 'planDone' : 'dayDone')); go('plan-' + id);
    },
    replace: (e, ev) => { ev.preventDefault(); location.replace(e.getAttribute('href')); },
    lvl: e => { S.lvl = +e.dataset.v; redraw(); }, shuffle: () => { S.seed = S.seed * 31 % 99991 + 1; redraw(); }, reveal: e => e.classList.toggle('shown'),
    sharenews: e => { const n = C.news.find(n => n.id === e.dataset.id); share(`${L(n.title)}\n${L(n.body)}\n\n${t('appName')} - ${t('inSyria')}`); },
    moreres: () => runSearch(true), unpick, note: e => noteDialog(e.dataset.ref),
    favs: () => { const p = picked(), all = p.every(r => Store.get('fav')[r]); let ok = true; p.forEach((r, i) => { ok = Store.put('fav', r, all ? null : Date.now() + p.length - i); verseEl(r).classList.toggle('fv', !all); }); toast(t(!ok ? 'notStored' : all ? 'removedToast' : 'savedToast')); unpick(); },
    hl: e => { const v = +e.dataset.v; picked().forEach(r => { Store.put('hl', r, v || null); const el = verseEl(r); el.classList.remove('h1', 'h2', 'h3', 'h4'); if (v) el.classList.add('h' + v); }); unpick(); },
    copysel: () => { copy(shareText(picked(), readLangs())); unpick(); }, sharesel: () => { const s = shareText(picked(), readLangs()); unpick(); share(s); },
  };
  document.addEventListener('click', ev => {
    const e = ev.target.closest('[data-do]'); if (e) return DO[e.dataset.do]?.(e, ev);
    const a = ev.target.closest('a[data-lang]'); if (a && Store.get('mode') !== 'both') Store.set('mode', a.dataset.lang);
    const v = ev.target.closest('.v'); if (v) pick(v);
  });
  function pick(v) { v.setAttribute('aria-pressed', v.classList.toggle('on')); drawBar(); }
  document.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches?.('.v')) { ev.preventDefault(); pick(ev.target); } if (ev.key === 'Escape' && !bar.hidden) unpick(); });
  // السحب لليمين أو اليسار بين الأصحاحات، باتجاه تقليب صفحات اللغة المقروءة
  let tx, ty;
  view.addEventListener('touchstart', e => { tx = e.touches.length === 1 ? e.touches[0].clientX : null; ty = e.touches[0].clientY; }, { passive: true });
  view.addEventListener('touchend', e => {
    if (tx == null || route()[0] !== 'read' || !bar.hidden) return;
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) < 90 || Math.abs(dy) > 45) return;
    $(`[data-nav="${(dx > 0) === (Store.get('mode') !== 'en') ? 'next' : 'prev'}"]`)?.click();
  }, { passive: true });

  // ---- التنقل ----
  let token = 0, depth = 0, first = true;
  const scrolls = {};
  const route = () => (location.hash.slice(1) || 'home').split('-');
  const go = h => location.replace('#' + h);
  const TAB_OF = { read: 'bible', compare: 'bible', book: 'bible', search: 'bible', learn: 'saved', product: 'shop', topic: 'home', word: 'home', plans: 'bible', plan: 'bible' };
  let shown = '';
  async function render(keep) {
    const [name, ...args] = route(), scr = typeof S[name] === 'function' ? name : 'home', my = ++token, here = location.hash;
    if (!keep) { if (dlg.open) dlg.close(); }
    const y = keep ? scrollY : 0;
    bar.hidden = true; document.body.classList.remove('picking');
    drawTabs(TABS.includes(scr) ? scr : TAB_OF[scr]);
    document.body.dataset.s = scr;
    const placed = await S[scr](...args);
    if (my !== token) return;
    shown = here;
    if (!placed) scrollTo(0, keep ? y : popping ? scrolls[here] || 0 : 0);
    if (!keep && !first && scr !== 'search') view.focus({ preventScroll: true });
    popping = false; first = false;
  }
  let popping = false;
  addEventListener('scroll', () => { if (shown === location.hash) scrolls[shown] = scrollY; }, { passive: true });
  addEventListener('popstate', () => { popping = scrolls[location.hash] != null; });
  document.addEventListener('click', ev => { const a = ev.target.closest('a[href^="#"]'); if (a) { delete scrolls[a.getAttribute('href')]; if (a.dataset.do !== 'replace' && a.getAttribute('href') !== location.hash) depth++; } }, true);
  addEventListener('hashchange', () => render());
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  applyLook();
  loadContent().then(() => render()).catch(() => { view.innerHTML = `<div class="busy"><p>${t('loadFail')}</p></div>`; });
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && !window.BSS && self === top) {
    navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => r.active.postMessage('fill')).catch(() => {});
    // العامل يرسل هذه الرسالة بعد حفظ كل الملفات
    navigator.serviceWorker.addEventListener('message', e => { if (e.data === 'ready') toast(t('offlineReady')); });
  }
})();
