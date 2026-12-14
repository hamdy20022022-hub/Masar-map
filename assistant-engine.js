/* مسار — عقل المساعد الذكي (المرحلة 1)
   يفهم أسئلة الزوار بالعربية (واللهجة اليمنية) والإنجليزية، ويجيب من بيانات الموقع نفسها فقط
   (window.MASAR_DATA: المحافظات والوجهات والمقالات). لا يتصل بأي خدمة خارجية ولا يخترع معلومات:
   إن لم تكن المعلومة موجودة في بيانات الموقع يقول ذلك ويحيل الزائر إلى خرائط Google أو إلى التواصل معكم.
   الواجهة (الروبوت العائم ونافذة الدردشة) في assistant.js و assistant.css. */
(function (root) {
  'use strict';

  /* ───────── تطبيع النص العربي ───────── */
  const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  const latinDigits = (s) => String(s).replace(/[٠-٩]/g, (c) => AR_DIGITS.indexOf(c));
  const norm = (s) => latinDigits(String(s == null ? '' : s)).toLowerCase()
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  const PLURALS = { مطاعم: 'مطعم', فنادق: 'فندق', شواطي: 'شاطي', جبال: 'جبل', اوديه: 'وادي', وديان: 'وادي', حدائق: 'حديقه', قلاع: 'قلعه', متاحف: 'متحف', اسواق: 'سوق', جزر: 'جزيره', قصور: 'قصر', مساجد: 'مسجد', شلالات: 'شلال', محميات: 'محميه', ينابيع: 'ينبوع', متنزهات: 'متنزه', منتزهات: 'منتزه', سواحل: 'ساحل', حصون: 'حصن', اثار: 'اثر', نزل: 'نزل' };
  const stem = (t) => { const x = t.length > 3 ? t.replace(/^(وال|بال|فال|كال|لل|ال)/, '') : t; return PLURALS[x] || x; };
  const prep = (s) => norm(s).split(' ').map(stem).join(' ');
  const uniq = (a) => Array.from(new Set(a));

  function lev1(a, b) {
    if (a === b) return true;
    const la = a.length, lb = b.length;
    if (Math.abs(la - lb) > 1) return false;
    let i = 0, j = 0, edits = 0;
    while (i < la && j < lb) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++edits > 1) return false;
      if (la > lb) i++; else if (lb > la) j++; else { i++; j++; }
    }
    return edits + (la - i) + (lb - j) <= 1;
  }
  const near = (q, t) => q === t || (Math.min(q.length, t.length) >= 4 && Math.max(q.length, t.length) >= 5 && lev1(q, t));

  /* تحليل سؤال الزائر: tokens مع صيغ مجرّدة من (ال، وال، بال ...) */
  function analyze(text) {
    const n = norm(text);
    const raw = n ? n.split(' ') : [];
    const base = raw.map(stem);
    const flat = [];
    raw.forEach((t) => {
      flat.push(stem(t));
      if (t.length >= 4 && /^[وبلف]/.test(t)) { const s = stem(t.slice(1)); if (s.length >= 3) flat.push(s); }
    });
    return { n, raw, base, flat: uniq(flat), ns: ' ' + base.join(' ') + ' ' };
  }

  /* مطابقة نمط: '=كلمة' تطابق تامة، 'عبارة من كلمتين' تُطابق بداية الكلمات، وكلمة واحدة تُطابق بدايتها */
  function matchPat(a, p) {
    if (p.charAt(0) === '=') return a.flat.indexOf(prep(p.slice(1))) >= 0;
    const q = prep(p);
    if (q.indexOf(' ') >= 0) return a.ns.indexOf(' ' + q) >= 0;
    return a.flat.some((t) => t.startsWith(q));
  }
  const anyPat = (a, list) => list.some((p) => matchPat(a, p));

  /* ───────── القواميس ───────── */
  const CAT_KW = {
    restaurant: ['مطعم', 'مطاعم', 'اكل', 'ماكول', 'طعام', 'مندي', 'سلته', 'مظبي', 'فحسه', 'عشاء', 'غداء', 'فطور', 'مقهي', 'كافيه', 'وجبه', 'جوعان', 'جائع', 'restaurant', 'food', 'eat', 'cafe', 'dinner', 'lunch'],
    hotel: ['فندق', 'فنادق', 'نزل', 'سكن', 'اقامه', 'انام', 'ننام', 'ابيت', 'نبيت', 'استراحه', 'شقق', 'منتجع', 'hotel', 'stay', 'sleep', 'accommodation', 'resort', 'lodging'],
    beach: ['شاطئ', 'شواطئ', 'بحر', 'سباحه', 'غوص', 'ساحل', 'سواحل', 'beach', 'sea', 'swim', 'dive', 'coast'],
    mountain: ['جبل', 'جبال', 'قمه', 'قمم', 'تسلق', 'مرتفعات', 'mountain', 'hike', 'hiking', 'peak'],
    valley: ['وادي', 'اوديه', 'وديان', 'valley'],
    island: ['جزيره', 'جزر', 'island'],
    museum: ['متحف', 'متاحف', 'museum'],
    market: ['سوق', 'اسواق', 'تسوق', 'هدايا', 'market', 'souq', 'shopping'],
    historic: ['تاريخ', 'اثر', 'اثار', 'اثري', 'قلعه', 'قلاع', 'حصن', 'حصون', 'معبد', 'قصر', 'قصور', 'مسجد', 'جامع', 'تراث', 'قديم', '=سد', 'historic', 'history', 'castle', 'fort', 'heritage', 'ancient', 'temple', 'mosque'],
    nature: ['طبيع', 'شلال', 'محميه', 'ينبوع', 'ينابيع', 'غابه', 'مدرجات', 'nature', 'waterfall', 'reserve', 'spring'],
    garden: ['حديقه', 'حدائق', 'متنزه', 'منتزه', 'متنزهات', 'منتزهات', 'garden', 'park'],
    leisure: ['ترفيه', 'ملاهي', 'العاب', 'تنزه', 'نزهه', 'كورنيش', 'تسليه', 'leisure', 'entertainment', 'corniche'],
    desert: ['صحراء', 'صحاري', 'كثبان', 'تخييم', 'مخيم', 'desert', 'camp', 'dunes'],
  };
  const GOV_EXTRA = {
    'amanat-al-asimah': ['الامانه', 'امانه العاصمه', 'العاصمه', 'capital'],
    hadramawt: ['سيئون', 'تريم', 'المكلا', 'حضرمي'],
    aden: ['كريتر', 'التواهي', 'خور مكسر'],
    'al-mahrah': ['الغيضه'],
    shabwah: ['عتق'],
    socotra: ['حديبو', 'سقطره'],
  };
  const INTENT = {
    greet: ['سلام', 'مرحبا', 'مرحبتين', 'اهلا', 'هلا', 'صباح الخير', 'مساء الخير', '=هاي', '=hi', '=hey', '=hello', '=salam'],
    thanks: ['شكر', 'مشكور', 'يعطيك', 'تسلم', 'يسلمو', 'thanks', 'thank'],
    bye: ['مع السلامه', '=باي', 'وداعا', '=bye'],
    help: ['ساعدني', 'مساعده', 'ماذا تستطيع', 'ايش تقدر', 'وش تقدر', 'ايش تعمل', 'ماذا تفعل', 'كيف استخدم', 'من انت', 'مين انت', 'انت مين', 'what can you', '=help', 'who are you'],
    contact: ['تواصل', 'اتواصل', 'نتواصل', 'اتصل', 'رقم', 'واتس', 'ايميل', 'بريد', 'هاتف', 'تلفون', 'جوال', 'contact', 'phone', 'whatsapp', 'email', '=call'],
    where: ['وين', 'فين', 'موقع', 'عنوان', 'اتجاه', 'كيف اوصل', 'كيف اروح', 'كيف اذهب', 'كيف نوصل', 'طريق', 'اوصل', 'خريطه', 'location', 'where', 'direction', '=map', 'how to get', 'route', 'address'],
    bestTime: ['افضل وقت', 'احسن وقت', 'انسب وقت', 'وقت مناسب', 'اي وقت', 'متي', 'موسم', 'اي شهر', 'طقس', '=جو', 'مناخ', 'best time', 'when', 'season', 'weather'],
    hours: ['دوام', 'ساعات', 'مفتوح', 'يفتح', 'تفتح', 'يغلق', 'مواعيد', 'اوقات', 'open', 'hours', 'opening', 'closing'],
    fee: ['رسوم', 'تذكره', 'تذاكر', 'دخول', 'سعر', 'اسعار', 'تكلف', 'تكاليف', 'مجاني', 'مجانا', 'fee', 'price', 'ticket', 'cost', 'free', 'admission', 'entry'],
    nearby: ['قريب', 'حول', 'بجانب', 'بجوار', 'نفس المنطقه', 'nearby', '=near', 'around', 'close to'],
    trip: ['رحله', 'رحلات', 'خطه', 'خطط', 'برنامج', 'جدول', 'اقترح', 'اقتراح', 'نزور', 'ازور', 'itinerary', 'plan', 'trip', 'weekend'],
    stats: ['كم وجهه', 'كم مكان', 'كم محافظه', 'عدد الاماكن', 'عدد الوجهات', 'كم عندكم', 'how many'],
    visitors: ['زوار', 'زاير', 'visitors'],
    recommend: ['افضل', 'احسن', 'اجمل', 'انصح', 'ارشح', 'رشح', 'اشهر', 'ابرز', 'مميز', 'top', 'best', 'recommend', 'popular', 'famous'],
    details: ['تفاصيل', 'اخبرني', 'معلومات', 'حدثني', 'قولي', 'عرفني', 'ما هو', 'ما هي', 'وصف', 'tell me', 'about', 'info', 'details', 'describe'],
    more: ['المزيد', 'مزيد', 'كمان', 'اكثر', 'غيرها', 'more', 'next'],
    tips: ['نصائح', 'نصيحه', 'ارشادات', 'دليل المسافر', 'قبل السفر', 'tips', 'guide', 'before travel'],
  };
  const STOP = new Set(('في من الي علي عن هل ما ماذا ايش وش شو اي ايه كم كيف وين فين لو يا انا اشتي ابغي ابي اريد عايز لي لنا عندكم عندك عندنا هو هي هذا هذه هاذا ذلك و او ان مع بعد قبل لا نعم ممكن اعطني قل قولي اخبرني عرفني تفاصيل معلومات اماكن مكان وجهه وجهات سياحيه سياحه سياحي يمن موقع ' +
    'the a an of in is are what where about tell me to how do i you can there any some for and or with').split(' ').map(prep));

  const GREET_WORDS = new Set(('سلام عليكم ورحمه الله وبركاته مرحبا مرحبتين اهلا هلا بك بكم وسهلا صباح مساء الخير النور كيفك كيف حالك اخبارك شكرا شكر جزيلا يعطيك العافيه مشكور تسلم هاي هاى hi hello hey salam thanks thank you').split(' ').map(prep));
  const PLACEHOLDER = /(يرجي|تحقق|افتح|غير متوفر|لا يوجد)/;
  const real = (v) => { if (v == null) return false; const s = String(v).trim(); return !!s && !PLACEHOLDER.test(norm(s)); };
  const clip = (s, n) => {
    s = String(s || '').trim();
    if (s.length <= n) return s;
    const cut = s.slice(0, n);
    const i = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('،'), cut.lastIndexOf(' '));
    return cut.slice(0, i > n * 0.5 ? i : n).replace(/[\s،,.]+$/, '') + '…';
  };
  const hasXY = (d) => d && d.lat !== '' && d.lat != null && d.lng !== '' && d.lng != null && Number.isFinite(+d.lat) && Number.isFinite(+d.lng);
  const km = (a, b) => {
    const R = 6371, rad = Math.PI / 180;
    const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(x));
  };

  /* ───────── فهرس البيانات (يُعاد بناؤه تلقائيًا إذا تغيّرت الوجهات، مثلًا بعد مزامنة Supabase) ───────── */
  let IDX = null;
  function index(D) {
    const dests = D.destinations || [];
    const sig = dests.length + '|' + (dests[0] && dests[0].id) + '|' + (dests[dests.length - 1] && dests[dests.length - 1].id) + '|' + (D.governorates || []).length;
    if (IDX && IDX.sig === sig && IDX.D === D) return IDX;
    const N = Math.max(dests.length, 2);
    const dfAr = new Map(), dfEn = new Map(), dfTx = new Map();
    const bump = (m, arr) => arr.forEach((t) => m.set(t, (m.get(t) || 0) + 1));
    const items = dests.map((d, i) => {
      const tokAr = uniq(norm(d.ar).split(' ').filter(Boolean).map(stem).filter((t) => !STOP.has(t)));
      const tokEn = uniq(norm(d.en).split(' ').filter((t) => t.length > 1 && /^[a-z0-9]+$/.test(t)));
      const tx = uniq(norm([d.ar, d.en, d.descAr, d.longAr, d.descEn].join(' ')).split(' ').filter((t) => t.length > 2).map(stem).filter((t) => !STOP.has(t)));
      bump(dfAr, tokAr); bump(dfEn, tokEn); bump(dfTx, tx);
      return { d, i, tokAr, tokEn, tx, txSet: new Set(tx), nameSet: new Set(tokAr.concat(tokEn)) };
    });
    const govs = (D.governorates || []).map((g) => {
      const enNoApos = String(g.en || '').replace(/['’`]/g, '');
      const al = [g.ar, g.en, enNoApos, g.capitalAr].concat(GOV_EXTRA[g.slug] || []).filter(Boolean).map(prep).filter(Boolean);
      return { g, aliases: uniq(al) };
    });
    const govTok = new Set();
    govs.forEach((x) => x.aliases.forEach((al) => al.split(' ').forEach((t) => govTok.add(t))));
    const genCache = new Map();
    const isGeneric = function isGeneric(t) {
      if (genCache.has(t)) return genCache.get(t);
      let r = govTok.has(t);
      if (!r && t.length >= 5 && /^[وبلف]/.test(t)) r = isGeneric(stem(t.slice(1)));
      if (!r) r = Object.keys(CAT_KW).some((c) => CAT_KW[c].some((k) => { const q = prep(k.charAt(0) === '=' ? k.slice(1) : k); return k.charAt(0) === '=' ? t === q : (q.length > 2 ? t.startsWith(q) : t === q); }));
      genCache.set(t, r); return r;
    };
    IDX = { sig, D, N, items, dfAr, dfEn, dfTx, govs, isGeneric, byId: new Map(items.map((it) => [String(it.d.id), it])) };
    return IDX;
  }
  const w = (df, t, N) => Math.log(N / (df.get(t) || 1));

  /* ───────── البحث عن وجهة بالاسم ───────── */
  function findDest(a, X) {
    const cands = [];
    const intentWords = [];
    Object.keys(INTENT).forEach((k) => INTENT[k].forEach((p) => { if (p.charAt(0) !== '=' && p.indexOf(' ') < 0) { const q = prep(p); if (q.length >= 3) intentWords.push(q); } }));
    const q0 = a.flat.filter((t) => !STOP.has(t));
    // المطابقة التقريبية (أخطاء الإملاء) لا تُطبَّق على كلمات النوايا ولا على أسماء المحافظات والفئات
    const qFuzzy = q0.filter((t) => !X.isGeneric(t) && !intentWords.some((p) => t.startsWith(p)));
    for (const it of X.items) {
      let best = null;
      [[it.tokAr, X.dfAr], [it.tokEn, X.dfEn]].forEach(([toks, df]) => {
        if (!toks.length) return;
        let m = 0, tot = 0, maxW = 0;
        toks.forEach((t) => {
          const wt = w(df, t, X.N); tot += wt;
          if (q0.indexOf(t) >= 0 || qFuzzy.some((q) => near(q, t))) { m += wt; if (!X.isGeneric(t) && wt > maxW) maxW = wt; }
        });
        if (!m) return;
        const cov = tot ? m / tot : 0;
        const phrase = a.ns.indexOf(' ' + toks.join(' ') + ' ') >= 0;
        const ok = (maxW >= 3.5 && m >= 3 && (cov >= 0.5 || m >= 5)) || (cov >= 0.99 && m >= 3 && phrase);
        if (!ok) return;
        const score = cov * 10 + m;
        if (!best || score > best.score) best = { it, cov, m, score };
      });
      if (best) cands.push(best);
    }
    cands.sort((x, y) => y.score - x.score);
    // دمج المكرر (نفس الاسم والمحافظة)
    const seen = new Set();
    return cands.filter((c) => { const k = norm(c.it.d.ar) + '|' + c.it.d.gov; if (seen.has(k)) return false; seen.add(k); return true; });
  }

  function findGovs(a, X) {
    const out = [];
    X.govs.forEach(({ g, aliases }) => {
      const hit = aliases.some((al) => (al.indexOf(' ') >= 0 ? a.ns.indexOf(' ' + al + ' ') >= 0 : a.flat.indexOf(al) >= 0));
      if (hit) out.push(g.slug);
    });
    // «صنعاء» وحدها تعني المدينة (الأمانة) والمحافظة معًا؛ «محافظة صنعاء» تعني المحافظة فقط
    if (out.indexOf('sanaa') >= 0 || out.indexOf('amanat-al-asimah') >= 0) {
      const wantsGov = a.ns.indexOf(' محافظه صنعاء') >= 0 || a.ns.indexOf(' governorate sana') >= 0;
      const wantsCity = a.ns.indexOf(' مدينه صنعاء') >= 0 || a.ns.indexOf(' امانه') >= 0 || a.ns.indexOf(' العاصمه') >= 0 || a.ns.indexOf(' عاصمه') >= 0;
      const set = new Set(out);
      if (wantsGov && !wantsCity) { set.delete('amanat-al-asimah'); set.add('sanaa'); }
      else if (!wantsGov && set.has('sanaa')) { set.add('amanat-al-asimah'); }
      return Array.from(set);
    }
    return out;
  }

  function findCats(a, exclude) {
    if (exclude && exclude.size) {
      const flat = a.flat.filter((t) => !exclude.has(t));
      a = Object.assign({}, a, { flat, ns: ' ' + a.base.filter((t) => !exclude.has(t)).join(' ') + ' ' });
    }
    return Object.keys(CAT_KW).filter((c) => anyPat(a, CAT_KW[c]));
  }

  function parseDays(a) {
    const m = a.n.match(/(\d+)\s*(?:ايام|يوم|day)/);
    if (m) return Math.min(5, Math.max(1, +m[1]));
    const f = a.flat;
    if (f.some((t) => t === 'يومين' || t === 'يومان')) return 2;
    if (f.some((t) => t.startsWith('ثلاث'))) return 3;
    if (f.some((t) => t.startsWith('اربع'))) return 4;
    if (f.some((t) => t.startsWith('خمس') || t === 'اسبوع')) return 5;
    if (a.ns.indexOf(' نهايه اسبوع') >= 0 || f.indexOf('weekend') >= 0) return 2;
    if (f.some((t) => t === 'يوم' || t === 'يوما' || t === 'day')) return 1;
    return 0;
  }

  /* ───────── الإجابة ───────── */
  function answer(text, ctx) {
    ctx = ctx || {};
    const D = root.MASAR_DATA;
    const latinOnly = /[a-z]/i.test(String(text)) && !/[\u0600-\u06FF]/.test(String(text));
    const L = ctx.lang === 'en' || latinOnly ? 'en' : 'ar';
    const tt = (ar, en) => (L === 'en' ? en : ar);
    if (!D || !D.destinations) return { blocks: [{ t: 'p', parts: [tt('البيانات غير جاهزة بعد، جرّب بعد لحظات.', 'Data is not ready yet — please try again in a moment.')] }], chips: [], ctx: {} };
    const X = index(D);
    const a = analyze(text);

    /* مساعدات العرض */
    const govOf = (d) => (D.govBySlug ? D.govBySlug(d.gov) : null) || { ar: '', en: '', slug: d.gov };
    const govName = (g) => (L === 'en' ? (g.en || g.ar) : g.ar);
    const nameOf = (d) => (L === 'en' ? (d.en || d.ar) : d.ar);
    const catObj = (id) => (D.categories || []).find((c) => c.id === id) || { id, ar: id, en: id, titleAr: id, titleEn: id };
    const catShort = (id) => { const c = catObj(id); return L === 'en' ? c.en : c.ar; };
    const catTitle = (id) => { const c = catObj(id); return L === 'en' ? (c.titleEn || c.en) : (c.titleAr || c.ar); };
    const route = (id) => '#/destinations/' + encodeURIComponent(id);
    const placeQ = (d) => d.gq || (hasXY(d) ? '' : (d.ar + ' ' + (govOf(d).ar || '') + ' اليمن'));
    const gdir = (d) => 'https://www.google.com/maps/dir/?api=1&destination=' + (placeQ(d) ? encodeURIComponent(placeQ(d)) : d.lat + ',' + d.lng);
    const gplace = (d) => 'https://www.google.com/maps/search/?api=1&query=' + (placeQ(d) ? encodeURIComponent(placeQ(d)) : d.lat + ',' + d.lng);
    const imgOf = (d) => { const g = Array.isArray(d.gallery) ? d.gallery.filter(Boolean) : []; return g[0] || d.image || ''; };
    const hasImg = (d) => !!imgOf(d);
    const quality = (d) => (+d.rating > 0 ? +d.rating * 2 : 0) + (hasImg(d) ? 1.5 : 0) + (real(d.hours) ? 1 : 0) + (real(d.bestTime) ? 0.5 : 0) + (String(d.longAr || '').length > 120 ? 0.5 : 0) + (real(d.visitors) ? 0.5 : 0);
    const byQuality = (arr) => arr.map((d, i) => ({ d, i })).sort((x, y) => quality(y.d) - quality(x.d) || x.i - y.i).map((x) => x.d);
    const clean = (t) => String(t || '').split(/(?<=[.؟!])\s+/).filter((x) => !/يرجى/.test(x)).join(' ').trim();
    const desc = (d, n) => clip(clean(L === 'en' ? (d.descEn || d.longAr || d.descAr) : (d.longAr || d.descAr)) || clean(d.descAr), n || 420);
    const card = (d, meta) => ({ id: d.id, name: nameOf(d), sub: [govName(govOf(d)), catShort(d.category)].filter(Boolean).join(' · '), img: imgOf(d), href: route(d.id), dir: gdir(d), meta: meta || '' });
    const P = (...parts) => ({ t: 'p', parts });
    const chip = (label, q) => ({ label, q });
    const destChips = (d) => {
      const n = nameOf(d);
      return [
        chip(tt('كيف أصل؟', 'How do I get there?'), tt('كيف أصل إلى ', 'How do I get to ') + n),
        chip(tt('أفضل وقت للزيارة', 'Best time to visit'), tt('أفضل وقت لزيارة ', 'Best time to visit ') + n),
        chip(tt('أماكن قريبة', 'Nearby places'), tt('أماكن قريبة من ', 'Places near ') + n),
        chip(tt('فنادق قريبة', 'Nearby hotels'), tt('فنادق قريبة من ', 'Hotels near ') + n),
      ];
    };
    const defaultChips = () => [
      chip(tt('أبرز الوجهات', 'Top destinations'), tt('أبرز الوجهات', 'Top destinations')),
      chip(tt('مطاعم', 'Restaurants'), tt('مطاعم', 'Restaurants')),
      chip(tt('شواطئ', 'Beaches'), tt('شواطئ', 'Beaches')),
      chip(tt('خطة رحلة', 'Plan a trip'), tt('اقترح لي خطة رحلة', 'Suggest a trip plan')),
      chip(tt('تواصل معنا', 'Contact us'), tt('تواصل معنا', 'Contact us')),
    ];
    const placesWord = (n) => (L === 'en' ? n + (n === 1 ? ' place' : ' places') : n === 1 ? 'مكان واحد' : n === 2 ? 'مكانان' : n <= 10 ? n + ' أماكن' : n + ' مكانًا');
    const daysWord = (n) => (L === 'en' ? n + (n === 1 ? ' day' : ' days') : n === 1 ? 'يوم واحد' : n === 2 ? 'يومين' : n + ' أيام');
    const mapsNote = tt('للتأكد من أوقات العمل وحالة الطريق افتح المكان على خرائط Google قبل الزيارة.', 'Check opening hours and road conditions on Google Maps before you go.');

    const out = (blocks, chips, upd) => ({ blocks, chips: chips || defaultChips(), ctx: upd || {} });

    /* ── الحقائق الموثّقة فقط ── */
    function facts(d) {
      const f = [];
      if (+d.rating > 0) f.push([tt('التقييم', 'Rating'), d.rating + ' / 5' + (d.reviews ? ' (' + d.reviews + ')' : '')]);
      if (real(d.hours)) f.push([tt('أوقات الزيارة', 'Hours'), d.hours]);
      if (real(d.fee)) f.push([tt('الرسوم', 'Fee'), d.fee]);
      if (real(d.bestTime)) f.push([tt('أفضل وقت', 'Best time'), d.bestTime]);
      if (real(d.access)) f.push([tt('الوصول', 'Access'), d.access]);
      if (real(d.stay)) f.push([tt('الإقامة القريبة', 'Nearby stay'), d.stay]);
      if (real(d.address) && String(clean(d.longAr || d.descAr)).indexOf(d.address) < 0) f.push([tt('العنوان', 'Address'), d.address]);
      if (real(d.phone)) f.push([tt('للتواصل', 'Phone'), d.phone]);
      if (real(d.visitors)) f.push([tt('عدد الزوار (تقدير)', 'Visitors (estimate)'), d.visitors]);
      return f;
    }
    const destActions = (d) => ({
      t: 'actions',
      items: [
        { label: tt('فتح صفحة المكان', 'Open page'), href: route(d.id), kind: 'primary' },
        { label: tt('اتجاهات Google', 'Directions'), href: gdir(d), ext: true },
        { label: tt('على الخريطة', 'View on map'), href: gplace(d), ext: true },
      ],
    });
    const upd = (d, extra) => Object.assign({ focusId: d.id, lastGov: d.gov }, extra || {});

    /* ── إجابات الوجهة الواحدة ── */
    function destDetails(d) {
      const g = govOf(d);
      const ul = facts(d).filter((x) => x[0] !== (tt('التقييم', 'Rating')) || true).map((x) => [{ b: x[0] + ': ' }, x[1]]);
      const blocks = [
        { t: 'cards', items: [card(d)] },
        P(desc(d, 460)),
      ];
      if (ul.length) blocks.push({ t: 'ul', items: ul });
      if (!real(d.hours)) blocks.push({ t: 'note', text: mapsNote });
      blocks.push(destActions(d));
      return out(blocks, destChips(d), upd(d));
    }
    function destWhere(d) {
      const g = govOf(d);
      const parts = [{ b: nameOf(d) }, tt(' في ', ' is in '), govName(g) || tt('اليمن', 'Yemen'), '.'];
      const blocks = [P(...parts)];
      if (real(d.address)) blocks.push(P(tt('العنوان: ', 'Address: '), d.address));
      if (hasXY(d)) blocks.push({ t: 'note', text: tt('الإحداثيات تقريبية؛ افتح الاتجاهات للوصول إلى المكان الصحيح.', 'Coordinates are approximate — open directions to reach the exact spot.') });
      if (real(d.access)) blocks.push(P({ b: tt('الوصول: ', 'Access: ') }, d.access));
      blocks.push(destActions(d));
      return out(blocks, destChips(d), upd(d));
    }
    function destField(d, key, labelAr, labelEn, extraNote) {
      const val = d[key];
      const name = nameOf(d);
      const blocks = [];
      if (real(val)) blocks.push(P({ b: name }, ' — ' + tt(labelAr, labelEn) + ': ', val));
      else {
        blocks.push(P(tt('ما عندي معلومة مؤكدة عن ' + labelAr + ' في ', 'I don’t have confirmed information on ' + labelEn.toLowerCase() + ' for '), { b: name }, '.'));
        if (extraNote) blocks.push(P(extraNote));
        blocks.push({ t: 'note', text: mapsNote });
      }
      blocks.push(destActions(d));
      return out(blocks, destChips(d), upd(d));
    }
    function tipsArticle() {
      const art = (D.articles || []).find((x) => x.slug === 'traveler-guide');
      if (!art) return null;
      return art;
    }
    function destBestTime(d) {
      if (real(d.bestTime)) return destField(d, 'bestTime', 'أفضل وقت للزيارة', 'Best time');
      const art = tipsArticle();
      const generic = art && art.body && art.body.find((s) => /اكتوبر|أكتوبر/.test(s));
      return destField(d, 'bestTime', 'أفضل وقت للزيارة', 'Best time', generic ? tt('بشكل عام يقول دليل المسافر في مسار: «' + generic.replace(/[.]$/, '') + '».', 'In general, Masar’s traveler guide says: “' + generic + '”') : '');
    }
    function destVisitors(d) {
      const name = nameOf(d);
      const blocks = [];
      if (real(d.visitors)) blocks.push(P({ b: name }, tt(' — عدد الزوار التقريبي: ', ' — estimated visitors: '), d.visitors, tt(' (تقدير وليس إحصائية رسمية).', ' (an estimate, not an official figure).')));
      else blocks.push(P(tt('ما عندي إحصائية مؤكدة لعدد زوار ', 'I don’t have a confirmed visitor count for '), { b: name }, '.'));
      blocks.push(destActions(d));
      return out(blocks, destChips(d), upd(d));
    }
    function destContact(d) {
      const blocks = [];
      if (real(d.phone)) {
        blocks.push(P({ b: nameOf(d) }, tt(' — للتواصل: ', ' — phone: '), { b: d.phone }));
        blocks.push({ t: 'actions', items: [{ label: tt('اتصال', 'Call'), href: 'tel:' + String(d.phone).replace(/[^\d+]/g, ''), kind: 'primary', ext: true }, { label: tt('اتجاهات Google', 'Directions'), href: gdir(d), ext: true }] });
        return out(blocks, destChips(d), upd(d));
      }
      return null;
    }
    function destNearby(d, cats) {
      const pool = X.items.map((it) => it.d).filter((x) => x.id !== d.id && (!cats.length || cats.indexOf(x.category) >= 0));
      let list, label;
      if (hasXY(d)) {
        list = pool.filter(hasXY).map((x) => ({ x, k: km(d, x) })).filter((r) => r.k <= 60).sort((p, q) => p.k - q.k).slice(0, 5);
        label = list.map((r) => ({ d: r.x, meta: '≈ ' + Math.max(1, Math.round(r.k)) + tt(' كم', ' km') }));
      }
      if (!label || !label.length) {
        list = byQuality(pool.filter((x) => x.gov === d.gov)).slice(0, 5);
        label = list.map((x) => ({ d: x, meta: '' }));
      }
      const catTxt = cats.length ? ' (' + cats.map(catTitle).join(tt(' و', ' & ')) + ')' : '';
      if (!label.length) {
        return out([P(tt('ما وجدت أماكن مسجّلة قريبة من ', 'I found no registered places near '), { b: nameOf(d) }, catTxt + tt(' في بيانات مسار حاليًا.', ' in Masar’s data yet.')), destActions(d)], destChips(d), upd(d));
      }
      return out([
        P(tt('أماكن قريبة من ', 'Places near '), { b: nameOf(d) }, catTxt, tt(' (المسافات تقريبية):', ' (distances are approximate):')),
        { t: 'cards', items: label.map((r) => card(r.d, r.meta)) },
      ], destChips(d), upd(d));
    }

    /* ── قوائم الفئات والمحافظات ── */
    function listAnswer(govs, cats, intent) {
      let pool = X.items.map((it) => it.d);
      if (govs.length) pool = pool.filter((d) => govs.indexOf(d.gov) >= 0);
      if (cats.length) pool = pool.filter((d) => cats.indexOf(d.category) >= 0);
      pool = byQuality(pool);
      const hints = a.flat.filter((t) => t.length >= 4 && !STOP.has(t) && !GREET_WORDS.has(t) && !X.govs.some((x) => x.aliases.indexOf(t) >= 0));
      if (hints.length) {
        const sc = (d) => { const it = X.byId.get(String(d.id)); return it ? hints.reduce((n, h) => n + (it.nameSet.has(h) ? 4 : it.txSet.has(h) ? 2 : 0), 0) : 0; };
        pool = pool.map((d, i) => ({ d, i, s: sc(d) })).sort((p, q) => q.s - p.s || p.i - q.i).map((x) => x.d);
      }
      const gNames = govs.map((s) => { const g = D.govBySlug && D.govBySlug(s); return g ? govName(g) : s; });
      const where = gNames.length ? tt(' في ', ' in ') + gNames.join(tt(' و', ' & ')) : '';
      const what = cats.length ? cats.map(catTitle).join(tt(' و', ' & ')) : tt('الوجهات', 'Destinations');
      const first = govs.length === 1 && D.govBySlug ? D.govBySlug(govs[0]) : null;
      const upd2 = { lastGov: govs[0] || ctx.lastGov, lastList: pool.map((d) => d.id), lastOffset: 5 };
      const chips = [];
      if (pool.length > 5) chips.push(chip(tt('عرض المزيد', 'Show more'), tt('المزيد', 'more')));
      if (govs.length === 1) chips.push(chip(tt('خطة رحلة', 'Plan a trip'), tt('خطة رحلة في ', 'Trip plan in ') + gNames[0]));
      if (govs.length === 1 && !cats.length) {
        chips.push(chip(tt('مطاعم', 'Restaurants'), tt('مطاعم في ', 'Restaurants in ') + gNames[0]));
        chips.push(chip(tt('فنادق', 'Hotels'), tt('فنادق في ', 'Hotels in ') + gNames[0]));
      }
      if (!pool.length) {
        const blocks = [P(tt('لا توجد أماكن مسجّلة ضمن «', 'No places are registered under “'), { b: what }, tt('»', '”'), where, tt(' في مسار حتى الآن.', ' on Masar yet.'))];
        if (govs.length === 1) {
          const other = byQuality(X.items.map((it) => it.d).filter((d) => d.gov === govs[0])).slice(0, 3);
          if (other.length) { blocks.push(P(tt('لكن هذه أماكن أخرى في نفس المحافظة:', 'But here are other places in the same governorate:'))); blocks.push({ t: 'cards', items: other.map((d) => card(d)) }); }
        }
        blocks.push(P(tt('تعرف مكانًا جميلًا؟ راسلنا لنضيفه للموقع.', 'Know a great place? Message us and we’ll add it.')));
        return out(blocks, defaultChips(), { lastGov: govs[0] });
      }
      const blocks = [];
      if (first && !cats.length && (L === 'en' ? first.descEn : first.descAr)) blocks.push(P({ b: govName(first) }, ' — ', L === 'en' ? first.descEn : first.descAr));
      blocks.push(P({ b: what + where }, tt(': وجدت ', ': found '), placesWord(pool.length), pool.length > 5 ? tt(' — هذه أبرز 5:', ' — here are the top 5:') : ':'));
      blocks.push({ t: 'cards', items: pool.slice(0, 5).map((d) => card(d)) });
      let href = '';
      if (govs.length === 1 && cats.length === 1) href = '#/category/' + cats[0] + '?gov=' + govs[0];
      else if (govs.length === 1 && !cats.length) href = '#/governorates/' + govs[0];
      else if (!govs.length && cats.length === 1) href = '#/category/' + cats[0];
      if (href) blocks.push({ t: 'actions', items: [{ label: tt('عرض الكل في الموقع', 'See all on the site'), href, kind: 'primary' }] });
      return out(blocks, chips.length ? chips : defaultChips(), upd2);
    }

    /* ── خطة رحلة ── */
    function tripPlan(govs, daysAsked) {
      const days = daysAsked || 2;
      const gslug = govs[0];
      const g = D.govBySlug && D.govBySlug(gslug);
      const allIn = X.items.map((it) => it.d).filter((d) => govs.indexOf(d.gov) >= 0);
      const sights = byQuality(allIn.filter((d) => d.category !== 'hotel' && d.category !== 'restaurant'));
      if (!sights.length) return out([P(tt('ما عندي أماكن كافية لبناء خطة في هذه المحافظة بعد.', 'I don’t have enough places yet to build a plan there.'))], defaultChips(), { lastGov: gslug });
      const perDay = 3;
      const used = new Set();
      const plan = [];
      for (let day = 0; day < days; day++) {
        const seed = sights.find((d) => !used.has(d.id));
        if (!seed) break;
        used.add(seed.id);
        const stops = [seed];
        const rest = sights.filter((d) => !used.has(d.id));
        const ordered = hasXY(seed) ? rest.filter(hasXY).map((d) => ({ d, k: km(seed, d) })).filter((r) => r.k <= 60).sort((p, q) => p.k - q.k).map((r) => r.d) : [];
        const fill = ordered.concat(rest.filter((d) => ordered.indexOf(d) < 0));
        for (const d of fill) { if (stops.length >= perDay) break; used.add(d.id); stops.push(d); }
        plan.push(stops);
      }
      const gn = g ? govName(g) : '';
      const blocks = [P(tt('خطة مقترحة', 'Suggested plan'), gn ? tt(' في ', ' in ') + gn : '', tt(' لمدة ', ' for '), { b: daysWord(plan.length) }, ':')];
      plan.forEach((stops, i) => {
        blocks.push(P({ b: tt('اليوم ', 'Day ') + (i + 1) }));
        blocks.push({ t: 'ul', items: stops.map((d) => [{ link: { id: d.id, label: nameOf(d) } }, ' — ' + catShort(d.category)]) });
      });
      const hot = byQuality(allIn.filter((d) => d.category === 'hotel')).slice(0, 2);
      const eat = byQuality(allIn.filter((d) => d.category === 'restaurant')).slice(0, 2);
      if (hot.length) blocks.push(P({ b: tt('للإقامة: ', 'Stay: ') }, ...hot.flatMap((d, i) => (i ? ['، ', { link: { id: d.id, label: nameOf(d) } }] : [{ link: { id: d.id, label: nameOf(d) } }]))));
      if (eat.length) blocks.push(P({ b: tt('للأكل: ', 'Eat: ') }, ...eat.flatMap((d, i) => (i ? ['، ', { link: { id: d.id, label: nameOf(d) } }] : [{ link: { id: d.id, label: nameOf(d) } }]))));
      blocks.push({ t: 'note', text: tt('هذه خطة مقترحة من أماكن موقع مسار. تأكد من حالة الطريق والأوضاع الأمنية قبل التحرك.', 'A suggested plan built from places on Masar. Check road and security conditions before you travel.') });
      const dayHint = daysAsked ? '' : tt('اخترت يومين تلقائيًا؛ قل لي إن أردت عددًا آخر من الأيام. ', 'I picked 2 days by default — tell me if you want a different length. ');
      if (dayHint) blocks.splice(1, 0, { t: 'note', text: dayHint });
      return out(blocks, [chip(tt('خطة ٣ أيام', '3-day plan'), tt('خطة رحلة ٣ أيام في ', '3 day trip plan in ') + gn), chip(tt('مطاعم', 'Restaurants'), tt('مطاعم في ', 'Restaurants in ') + gn), chip(tt('فنادق', 'Hotels'), tt('فنادق في ', 'Hotels in ') + gn)], { lastGov: gslug });
    }

    /* ── ردود عامة ── */
    function contactAnswer() {
      const c = D.contact || {};
      return out([
        P(tt('يسعدنا تواصلك معنا:', 'We’d love to hear from you:')),
        { t: 'actions', items: [
          c.whatsapp ? { label: tt('واتساب', 'WhatsApp'), href: 'https://wa.me/' + c.whatsapp, ext: true, kind: 'primary' } : null,
          c.phone ? { label: tt('اتصال ', 'Call ') + (c.phoneDisplay || c.phone), href: 'tel:' + c.phone, ext: true } : null,
          c.email ? { label: c.email, href: 'mailto:' + c.email, ext: true } : null,
          { label: tt('صفحة تواصل معنا', 'Contact page'), href: '#/contact' },
        ].filter(Boolean) },
      ], defaultChips());
    }
    function statsAnswer() {
      const n = X.items.length;
      const byGov = {};
      X.items.forEach((it) => { byGov[it.d.gov] = (byGov[it.d.gov] || 0) + 1; });
      const top = Object.keys(byGov).sort((p, q) => byGov[q] - byGov[p]).slice(0, 3).map((s) => { const g = D.govBySlug && D.govBySlug(s); return (g ? govName(g) : s) + ' (' + byGov[s] + ')'; });
      return out([
        P(tt('المسجّل في مسار حاليًا: ', 'Currently on Masar: '), { b: String(n) }, tt(' وجهة موزّعة على ', ' places across '), { b: String(Object.keys(byGov).length) }, tt(' محافظة.', ' governorates.')),
        P(tt('الأكثر وجهات: ', 'Most places: '), top.join(tt('، ', ', '))),
      ], defaultChips());
    }
    function govBestTime(slug) {
      const g = D.govBySlug && D.govBySlug(slug);
      if (!g) return null;
      const groups = {};
      X.items.forEach((it) => { if (it.d.gov === slug && real(it.d.bestTime)) (groups[it.d.bestTime] = groups[it.d.bestTime] || []).push(it.d); });
      const keys = Object.keys(groups);
      const art = tipsArticle();
      const generic = art && art.body && art.body.find((x) => /اكتوبر|أكتوبر/.test(x));
      const blocks = [];
      if (keys.length) {
        blocks.push(P(tt('حسب بيانات أماكن ', 'According to places in '), { b: govName(g) }, tt(' في مسار:', ' on Masar:')));
        blocks.push({ t: 'ul', items: keys.map((k) => [{ b: k + ': ' }, groups[k].slice(0, 3).map(nameOf).join(tt('، ', ', '))]) });
      } else {
        blocks.push(P(tt('ما عندي أوقات زيارة مؤكدة لأماكن ', 'I have no confirmed visit seasons for places in '), { b: govName(g) }, tt(' بعد.', ' yet.')));
      }
      if (generic) blocks.push(P(tt('وبشكل عام يقول دليل المسافر: «' + generic.replace(/[.]$/, '') + '».', 'In general, the traveler guide says: “' + generic + '”')));
      blocks.push({ t: 'actions', items: [{ label: tt('أماكن ' + govName(g), 'Places in ' + govName(g)), href: '#/governorates/' + slug, kind: 'primary' }] });
      return out(blocks, [chip(tt('خطة رحلة', 'Plan a trip'), tt('خطة رحلة في ', 'Trip plan in ') + govName(g))], { lastGov: slug });
    }
    function articleAnswer() {
      const art = tipsArticle();
      if (!art) return null;
      return out([
        P({ b: art.title }),
        { t: 'ul', items: art.body.map((s) => [s]) },
        { t: 'actions', items: [{ label: tt('اقرأ الدليل كاملًا', 'Read the full guide'), href: '#/discover/' + art.slug, kind: 'primary' }] },
      ], defaultChips());
    }
    function greetAnswer() {
      return out([P(tt('أهلًا بك في مسار! 🌿 أنا مرشدك السياحي، اسألني عن أي وجهة أو محافظة في اليمن: تفاصيل المكان، كيف تصل إليه، أفضل وقت للزيارة، أو اطلب خطة رحلة.', 'Welcome to Masar! 🌿 I’m your travel guide — ask me about any place or governorate in Yemen: details, how to get there, best time to visit, or ask for a trip plan.'))]);
    }
    function helpAnswer() {
      return out([
        P(tt('أقدر أساعدك في:', 'I can help with:')),
        { t: 'ul', items: [
          [tt('تفاصيل أي وجهة (وصف، أوقات، رسوم، أفضل وقت)', 'Details of any place (description, hours, fees, best time)')],
          [tt('الأماكن حسب المحافظة أو النوع: مطاعم، شواطئ، فنادق، حدائق…', 'Places by governorate or type: restaurants, beaches, hotels, parks…')],
          [tt('الاتجاهات والمواقع على خرائط Google', 'Directions and locations on Google Maps')],
          [tt('الأماكن القريبة من وجهة معيّنة', 'Places near a given destination')],
          [tt('خطة رحلة لعدد أيام تحدده', 'A trip plan for the number of days you choose')],
        ] },
        P(tt('أجيب من بيانات مسار فقط، وإن لم أجد المعلومة أخبرك بذلك.', 'I answer only from Masar’s data, and I’ll tell you when I don’t know.')),
      ]);
    }
    function askWhich(intentLabel) {
      const pool = byQuality(X.items.map((it) => it.d)).slice(0, 4);
      return out([P(tt('أي مكان تقصد؟ اكتب اسمه أو اختر من هنا:', 'Which place do you mean? Type its name or pick one:')), { t: 'cards', items: pool.map((d) => card(d)) }], defaultChips());
    }
    function ambiguous(cs) {
      return out([P(tt('وجدت أكثر من مكان بهذا الاسم، أيّها تقصد؟', 'I found more than one match — which do you mean?')), { t: 'cards', items: cs.map((c) => card(c.it.d)) }],
        cs.map((c) => chip(nameOf(c.it.d), nameOf(c.it.d) + ' ' + govName(govOf(c.it.d)))));
    }
    function keywordFallback() {
      const q = a.flat.filter((t) => t.length > 2 && !STOP.has(t));
      if (!q.length) return null;
      const scored = X.items.map((it) => {
        let s = 0;
        q.forEach((t) => { if (it.txSet.has(t)) s += w(X.dfTx, t, X.N) * (it.nameSet.has(t) ? 3 : 1); });
        return { it, s };
      }).filter((r) => r.s >= 4).sort((p, q2) => q2.s - p.s).slice(0, 4);
      return scored.length ? scored.map((r) => r.it.d) : null;
    }
    function unknown() {
      const found = keywordFallback();
      if (found) return out([P(tt('هذه أقرب النتائج لسؤالك:', 'Here are the closest matches:')), { t: 'cards', items: found.map((d) => card(d)) }], defaultChips());
      const fallback = out([
        P(tt('ما فهمت سؤالك تمامًا 🤔 جرّب مثلًا:', 'I didn’t quite get that 🤔 Try something like:')),
        { t: 'ul', items: [[tt('«مطاعم في ذمار»', '“Restaurants in Dhamar”')], [tt('«أخبرني عن شبام»', '“Tell me about Shibam”')], [tt('«خطة رحلة يومين في إب»', '“2-day trip plan in Ibb”')]] },
        P(tt('أو راسلنا وسنساعدك:', 'Or message us and we’ll help:')),
        { t: 'actions', items: [{ label: tt('واتساب', 'WhatsApp'), href: 'https://wa.me/' + ((D.contact || {}).whatsapp || ''), ext: true, kind: 'primary' }] },
      ], defaultChips());
      // يسمح للواجهة بطلب مساعدة الذكاء الاصطناعي فقط عندما لا يجد المحرك المحلي إجابة.
      fallback.aiFallback = true;
      return fallback;
    }

    /* ───── قرار المسار ───── */
    const entities = { dests: [], govs: [], cats: [] };
    const fillerOnly = a.flat.length > 0 && a.flat.every((t) => GREET_WORDS.has(t) || STOP.has(t));
    entities.govs = findGovs(a, X);
    entities.cats = findCats(a);
    const cands = fillerOnly && !entities.govs.length && !entities.cats.length ? [] : findDest(a, X);
    const I = {};
    Object.keys(INTENT).forEach((k) => { I[k] = anyPat(a, INTENT[k]); });
    const days = parseDays(a);
    const isShort = a.raw.length <= 4;
    const noEntity = !cands.length && !entities.govs.length && !entities.cats.length;

    if (!a.n) return out([P(tt('اكتب سؤالك وسأجيبك 🙂', 'Type your question and I’ll answer 🙂'))]);
    if (fillerOnly && noEntity && !I.help) {
      if (I.thanks) return out([P(tt('العفو! أنا في خدمتك دائمًا 🌿', 'You’re welcome! 🌿'))]);
      if (I.bye) return out([P(tt('مع السلامة! نتمنى لك رحلة سعيدة في اليمن 🌿', 'Goodbye! Have a lovely trip to Yemen 🌿'))]);
      return greetAnswer();
    }
    if (noEntity && isShort) {
      if (I.thanks) return out([P(tt('العفو! أنا في خدمتك دائمًا 🌿', 'You’re welcome! 🌿'))]);
      if (I.bye) return out([P(tt('مع السلامة! نتمنى لك رحلة سعيدة في اليمن 🌿', 'Goodbye! Have a lovely trip to Yemen 🌿'))]);
      if (I.help) return helpAnswer();
      if (I.greet) return greetAnswer();
    }

    // الأسئلة المعرفية العامة لا ينبغي تفسيرها كطلب لاختيار وجهة سياحية.
    // مثال: «ما هي السياحة؟» أو «لا أريد السفر، أريد معرفة فوائد السياحة».
    const generalKnowledgeQuestion = /(?:ما هو|ما هي|ما معنى|ما المقصود|عرف لي|اشرح|فسر|لماذا|كيف يمكن|فوائد|فائدة|اهمية|أهمية|تعريف|ما الفرق|what is|why|explain|benefits|meaning|how can)/i.test(a.n);
    const travelNegation = /(?:لا اريد السفر|لا ابغي السفر|مش عايز اسافر|ما اريد اسافر|لا انوي السفر|not (?:want|planning) to travel)/i.test(a.n);
    if (noEntity && (generalKnowledgeQuestion || travelNegation) && !I.trip && !I.recommend) {
      const fallback = out([P(tt('خلّيني أساعدك في هذا السؤال المعرفي العام.', 'Let me help with this general question.'))], defaultChips());
      fallback.aiFallback = true;
      return fallback;
    }
    if (I.stats && !cands.length) return statsAnswer();
    if (I.more && ctx.lastList && noEntity) {
      const off = ctx.lastOffset || 5;
      const ids = ctx.lastList.slice(off, off + 5);
      if (!ids.length) return out([P(tt('هذه كل النتائج المتاحة.', 'That’s all the results.'))]);
      const items = ids.map((id) => D.destById && D.destById(id)).filter(Boolean).map((d) => card(d));
      return out([{ t: 'cards', items }], ctx.lastList.length > off + 5 ? [chip(tt('عرض المزيد', 'Show more'), tt('المزيد', 'more'))] : defaultChips(), { lastOffset: off + 5 });
    }

    // وجهة محدّدة (أو سياق سابق)
    let dest = null, amb = null;
    if (cands.length) {
      const top = cands[0];
      const close = cands.filter((c) => c.score >= top.score - 1.5).slice(0, 4);
      if (close.length > 1 && top.cov < 0.99) amb = close;
      else if (close.length > 1 && close.filter((c) => c.cov >= 0.99).length > 1 && !entities.govs.length) amb = close.filter((c) => c.cov >= 0.99);
      else dest = top.it.d;
      // اسم الوجهة مع محافظة ذكرها الزائر: اختر المطابقة داخل المحافظة
      if (amb && entities.govs.length) {
        const inGov = amb.filter((c) => entities.govs.indexOf(c.it.d.gov) >= 0);
        if (inGov.length === 1) { dest = inGov[0].it.d; amb = null; }
      }
    }
    if (dest) {
      const it = X.byId.get(String(dest.id));
      entities.cats = findCats(a, new Set(it ? it.tokAr : []));
    }
    const subIntent = I.contact || I.where || I.bestTime || I.hours || I.fee || I.nearby || I.visitors || I.details;
    if (!dest && !amb && noEntity && subIntent && ctx.focusId != null && D.destById) dest = D.destById(ctx.focusId) || null;

    const wantsTrip = I.trip || (days && entities.govs.length && !dest);
    if (wantsTrip && !dest) {
      const gv = entities.govs.length ? entities.govs : (ctx.lastGov ? [ctx.lastGov] : []);
      if (gv.length) return tripPlan(gv, days);
      const tops = ['amanat-al-asimah', 'hadramawt', 'aden', 'ibb', 'socotra', 'taiz'].map((s) => D.govBySlug && D.govBySlug(s)).filter(Boolean);
      return out([P(tt('بكل سرور! في أي محافظة تريد الرحلة؟ وكم يومًا؟', 'Happy to! Which governorate, and for how many days?'))], tops.map((g) => chip(govName(g), tt('خطة رحلة يومين في ', '2 day trip plan in ') + govName(g))));
    }
    if (amb) return ambiguous(amb);
    if (dest) {
      if (I.contact) {
        const r = destContact(dest); if (r) return r;
        return out([P(tt('ما عندي رقم تواصل مؤكد لـ', 'I don’t have a confirmed phone number for '), { b: nameOf(dest) }, '.'), { t: 'note', text: mapsNote }, destActions(dest)], destChips(dest), upd(dest));
      }
      if (I.nearby) return destNearby(dest, entities.cats);
      if (I.hours) return destField(dest, 'hours', 'ساعات الدوام', 'Opening hours');
      if (I.fee) return destField(dest, 'fee', 'رسوم الدخول', 'Entry fee');
      if (I.bestTime) return destBestTime(dest);
      if (I.visitors) return destVisitors(dest);
      if (I.where && !I.details) return destWhere(dest);
      return destDetails(dest);
    }
    if (entities.govs.length === 1 && !entities.cats.length && I.bestTime) { const r = govBestTime(entities.govs[0]); if (r) return r; }
    if (entities.govs.length || entities.cats.length) {
      if (I.nearby && ctx.focusId != null && D.destById && D.destById(ctx.focusId) && !entities.govs.length) return destNearby(D.destById(ctx.focusId), entities.cats);
      return listAnswer(entities.govs, entities.cats, I);
    }
    if (I.contact) return contactAnswer();
    if (I.bestTime || I.tips) { const r = articleAnswer(); if (r) return r; }
    if (I.recommend) return listAnswer([], [], I);
    if (subIntent && !dest) return askWhich();
    if (I.greet) return greetAnswer();
    if (I.help) return helpAnswer();
    return unknown();
  }

  /* ───────── جملة تعريفية عند فتح صفحة (يستخدمها الروبوت العائم) ───────── */
  function routeIntro(path, query, lang) {
    const D = root.MASAR_DATA;
    if (!D || !D.destinations) return null;
    const L = lang === 'en' ? 'en' : 'ar';
    const tt = (ar, en) => (L === 'en' ? en : ar);
    const gname = (g) => (L === 'en' ? (g.en || g.ar) : g.ar);
    const q = query || {};
    const get = (k) => (q.get ? q.get(k) : q[k]) || '';
    const destId = path.indexOf('/destinations/') === 0 ? path.split('/')[2] : (path === '/map' ? get('dest') : '');
    if (destId) {
      const d = D.destById && D.destById(destId);
      if (!d) return null;
      const g = (D.govBySlug && D.govBySlug(d.gov)) || { ar: '', en: '' };
      const n = L === 'en' ? (d.en || d.ar) : d.ar;
      const bits = [clip(L === 'en' ? (d.descEn || d.descAr) : (d.descAr || d.longAr), 150)];
      if (real(d.bestTime)) bits.push(tt('أفضل وقت: ', 'Best time: ') + d.bestTime + '.');
      else if (real(d.hours)) bits.push(tt('الدوام: ', 'Hours: ') + d.hours + '.');
      const nm = n;
      return {
        key: 'dest:' + d.id, destId: d.id, title: n + (gname(g) ? ' · ' + gname(g) : ''), text: bits.join(' '),
        chips: [
          { label: tt('كيف أصل؟', 'How to get there?'), q: tt('كيف أصل إلى ', 'How do I get to ') + nm },
          { label: tt('أماكن قريبة', 'Nearby'), q: tt('أماكن قريبة من ', 'Places near ') + nm },
        ],
        seed: tt('أخبرني عن ', 'Tell me about ') + nm,
      };
    }
    if (path.indexOf('/governorates/') === 0) {
      const g = D.govBySlug && D.govBySlug(path.split('/')[2]);
      if (!g) return null;
      const list = D.destinations.filter((d) => d.gov === g.slug);
      const names = list.slice(0, 3).map((d) => (L === 'en' ? (d.en || d.ar) : d.ar));
      const txt = list.length
        ? tt(list.length + ' وجهة مسجّلة، منها: ' + names.join('، ') + '.', list.length + ' places listed, including ' + names.join(', ') + '.')
        : tt('لا توجد وجهات مسجّلة بعد.', 'No places listed yet.');
      return { key: 'gov:' + g.slug, title: tt('محافظة ', '') + gname(g), text: txt, chips: [{ label: tt('خطة رحلة', 'Plan a trip'), q: tt('خطة رحلة في ', 'Trip plan in ') + gname(g) }, { label: tt('مطاعم', 'Restaurants'), q: tt('مطاعم في ', 'Restaurants in ') + gname(g) }], seed: tt('أخبرني عن محافظة ', 'Tell me about ') + gname(g) };
    }
    if (path.indexOf('/category/') === 0) {
      const id = path.split('/')[2];
      const c = (D.categories || []).find((x) => x.id === id);
      if (!c) return null;
      const gs = get('gov');
      const list = D.destinations.filter((d) => d.category === id && (!gs || d.gov === gs));
      const g = gs && D.govBySlug ? D.govBySlug(gs) : null;
      const ttl = L === 'en' ? (c.titleEn || c.en) : (c.titleAr || c.ar);
      return { key: 'cat:' + id + ':' + gs, title: ttl + (g ? ' · ' + gname(g) : ''), text: tt(list.length + ' مكان مسجّل هنا. أخبرني ماذا يناسبك وأرشّح لك الأفضل.', list.length + ' places listed. Tell me what you like and I’ll suggest the best.'), chips: [{ label: tt('رشّح لي', 'Recommend'), q: tt('أفضل ', 'Best ') + ttl + (g ? tt(' في ', ' in ') + gname(g) : '') }], seed: '' };
    }
    if (path === '/' || path === '') {
      return { key: 'home', title: tt('أهلًا بك في مسار 🌿', 'Welcome to Masar 🌿'), text: tt('أنا مرشدك السياحي. اسألني عن أي وجهة أو محافظة في اليمن، أو اطلب مني خطة رحلة.', 'I’m your travel guide. Ask me about any place or governorate in Yemen, or ask for a trip plan.'), chips: [{ label: tt('أبرز الوجهات', 'Top destinations'), q: tt('أبرز الوجهات', 'Top destinations') }, { label: tt('خطة رحلة', 'Plan a trip'), q: tt('اقترح لي خطة رحلة', 'Suggest a trip plan') }], seed: '', greeting: true };
    }
    return null;
  }

  const api = { answer, routeIntro, norm, _index: index, _analyze: analyze, _findDest: findDest };
  root.MasarBrain = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
