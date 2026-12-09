/* مسار — وسائل التواصل: رقمان + إنستغرام
   الرقم الأساسي في data.js (contact). هنا الرقم الثاني وحساب إنستغرام؛ عدّلهما من الكتلة التالية عند الحاجة.
   يُحمَّل بعد app.js وقبل assistant.js. يضيف الرقم الثاني والإنستغرام إلى: الفوتر، صفحة «تواصل معنا»،
   وأزرار الاتصال/واتساب في المساعد الذكي — دون تعديل app.js أو assistant-engine.js. */
(function () {
  'use strict';
  const D = window.MASAR_DATA;
  if (!D || !D.contact || window.__masarContacts) return;
  window.__masarContacts = true;
  const c = D.contact;

  /* ───── عدّل هنا ───── */
  const EXTRA = {
    phone2: '+967780788105',            // للاتصال tel:
    phoneDisplay2: '00967780788105',    // للعرض
    whatsapp2: '967780788105',          // لروابط wa.me (بدون + أو أصفار)
    instagram: 'https://www.instagram.com/masar.ym.2026',
    instagramHandle: '@masar.ym.2026',
  };
  Object.keys(EXTRA).forEach((k) => { if (!c[k]) c[k] = EXTRA[k]; });

  const isAr = () => { try { return localStorage.getItem('masar-lang') !== 'en'; } catch (e) { return true; } };
  const tr = (a, b) => (isAr() ? a : b);
  const IG = '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".8" fill="currentColor"/>';
  const ico = (path, size) => {
    try { return svg(path, size); } catch (e) { return ''; }            // svg و IC من app.js
  };
  const icPhone = () => (typeof IC !== 'undefined' ? IC.phone : '');
  const icWa = () => (typeof IC !== 'undefined' ? IC.whatsapp : '');

  /* ───── الفوتر ───── */
  const origFooter = typeof window.footer === 'function' ? window.footer : null;
  if (origFooter) {
    window.footer = function () {
      const s = origFooter.apply(this, arguments);
      try {
        const i = s.indexOf('class="footer-contact"');
        const j = i < 0 ? -1 : s.indexOf('</div>', i);
        if (j < 0) return s;
        const extra = `<a href="tel:${c.phone2}" dir="ltr">${ico(icPhone(), 16)} ${c.phoneDisplay2}</a>`
          + `<a href="${c.instagram}" target="_blank" rel="noopener">${ico(IG, 16)} ${tr('إنستغرام', 'Instagram')}</a>`;
        return s.slice(0, j) + extra + s.slice(j);
      } catch (e) { return s; }
    };
  }

  /* ───── صفحة تواصل معنا ───── */
  function addContactCards() {
    const box = document.querySelector('.contact-cards');
    if (!box || box.querySelector('[data-x2]')) return;
    const wa = box.querySelector('a.wa');
    if (!wa) return;
    const card = (cls, href, icon, label, value, ext) =>
      `<a class="contact-card ${cls}" data-x2="1" href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}><span class="ci">${icon}</span><div><small>${label}</small><b dir="ltr">${value}</b></div></a>`;
    wa.insertAdjacentHTML('afterend',
      card('', `tel:${c.phone2}`, ico(icPhone(), 22), 'اتصال هاتفي (الرقم الثاني)', c.phoneDisplay2, false)
      + card('wa', `https://wa.me/${c.whatsapp2}`, ico(icWa(), 22), 'واتساب (الرقم الثاني)', c.phoneDisplay2, true)
      + card('ig', c.instagram, ico(IG, 22), 'إنستغرام', c.instagramHandle, true));
  }
  const origContact = typeof window.contactPage === 'function' ? window.contactPage : null;
  if (origContact) {
    window.contactPage = function () {
      const r = origContact.apply(this, arguments);
      try { addContactCards(); } catch (e) { console.warn('Masar contacts', e); }
      return r;
    };
  }

  /* ───── المساعد الذكي: أي رابط اتصال/واتساب للرقم الأساسي يُضاف بجانبه الرقم الثاني وإنستغرام ───── */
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
    if (isWa) {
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
