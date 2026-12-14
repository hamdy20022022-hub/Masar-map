/* MASAR SEO core
   يُستخدم في مكانين بنفس المنطق:
   1) المتصفح (router.js) لتحديث العنوان والوصف وcanonical وJSON-LD عند كل تنقّل.
   2) سكربت البناء scripts/prerender.mjs لتوليد صفحات HTML ثابتة لكل رابط وملف sitemap.xml.
   لتغيير النطاق (مثلاً عند ربط نطاق خاص) عدّل ORIGIN أدناه أو عرّف متغير البيئة SITE_ORIGIN في Vercel. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MasarSEO = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const ORIGIN = (typeof process !== 'undefined' && process.env && process.env.SITE_ORIGIN) || 'https://masar-ym.vercel.app';
  const abs = p => /^https?:\/\//.test(p) ? p : ORIGIN + '/' + String(p || '').replace(/^\//, '');
  const clip = (s, n) => {
    s = String(s || '').replace(/\s+/g, ' ').trim();
    return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s;
  };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hasXY = d => d && d.lat !== '' && d.lat != null && d.lng !== '' && d.lng != null && Number.isFinite(+d.lat) && Number.isFinite(+d.lng);
  const crumbs = items => ({
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x[0], item: ORIGIN + x[1] }))
  });
  const link = (href, text) => ({ href, text });

  function seoFor(path, query, D) {
    path = String(path || '/').replace(/\/+$/, '') || '/';
    const parts = path.split('/').filter(Boolean);
    const gov = s => D.governorates.find(g => g.slug === s);
    const cat = s => D.categories.find(c => c.id === s);
    const dest = s => D.destinations.find(d => d.id === s);
    const s = {
      found: true, path,
      title: 'مسار | MASAR — دليل السياحة في اليمن وأجمل الأماكن السياحية',
      description: 'مسار دليلك للسياحة في اليمن: اكتشف أجمل الأماكن السياحية في صنعاء وسقطرى وحضرموت وعدن وإب، مع الصور والتقييمات والاتجاهات عبر خرائط Google.',
      canonical: ORIGIN + (path === '/' ? '/' : path), image: abs('hero.jpg'),
      robots: 'index,follow', type: 'website', jsonld: [], h1: '', intro: '', sections: []
    };
    const govLinks = () => D.governorates.map(g => link('/governorates/' + g.slug, 'السياحة في ' + g.ar));
    const catLinks = () => D.categories.map(c => link('/category/' + c.id, c.titleAr || c.ar));
    const destLinks = list => list.map(d => link('/destinations/' + d.id, d.ar));

    if (path === '/') {
      s.h1 = 'مسار — اكتشف اليمن بطريقتك';
      s.intro = 'مسار منصة يمنية للسياحة في اليمن. اكتشف أجمل الأماكن السياحية من صنعاء القديمة وشبام حضرموت إلى جزيرة سقطرى وشواطئ عدن، شاهد الصور والتقييمات، وانطلق إلى أي وجهة بضغطة واحدة عبر خرائط Google.';
      s.sections = [
        { title: 'أشهر الأماكن السياحية في اليمن', links: destLinks([...D.destinations].sort((a, b) => b.reviews - a.reviews).slice(0, 12)) },
        { title: 'محافظات اليمن', links: govLinks() },
        { title: 'تصنيفات الأماكن السياحية', links: catLinks() },
        { title: 'اكتشف اليمن', links: D.articles.map(a => link('/discover/' + a.slug, a.title)) }
      ];
      const c = D.contact || {};
      s.jsonld = [
        { '@context': 'https://schema.org', '@type': 'WebSite', name: 'مسار', alternateName: ['MASAR', 'Masar Yemen', 'مسار اليمن', 'مسار للسياحة في اليمن'], url: ORIGIN + '/', inLanguage: 'ar',
          potentialAction: { '@type': 'SearchAction', target: ORIGIN + '/search?q={search_term_string}', 'query-input': 'required name=search_term_string' } },
        { '@context': 'https://schema.org', '@type': 'Organization', name: 'مسار', alternateName: 'MASAR', url: ORIGIN + '/', logo: abs('pwa-icon-512.png'),
          description: 'منصة يمنية لاكتشاف الأماكن السياحية في اليمن.',
          contactPoint: c.phone || c.email ? [{ '@type': 'ContactPoint', contactType: 'customer support', telephone: c.phone || undefined, email: c.email || undefined, availableLanguage: ['ar', 'en'] }] : undefined }
      ];
    } else if (path === '/destinations') {
      s.title = 'الأماكن السياحية في اليمن — دليل الوجهات | مسار';
      s.description = 'تصفّح كل الأماكن السياحية في اليمن حسب المحافظة والنوع: مواقع تاريخية وشواطئ وجبال وأودية وجزر وأسواق ومتاحف مع الصور والتقييمات.';
      s.h1 = 'الأماكن السياحية في اليمن';
      s.intro = 'قائمة بالوجهات السياحية في اليمن حسب المحافظة والنوع.';
      s.sections = [{ title: 'جميع الوجهات', links: destLinks(D.destinations) }];
    } else if (parts[0] === 'destinations' && parts.length === 2) {
      const d = dest(parts[1]);
      if (!d) { s.found = false; s.robots = 'noindex,follow'; return s; }
      const g = gov(d.gov) || { ar: '', slug: '' }, c = cat(d.category);
      s.title = `${d.ar}${g.ar ? ' في ' + g.ar : ''} | سياحة في اليمن — مسار`;
      s.description = clip(`${d.ar}${g.ar ? ' — ' + g.ar : ''}: ${d.descAr || d.longAr || ''} الصور والموقع وأفضل وقت للزيارة والاتجاهات عبر خرائط Google.`, 158);
      const imgs = [...new Set([d.image, ...(d.gallery || [])].filter(Boolean))];
      if (imgs[0]) s.image = abs(imgs[0]);
      s.h1 = d.ar;
      s.intro = d.longAr || d.descAr || '';
      const near = D.destinations.filter(x => x.id !== d.id && x.gov === d.gov).slice(0, 8);
      s.sections = [];
      if (near.length) s.sections.push({ title: 'وجهات قريبة', links: destLinks(near) });
      const items = [['الرئيسية', '/']];
      if (g.slug) items.push([g.ar, '/governorates/' + g.slug]);
      items.push([d.ar, '/destinations/' + d.id]);
      const ld = { '@context': 'https://schema.org', '@type': 'TouristAttraction', name: d.ar, alternateName: d.en || undefined, description: clip(d.longAr || d.descAr, 300), url: s.canonical, inLanguage: 'ar',
        image: imgs.slice(0, 4).map(abs), touristType: c ? c.titleAr || c.ar : undefined,
        address: { '@type': 'PostalAddress', addressCountry: 'YE', addressRegion: g.ar || undefined } };
      if (hasXY(d)) ld.geo = { '@type': 'GeoCoordinates', latitude: +d.lat, longitude: +d.lng };
      s.jsonld = [ld, crumbs(items)];
    } else if (path === '/governorates') {
      s.title = 'محافظات اليمن — السياحة في 22 محافظة | مسار';
      s.description = 'اكتشف محافظات اليمن الـ22 وأجمل أماكنها السياحية: صنعاء وعدن وحضرموت وسقطرى وتعز وإب ومأرب وغيرها.';
      s.h1 = 'محافظات اليمن'; s.intro = 'لكل محافظة يمنية حكاية وطبيعة وتاريخ.';
      s.sections = [{ title: 'المحافظات', links: govLinks() }];
    } else if (parts[0] === 'governorates' && parts.length === 2) {
      const g = gov(parts[1]);
      if (!g) { s.found = false; s.robots = 'noindex,follow'; return s; }
      const list = D.destinations.filter(d => d.gov === g.slug);
      s.title = `السياحة في ${g.ar} — أجمل الأماكن السياحية | مسار`;
      s.description = clip(`السياحة في ${g.ar}: ${g.descAr || ''} اكتشف أبرز الأماكن السياحية والمعالم في ${g.ar} مع الصور والاتجاهات.`, 158);
      if (g.image) s.image = abs(g.image);
      s.h1 = `السياحة في ${g.ar}`; s.intro = g.descAr || '';
      s.sections = [{ title: `الأماكن السياحية في ${g.ar}`, links: destLinks(list) }];
      s.jsonld = [crumbs([['الرئيسية', '/'], ['المحافظات', '/governorates'], [g.ar, '/governorates/' + g.slug]])];
    } else if (parts[0] === 'category' && parts.length === 2) {
      const c = cat(parts[1]);
      if (!c) { s.found = false; s.robots = 'noindex,follow'; return s; }
      const list = D.destinations.filter(d => d.category === c.id);
      s.title = `${c.titleAr || c.ar} في اليمن | مسار`;
      s.description = clip(`${c.titleAr || c.ar} في اليمن: ${c.descAr || ''} تصفّح القائمة مع الصور والتقييمات والاتجاهات.`, 158);
      if (c.hero) s.image = abs(c.hero);
      s.h1 = `${c.titleAr || c.ar} في اليمن`; s.intro = c.descAr || '';
      s.sections = [{ title: c.titleAr || c.ar, links: destLinks(list) }];
      s.jsonld = [crumbs([['الرئيسية', '/'], [c.titleAr || c.ar, '/category/' + c.id]])];
    } else if (path === '/discover') {
      s.title = 'اكتشف اليمن — أدلة ومقالات السياحة في اليمن | مسار';
      s.description = 'أدلة ومقالات عن السياحة في اليمن: أفضل الأماكن السياحية، أجمل الشواطئ، ودليل المسافر إلى صنعاء وحضرموت وسقطرى.';
      s.h1 = 'اكتشف اليمن'; s.intro = 'أدلة ومقالات تأخذك إلى قلب اليمن.';
      s.sections = [{ title: 'المقالات', links: D.articles.map(a => link('/discover/' + a.slug, a.title)) }];
    } else if (parts[0] === 'discover' && parts.length === 2) {
      const a = D.articles.find(x => x.slug === parts[1]);
      if (!a) { s.found = false; s.robots = 'noindex,follow'; return s; }
      s.title = `${a.title} | مسار`; s.description = clip(a.summary || (a.body || [])[0], 158); s.type = 'article';
      if (a.image) s.image = abs(a.image);
      s.h1 = a.title; s.intro = [a.summary, ...(a.body || [])].filter(Boolean).join(' ');
      const rel = (a.related || []).map(dest).filter(Boolean);
      if (rel.length) s.sections = [{ title: 'وجهات مذكورة في المقال', links: destLinks(rel) }];
      s.jsonld = [{ '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: s.description, image: [abs(a.image)], datePublished: a.date, dateModified: a.date, inLanguage: 'ar',
        author: { '@type': 'Organization', name: 'مسار' }, publisher: { '@type': 'Organization', name: 'مسار', logo: { '@type': 'ImageObject', url: abs('pwa-icon-512.png') } }, mainEntityOfPage: s.canonical },
        crumbs([['الرئيسية', '/'], ['اكتشف اليمن', '/discover'], [a.title, '/discover/' + a.slug]])];
    } else if (path === '/map') {
      s.title = 'خريطة اليمن السياحية — الأماكن السياحية على الخريطة | مسار';
      s.description = 'خريطة تفاعلية لأماكن السياحة في اليمن، اختر المحافظة والنوع وانطلق مباشرة عبر خرائط Google.';
      s.h1 = 'خريطة اليمن السياحية'; s.intro = 'شاهد الوجهات السياحية على الخريطة وانطلق إليها مباشرة.';
    } else if (path === '/about') {
      s.title = 'من نحن — مسار منصة السياحة في اليمن'; s.description = 'مسار منصة رقمية يمنية تسهّل اكتشاف الوجهات السياحية في اليمن وتربط المسافر بالمواقع بطريقة سهلة وحديثة.';
      s.h1 = 'من نحن'; s.intro = 'مسار منصة رقمية يمنية تهدف إلى تسهيل اكتشاف الوجهات السياحية في اليمن.';
    } else if (path === '/contact') {
      s.title = 'تواصل معنا | مسار'; s.description = 'تواصل مع فريق مسار عبر الاتصال أو واتساب أو البريد الإلكتروني لأي استفسار عن السياحة في اليمن.';
      s.h1 = 'تواصل معنا'; s.intro = 'نسعد بأسئلتك واقتراحاتك حول الوجهات اليمنية.';
    } else if (['/search', '/favorites', '/trip'].includes(path)) {
      s.robots = 'noindex,follow'; s.title = 'مسار | MASAR';
    } else { s.found = false; s.robots = 'noindex,follow'; s.title = 'الصفحة غير موجودة | مسار'; }
    return s;
  }

  /* مسارات الصفحات القابلة للفهرسة (للـ sitemap والتوليد المسبق) */
  function indexablePaths(D) {
    return ['/', '/destinations', '/governorates', '/discover', '/map', '/about', '/contact',
      ...D.categories.map(c => '/category/' + c.id),
      ...D.governorates.map(g => '/governorates/' + g.slug),
      ...D.destinations.map(d => '/destinations/' + d.id),
      ...D.articles.map(a => '/discover/' + a.slug)];
  }

  /* محتوى HTML بسيط يراه الزاحف قبل تشغيل JavaScript (يُستبدل فور تحميل التطبيق) */
  function fallbackHtml(s) {
    const secs = (s.sections || []).filter(x => x.links && x.links.length).map(x =>
      `<h2>${esc(x.title)}</h2><ul>${x.links.map(l => `<li><a href="${esc(l.href)}">${esc(l.text)}</a></li>`).join('')}</ul>`).join('');
    return `<main class="seo-fallback"><h1>${esc(s.h1 || s.title)}</h1>${s.intro ? `<p>${esc(s.intro)}</p>` : ''}${secs}</main>`;
  }

  return { ORIGIN, abs, esc, clip, seoFor, indexablePaths, fallbackHtml };
});
