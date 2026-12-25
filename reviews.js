/* مسار — تقييمات وتعليقات الزوار (Supabase Auth)
   - لا يُسمح بالتعليق إلا لحساب بريد إلكتروني موثّق.
   - كل تقييم جديد يُحفظ مخفيًا حتى اعتماد المدير.
   - الحماية النهائية مفروضة في PostgreSQL RLS، وليست في الواجهة فقط.
   يُحمَّل هذا الملف بعد app.js: يستبدل عرض قسم «تقييم الزوار» في صفحة الوجهة ويحدّث نجوم البطاقات
   بالتقييمات الحقيقية، دون تعديل app.js. */
(function () {
  'use strict';
  if (window.MasarReviews) return;

  /* ───────── الاتصال بـ Supabase ───────── */
  let cfg = window.MASAR_SUPABASE_CONFIG || {};
  try { cfg = { ...cfg, ...JSON.parse(localStorage.getItem('masar-supabase-config') || '{}') }; } catch (e) { /* تجاهل */ }
  const configured = !!(window.supabase && cfg.url && !/YOUR-PROJECT/.test(cfg.url) && cfg.anonKey && !/YOUR_SUPABASE/.test(cfg.anonKey));
  const sb = configured ? window.supabase.createClient(cfg.url, cfg.anonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null;
  let authUser = null;

  const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* التخزين غير متاح */ } };

  /* ───────── البيانات ───────── */
  const COLS = 'id,destination_id,name,rating,comment,created_at';
  let byDest = new Map(), cache = new Map();

  const toReview = (r) => ({
    id: r.id,
    dest: String(r.destination_id),
    name: String(r.name || '').trim(),
    rating: Math.min(5, Math.max(1, Math.round(+r.rating || 1))),
    text: String(r.comment || '').trim(),
    t: Date.parse(r.created_at) || 0,
  });
  function addLocal(r) {
    if (!byDest.has(r.dest)) byDest.set(r.dest, []);
    byDest.get(r.dest).push(r);
    cache.delete(r.dest);
  }
  function forDest(id) { return (byDest.get(String(id)) || []).slice().sort((a, b) => b.t - a.t); }
  function stats(id) {
    id = String(id);
    if (cache.has(id)) return cache.get(id);
    const list = byDest.get(id) || [], dist = [0, 0, 0, 0, 0];
    let sum = 0;
    list.forEach((r) => { dist[r.rating - 1]++; sum += r.rating; });
    const s = { count: list.length, avg: list.length ? sum / list.length : 0, dist };
    cache.set(id, s);
    return s;
  }

  let loaded = false;
  // آخر 1000 تقييم معتمد (الحد الأقصى الافتراضي في Supabase). عند كبر العدد كثيرًا يُستحسن عرض مجمّع (View) للمتوسطات.
  async function load() {
    if (!sb) return false;
    try {
      const { data, error } = await sb.from('reviews').select(COLS).eq('approved', true).order('created_at', { ascending: false }).limit(1000);
      if (error) { console.warn('Masar reviews: تعذّرت قراءة التقييمات (هل شغّلت supabase-reviews.sql؟):', error.message); return false; }
      byDest = new Map(); cache = new Map();
      (data || []).forEach((r) => addLocal(toReview(r)));
      loaded = true;
      refreshPage();
      return true;
    } catch (e) { console.warn('Masar reviews unavailable', e); return false; }
  }
  function refreshPage() {
    if (document.querySelector('.review-form, .review-auth-form')) return;          // لا نقاطع زائرًا يكتب تعليقه
    if (typeof window.render === 'function') window.render();
  }

  async function submit(o) {
    if (!sb) throw new Error('خدمة التقييمات غير متاحة حاليًا.');
    if (Date.now() - (+lsGet('masar-review-ts') || 0) < 30000) throw new Error('يرجى الانتظار قليلًا قبل إرسال تقييم آخر.');
    const { data: authData, error: authError } = await sb.auth.getUser();
    if (authError || !authData?.user?.id || !authData.user.email_confirmed_at) {
      authUser = null;
      throw new Error('يجب تسجيل الدخول ببريد إلكتروني موثّق قبل إرسال التعليق.');
    }
    authUser = authData.user;
    const row = {
      user_id: authData.user.id,
      destination_id: String(o.dest).slice(0, 100),
      name: String(o.name).trim().slice(0, 60),
      rating: Math.round(+o.rating),
      comment: String(o.text).trim().slice(0, 1000),
    };
    const { error } = await sb.from('reviews').insert(row);
    if (error) { console.warn('Masar reviews insert:', error.message); throw new Error('تعذّر إرسال التقييم الآن، حاول لاحقًا.'); }
    lsSet('masar-review-ts', String(Date.now()));
    // لا نعرض التقييم محليًا قبل اعتماد المدير؛ سيظهر بعد إعادة تحميل التقييمات المعتمدة.
  }

  /* ───────── العرض ───────── */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>'"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[c]));
  const isAr = () => lsGet('masar-lang') !== 'en';
  const tr = (a, b) => (isAr() ? a : b);
  const stars = (v) => '<span class="stars">' + [1, 2, 3, 4, 5].map((i) => (i <= Math.round(v) ? '★' : '☆')).join('') + '</span>';
  const dateOf = (t) => { try { return t ? new Date(t).toISOString().slice(0, 10) : ''; } catch (e) { return ''; } };

  // نجوم البطاقات وأعلى صفحة الوجهة: التقييم الحقيقي إن وُجد، وإلا يبقى العرض الأصلي
  const origRatingRow = typeof window.ratingRow === 'function' ? window.ratingRow : null;
  window.ratingRow = function (d) {
    const s = d ? stats(d.id) : null;
    if (s && s.count > 0) {
      return `<div class="rating">${stars(s.avg)} <b>${s.avg.toFixed(1)}</b><span class="muted">(${s.count} ${tr('تقييم', 'reviews')})</span></div>`;
    }
    return origRatingRow ? origRatingRow(d) : '';
  };

  const PAGE = 20;
  let limit = PAGE, limitFor = '', thanksFor = '';

  function block(id) {
    const st = stats(id), list = forDest(id);
    const summary = st.count
      ? `<div class="reviews-box"><div style="text-align:center"><div style="font-size:48px;font-weight:700">${st.avg.toFixed(1)}</div>${stars(st.avg)}<div class="muted">${st.count} ${tr('تقييم', 'reviews')}</div></div><div>${[5, 4, 3, 2, 1].map((n) => {
        const pct = Math.round(st.dist[n - 1] / st.count * 100);
        return `<div style="display:flex;align-items:center;gap:10px;font-size:12px;margin:7px 0"><span style="width:50px">${n} ${tr('نجوم', 'stars')}</span><div class="bar" style="flex:1"><i style="width:${pct}%"></i></div><span>${pct}%</span></div>`;
      }).join('')}</div></div>`
      : `<p class="muted">${tr('لا توجد آراء من الزوار بعد — كن أول من يشارك تجربته.', 'No visitor reviews yet — be the first to share your experience.')}</p>`;
    const thanks = thanksFor === id ? `<p role="status" style="color:#1b7160;font-weight:600;margin:12px 0">${tr('شكرًا لك! استلمنا تقييمك، وسيظهر بعد مراجعته واعتماده.', 'Thank you! Your review was received and will appear after moderation.')}</p>` : '';
    thanksFor = '';
    const items = list.slice(0, limit).map((r) => `<div class="review"><div class="review-head"><span class="avatar">${esc([...r.name][0] || '؟')}</span><div class="grow"><b>${esc(r.name)}</b><div class="muted" style="font-size:11px">${esc(dateOf(r.t))}</div></div>${stars(r.rating)}</div><p>${esc(r.text)}</p></div>`).join('');
    const more = list.length > limit ? `<p style="text-align:center;margin-top:18px"><button type="button" class="btn btn-outline" onclick="MasarReviews.more()">${tr('عرض المزيد', 'Show more')}</button></p>` : '';
    const action = authUser && authUser.email_confirmed_at
      ? `<button type="button" class="btn btn-primary" onclick="MasarReviews.openForm()">${tr('أضف تقييمك', 'Add your review')}</button><button type="button" class="btn btn-outline" style="margin-inline-start:8px" onclick="MasarReviews.signOut()">${tr('تسجيل الخروج', 'Sign out')}</button><small class="muted" style="display:block;margin-top:6px">${esc(authUser.email || '')}</small>`
      : `<p class="muted">${tr('لإضافة تعليق، سجّل حسابًا ببريدك الإلكتروني وفعّل البريد من رسالة التأكيد أولًا.', 'To comment, create an account with your email and verify it using the confirmation email.')}</p><button type="button" class="btn btn-primary" onclick="MasarReviews.openAuthForm()">${tr('تسجيل / دخول بالبريد الإلكتروني', 'Sign up / Sign in with email')}</button>`;
    return `${summary}${thanks}<div id="reviewform">${action}</div>${list.length ? `<h3 style="margin-top:38px">${tr('آراء الزوار', 'Visitor comments')}</h3>${items}${more}` : ''}`;
  }

  // يستبدل كل ما بعد عنوان «تقييم الزوار» في صفحة الوجهة بالقسم الجديد
  function mount(id) {
    id = String(id);
    const existing = document.getElementById('masar-reviews');
    if (existing) { existing.dataset.dest = id; existing.innerHTML = block(id); return; }
    const old = document.getElementById('reviewform');
    if (!old) return;
    let h = old.previousElementSibling;
    while (h && h.tagName !== 'H2') h = h.previousElementSibling;
    if (!h) return;
    while (h.nextSibling) h.nextSibling.remove();
    if (limitFor !== id) { limitFor = id; limit = PAGE; }
    const wrap = document.createElement('div');
    wrap.id = 'masar-reviews';
    wrap.dataset.dest = id;
    wrap.innerHTML = block(id);
    h.parentNode.appendChild(wrap);
  }

  const origDetail = typeof window.detailPage === 'function' ? window.detailPage : null;
  if (origDetail) {
    window.detailPage = function () {
      const r = origDetail.apply(this, arguments);
      try { mount(arguments[0]); } catch (e) { console.warn('Masar reviews mount', e); }
      return r;
    };
  }

  /* ───────── حسابات البريد الإلكتروني ───────── */
  function openAuthForm(message = '') {
    const box = document.getElementById('reviewform');
    if (!box) return;
    box.innerHTML = `<form class="review-auth-form" style="max-width:520px;margin:16px auto" onsubmit="return false">
      <h3>${tr('حساب مسار للتعليق', 'Masar account for reviews')}</h3>
      <label class="muted" for="review-email">${tr('البريد الإلكتروني', 'Email address')}</label>
      <input class="input" id="review-email" name="email" type="email" autocomplete="email" required maxlength="254" style="width:100%;margin:6px 0 12px">
      <label class="muted" for="review-password">${tr('كلمة المرور (8 أحرف على الأقل)', 'Password (at least 8 characters)')}</label>
      <input class="input" id="review-password" name="password" type="password" autocomplete="current-password" minlength="8" required style="width:100%;margin:6px 0 12px">
      <div id="review-auth-message" role="status" aria-live="polite" style="margin:8px 0;color:#1b7160">${esc(message)}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="btn btn-primary" onclick="MasarReviews.auth('signup')">${tr('إنشاء حساب وإرسال رسالة التفعيل', 'Create account and send verification')}</button>
        <button type="button" class="btn btn-outline" onclick="MasarReviews.auth('login')">${tr('تسجيل الدخول', 'Sign in')}</button>
        <button type="button" class="btn btn-outline" onclick="MasarReviews.cancelAuth()">${tr('رجوع', 'Back')}</button>
      </div></form>`;
  }
  async function auth(mode) {
    const email = String(document.getElementById('review-email')?.value || '').trim().toLowerCase();
    const password = String(document.getElementById('review-password')?.value || '');
    const msg = document.getElementById('review-auth-message');
    if (!msg) return;
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) { msg.textContent = tr('أدخل بريدًا إلكترونيًا صحيحًا.', 'Enter a valid email address.'); return; }
    if (password.length < 8) { msg.textContent = tr('كلمة المرور يجب ألا تقل عن 8 أحرف.', 'Password must be at least 8 characters.'); return; }
    msg.textContent = tr('جارٍ التحقق…', 'Working…');
    try {
      if (mode === 'signup') {
        const { data, error } = await sb.auth.signUp({ email, password });
        if (error) throw error;
        if (!data.session || !data.user?.email_confirmed_at) {
          msg.textContent = tr('أرسلنا طلب التسجيل. افتح بريدك واضغط رابط التأكيد، ثم ارجع وسجّل الدخول. لن يُقبل أي تعليق قبل توثيق البريد.', 'Signup submitted. Open your inbox and confirm your email, then return and sign in. Comments remain disabled until verification.');
          return;
        }
        authUser = data.user;
      } else {
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (!data.user?.email_confirmed_at) {
          await sb.auth.signOut();
          throw new Error(tr('يجب تأكيد البريد الإلكتروني أولًا.', 'Please verify your email first.'));
        }
        authUser = data.user;
      }
      document.querySelector('.review-auth-form')?.remove();
      refreshPage();
    } catch (e) {
      msg.textContent = e?.message || tr('تعذر إكمال العملية. حاول مرة أخرى.', 'Could not complete the request. Please try again.');
    }
  }
  async function signOut() {
    if (!sb) return;
    await sb.auth.signOut();
    authUser = null;
    refreshPage();
  }
  function cancelAuth() { refreshPage(); }

  /* ───────── نموذج الإضافة ───────── */
  function openForm() {
    if (!authUser?.id || !authUser.email_confirmed_at) { openAuthForm(); return; }
    const box = document.getElementById('reviewform');
    if (!box) return;
    box.innerHTML = `<form class="review-form" style="position:relative" onsubmit="MasarReviews.send(event)" novalidate>`
      + `<div class="form-grid"><input class="input" name="name" maxlength="60" autocomplete="name" placeholder="${tr('الاسم', 'Your name')}" aria-label="${tr('الاسم', 'Your name')}"></div>`
      + `<div id="rate" role="radiogroup" aria-label="${tr('التقييم', 'Rating')}" style="display:flex;gap:2px;margin:12px 0">${[1, 2, 3, 4, 5].map((i) => `<button type="button" role="radio" aria-checked="false" aria-label="${i}" style="border:0;background:none;font-size:27px;cursor:pointer;color:#9aa" onclick="MasarReviews.rate(${i})">★</button>`).join('')}</div>`
      + `<textarea class="textarea" name="text" rows="4" maxlength="1000" placeholder="${tr('التعليق', 'Your comment')}" aria-label="${tr('التعليق', 'Your comment')}"></textarea>`
      + `<input type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;inset-inline-start:0;top:0;width:1px;height:1px;opacity:0;overflow:hidden;pointer-events:none">`
      + `<div id="reviewerr" role="alert" style="color:#b23a3a;font-size:12px;margin:6px 0"></div>`
      + `<button class="btn btn-accent" type="submit" id="reviewsend">${tr('نشر التقييم', 'Post review')}</button></form>`;
    const first = box.querySelector('input[name=name]');
    if (first) first.focus();
  }
  function rate(n) {
    const r = document.getElementById('rate');
    if (!r) return;
    r.dataset.v = String(n);
    r.querySelectorAll('button').forEach((b, j) => {
      b.style.color = j < n ? 'var(--star)' : '#9aa';
      b.setAttribute('aria-checked', j + 1 === n ? 'true' : 'false');
    });
  }
  async function send(e) {
    e.preventDefault();
    const wrap = document.getElementById('masar-reviews');
    const err = document.getElementById('reviewerr'), btn = document.getElementById('reviewsend');
    if (!wrap || !err || !btn) return;
    const f = new FormData(e.target);
    if (f.get('website')) return;                                  // فخّ للروبوتات: الحقل المخفي يجب أن يبقى فارغًا
    const name = String(f.get('name') || '').trim(), text = String(f.get('text') || '').trim();
    const rating = +((document.getElementById('rate') || { dataset: {} }).dataset.v) || 0;
    if (!name || !rating || text.length < 3) { err.textContent = tr('يرجى كتابة الاسم واختيار عدد النجوم وكتابة تعليق.', 'Please enter your name, pick a star rating and write a comment.'); return; }
    btn.disabled = true; err.textContent = '';
    const id = wrap.dataset.dest;
    try {
      await submit({ dest: id, name, rating, text });
      thanksFor = id;
      if (typeof window.render === 'function') window.render(); else mount(id);
    } catch (x) {
      err.textContent = (x && x.message) || tr('تعذّر إرسال التقييم الآن، حاول لاحقًا.', 'Could not send your review right now — please try again later.');
      btn.disabled = false;
    }
  }
  function more() {
    const w = document.getElementById('masar-reviews');
    if (!w) return;
    limit += PAGE;
    mount(w.dataset.dest);
  }

  window.MasarReviews = { forDest, stats, load, submit, openForm, openAuthForm, auth, signOut, cancelAuth, rate, send, more, get loaded() { return loaded; } };

  // أول رسم لصفحة وجهة تمّ قبل تحميل هذا الملف: أعد رسمه مرة واحدة بالقسم الجديد، ثم اجلب التقييمات
  if (/^#\/destinations\//.test(location.hash) && typeof window.render === 'function') window.render();
  if (sb) {
    sb.auth.getUser().then(({ data, error }) => {
      authUser = !error && data?.user?.email_confirmed_at ? data.user : null;
      refreshPage();
    }).catch(() => { authUser = null; });
    sb.auth.onAuthStateChange((_event, session) => {
      authUser = session?.user?.email_confirmed_at ? session.user : null;
      refreshPage();
    });
  }
  load();
})();
