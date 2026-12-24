/* التعليق بعد تأكيد البريد برمز: يستبدل نموذج reviews.js. يتطلب supabase-reviews-email.sql */
(function () {
  'use strict';
  const R = window.MasarReviews, cfg = window.MASAR_SUPABASE_CONFIG;
  if (!R || !cfg || !window.supabase) return;
  // مفتاح تخزين مستقل حتى لا تتأثر جلسة لوحة التحكم
  const sb = window.supabase.createClient(cfg.url, cfg.anonKey, { auth: { storageKey: 'masar-visitor-auth', persistSession: true } });
  const tr = (a, b) => { try { return localStorage.getItem('masar-lang') === 'en' ? b : a; } catch (e) { return a; } };
  const $ = (id) => document.getElementById(id);
  let sentTo = '';

  const baseOpen = R.openForm;
  R.openForm = async function () {
    baseOpen();
    const btn = $('reviewsend');
    if (!btn) return;
    sentTo = '';
    btn.insertAdjacentHTML('beforebegin',
      `<input class="input" type="email" id="revemail" autocomplete="email" dir="ltr" placeholder="${tr('بريدك الإلكتروني (لن يُنشر)', 'Your email (not published)')}" aria-label="${tr('البريد الإلكتروني', 'Email')}">`
      + `<input class="input" id="revcode" hidden inputmode="numeric" autocomplete="one-time-code" maxlength="10" dir="ltr" placeholder="${tr('رمز التأكيد من بريدك', 'Code from your email')}" aria-label="${tr('رمز التأكيد', 'Verification code')}">`);
    const { data } = await sb.auth.getSession();
    const email = data.session && data.session.user.email;
    if (email && $('revemail')) { $('revemail').value = email; $('revemail').readOnly = true; }
  };

  R.send = async function (e) {
    e.preventDefault();
    const form = e.target, f = new FormData(form);
    const err = $('reviewerr'), btn = $('reviewsend'), wrap = $('masar-reviews');
    if (!err || !btn || !wrap || f.get('website')) return;
    const name = String(f.get('name') || '').trim(), text = String(f.get('text') || '').trim();
    const rating = +(($('rate') || { dataset: {} }).dataset.v) || 0;
    const email = $('revemail').value.trim().toLowerCase(), code = $('revcode').value.trim();
    if (!name || !rating || text.length < 3 || !/^\S+@\S+\.\S+$/.test(email)) {
      err.textContent = tr('يرجى كتابة الاسم والبريد الصحيح واختيار النجوم وكتابة تعليق.', 'Enter your name, a valid email, a rating and a comment.');
      return;
    }
    btn.disabled = true; err.textContent = '';
    try {
      const { data } = await sb.auth.getSession();
      if (!data.session) {
        if (sentTo !== email) {
          const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
          if (error) throw error;
          sentTo = email;
          $('revcode').hidden = false; $('revcode').value = ''; $('revcode').focus();
          btn.textContent = tr('تأكيد ونشر', 'Verify and post');
          err.textContent = tr('أرسلنا رمزًا إلى بريدك، اكتبه هنا.', 'We emailed you a code. Enter it here.');
          return;
        }
        const { error } = await sb.auth.verifyOtp({ email, token: code, type: 'email' });
        if (error) throw error;
      }
      const { error } = await sb.from('reviews').insert({ destination_id: String(wrap.dataset.dest), name: name.slice(0, 60), rating, comment: text.slice(0, 1000) });
      if (error) {
        if (error.code === '23505') { err.textContent = tr('سبق أن قيّمت هذا المكان.', 'You already reviewed this place.'); return; }
        throw error;
      }
      form.remove();
      await R.load();
    } catch (x) {
      console.warn('Masar review verify:', x.message);
      err.textContent = tr('تعذّر إتمام العملية. تأكد من الرمز أو حاول لاحقًا.', 'Something went wrong. Check the code or try later.');
    } finally {
      btn.disabled = false;
    }
  };
})();
