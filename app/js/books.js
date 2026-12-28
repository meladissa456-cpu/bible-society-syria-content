// أسفار الكتاب المقدّس: الرمز، الاسم العربي، الاسم الإنكليزي، أسماء مختصرة تُقبل في البحث
const BOOKS = `GEN|التكوين|Genesis|تك gen
EXO|الخروج|Exodus|خر ex exo
LEV|اللاويين|Leviticus|لا lev
NUM|العدد|Numbers|عد num
DEU|التثنية|Deuteronomy|تث deut deu
JOS|يشوع|Joshua|يش josh jos
JDG|القضاة|Judges|قض judg jdg
RUT|راعوث|Ruth|را rut
1SA|صموئيل الأول|1 Samuel|1صم 1sam 1sa
2SA|صموئيل الثاني|2 Samuel|2صم 2sam 2sa
1KI|الملوك الأول|1 Kings|1مل 1kgs 1ki
2KI|الملوك الثاني|2 Kings|2مل 2kgs 2ki
1CH|أخبار الأيام الأول|1 Chronicles|1أخ 1chr 1ch
2CH|أخبار الأيام الثاني|2 Chronicles|2أخ 2chr 2ch
EZR|عزرا|Ezra|عز ezr
NEH|نحميا|Nehemiah|نح neh
EST|أستير|Esther|أس est
JOB|أيوب|Job|أي job
PSA|المزامير|Psalms|مز مزمور المزمور ps psa psalm
PRO|الأمثال|Proverbs|أم prov pro
ECC|الجامعة|Ecclesiastes|جا eccl ecc
SNG|نشيد الأنشاد|Song of Songs|نش song sng
ISA|إشعياء|Isaiah|إش اشعيا isa
JER|إرميا|Jeremiah|إر jer
LAM|مراثي إرميا|Lamentations|مرا lam
EZK|حزقيال|Ezekiel|حز ezek ezk
DAN|دانيال|Daniel|دا dan
HOS|هوشع|Hosea|هو hos
JOL|يوئيل|Joel|يوء joel
AMO|عاموس|Amos|عا amos
OBA|عوبديا|Obadiah|عو obad
JON|يونان|Jonah|يون jonah jon
MIC|ميخا|Micah|مي mic
NAM|ناحوم|Nahum|نا nah
HAB|حبقوق|Habakkuk|حب hab
ZEP|صفنيا|Zephaniah|صف zeph
HAG|حجي|Haggai|حج hag
ZEC|زكريا|Zechariah|زك zech
MAL|ملاخي|Malachi|ملا mal
MAT|متى|Matthew|مت matt mat mt
MRK|مرقس|Mark|مر mk mrk
LUK|لوقا|Luke|لو lk luk
JHN|يوحنا|John|يو jn jhn
ACT|أعمال الرسل|Acts|أع أعمال act
ROM|رومية|Romans|رو rom
1CO|كورنثوس الأولى|1 Corinthians|1كو 1cor 1co
2CO|كورنثوس الثانية|2 Corinthians|2كو 2cor 2co
GAL|غلاطية|Galatians|غل gal
EPH|أفسس|Ephesians|أف eph
PHP|فيلبي|Philippians|في phil php
COL|كولوسي|Colossians|كو col
1TH|تسالونيكي الأولى|1 Thessalonians|1تس 1thess 1th
2TH|تسالونيكي الثانية|2 Thessalonians|2تس 2thess 2th
1TI|تيموثاوس الأولى|1 Timothy|1تي 1tim 1ti
2TI|تيموثاوس الثانية|2 Timothy|2تي 2tim 2ti
TIT|تيطس|Titus|تي titus tit
PHM|فليمون|Philemon|فل phlm phm
HEB|العبرانيين|Hebrews|عب heb
JAS|يعقوب|James|يع jas
1PE|بطرس الأولى|1 Peter|1بط 1pet 1pe
2PE|بطرس الثانية|2 Peter|2بط 2pet 2pe
1JN|يوحنا الأولى|1 John|1يو 1jn 1john
2JN|يوحنا الثانية|2 John|2يو 2jn 2john
3JN|يوحنا الثالثة|3 John|3يو 3jn 3john
JUD|يهوذا|Jude|يه jude
REV|الرؤيا|Revelation|رؤ رؤيا rev`.split('\n').map((l, i) => {
  const [id, ar, en, alt] = l.split('|');
  return { id, i, ar, en, alt: alt.split(' ') };
});
const NT = 39; // أول سفر من العهد الجديد
const BOOK_AT = Object.fromEntries(BOOKS.map(b => [b.id, b.i]));

// آيات حسب الموضوع، ومنها تُختار «آية اليوم»
const TOPICS = [
  ['hope', 'رجاء', 'Hope', 'JER.29.11 ROM.15.13 LAM.3.22 ROM.8.28 ISA.40.31 HEB.11.1 PSA.42.11'],
  ['peace', 'سلام', 'Peace', 'JHN.14.27 PHP.4.7 ISA.26.3 JHN.16.33 MAT.5.9 PSA.4.8 COL.3.15'],
  ['comfort', 'تعزية', 'Comfort', 'PSA.23.4 MAT.11.28 2CO.1.4 PSA.34.18 MAT.5.4 REV.21.4 PSA.147.3'],
  ['strength', 'قوة', 'Strength', 'PHP.4.13 ISA.41.10 JOS.1.9 PSA.46.1 2TI.1.7 PSA.27.1 EPH.6.10'],
  ['love', 'محبة', 'Love', 'JHN.3.16 1JN.4.19 1CO.13.4 ROM.5.8 JHN.15.13 1JN.4.8 COL.3.14'],
  ['forgiveness', 'غفران', 'Forgiveness', '1JN.1.9 PSA.103.12 EPH.4.32 COL.3.13 ISA.1.18 MAT.6.14 PSA.51.10'],
  ['trust', 'اتكال', 'Trust', 'PRO.3.5 PSA.37.5 PSA.32.8 JAS.1.5 MAT.6.33 PSA.55.22 1PE.5.7'],
  ['word', 'كلمة الله', 'God’s Word', 'PSA.119.105 2TI.3.16 HEB.4.12 MAT.4.4 JOS.1.8 ISA.40.8 PSA.1.2'],
].map(([id, ar, en, refs]) => ({ id, ar, en, refs: refs.split(' ') }));
// ترتيب آيات اليوم: آية من كل موضوع بالدور. إشعار أندرويد يستعمل نفس الترتيب عبر data/daily.json
const DAILY = TOPICS[0].refs.flatMap((_, i) => TOPICS.map(x => x.refs[i]));

// خطط القراءة: من سفر إلى سفر، وعدد الأيام
const PLANS = [
  ['gospels', 'الأناجيل الأربعة', 'The four Gospels', 'MAT', 'JHN', 30],
  ['wisdom', 'المزامير والأمثال', 'Psalms and Proverbs', 'PSA', 'PRO', 60],
  ['nt', 'العهد الجديد', 'The New Testament', 'MAT', 'REV', 90],
  ['bible', 'الكتاب المقدّس في سنة', 'The Bible in a year', 'GEN', 'REV', 365],
].map(([id, ar, en, from, to, days]) => ({ id, ar, en, from, to, days }));

// الترجمات. لإضافة ترجمة: ملف data/<file>.json بنفس الترقيم، وسطر هنا. أول ترجمة لكل لغة هي الأساسية.
const VERSIONS = {
  vd: { lang: 'ar', file: 'ar', ar: 'فاندايك', en: 'Van Dyck' },
  nav: { lang: 'ar', file: 'nav', ar: 'كتاب الحياة', en: 'Ketab El Hayat' },
  web: { lang: 'en', file: 'en', ar: 'WEB', en: 'WEB', full: 'World English Bible' },
  kjv: { lang: 'en', file: 'kjv', ar: 'KJV', en: 'KJV', full: 'King James Version' },
  bsb: { lang: 'en', file: 'bsb', ar: 'BSB', en: 'BSB', full: 'Berean Standard Bible' },
};
const versionsOf = lang => Object.keys(VERSIONS).filter(k => VERSIONS[k].lang === lang);
