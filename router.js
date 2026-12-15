/* MASAR router — روابط حقيقية بدل #/ ليتمكن قوقل من أرشفة كل صفحة.
   يُحمَّل مباشرة بعد app.js: يستبدل hashParts/go بنسخ تعتمد على History API،
   ويحوّل الروابط القديمة (/#/destinations/x) إلى /destinations/x تلقائيًا،
   ويحدّث عنوان الصفحة والوصف وcanonical وJSON-LD عند كل تنقّل. */
(function () {
  'use strict';
  const SEO = window.MasarSEO;

  /* ───── التوجيه ───── */
  function cleanFromHash() {
    const h = location.hash;
    if (/^#\/[^#]*$/.test(h) || h === '#/') { history.replaceState(null, '', h.slice(1) || '/'); return true; }
    return false;
  }
  cleanFromHash();

  window.hashParts = function () {
    let p = location.pathname;
    try { p = decodeURIComponent(p); } catch (e) { /* keep raw */ }
    p = (p || '/').replace(/\/+$/, '') || '/';
    if (p === '/index.html') p = '/';
    return { path: p, query: new URLSearchParams(location.search) };
  };

  window.go = function (path) {
    const cur = location.pathname + location.search;
    if (path === cur) render();
    else { history.pushState(null, '', path); render(); }
    window.scrollTo(0, 0);
  };

  window.addEventListener('popstate', () => render());
  window.addEventListener('hashchange', () => { if (cleanFromHash()) render(); });

  /* ───── SEO ديناميكي ───── */
  function setMeta(attr, key, value) {
    let el = document.head.querySelector(`meta[${attr}="${key}"]`);
    if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
    el.setAttribute('content', value);
  }
  function setCanonical(href) {
    let el = document.head.querySelector('link[rel="canonical"]');
    if (!el) { el = document.createElement('link'); el.rel = 'canonical'; document.head.appendChild(el); }
    el.href = href;
  }
  function updateSeo() {
    try {
      if (!SEO || !window.MASAR_DATA) return;
      const { path, query } = window.hashParts();
      const s = SEO.seoFor(path, query, window.MASAR_DATA);
      document.title = s.title;
      setMeta('name', 'description', s.description);
      setMeta('name', 'robots', s.robots);
      setCanonical(s.canonical);
      setMeta('property', 'og:type', s.type);
      setMeta('property', 'og:site_name', 'مسار | MASAR');
      setMeta('property', 'og:locale', 'ar_AR');
      setMeta('property', 'og:title', s.title);
      setMeta('property', 'og:description', s.description);
      setMeta('property', 'og:url', s.canonical);
      setMeta('property', 'og:image', s.image);
      setMeta('name', 'twitter:card', 'summary_large_image');
      setMeta('name', 'twitter:title', s.title);
      setMeta('name', 'twitter:description', s.description);
      setMeta('name', 'twitter:image', s.image);
      let ld = document.getElementById('masar-jsonld');
      if (!ld) { ld = document.createElement('script'); ld.type = 'application/ld+json'; ld.id = 'masar-jsonld'; document.head.appendChild(ld); }
      ld.textContent = s.jsonld.length ? JSON.stringify(s.jsonld.length === 1 ? s.jsonld[0] : s.jsonld) : '';
    } catch (e) { console.warn('MASAR SEO update failed', e); }
  }

  /* نغلّف render ليُحدَّث الـ SEO بعد كل رسم (بما فيه استدعاءات supabase-public.js) */
  const baseRender = window.render;
  window.render = function () {
    const r = baseRender.apply(this, arguments);
    updateSeo();
    return r;
  };

  // app.js is loaded before this router and its first render cannot resolve hashParts yet.
  // Render again now that routing is initialized, replacing the prerender SEO fallback with the app.
  window.render();
  updateSeo();
})();
