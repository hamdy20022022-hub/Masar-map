/* مسار — وسائل التواصل: رقمان + حسابات التواصل الاجتماعي
   الرقم الأساسي في data.js (contact). الرقم الثاني والحسابات الاجتماعية تُدار من لوحة التحكم (الإعدادات)،
   والقيم أدناه احتياطية تُستخدم إن لم تُضبط في القاعدة. الحساب الذي تُترك خانته فارغة في اللوحة يختفي من الموقع.
   يُحمَّل بعد app.js وقبل assistant.js. يضيف الرقم الثاني والإنستغرام إلى: الفوتر، صفحة «تواصل معنا»،
   وأزرار الاتصال/واتساب في المساعد الذكي — دون تعديل app.js أو assistant-engine.js. */
(function () {
  'use strict';
  const D = window.MASAR_DATA;
  if (!D || !D.contact || window.__masarContacts) return;
  window.__masarContacts = true;
  const c = D.contact;

  /* -- عدّل هنا -- */
  const EXTRA = {
    phone2: '+967780788105',            // للاتصال tel:
    phoneDisplay2: '00967780788105',    // للعرض
    whatsapp2: '967780788105',          // لروابط wa.me (بدون + أو أصفار)
    instagram: 'https://www.instagram.com/masar.ym.2026',
    instagramHandle: '@masar.ym.2026',
  };
  Object.keys(EXTRA).forEach((k) => { if (c[k] === undefined) c[k] = EXTRA[k]; });   // الفارغ '' يعني «مخفي» ولا يُستبدل

  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const isAr = () => { try { return localStorage.getItem('masar-lang') !== 'en'; } catch (e) { return true; } };
  const tr = (a, b) => (isAr() ? a : b);
  const IG = '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".8" fill="currentColor"/>';
  const ICONS = {
    instagram: IG,
    facebook: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>',
    x: '<path d="M4 4l16 16M20 4L4 20"/>',
    youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.5l5 2.5-5 2.5z"/>',
    tiktok: '<path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 4c.5 2.5 2 4 4.5 4.2"/>',
    snapchat: '<path d="M12 3c3 0 5 2 5 5v3l2 2-2 1c0 1 1 2 2 2-2 1-4 0-5 2h-4c-1-2-3-1-5-2 1 0 2-1 2-2l-2-1 2-2V8c0-3 2-5 5-5z"/>',
    telegram: '<path d="M21 4L3 11l6 2 2 6 3-4 5 4z"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-7M12 13c0-2 4-3 4 0v4"/>',
    link: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'
  };
  const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } };
  // الحسابات الموجودة فقط (الخانات الفارغة لا تظهر)
  function socials() {
    const L = [['instagram', 'إنستغرام', 'Instagram', c.instagram, c.instagramHandle], ['facebook', 'فيسبوك', 'Facebook', c.facebook], ['x', 'إكس', 'X', c.x],
      ['youtube', 'يوتيوب', 'YouTube', c.youtube], ['tiktok', 'تيك توك', 'TikTok', c.tiktok], ['snapchat', 'سناب شات', 'Snapchat', c.snapchat],
      ['telegram', 'تيليجرام', 'Telegram', c.telegram], ['linkedin', 'لينكدإن', 'LinkedIn', c.linkedin]];
    [1, 2, 3].forEach((i) => { const u = c['custom' + i + 'Url']; if (u) { const lb = c['custom' + i + 'Label'] || ''; L.push(['link', lb || 'رابط', lb || 'Link', u]); } });
    return L.filter((x) => x[3] && /^https?:\/\//i.test(x[3])).map(([k, a, e, url, handle]) => ({ k, label: tr(a, e), url, handle: handle || hostOf(url) }));
  }
  const ico = (path, size) => {
    try { return svg(path, size); } catch (e) { return ''; }            // svg و IC من app.js
  };
  const icPhone = () => (typeof IC !== 'undefined' ? IC.phone : '');
  const icWa = () => (typeof IC !== 'undefined' ? IC.whatsapp : '');

  /* -- الفوتر -- */
  const origFooter = typeof window.footer === 'function' ? window.footer : null;
  if (origFooter) {
    window.footer = function () {
      const s = origFooter.apply(this, arguments);
      try {
        const i = s.indexOf('class="footer-contact"');
        const j = i < 0 ? -1 : s.indexOf('</div>', i);
        if (j < 0) return s;
        const extra = `<a href="tel:${c.phone2}" dir="ltr">${ico(icPhone(), 16)} ${c.phoneDisplay2}</a>`
          + socials().map((x) => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${ico(ICONS[x.k], 16)} ${esc(x.label)}</a>`).join('');
        return s.slice(0, j) + extra + s.slice(j);
      } catch (e) { return s; }
    };
  }

  /* -- صفحة تواصل معنا -- */
  function addContactCards() {
    // صفحة التواصل: حافظ على النسبة الأصلية للشعار ولا تسمح بتمديده أو ضغطه.
    if (!document.getElementById('masar-contact-logo-ratio')) {
      const style = document.createElement('style');
      style.id = 'masar-contact-logo-ratio';
      style.textContent = 'body:has(.contact-grid) .logo-anim > img, body:has(.contact-grid) .logo-anim > video { width:100%; height:100%; object-fit:contain; object-position:center; }';
      document.head.appendChild(style);
    }
    const box = document.querySelector('.contact-cards');
    if (!box || box.querySelector('[data-x2]')) return;
    const wa = box.querySelector('a.wa');
    if (!wa) return;
    const card = (cls, href, icon, label, value, ext) =>
      `<a class="contact-card ${cls}" data-x2="1" href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}><span class="ci">${icon}</span><div><small>${label}</small><b dir="ltr">${value}</b></div></a>`;
    wa.insertAdjacentHTML('afterend',
      card('', `tel:${c.phone2}`, ico(icPhone(), 22), 'اتصال هاتفي (الرقم الثاني)', c.phoneDisplay2, false)
      + card('wa', `https://wa.me/${c.whatsapp2}`, ico(icWa(), 22), 'واتساب (الرقم الثاني)', c.phoneDisplay2, true)
      + socials().map((x) => card(x.k, x.url, ico(ICONS[x.k], 22), esc(x.label), esc(x.handle), true)).join(''));
  }
  const origContact = typeof window.contactPage === 'function' ? window.contactPage : null;
  if (origContact) {
    window.contactPage = function () {
      const r = origContact.apply(this, arguments);
      try { addContactCards(); } catch (e) { console.warn('Masar contacts', e); }
      return r;
    };
  }

  /* -- المساعد الذكي: أي رابط اتصال/واتساب للرقم الأساسي يُضاف بجانبه الرقم الثاني وإنستغرام -- */
  function lastText(el) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n, last = null;
    while ((n = w.nextNode())) if (n.nodeValue.trim()) last = n;
    return last;
  }
  function swapText(el, from, to) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n, hit = false;
    while ((n = w.nextNode())) if (n.nodeValue.indexOf(from) >= 0) { n.nodeValue = n.nodeValue.split(from).join(to); hit = true; }
    if (!hit) { const t = lastText(el); if (t) t.nodeValue = t.nodeValue.trim() + ' · ' + to; }
  }
  function enhance(a) {
    if (a.dataset.x2) return;
    const href = (a.getAttribute('href') || '').replace(/\s/g, '');
    const isTel = href === 'tel:' + c.phone;
    const isWa = href.indexOf('https://wa.me/' + c.whatsapp) === 0;
    if (!isTel && !isWa) return;
    a.dataset.x2 = '1';
    const two = a.cloneNode(true);
    two.dataset.x2 = '1';
    two.setAttribute('href', isTel ? 'tel:' + c.phone2 : 'https://wa.me/' + c.whatsapp2);
    swapText(two, c.phoneDisplay, c.phoneDisplay2);
    a.after(two);
    if (isWa && c.instagram) {
      const ig = a.cloneNode(true);
      ig.dataset.x2 = '1';
      ig.setAttribute('href', c.instagram);
      ig.setAttribute('target', '_blank'); ig.setAttribute('rel', 'noopener');
      const s = ig.querySelector('svg'); if (s) s.innerHTML = IG;
      const t = lastText(ig); if (t) t.nodeValue = tr('إنستغرام', 'Instagram');
      two.after(ig);
    }
  }
  try {
    new MutationObserver((muts) => {
      muts.forEach((m) => m.addedNodes.forEach((n) => {
        if (n.nodeType !== 1 || (n.closest && n.closest('footer,.contact-cards,header'))) return;
        const list = n.matches && n.matches('a[href]') ? [n] : Array.from(n.querySelectorAll ? n.querySelectorAll('a[href]') : []);
        list.forEach(enhance);
      }));
    }).observe(document.body, { childList: true, subtree: true });
  } catch (e) { /* المساعد يبقى كما هو */ }

  // أول رسم تمّ قبل تحميل هذا الملف: أعد رسمه مرة واحدة ليظهر الفوتر الجديد
  if (typeof window.render === 'function') window.render();
})();
