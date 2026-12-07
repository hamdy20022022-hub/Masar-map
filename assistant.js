/* مسار — واجهة الروبوت العائم ونافذة الدردشة (المرحلة 1)
   الروبوت يطفو فوق الصفحة، وعند فتح وجهة (أو محافظة) يخرج له «فقاعة كلام» تكتب تفاصيلها.
   بالضغط عليه تُفتح نافذة دردشة يسأل فيها الزائر ما يشاء، والإجابات من assistant-engine.js (بيانات الموقع فقط). */
(function () {
  'use strict';
  if (window.__masarAssistantUI) return;
  const Brain = window.MasarBrain;
  if (!Brain || !document.body) return;
  window.__masarAssistantUI = true;

  /* ───────── أدوات صغيرة ───────── */
  const lang = () => { try { return localStorage.getItem('masar-lang') === 'en' ? 'en' : 'ar'; } catch (e) { return 'ar'; } };
  const T = (ar, en) => (lang() === 'en' ? en : ar);
  const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* التخزين غير متاح */ } };
  const ssGet = (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  const ssSet = (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { /* التخزين غير متاح */ } };
  const reduceMotion = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const isMobile = () => !!(window.matchMedia && matchMedia('(max-width: 650px)').matches);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  /* ───────── الروبوت (رسم أصلي بألوان الموقع — يمكن استبداله بشخصيتكم لاحقًا) ───────── */
  const ROBOT = '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
    '<circle cx="32" cy="32" r="32" fill="#174d43"/>' +
    '<circle cx="32" cy="32" r="29" fill="none" stroke="#2c806b" stroke-width="1.5"/>' +
    '<g class="mb-ant"><path d="M32 21V13" stroke="#f1e8d3" stroke-width="2.6" stroke-linecap="round"/><circle cx="32" cy="11" r="3.6" fill="#d79a55"/></g>' +
    '<rect x="9" y="31" width="5" height="11" rx="2.5" fill="#d79a55"/><rect x="50" y="31" width="5" height="11" rx="2.5" fill="#d79a55"/>' +
    '<rect x="13" y="21" width="38" height="31" rx="11" fill="#f1e8d3"/>' +
    '<rect x="17" y="25" width="30" height="21" rx="8" fill="#fbfaf5"/>' +
    '<g class="mb-eye"><circle cx="25" cy="34" r="4.3" fill="#174d43"/><circle cx="26.4" cy="32.6" r="1.4" fill="#fff"/></g>' +
    '<g class="mb-eye"><circle cx="39" cy="34" r="4.3" fill="#174d43"/><circle cx="40.4" cy="32.6" r="1.4" fill="#fff"/></g>' +
    '<circle cx="20.5" cy="41" r="2.3" fill="#d79a55" opacity=".5"/><circle cx="43.5" cy="41" r="2.3" fill="#d79a55" opacity=".5"/>' +
    '<path d="M27 41.5q5 4.6 10 0" fill="none" stroke="#174d43" stroke-width="2.4" stroke-linecap="round"/></svg>';
  const ICON = {
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    clear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>',
    talk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/><g class="mb-off"><path d="M4 4l16 16"/></g></svg>',
    send: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.4 20.6L22 12 3.4 3.4 3.3 10l13 2-13 2z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    nav: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l18-8-8 18-2-8z"/></svg>',
  };

  /* ───────── الحالة ───────── */
  const state = {
    open: false,
    talk: lsGet('masar-bot-talk') !== 'off',
    ctx: {},            // سياق المحادثة (آخر وجهة، آخر قائمة ...)
    started: false,     // هل ظهرت رسالة الترحيب؟
    page: null,         // وصف الصفحة الحالية من Brain.routeIntro
    fromChat: false,    // هل جاء التنقل من رابط داخل المحادثة؟
    typingEl: null,
  };

  /* ───────── بناء العناصر ───────── */
  const root = el('div', 'mb-root');
  root.id = 'masar-bot';
  root.setAttribute('data-open', 'false');
  root.setAttribute('dir', document.documentElement.getAttribute('dir') || 'rtl');
  root.innerHTML =
    '<div class="mb-bubble" id="mb-bubble" role="status" hidden>' +
      '<button type="button" class="mb-bubble-x" data-act="bubble-close">×</button>' +
      '<b class="mb-bubble-title"></b><p class="mb-bubble-text"></p><div class="mb-bubble-chips"></div>' +
    '</div>' +
    '<section class="mb-panel" id="mb-panel" role="dialog" aria-modal="false" aria-labelledby="mb-title" hidden>' +
      '<header class="mb-head"><span class="mb-avatar">' + ROBOT + '</span>' +
        '<div class="mb-head-text"><b id="mb-title"></b><small id="mb-sub"></small></div>' +
        '<button type="button" class="mb-ibtn" data-act="talk" aria-pressed="true">' + ICON.talk + '</button>' +
        '<button type="button" class="mb-ibtn" data-act="clear">' + ICON.clear + '</button>' +
        '<button type="button" class="mb-ibtn" data-act="close">' + ICON.close + '</button>' +
      '</header>' +
      '<div class="mb-ctx" id="mb-ctx" hidden></div>' +
      '<div class="mb-log" id="mb-log" role="log" aria-live="polite"></div>' +
      '<div class="mb-chips" id="mb-chips"></div>' +
      '<form class="mb-form" id="mb-form" autocomplete="off">' +
        '<input class="mb-input" id="mb-input" type="text" maxlength="200" enterkeyhint="send" autocomplete="off" autocapitalize="off" spellcheck="false">' +
        '<button class="mb-send" type="submit">' + ICON.send + '</button>' +
      '</form>' +
      '<p class="mb-foot" id="mb-foot"></p>' +
    '</section>' +
    '<button type="button" class="mb-fab" id="mb-fab" aria-expanded="false" aria-controls="mb-panel">' + ROBOT + '<span class="mb-dot" hidden></span></button>';
  document.body.appendChild(root);

  const $ = (id) => root.querySelector('#' + id);
  const bubble = $('mb-bubble'), panel = $('mb-panel'), fab = $('mb-fab'), log = $('mb-log'), chipsBox = $('mb-chips'),
    form = $('mb-form'), input = $('mb-input'), ctxBar = $('mb-ctx');
  const bubbleTitle = bubble.querySelector('.mb-bubble-title'), bubbleText = bubble.querySelector('.mb-bubble-text'), bubbleChips = bubble.querySelector('.mb-bubble-chips');

  function applyLang() {
    root.setAttribute('dir', document.documentElement.getAttribute('dir') || (lang() === 'en' ? 'ltr' : 'rtl'));
    $('mb-title').textContent = T('مرشد مسار', 'Masar Guide');
    $('mb-sub').textContent = T('مساعدك السياحي', 'Your travel guide');
    input.placeholder = T('اكتب سؤالك… مثال: مطاعم في ذمار', 'Type a question… e.g. Restaurants in Ibb');
    input.setAttribute('aria-label', T('اكتب سؤالك', 'Type your question'));
    form.querySelector('.mb-send').setAttribute('aria-label', T('إرسال', 'Send'));
    $('mb-foot').textContent = T('أجيب من بيانات مسار فقط — تأكد من المعلومات قبل السفر.', 'Answers come from Masar data only — verify before you travel.');
    fab.setAttribute('aria-label', T('افتح مرشد مسار الذكي', 'Open the Masar smart guide'));
    bubble.querySelector('.mb-bubble-x').setAttribute('aria-label', T('إغلاق', 'Close'));
    panel.setAttribute('aria-label', T('مرشد مسار الذكي', 'Masar smart guide'));
    const [btnTalk, btnClear, btnClose] = panel.querySelectorAll('.mb-ibtn');
    btnTalk.setAttribute('aria-label', T('تعليق الروبوت التلقائي على الصفحات', 'Automatic page comments'));
    btnTalk.title = T('تشغيل/إيقاف تعليق الروبوت على الوجهات', 'Turn the robot’s page comments on/off');
    btnClear.setAttribute('aria-label', T('محادثة جديدة', 'New chat')); btnClear.title = T('محادثة جديدة', 'New chat');
    btnClose.setAttribute('aria-label', T('إغلاق المحادثة', 'Close chat')); btnClose.title = T('إغلاق', 'Close');
    btnTalk.setAttribute('aria-pressed', state.talk ? 'true' : 'false');
  }

  /* ───────── عرض كتل الإجابة بأمان (بدون innerHTML للنصوص القادمة من البيانات) ───────── */
  function appendParts(node, parts) {
    parts.forEach((p) => {
      if (p == null) return;
      if (Array.isArray(p)) { appendParts(node, p); return; }
      if (typeof p === 'string') { node.appendChild(document.createTextNode(p)); return; }
      if (p.b != null) { node.appendChild(el('strong', '', p.b)); return; }
      if (p.link) {
        const a = el('a', '', p.link.label);
        a.href = '#/destinations/' + encodeURIComponent(p.link.id);
        a.setAttribute('data-mb-link', '');
        node.appendChild(a);
      }
    });
  }
  function makeThumb(card) {
    const t = el('span', 'mb-thumb');
    const fallback = () => { t.innerHTML = ICON.pin; };
    if (card.img) {
      const img = new Image();
      img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; img.referrerPolicy = 'no-referrer';
      img.addEventListener('error', fallback, { once: true });
      img.src = card.img;
      t.appendChild(img);
    } else fallback();
    return t;
  }
  function renderBlocks(blocks) {
    const frag = document.createDocumentFragment();
    blocks.forEach((b) => {
      if (b.t === 'p') { const p = el('p'); appendParts(p, b.parts); frag.appendChild(p); }
      else if (b.t === 'note') frag.appendChild(el('p', 'mb-note', b.text));
      else if (b.t === 'ul') {
        const ul = el('ul');
        b.items.forEach((it) => { const li = el('li'); appendParts(li, it); ul.appendChild(li); });
        frag.appendChild(ul);
      } else if (b.t === 'cards') {
        const box = el('div', 'mb-cards');
        b.items.forEach((c) => {
          const wrap = el('div', 'mb-card');
          const main = el('a', 'mb-card-main');
          main.href = c.href; main.setAttribute('data-mb-link', '');
          main.appendChild(makeThumb(c));
          const txt = el('span', 'mb-card-t');
          txt.appendChild(el('b', '', c.name));
          if (c.sub) txt.appendChild(el('small', '', c.sub));
          if (c.meta) txt.appendChild(el('i', '', c.meta));
          main.appendChild(txt);
          wrap.appendChild(main);
          if (c.dir) {
            const d = el('a', 'mb-card-dir');
            d.href = c.dir; d.target = '_blank'; d.rel = 'noopener noreferrer';
            d.setAttribute('aria-label', T('اتجاهات إلى ', 'Directions to ') + c.name); d.title = T('اتجاهات Google', 'Google directions');
            d.innerHTML = ICON.nav;
            wrap.appendChild(d);
          }
          box.appendChild(wrap);
        });
        frag.appendChild(box);
      } else if (b.t === 'actions') {
        const box = el('div', 'mb-actions');
        b.items.forEach((a) => {
          const link = el('a', 'mb-btn' + (a.kind === 'primary' ? ' primary' : ''), a.label);
          link.href = a.href;
          if (a.ext) { link.target = '_blank'; link.rel = 'noopener noreferrer'; } else link.setAttribute('data-mb-link', '');
          box.appendChild(link);
        });
        frag.appendChild(box);
      }
    });
    return frag;
  }

  /* ───────── الرسائل ───────── */
  function scrollToNew(node) {
    const tall = node.offsetHeight > log.clientHeight * 0.8;
    log.scrollTop = tall ? Math.max(0, node.offsetTop - 12) : log.scrollHeight;
  }
  function addUser(text) {
    const m = el('div', 'mb-msg user');
    m.appendChild(el('div', 'mb-body', text));
    log.appendChild(m); log.scrollTop = log.scrollHeight;
  }
  function addBot(res) {
    const m = el('div', 'mb-msg bot');
    const body = el('div', 'mb-body');
    body.appendChild(renderBlocks(res.blocks));
    m.appendChild(body);
    log.appendChild(m);
    scrollToNew(m);
  }
  function showTyping() {
    hideTyping();
    const t = el('div', 'mb-typing'); t.innerHTML = '<i></i><i></i><i></i>';
    t.setAttribute('aria-label', T('يكتب…', 'Typing…'));
    log.appendChild(t); log.scrollTop = log.scrollHeight; state.typingEl = t;
  }
  function hideTyping() { if (state.typingEl) { state.typingEl.remove(); state.typingEl = null; } }

  function setChips(chips) {
    chipsBox.textContent = '';
    (chips || []).forEach((c) => {
      const b = el('button', 'mb-chip', c.label); b.type = 'button'; b.setAttribute('data-q', c.q);
      chipsBox.appendChild(b);
    });
    chipsBox.scrollLeft = 0;
  }
  function contextChips() {
    const p = state.page;
    if (p && p.destId != null && p.seed) {
      return [{ label: T('عن هذا المكان', 'About this place'), q: p.seed }].concat(p.chips || []);
    }
    return null;
  }

  function reply(q) {
    const res = Brain.answer(q, Object.assign({}, state.ctx, { lang: lang() }));
    Object.assign(state.ctx, res.ctx || {});
    return res;
  }
  function ask(q) {
    q = String(q || '').replace(/\s+/g, ' ').trim().slice(0, 200);
    if (!q) return;
    ensureStarted();
    addUser(q);
    showTyping();
    setTimeout(() => {
      let res;
      try { res = reply(q); } catch (e) {
        if (window.console) console.warn('[masar-bot]', e);
        res = { blocks: [{ t: 'p', parts: [T('حدث خطأ بسيط، جرّب صياغة أخرى للسؤال.', 'Something went wrong — please rephrase.')] }], chips: [] };
      }
      hideTyping();
      addBot(res);
      setChips(res.chips && res.chips.length ? res.chips : contextChips());
    }, reduceMotion() ? 0 : 380 + Math.random() * 260);
  }
  function ensureStarted() {
    if (state.started) return;
    state.started = true;
    const res = Brain.answer(T('أهلا', 'hello'), { lang: lang() });
    addBot(res);
    setChips(contextChips() || res.chips);
  }

  /* ───────── فتح وإغلاق النافذة ───────── */
  function openChat(seed) {
    hideBubble();
    if (!state.open) {
      state.open = true;
      panel.hidden = false;
      root.setAttribute('data-open', 'true');
      fab.setAttribute('aria-expanded', 'true');
    }
    ensureStarted();
    if (seed) ask(seed);
    else if (!isMobile()) setTimeout(() => input.focus(), 60);
    setTimeout(() => { log.scrollTop = log.scrollHeight; }, 30);
  }
  function closeChat(returnFocus) {
    if (!state.open) return;
    state.open = false;
    panel.hidden = true;
    root.setAttribute('data-open', 'false');
    fab.setAttribute('aria-expanded', 'false');
    if (returnFocus !== false) fab.focus({ preventScroll: true });
  }
  function resetChat() {
    log.textContent = ''; chipsBox.textContent = '';
    state.ctx = state.page && state.page.destId != null ? { focusId: state.page.destId } : {};
    state.started = false;
    ensureStarted();
  }

  /* ───────── فقاعة الكلام ───────── */
  let bubbleTimer = 0, typeTimer = 0, speakTimer = 0, bubbleHover = false;
  function hideBubble() {
    clearTimeout(bubbleTimer); clearInterval(typeTimer);
    bubble.hidden = true; root.removeAttribute('data-speaking');
  }
  function armBubbleHide(len) {
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => { if (bubbleHover) armBubbleHide(4000); else hideBubble(); }, Math.min(18000, Math.max(9000, 7000 + len * 55)));
  }
  function showBubble(intro) {
    if (state.open) return;
    clearInterval(typeTimer);
    bubbleTitle.textContent = intro.title;
    bubbleChips.textContent = '';
    const open = el('button', 'mb-chip', intro.seed ? T('تفاصيل أكثر', 'More details') : T('اسألني', 'Ask me'));
    open.type = 'button'; open.setAttribute('data-mb-open', intro.seed || '');
    bubbleChips.appendChild(open);
    (intro.chips || []).forEach((c) => { const b = el('button', 'mb-chip', c.label); b.type = 'button'; b.setAttribute('data-mb-open', c.q); bubbleChips.appendChild(b); });
    const words = String(intro.text || '').split(' ');
    bubbleText.textContent = '';
    const typed = el('span'), ghost = el('span', 'mb-ghost', words.join(' '));
    bubbleText.appendChild(typed); bubbleText.appendChild(ghost);
    bubble.hidden = false;
    root.setAttribute('data-speaking', 'true');
    // كتابة تدريجية كلمة بكلمة (تظهر كاملة فورًا إن كان المستخدم يفضّل تقليل الحركة)
    if (reduceMotion() || words.length < 2) { typed.textContent = words.join(' '); ghost.textContent = ''; }
    else {
      let i = 0;
      const step = Math.max(35, Math.min(70, 2600 / words.length));
      typeTimer = setInterval(() => {
        i++;
        typed.textContent = words.slice(0, i).join(' ');
        ghost.textContent = words.slice(i).join(' ') ? ' ' + words.slice(i).join(' ') : '';
        if (i >= words.length) { clearInterval(typeTimer); ghost.textContent = ''; }
      }, step);
    }
    armBubbleHide(String(intro.text || '').length);
  }

  /* ───────── متابعة تغيّر الصفحة (الموقع صفحة واحدة بروابط #/) ───────── */
  function currentRoute() {
    const raw = location.hash.replace(/^#/, '') || '/';
    const i = raw.indexOf('?');
    let path = i < 0 ? raw : raw.slice(0, i);
    try { path = decodeURIComponent(path); } catch (e) { /* يبقى كما هو */ }
    path = (path || '/').replace(/\/+$/, '') || '/';
    return { path, query: new URLSearchParams(i < 0 ? '' : raw.slice(i + 1)) };
  }
  function updateCtxBar() {
    const p = state.page;
    if (p && p.destId != null) {
      ctxBar.hidden = false; ctxBar.textContent = '';
      const icon = el('span'); icon.innerHTML = ICON.pin; icon.firstChild.setAttribute('width', '15'); icon.firstChild.setAttribute('height', '15');
      ctxBar.appendChild(icon);
      ctxBar.appendChild(document.createTextNode(T('تتصفح الآن: ', 'Viewing: ')));
      ctxBar.appendChild(el('b', '', String(p.title).split(' · ')[0]));
    } else { ctxBar.hidden = true; }
  }

  let lastKey = null, lastLang = lang(), firstRun = true;
  function onRoute() {
    const { path, query } = currentRoute();
    const lg = lang();
    if (lg !== lastLang) { lastLang = lg; applyLang(); hideBubble(); }
    let intro = null;
    try { intro = Brain.routeIntro(path, query, lg); } catch (e) { intro = null; }
    state.page = intro;
    if (intro && intro.destId != null) state.ctx.focusId = intro.destId;
    updateCtxBar();
    const key = intro ? intro.key : 'p:' + path;
    if (key === lastKey) return;          // نفس الصفحة (مثلًا إعادة رسم بعد إضافة للمفضلة)
    lastKey = key;
    clearTimeout(speakTimer);
    const fromChat = state.fromChat; state.fromChat = false;
    if (!intro) { hideBubble(); return; }
    if (state.open) {
      // النافذة مفتوحة: اكتب تفاصيل الوجهة الجديدة في المحادثة (إلا إذا جاء التنقل من بطاقة داخلها)
      if (intro.destId != null && intro.seed && !fromChat) { ask(intro.seed); }
      else if (contextChips()) setChips(contextChips());
      return;
    }
    if (!state.talk) { hideBubble(); return; }
    if (intro.greeting) { if (ssGet('masar-bot-greeted')) { hideBubble(); return; } ssSet('masar-bot-greeted', '1'); }
    const delay = firstRun ? 1800 : 550;
    firstRun = false;
    speakTimer = setTimeout(() => { if (!state.open && state.talk) showBubble(intro); }, delay);
  }
  firstRun = true;
  window.addEventListener('hashchange', () => setTimeout(onRoute, 40));
  // الموقع يعيد رسم الصفحة بعد وصول بيانات Supabase أو تغيير اللغة: نلتقط ذلك دون تكرار الكلام
  const origRender = window.render;
  if (typeof origRender === 'function' && !origRender.__mb) {
    const wrapped = function () { const r = origRender.apply(this, arguments); setTimeout(onRoute, 60); return r; };
    wrapped.__mb = true;
    try { window.render = wrapped; } catch (e) { /* لا بأس */ }
  }

  /* ───────── الأحداث ───────── */
  root.addEventListener('click', (e) => {
    const t = e.target.closest('[data-act],[data-q],[data-mb-open],[data-mb-link],#mb-fab');
    if (!t || !root.contains(t)) return;
    if (t.id === 'mb-fab') { state.open ? closeChat() : openChat(); return; }
    const act = t.getAttribute('data-act');
    if (act === 'close') { closeChat(); return; }
    if (act === 'bubble-close') { hideBubble(); return; }
    if (act === 'clear') { resetChat(); return; }
    if (act === 'talk') {
      state.talk = !state.talk; lsSet('masar-bot-talk', state.talk ? 'on' : 'off');
      t.setAttribute('aria-pressed', state.talk ? 'true' : 'false');
      if (!state.talk) hideBubble();
      return;
    }
    if (t.hasAttribute('data-q')) { ask(t.getAttribute('data-q')); return; }
    if (t.hasAttribute('data-mb-open')) { openChat(t.getAttribute('data-mb-open') || ''); return; }
    if (t.hasAttribute('data-mb-link')) {
      // رابط داخلي إلى صفحة في الموقع: لا نكرر الكلام، ونغلق النافذة على الجوال ليظهر المحتوى
      state.fromChat = true;
      setTimeout(() => window.scrollTo(0, 0), 0);
      if (isMobile()) closeChat(false);
    }
  });
  form.addEventListener('submit', (e) => { e.preventDefault(); const v = input.value; input.value = ''; ask(v); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && state.open) closeChat(); });
  bubble.addEventListener('mouseenter', () => { bubbleHover = true; });
  bubble.addEventListener('mouseleave', () => { bubbleHover = false; });
  bubble.addEventListener('focusin', () => { bubbleHover = true; });
  bubble.addEventListener('focusout', () => { bubbleHover = false; });
  // الضغط على نص الفقاعة نفسه يفتح المحادثة بتفاصيل المكان
  bubbleText.addEventListener('click', () => openChat(state.page && state.page.seed ? state.page.seed : ''));

  applyLang();
  onRoute();
})();
