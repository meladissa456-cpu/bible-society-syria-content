// لوحة تحكم المنتجات والأخبار. تحفظ في مستودع محتوى على GitHub، والتطبيق يقرأ content.json منه.
{
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const copyOf = x => JSON.parse(JSON.stringify(x));
  const mem = {
    get(k) { try { return JSON.parse(localStorage.getItem('bssadmin.' + k)); } catch (e) { return null; } },
    set(k, v) { try { v == null ? localStorage.removeItem('bssadmin.' + k) : localStorage.setItem('bssadmin.' + k, JSON.stringify(v)); } catch (e) {} },
  };
  const pages = location.hostname.match(/^([\w-]+)\.github\.io$/);
  const DEFAULT_REPO = pages ? `${pages[1]}/${location.pathname.split('/')[1]}` : '';
  const COLORS = { blue: 'أزرق', sky: 'أزرق فاتح', navy: 'كحلي', orange: 'برتقالي' };

  let link = mem.get('link');            // {repo, token}
  let C = null, orig = null, sha = null; // المحتوى الحالي، النسخة المنشورة، رقمها على GitHub
  let tab = 'products', cat = 'all', busy = false;

  // ---- GitHub ----
  const toB64 = s => { const b = new TextEncoder().encode(s); let o = ''; for (let i = 0; i < b.length; i += 8192) o += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(o); };
  const fromB64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
  async function api(path, method = 'GET', body, l = link) {
    let r;
    try { r = await fetch(`https://api.github.com/repos/${l.repo}${path}`, { method, cache: 'no-store', headers: { Authorization: `Bearer ${l.token}`, Accept: 'application/vnd.github+json' }, body: body && JSON.stringify(body) }); }
    catch (e) { throw new Error('ما في اتصال بالإنترنت. تعديلاتك محفوظة هون، جرّب بعد شوي.'); }
    if (r.ok) return r.json();
    throw Object.assign(new Error({ 401: 'رمز الدخول غلط أو خلصت مدته. اعمل رمز جديد.', 403: 'الرمز ما عنده صلاحية الكتابة على المحتوى.', 404: 'ما لقينا المستودع، أو الرمز ما بيوصل إله.' }[r.status] || `صار خطأ من GitHub (${r.status}). جرّب مرة تانية.`), { status: r.status });
  }

  // ---- التحميل ----
  async function load() {
    if (link) {
      const f = await api('/contents/content.json');
      sha = f.sha; orig = JSON.parse(fromB64(f.content));
    } else {
      sha = 'demo'; orig = await fetch(pages ? `https://raw.githubusercontent.com/${DEFAULT_REPO}/HEAD/content.json` : 'content.json').then(r => r.json());
    }
    C = copyOf(orig);
    const d = mem.get('draft');
    if (link && d && d.sha === sha) { C = d.C; toast('رجّعنا تعديلاتك اللي ما انتشرت بعد.'); }
    draw();
  }
  const dirty = () => ['products', 'news'].reduce((n, k) => {
    const a = new Map(orig[k].map(x => [x.id, JSON.stringify(x)])), b = new Map(C[k].map(x => [x.id, JSON.stringify(x)]));
    for (const [id, v] of b) if (a.get(id) !== v) n++;
    for (const id of a.keys()) if (!b.has(id)) n++;
    const kept = l => l.map(x => x.id).filter(id => a.has(id) && b.has(id)).join();
    return n + (kept(orig[k]) !== kept(C[k]) ? 1 : 0);
  }, 0);
  function changed() { if (link) mem.set('draft', dirty() ? { sha, C } : null); draw(); }

  // ---- العرض ----
  const src = s => /^(https:\/\/|img\/|data:image\/)/.test(s || '') ? s : '';
  const pic = x => src(x.image) ? `<img class="pic" src="${esc(src(x.image))}" alt="">` : `<div class="pic ${esc(x.color || '')}"><img src="img/mark-white.png" alt=""></div>`;
  const dateAr = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('ar-SY', { day: 'numeric', month: 'long', year: 'numeric' }); };
  const catName = id => C.categories.find(c => c.id === id)?.name.ar || 'بدون قسم';
  const count = n => n === 1 ? 'تعديل واحد' : n === 2 ? 'تعديلين' : n < 11 ? `${n} تعديلات` : `${n} تعديل`;
  function draw() {
    const shop = tab === 'products';
    for (const t of ['products', 'news']) $('tab-' + t).setAttribute('aria-pressed', t === tab);
    $('add').textContent = shop ? 'إضافة منتج' : 'إضافة خبر';
    $('link-btn').textContent = link ? 'قطع الربط' : 'ربط اللوحة بالتطبيق';
    $('note').hidden = !!link;
    $('note').textContent = 'هي نسخة تجربة: جرّب كل شي براحتك، وما رح يتغير شي بالتطبيق قبل ما تربط اللوحة.';
    $('cats').innerHTML = shop ? [{ id: 'all', name: { ar: 'الكل' } }, ...C.categories].map(c => `<button data-cat="${esc(c.id)}" aria-pressed="${c.id === cat}">${esc(c.name.ar)}</button>`).join('') : '';
    const items = shop ? C.products.filter(p => cat === 'all' || p.category === cat) : [...C.news].sort((a, b) => b.date.localeCompare(a.date));
    $('list').innerHTML = items.map((x, i) => `<li>${pic(x)}<div class="txt"><h2>${esc(x.title.ar)}</h2><p>${shop ? `${esc(catName(x.category))}${x.price ? ` · <em>${esc(x.price.ar || x.price)}</em>` : ' · بدون سعر'}` : esc(dateAr(x.date))}</p></div>
      <div class="acts" data-id="${esc(x.id)}">${shop ? `<button class="mv" data-do="up" aria-label="تقديم ${esc(x.title.ar)}" ${i ? '' : 'disabled'}>↑</button><button class="mv" data-do="down" aria-label="تأخير ${esc(x.title.ar)}" ${i < items.length - 1 ? '' : 'disabled'}>↓</button>` : ''}<button data-do="edit">تعديل</button><button class="del" data-do="del">حذف</button></div></li>`).join('') || `<li class="none">ما في شي هون لسا.</li>`;
    const n = dirty();
    $('save').hidden = !n;
    $('count').textContent = `${count(n)} ما انتشر بعد`;
    $('publish').disabled = $('revert').disabled = busy;
    $('publish').textContent = busy ? 'عم ينتشر…' : 'نشر على التطبيق';
  }
  let timer;
  function toast(m, undo) {
    const e = $('toast'); e.textContent = m; clearTimeout(timer);
    if (undo) { const b = document.createElement('button'); b.type = 'button'; b.id = 'undo'; b.textContent = 'تراجع'; b.onclick = () => { undo(); e.classList.remove('on'); }; e.append(b); }
    e.classList.add('on'); timer = setTimeout(() => e.classList.remove('on'), undo ? 9000 : 5000);
  }

  // ---- نموذج الإضافة والتعديل ----
  let item = null, isNew = false, image = null;
  const field = (id, label, v, o = {}) => `<label class="${o.half ? 'half' : ''}" for="f-${id}">${label}${o.area ? `<textarea id="f-${id}" rows="${o.area}" dir="${o.en ? 'ltr' : 'auto'}">${esc(v)}</textarea>` : `<input id="f-${id}" type="${o.type || 'text'}" value="${esc(v)}" ${o.en ? 'dir="ltr"' : ''} autocomplete="off">`}${o.tip ? `<small>${o.tip}</small>` : ''}</label>`;
  const ends = (ok) => `<div class="end"><button type="submit" class="main">${ok}</button><button type="button" class="line" data-close>إلغاء</button></div>`;
  function openForm(x) {
    const shop = tab === 'products', now = new Date(), p = n => String(n).padStart(2, '0');
    isNew = !x;
    item = x ? copyOf(x) : shop ? { id: '', category: cat === 'all' ? C.categories[0].id : cat, color: 'blue', title: {}, description: {}, price: null, image: null }
      : { id: '', date: `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`, image: null, title: {}, summary: {}, body: {} };
    image = item.image;
    const v = k => item[k] || {};
    $('form').innerHTML = `<h2 id="edit-title">${isNew ? $('add').textContent : 'تعديل: ' + esc(v('title').ar)}</h2>
      ${field('title', shop ? 'اسم المنتج' : 'عنوان الخبر', v('title').ar)}
      ${shop ? `<label class="half" for="f-cat">القسم<select id="f-cat">${C.categories.map(c => `<option value="${esc(c.id)}" ${c.id === item.category ? 'selected' : ''}>${esc(c.name.ar)}</option>`).join('')}</select></label>${field('price', 'السعر', item.price?.ar || item.price || '', { half: 1, tip: 'مثلاً: 50,000 ل.س. إذا تركته فاضي ما بيظهر سعر.' })}`
        : field('date', 'التاريخ', item.date, { half: 1, type: 'date' })}
      <fieldset><legend>الصورة</legend><div class="photo"><div id="f-pic"></div><div><input id="f-file" type="file" accept="image/*" hidden><button type="button" class="line" id="pick">اختيار صورة</button> <button type="button" id="nopic">بدون صورة</button></div></div></fieldset>
      ${shop ? `<fieldset id="sw"><legend>لون الغلاف إذا ما في صورة</legend><div class="sw">${Object.entries(COLORS).map(([k, n]) => `<label><input type="radio" name="color" value="${k}" aria-label="${n}" ${k === item.color ? 'checked' : ''}><span class="c-${k}"></span></label>`).join('')}</div></fieldset>
        ${field('text', 'الوصف', v('description').ar, { area: 3 })}`
        : `${field('sum', 'ملخّص قصير', v('summary').ar, { area: 2, tip: 'بيظهر تحت العنوان بصفحة الأخبار.' })}${field('text', 'نص الخبر', v('body').ar, { area: 7 })}`}
      <p>الإنكليزي اختياري. إذا تركته فاضي بيظهر العربي بالنسخة الإنكليزية.</p>
      ${field('title-en', shop ? 'الاسم بالإنكليزي' : 'العنوان بالإنكليزي', v('title').en, { en: 1 })}
      ${shop ? '' : field('sum-en', 'الملخّص بالإنكليزي', v('summary').en, { en: 1, area: 2 })}
      ${field('text-en', shop ? 'الوصف بالإنكليزي' : 'نص الخبر بالإنكليزي', v(shop ? 'description' : 'body').en, { en: 1, area: shop ? 3 : 5 })}${ends(isNew ? 'إضافة' : 'حفظ')}`;
    drawPic(); $('edit').showModal(); $('edit').scrollTop = 0; $('f-title').focus();
  }
  const drawPic = () => {
    $('f-pic').innerHTML = pic({ image, color: document.querySelector('[name=color]:checked')?.value });
    $('nopic').hidden = !image; if ($('sw')) $('sw').hidden = !!image;
  };
  // تصغير الصورة قبل حفظها حتى يبقى التطبيق سريعاً
  async function shrink(file) {
    const url = URL.createObjectURL(file);
    try {
      const im = new Image(); im.src = url; await im.decode();
      const k = Math.min(1, 1200 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', .82);
    } finally { URL.revokeObjectURL(url); }
  }
  const bad = (id, m) => { const e = $(id); e.setAttribute('aria-invalid', 'true'); if (!e.parentNode.querySelector('.err')) e.insertAdjacentHTML('afterend', `<span class="err">${m}</span>`); e.focus(); };
  document.addEventListener('input', ev => { if (ev.target.getAttribute('aria-invalid')) { ev.target.removeAttribute('aria-invalid'); ev.target.parentNode.querySelector('.err')?.remove(); } });
  $('form').addEventListener('submit', ev => {
    ev.preventDefault();
    const g = id => $('f-' + id)?.value.trim() || '', shop = tab === 'products';
    if (!g('title')) return bad('f-title', shop ? 'اكتب اسم المنتج' : 'اكتب عنوان الخبر');
    if (!shop && !g('date')) return bad('f-date', 'اختار التاريخ');
    const x = item;
    x.title = { ar: g('title'), en: g('title-en') }; x.image = image;
    if (shop) {
      const old = x.price?.ar || x.price || '';
      if (g('price') !== old) x.price = g('price') || null;
      x.category = g('cat'); x.color = document.querySelector('[name=color]:checked').value; x.description = { ar: g('text'), en: g('text-en') };
    } else { x.date = g('date'); x.summary = { ar: g('sum'), en: g('sum-en') }; x.body = { ar: g('text'), en: g('text-en') }; }
    if (isNew) { x.id = (shop ? 'p' : 'n') + Date.now().toString(36); C[tab].unshift(x); if (shop && cat !== 'all') cat = x.category; }
    else C[tab][C[tab].findIndex(y => y.id === x.id)] = x;
    $('edit').close(); changed();
  });
  $('form').addEventListener('click', ev => {
    if (ev.target.id === 'pick') $('f-file').click();
    if (ev.target.id === 'nopic') { image = null; drawPic(); $('pick').focus(); }
  });
  $('form').addEventListener('change', async ev => {
    if (ev.target.name === 'color') drawPic();
    if (ev.target.id !== 'f-file' || !ev.target.files[0]) return;
    const who = item;
    try { const d = await shrink(ev.target.files[0]); if (item === who && $('edit').open) { image = d; drawPic(); } } catch (e) { toast('ما قدرنا نفتح هالصورة. جرّب صورة JPG أو PNG.'); }
  });
  for (const d of [$('edit'), $('link')]) d.addEventListener('click', ev => { if (ev.target.closest('[data-close]')) d.close(); });

  // ---- النشر ----
  async function publish() {
    if (!link) return openLink();
    busy = true; draw();
    try {
      const out = copyOf(C);
      const now = await api('/contents/content.json');
      if (now.sha !== sha) throw Object.assign(new Error(), { status: 409 });
      for (const k of ['products', 'news']) for (const x of out[k]) if (x.image?.startsWith('data:')) {
        const name = `img/${x.id}-${Date.now().toString(36)}.jpg`;
        await api(`/contents/${name}`, 'PUT', { message: `صورة: ${x.title.ar}`, content: x.image.split(',')[1] });
        x.image = `https://raw.githubusercontent.com/${link.repo}/HEAD/${name}`;
        C[k].find(y => y.id === x.id).image = x.image; mem.set('draft', { sha, C });
      }
      const r = await api('/contents/content.json', 'PUT', { message: 'تحديث المنتجات والأخبار من لوحة التحكم', sha, content: toB64(JSON.stringify(out, null, 1) + '\n') });
      sha = r.content.sha; orig = out; C = copyOf(out); mem.set('draft', null);
      toast('انتشرت التعديلات. بتظهر بالتطبيق خلال كم دقيقة.');
    } catch (e) {
      toast(e.status === 409 || e.status === 422 ? 'حدا تاني نشر تعديلات قبلك. حدّث الصفحة وعيد تعديلاتك فوق النسخة الجديدة.' : e.message);
    }
    busy = false; draw();
  }

  // ---- الربط ----
  function openLink() {
    if (!pages && location.hostname !== 'localhost') return toast('هي معاينة بس. الربط بيصير من اللوحة الحقيقية لما نركّبها.');
    $('link-form').innerHTML = `<h2 id="link-title">ربط اللوحة بالتطبيق</h2>
      <p>بتعمل هالخطوة مرة وحدة على كل جهاز. الرمز متل كلمة السر: بيضل محفوظ بهالمتصفح بس، فلا تبعته لحدا ولا تستعمله على جهاز مشترك.</p>
      ${field('repo', 'مستودع المحتوى', DEFAULT_REPO, { en: 1 })}${field('token', 'رمز الدخول من GitHub', '', { en: 1, type: 'password' })}
      <p>الرمز بتعمله من <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">صفحة الرموز على GitHub</a>: اختار مستودع المحتوى بس، وعطيه صلاحية Contents: Read and write.</p>${ends('ربط')}`;
    $('link').showModal();
  }
  $('link-form').addEventListener('submit', async ev => {
    ev.preventDefault();
    const l = { repo: $('f-repo').value.trim().replace(/^https:\/\/github\.com\//, '').replace(/\/$/, ''), token: $('f-token').value.trim() };
    if (!/^[\w.-]+\/[\w.-]+$/.test(l.repo)) return bad('f-repo', 'الشكل: الحساب/المستودع');
    if (!l.token) return bad('f-token', 'الصق الرمز هون');
    const b = $('link-form').querySelector('.main'); b.disabled = true;
    try {
      const r = await api('', 'GET', undefined, l);
      if (!r.permissions?.push) throw new Error('هالحساب ما عنده صلاحية الكتابة على المستودع.');
      await api('/contents/content.json', 'GET', undefined, l);
      link = l; mem.set('link', l); $('link').close(); await load(); toast('انربطت اللوحة. هلّق فيك تعدّل وتنشر.');
    } catch (e) { b.disabled = false; $('link-form').querySelectorAll('.err').forEach(x => x.remove()); bad('f-token', esc(e.message)); }
  });

  // ---- الأزرار ----
  document.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b || !C || busy) return;
    if (b.dataset.tab) { tab = b.dataset.tab; draw(); }
    if (b.dataset.cat) { cat = b.dataset.cat; draw(); }
    if (b.id === 'add') openForm();
    if (b.id === 'publish') publish();
    if (b.id === 'revert') { const was = C; C = copyOf(orig); changed(); toast('رجعت متل آخر نسخة منشورة.', () => { C = was; changed(); }); }
    if (b.id === 'link-btn') {
      if (!link) return openLink();
      if (dirty()) return toast('عندك تعديلات ما انتشرت. انشرها أو ألغيها قبل قطع الربط.');
      link = null; mem.set('link', null); mem.set('draft', null); start();
    }
    const id = b.closest('.acts')?.dataset.id; if (!id) return;
    const l = C[tab], i = l.findIndex(x => x.id === id), k = b.dataset.do, name = tab;
    if (k === 'edit') openForm(l[i]);
    if (k === 'del') { const [x] = l.splice(i, 1); changed(); toast(`انحذف «${x.title.ar}».`, () => { C[name].splice(i, 0, x); changed(); }); }
    if (k === 'up' || k === 'down') {
      const seen = l.filter(p => cat === 'all' || p.category === cat), other = seen[seen.findIndex(x => x.id === id) + (k === 'up' ? -1 : 1)];
      const j = l.indexOf(other); [l[i], l[j]] = [l[j], l[i]]; changed();
      const again = document.querySelector(`[data-id="${CSS.escape(id)}"] [data-do=${k}]`); (again?.disabled ? again.parentNode.querySelector('.mv:not(:disabled)') : again)?.focus();
    }
  });
  addEventListener('beforeunload', ev => { if (busy) ev.preventDefault(); });

  const start = () => load().catch(e => {
    if (link && e.status === 401) { link = null; mem.set('link', null); toast(e.message); return start(); }
    $('list').innerHTML = `<li class="none">${esc(e.message || 'ما قدرنا نحمّل المحتوى. حدّث الصفحة.')}</li>`;
  });
  start();
}
