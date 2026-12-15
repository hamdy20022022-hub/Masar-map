/* مسار — واجهة الروبوت العائم ونافذة الدردشة
   الروبوت مجسّم ثلاثي الأبعاد (robot3d.js) يتجوّل بحرية في كل أنحاء الصفحة ويمكن سحبه بالفأرة أو الإصبع.
   وعند فتح وجهة (أو محافظة) تخرج له «فقاعة كلام» تكتب تفاصيلها.
   بالضغط عليه تُفتح نافذة دردشة يسأل فيها الزائر ما يشاء، والإجابات من assistant-engine.js (بيانات الموقع فقط).
   إن لم يدعم الجهاز WebGL يظهر بدلًا منه رسم مسطّح بسيط (يعمل بنفس الطريقة). */
(function () {
  'use strict';
  const SRC = (document.currentScript && document.currentScript.src) || '';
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
    roam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/><g class="mb-off"><path d="M5 5l14 14"/></g></svg>',
    send: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.4 20.6L22 12 3.4 3.4 3.3 10l13 2-13 2z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    nav: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l18-8-8 18-2-8z"/></svg>',
  };

  /* ───────── الحالة ───────── */
  const state = {
    open: false,
    talk: lsGet('masar-bot-talk') !== 'off',
    roam: lsGet('masar-bot-roam') !== 'off',   // التجوال الحر في الصفحة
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
        '<button type="button" class="mb-ibtn" data-act="roam" aria-pressed="true">' + ICON.roam + '</button>' +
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
    '<button type="button" class="mb-fab" id="mb-fab" aria-expanded="false" aria-controls="mb-panel">' +
      '<span class="mb-3d" id="mb-3d" aria-hidden="true"></span><span class="mb-flat" aria-hidden="true">' + ROBOT + '</span><span class="mb-hit" id="mb-hit"></span>' +
    '</button>';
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
    $('mb-foot').textContent = T('أجيب أولًا من بيانات مسار، وأستعين بالذكاء الاصطناعي عند الحاجة — تحقق من المعلومات قبل السفر.', 'I answer from Masar data first and use AI when needed — verify details before travelling.');
    fab.setAttribute('aria-label', T('افتح مرشد مسار الذكي (يمكن سحبه)', 'Open the Masar smart guide (draggable)'));
    bubble.querySelector('.mb-bubble-x').setAttribute('aria-label', T('إغلاق', 'Close'));
    panel.setAttribute('aria-label', T('مرشد مسار الذكي', 'Masar smart guide'));
    const [btnTalk, btnRoam, btnClear, btnClose] = panel.querySelectorAll('.mb-ibtn');
    btnTalk.setAttribute('aria-label', T('تعليق الروبوت التلقائي على الصفحات', 'Automatic page comments'));
    btnTalk.title = T('تشغيل/إيقاف تعليق الروبوت على الوجهات', 'Turn the robot’s page comments on/off');
    btnRoam.setAttribute('aria-label', T('تجوّل الروبوت في الصفحة', 'Robot roams the page'));
    btnRoam.title = T('تشغيل/إيقاف تجوّل الروبوت في الصفحة (يمكنك أيضًا سحبه)', 'Turn the robot’s roaming on/off (you can also drag it)');
    btnRoam.setAttribute('aria-pressed', state.roam ? 'true' : 'false');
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
    emote('talk', 1300);
  }
  function showTyping() {
    hideTyping();
    const t = el('div', 'mb-typing'); t.innerHTML = '<i></i><i></i><i></i>';
    t.setAttribute('aria-label', T('يكتب…', 'Typing…'));
    log.appendChild(t); log.scrollTop = log.scrollHeight; state.typingEl = t;
    emote('think');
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
  function formatAIAnswer(value) {
    const lines = String(value || '').replace(/\\r/g, '').split('\\n');
    const blocks = [];
    let paragraph = [];
    let bullets = [];
    const clean = (s) => s
      .replace(/^\\s{0,3}#{1,4}\\s*/, '')
      .replace(/\\*\\*(.*?)\\*\\*/g, '$1')
      .replace(/__(.*?)__/g, '$1')
      .replace(/\\*(.*?)\\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .trim();
    const flushParagraph = () => {
      const text = clean(paragraph.join(' ').replace(/\\s+/g, ' '));
      if (text) blocks.push({ t: 'p', parts: [text] });
      paragraph = [];
    };
    const flushBullets = () => {
      if (bullets.length) blocks.push({ t: 'ul', items: bullets.map((item) => [clean(item)]) });
      bullets = [];
    };
    lines.forEach((raw) => {
      const line = raw.trim();
      if (!line) { flushParagraph(); flushBullets(); return; }
      const bullet = line.match(/^(?:[-*•] |\\d+[.)]\\s+)(.+)$/);
      if (bullet) {
        flushParagraph();
        bullets.push(bullet[1]);
      } else {
        flushBullets();
        paragraph.push(line);
      }
    });
    flushParagraph();
    flushBullets();
    return blocks.length ? blocks : [{ t: 'p', parts: [clean(value)] }];
  }

  async function askAI(q) {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: q, language: lang() })
    });
    if (!response.ok) throw new Error('AI request failed: ' + response.status);
    const data = await response.json();
    if (!data || typeof data.answer !== 'string' || !data.answer.trim()) throw new Error('Empty AI response');
    return { blocks: formatAIAnswer(data.answer), chips: [
      { label: T('أبرز الوجهات', 'Top destinations'), q: T('أبرز الوجهات', 'Top destinations') },
      { label: T('خطة رحلة', 'Plan a trip'), q: T('اقترح لي خطة رحلة', 'Suggest a trip plan') },
      { label: T('تواصل معنا', 'Contact us'), q: T('تواصل معنا', 'Contact us') }
    ] };
  }
  function ask(q) {
    q = String(q || '').replace(/\s+/g, ' ').trim().slice(0, 200);
    if (!q) return;
    ensureStarted();
    addUser(q);
    showTyping();
    setTimeout(async () => {
      let res;
      try {
        res = reply(q);
        if (res && res.aiFallback) {
          try { res = await askAI(q); }
          catch (aiError) {
            if (window.console) console.warn('[masar-ai]', aiError);
            // عند تعذر الاتصال، نعرض الإجابة المحلية الأصلية دون تعطيل الروبوت.
            res = reply(q);
          }
        }
      } catch (e) {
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
      measure(); emote('wave');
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
    measure();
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
    positionBubble();
    emote('talk', Math.min(6000, 700 + words.length * 260));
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
    // router.js now uses clean History API paths (e.g. /destinations/shibam),
    // so location.hash is usually empty. Prefer its canonical route helper.
    if (typeof window.hashParts === 'function') {
      const route = window.hashParts();
      return {
        path: (route.path || '/').replace(/\/+$/, '') || '/',
        query: route.query instanceof URLSearchParams
          ? route.query
          : new URLSearchParams(route.query || '')
      };
    }
    // Backward compatibility with legacy hash routes and direct URLs.
    const hashRoute = location.hash.replace(/^#/, '');
    const raw = hashRoute || (location.pathname + location.search) || '/';
    const i = raw.indexOf('?');
    let path = i < 0 ? raw : raw.slice(0, i);
    try { path = decodeURIComponent(path); } catch (e) { /* keep raw */ }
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
    if (t.id === 'mb-fab') { if (bot.justDragged) return; state.open ? closeChat() : openChat(); return; }
    const act = t.getAttribute('data-act');
    if (act === 'close') { closeChat(); return; }
    if (act === 'bubble-close') { hideBubble(); return; }
    if (act === 'clear') { resetChat(); return; }
    if (act === 'roam') {
      state.roam = !state.roam; lsSet('masar-bot-roam', state.roam ? 'on' : 'off');
      t.setAttribute('aria-pressed', state.roam ? 'true' : 'false');
      if (state.roam) { bot.parkX = null; bot.parkY = null; bot.phase = 'dwell'; bot.dwellUntil = performance.now() + 700; }
      else { bot.parkX = bot.x; bot.parkY = bot.y; }
      return;
    }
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


  /* ───────── الروبوت ثلاثي الأبعاد: الحجم والتجوّل الحر والسحب ───────── */
  const ROBOT_VER = '1';
  const BASE = SRC ? SRC.replace(/[^\/]*$/, '') : '';
  const slot3d = $('mb-3d'), hit = $('mb-hit'), avatarBox = panel.querySelector('.mb-avatar');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const damp = (cur, target, k, dt) => cur + (target - cur) * (1 - Math.exp(-k * dt));
  const bot = {
    x: 0, y: 0, vx: 0, vy: 0, w: 170, h: 198, lastBX: -999, lastBY: -999,
    phase: 'enter',            // enter (يدخل الشاشة) | fly (يطير إلى نقطة) | dwell (يقف ويطفو)
    tx: 0, ty: 0, dwellUntil: 0, cell: -1,
    dragging: false, hovered: false, focused: false, pd: null, gx: 0, gy: 0, justDragged: false,
    pinUntil: 0, parkX: null, parkY: null,   // بعد أن يسحبه الزائر يبقى حيث تركه
    px: -1, py: -1, lastMove: 0,
    r3d: null, ready: false, started: false,
  };

  /* حركات وجه الروبوت (للنسخة ثلاثية الأبعاد فقط) */
  function emote(kind, ms) {
    const r = bot.r3d; if (!r) return;
    if (kind === 'wave') { r.wave(1800); r.setExpression('happy', 2200); }
    else if (kind === 'talk') { r.wave(1500); r.setExpression('happy', (ms || 1500) + 600); r.speak(ms || 1500); }
    else if (kind === 'think') r.setExpression('think', 0);
  }

  const vp = () => ({ w: root.clientWidth || window.innerWidth, h: root.clientHeight || window.innerHeight });
  function measure() { const w = fab.offsetWidth, h = fab.offsetHeight; if (w && h) { bot.w = w; bot.h = h; } }
  function bounds() { const v = vp(), m = 4; return { v, minX: m, maxX: Math.max(m, v.w - bot.w - m), minY: m, maxY: Math.max(m, v.h - bot.h - m) }; }
  function parkPos(b) { return { x: root.getAttribute('dir') === 'rtl' ? b.minX + 6 : b.maxX - 6, y: b.maxY - 6 }; }
  function dockPos(b) {            // بجانب نافذة الدردشة وهي مفتوحة
    const r = panel.getBoundingClientRect();
    const onLeft = (r.left + r.right) / 2 < b.v.w / 2;
    return { x: clamp(onLeft ? r.right + 8 : r.left - bot.w - 8, b.minX, b.maxX), y: b.maxY - 6 };
  }
  function pickTarget(b) {         // نقطة عشوائية في خانة مختلفة من شبكة 3×3 لتغطية كل الاتجاهات
    let cell = bot.cell, x = bot.x, y = bot.y;
    for (let i = 0; i < 8; i++) {
      do { cell = Math.floor(Math.random() * 9); } while (cell === bot.cell);
      const cx = cell % 3, cy = Math.floor(cell / 3);
      x = b.minX + (cx + 0.12 + Math.random() * 0.76) / 3 * (b.maxX - b.minX);
      y = b.minY + (cy + 0.12 + Math.random() * 0.76) / 3 * (b.maxY - b.minY);
      if (Math.hypot(x - bot.x, y - bot.y) > Math.min(b.v.w, b.v.h) * 0.22) break;
    }
    bot.cell = cell; bot.tx = x; bot.ty = y;
  }

  function positionBubble() {
    if (bubble.hidden) return;
    const v = vp(), bw = bubble.offsetWidth, bh = bubble.offsetHeight;
    const cx = bot.x + bot.w / 2;
    const below = bot.y + bot.h * 0.13 - bh - 6 < 8;       // لا مساحة كافية فوق الروبوت
    const top = below ? Math.min(v.h - bh - 8, bot.y + bot.h * 0.8) : bot.y + bot.h * 0.13 - bh - 6;
    const left = clamp(cx - bw / 2, 8, Math.max(8, v.w - bw - 8));
    bubble.classList.toggle('below', below);
    bubble.style.left = left.toFixed(1) + 'px';
    bubble.style.top = Math.max(8, top).toFixed(1) + 'px';
    bubble.style.setProperty('--tx', clamp(cx - left, 24, Math.max(24, bw - 24)).toFixed(1) + 'px');
  }

  let lastTs = 0;
  function frame(ts) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (ts - lastTs) / 1000) || 0.016; lastTs = ts;
    if (!fab.offsetWidth) return;                           // مخفي (نافذة الجوال مفتوحة)
    step(dt, ts);
  }
  function step(dt, now) {
    const b = bounds();
    let tx = bot.x, ty = bot.y, vmax = 300, direct = false;
    if (bot.dragging) { direct = true; tx = bot.gx; ty = bot.gy; }
    else if (state.open && !isMobile()) {                    // النافذة مفتوحة: يقف بجانبها
      const d = dockPos(b); tx = d.x; ty = d.y; vmax = 560; bot.phase = 'dwell'; bot.dwellUntil = now + 1400;
    } else if (bot.phase === 'enter') {                      // دخول من أسفل الشاشة
      const p = parkPos(b); tx = p.x; ty = p.y; vmax = 640;
      if (Math.hypot(tx - bot.x, ty - bot.y) < 14) { bot.phase = 'dwell'; bot.dwellUntil = now + 4500; }
    } else if (!state.roam || reduceMotion()) {              // التجوّل متوقف: يبقى في مكانه
      const p = bot.parkX != null ? { x: clamp(bot.parkX, b.minX, b.maxX), y: clamp(bot.parkY, b.minY, b.maxY) } : parkPos(b);
      tx = p.x; ty = p.y; vmax = 420;
    } else if (!(bot.hovered || bot.focused || !bubble.hidden || now < bot.pinUntil)) {
      if (bot.phase === 'fly') {
        tx = bot.tx; ty = bot.ty;
        if (Math.hypot(tx - bot.x, ty - bot.y) < 16 && Math.hypot(bot.vx, bot.vy) < 45) {
          bot.phase = 'dwell'; bot.dwellUntil = now + 2800 + Math.random() * 4200;
          if (bot.r3d && Math.random() < 0.4) bot.r3d.wave(1700);
        }
      } else if (now >= bot.dwellUntil) { pickTarget(b); bot.phase = 'fly'; }
    }
    // الحركة
    if (direct) {
      const nx = damp(bot.x, tx, 26, dt), ny = damp(bot.y, ty, 26, dt);
      bot.vx = damp(bot.vx, (nx - bot.x) / dt, 12, dt); bot.vy = damp(bot.vy, (ny - bot.y) / dt, 12, dt);
      bot.x = nx; bot.y = ny;
    } else {
      const dx = tx - bot.x, dy = ty - bot.y, dist = Math.hypot(dx, dy);
      let dvx = 0, dvy = 0;
      if (dist > 0.5) {
        const sp = Math.min(vmax, dist * 1.6);
        dvx = dx / dist * sp; dvy = dy / dist * sp;
        if (bot.phase === 'fly' && dist > 90) { const w = Math.sin(now * 0.0017) * 55; dvx += -dy / dist * w; dvy += dx / dist * w; }
      }
      bot.vx = damp(bot.vx, dvx, 2.6, dt); bot.vy = damp(bot.vy, dvy, 2.6, dt);
      bot.x += bot.vx * dt; bot.y += bot.vy * dt;
    }
    if (bot.phase !== 'enter') {
      const nx = clamp(bot.x, b.minX, b.maxX), ny = clamp(bot.y, b.minY, b.maxY);
      if (nx !== bot.x) bot.vx = 0; if (ny !== bot.y) bot.vy = 0;
      bot.x = nx; bot.y = ny;
    }
    if (Math.abs(bot.x - bot.lastBX) > 0.2 || Math.abs(bot.y - bot.lastBY) > 0.2) {
      fab.style.transform = 'translate3d(' + bot.x.toFixed(1) + 'px,' + bot.y.toFixed(1) + 'px,0)';
      bot.lastBX = bot.x; bot.lastBY = bot.y;
      positionBubble();
    }
    // العينان والرأس: يتابع المؤشر، أو اتجاه الحركة، أو نافذة الدردشة
    if (bot.r3d) {
      const cx = bot.x + bot.w / 2, cy = bot.y + bot.h * 0.4;
      let lx, ly;
      if (state.open && !isMobile()) { const r = panel.getBoundingClientRect(); lx = clamp(((r.left + r.right) / 2 - cx) / 260, -1, 1); ly = -0.1; }
      else if (bot.px >= 0 && now - bot.lastMove < 6000) { lx = clamp((bot.px - cx) / 340, -1, 1); ly = clamp((bot.py - cy) / 260, -1, 1); }
      else { lx = clamp(bot.vx / 380, -1, 1) * 0.8; ly = 0; }
      bot.r3d.setLook(lx, ly); bot.r3d.setVelocity(bot.vx, bot.vy);
    }
  }

  /* السحب: فأرة أو لمس. تحريك أقل من 7 بكسل يُعدّ ضغطة (يفتح المحادثة) */
  hit.addEventListener('pointerdown', (e) => {
    if (e.button != null && e.button !== 0) return;
    bot.pd = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: e.clientX - bot.x, oy: e.clientY - bot.y, moved: false };
    try { hit.setPointerCapture(e.pointerId); } catch (err) { /* لا بأس */ }
  });
  hit.addEventListener('pointermove', (e) => {
    const d = bot.pd; if (!d || e.pointerId !== d.id) return;
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 7) {
      d.moved = true; bot.dragging = true; root.setAttribute('data-drag', 'true');
      if (bot.r3d) bot.r3d.setExpression('surprise', 0);
    }
    if (d.moved) { const b = bounds(); bot.gx = clamp(e.clientX - d.ox, b.minX, b.maxX); bot.gy = clamp(e.clientY - d.oy, b.minY, b.maxY); }
  });
  function endDrag(e) {
    const d = bot.pd; if (!d || (e && e.pointerId !== d.id)) return;
    bot.pd = null;
    try { hit.releasePointerCapture(d.id); } catch (err) { /* لا بأس */ }
    if (!d.moved) return;
    bot.dragging = false; root.removeAttribute('data-drag');
    bot.pinUntil = performance.now() + 20000;                 // يبقى حيث تركه 20 ثانية ثم يكمل تجواله
    if (!state.roam) { bot.parkX = bot.x; bot.parkY = bot.y; }
    bot.justDragged = true; setTimeout(() => { bot.justDragged = false; }, 80);
    if (bot.r3d) { bot.r3d.setExpression('happy', 1800); bot.r3d.wave(1400); }
  }
  hit.addEventListener('pointerup', endDrag);
  hit.addEventListener('pointercancel', endDrag);
  hit.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { bot.hovered = true; if (bot.r3d) bot.r3d.setExpression('happy', 1600); } });
  hit.addEventListener('pointerleave', () => { bot.hovered = false; });
  fab.addEventListener('focus', () => { try { bot.focused = fab.matches(':focus-visible'); } catch (e) { bot.focused = false; } });
  fab.addEventListener('blur', () => { bot.focused = false; });
  window.addEventListener('pointermove', (e) => { bot.px = e.clientX; bot.py = e.clientY; bot.lastMove = performance.now(); }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => { bot.px = -1; });
  window.addEventListener('resize', () => { measure(); positionBubble(); });

  /* ───────── تحميل المجسّم (كسول، بعد اكتمال تحميل الصفحة) ───────── */
  function setAvatar() {
    if (!bot.r3d || !avatarBox) return;
    const url = bot.r3d.snapshot();
    if (!url || url.length < 2500) return;
    const img = new Image(); img.alt = ''; img.src = url;
    avatarBox.textContent = ''; avatarBox.appendChild(img);
  }
  function hasWebGL() {
    try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; }
  }
  function launch() {          // أول ظهور: يدخل الروبوت من أسفل الشاشة إلى زاويته
    measure();
    if (bot.started) return;
    bot.started = true;
    const b = bounds(), p = parkPos(b), calm = reduceMotion();
    bot.x = p.x; bot.y = calm ? p.y : b.v.h + 30;
    bot.phase = calm ? 'dwell' : 'enter'; bot.dwellUntil = performance.now() + 4500;
    fab.setAttribute('data-ready', 'true');
    requestAnimationFrame(frame);
  }
  function useFlat() {
    clearTimeout(bot.timer);
    if (bot.r3d) { try { bot.r3d.destroy(); } catch (e) { /* لا بأس */ } bot.r3d = null; }
    slot3d.textContent = '';
    fab.classList.remove('is-3d'); fab.classList.add('is-flat');
    launch();
  }
  function use3D() {
    try {
      if (!window.MasarRobot3D || !window.MasarRobot3D.supported()) throw new Error('no-webgl');
      fab.classList.add('is-3d');
      bot.r3d = window.MasarRobot3D.create(slot3d, {
        logoUrl: BASE + 'robot-logo.svg', reducedMotion: reduceMotion(),
        onReady: () => { if (bot.ready) return; bot.ready = true; clearTimeout(bot.timer); launch(); setTimeout(setAvatar, 700); },
      });
      bot.r3d.canvas.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); useFlat(); });
    } catch (e) { if (window.console) console.warn('[masar-bot] 3D unavailable', e); useFlat(); }
  }
  function loadRobot() {
    const conn = navigator.connection;
    if (!hasWebGL() || (conn && conn.saveData)) { useFlat(); return; }
    bot.timer = setTimeout(() => { if (!bot.ready) useFlat(); }, 9000);
    if (window.MasarRobot3D) { use3D(); return; }
    const s = document.createElement('script');
    s.src = BASE + 'robot3d.js?v=' + ROBOT_VER; s.async = true;
    s.onload = use3D; s.onerror = useFlat;
    document.head.appendChild(s);
  }
  if (document.readyState === 'complete') setTimeout(loadRobot, 250);
  else window.addEventListener('load', () => setTimeout(loadRobot, 250));

  applyLang();
  onRoute();
})();
