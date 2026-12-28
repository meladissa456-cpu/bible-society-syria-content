// يجعل نسخة الويب تعمل من دون إنترنت بعد أول فتح. ارفع رقم النسخة مع كل تحديث.
const CACHE = 'bss-7';
// الترجمات الإضافية تُحفظ بعد الأساسيات، حتى لا يفشل التثبيت كله على اتصال ضعيف
const MORE = ['data/nav.json', 'data/en.json', 'data/kjv.json', 'data/bsb.json'];
const FILES = ['.', 'index.html', 'css/app.css', 'js/config.js', 'js/books.js', 'js/i18n.js', 'js/store.js', 'js/bible.js', 'js/plans.js', 'js/app.js',
  'content/content.json', 'data/ar.json', 'manifest.webmanifest',
  'fonts/cairo-arabic-wght-normal.woff2', 'fonts/cairo-latin-wght-normal.woff2', 'fonts/noto-naskh-arabic-arabic-wght-normal.woff2', 'fonts/source-serif-4-latin-wght-normal.woff2', 'fonts/fraunces-latin-wght-normal.woff2',
  'img/mark.png', 'img/mark-white.png', 'img/brand-white.png', 'img/logo.png', 'img/strip.svg', 'img/icon-192.png', 'img/apple-touch-icon.png', 'img/hour.jpg', 'img/readers.jpg', 'img/news-literacy.jpg'];
const fresh = u => new Request(u, { cache: 'no-cache' });
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(fresh))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE && k.startsWith('bss-')) await caches.delete(k);
  await self.clients.claim();
})()));

// يكمل حفظ الترجمات الناقصة. يعمل مع كل فتح للتطبيق إلى أن تكتمل.
let filling;
async function fill() {
  const c = await caches.open(CACHE);
  let added = 0;
  for (const u of MORE) if (!await c.match(u)) { await c.add(fresh(u)); added++; }
  if (added) for (const w of await self.clients.matchAll()) w.postMessage('ready');
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
self.addEventListener('message', e => { if (e.data === 'fill') e.waitUntil(filling = filling || fill().catch(() => {}).then(() => { filling = null; })); });
