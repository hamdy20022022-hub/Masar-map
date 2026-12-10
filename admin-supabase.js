/* Masar Admin — Supabase Auth + RLS. لا يُستخدم مفتاح service-role في المتصفح أبدًا.
   إدارة كاملة: المواقع (بكل حقولها) + معرض الصور + صور الصفحة الرئيسية + المحافظات + التصنيفات
   + التقييمات (إخفاء/حذف) + إعدادات الموقع (أرقام التواصل) + استيراد المواقع الجاهزة إلى القاعدة. */
(() => {
  'use strict';
  const root = document.getElementById('admin');
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const cfg = () => { try { return {...(window.MASAR_SUPABASE_CONFIG||{}), ...(JSON.parse(localStorage.getItem('masar-supabase-config')||'{}'))}; } catch { return window.MASAR_SUPABASE_CONFIG || {}; } };
  const bucket = () => cfg().imagesBucket || 'masar-images';
  let client = null, user = null, section = 'dashboard';
  let destinations = [], governorates = [], categories = [], images = [], siteImages = [], reviews = [], articles = [], settings = {};
  let siteImagesError = '', reviewsError = '', settingsError = '', articlesError = '';
  let G = null, S1 = null, mgrDest = '', revFilter = 'all', busy = false;
  const ready = () => { const c = cfg(); return !!(window.supabase && c.url && !c.url.includes('YOUR-PROJECT') && c.anonKey && !c.anonKey.includes('YOUR_SUPABASE')); };
  const btn = (label, action, cls = 'secondary') => `<button class="btn ${cls}" data-action="${action}">${label}</button>`;
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now() + '-' + Math.random().toString(16).slice(2));
  const slugify = s => String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  const friendly = e => {
    const m = (e && e.message) || String(e);
    if (/foreign key/i.test(m)) return 'لا يمكن الحذف لأن عناصر أخرى مرتبطة به.';
    if (/duplicate key|unique/i.test(m)) return 'القيمة مكررة: المعرّف أو الاسم موجود مسبقًا.';
    if (/row-level security|permission denied/i.test(m)) return 'لا تملك صلاحية تنفيذ هذه العملية. تأكد أنك مسجّل بحساب المدير.';
    return m;
  };

  function toast(msg, ms) {
    let t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = msg || ''; t.classList.toggle('show', !!msg);
    clearTimeout(toast.h); if (ms) toast.h = setTimeout(() => t.classList.remove('show'), ms);
  }
  const showError = e => { toast('', 0); alert('تعذر تنفيذ العملية: ' + friendly(e)); };
  async function guarded(fn) { if (busy) return; busy = true; try { await fn(); } catch (err) { showError(err); } finally { busy = false; toast('', 0); } }

  /* -- الدخول -- */
  function login(message = '') {
    const c = cfg(), hasCfg = ready();
    root.innerHTML = `<div class="login"><form class="login-box" id="loginForm"><img src="logo-green.png" alt=""><h1>لوحة تحكم مسار</h1><p>سجّل الدخول بحساب المدير</p>
      <details ${hasCfg ? '' : 'open'} style="margin-bottom:12px"><summary style="cursor:pointer;color:#666;font-size:13px">إعدادات الاتصال بـ Supabase ${hasCfg ? '(مضبوطة)' : ''}</summary>
      <div class="field"><label>Project URL</label><input class="input" id="projectUrl" type="url" placeholder="https://xxxx.supabase.co" value="${esc(c.url || '')}" required></div>
      <div class="field"><label>Publishable / anon key</label><input class="input" id="anonKey" placeholder="sb_publishable_…" value="${esc(c.anonKey || '')}" required></div></details>
      <div class="field"><label>البريد الإلكتروني</label><input class="input" id="email" type="email" autocomplete="username" required></div>
      <div class="field"><label>كلمة المرور</label><input class="input" id="password" type="password" autocomplete="current-password" required></div>
      <div id="err" class="error">${esc(message)}</div><button class="btn primary" style="width:100%">دخول آمن</button><small style="display:block;margin-top:14px;color:#777;line-height:1.8">يُستخدم مفتاح anon/publishable فقط. لا تضع service_role أو secret key هنا.</small></form></div>`;
    document.getElementById('loginForm').onsubmit = async e => {
      e.preventDefault(); const error = document.getElementById('err'); error.textContent = 'جارٍ تسجيل الدخول والتحقق من صلاحية المدير…';
      try {
        const url = document.getElementById('projectUrl').value.trim(), key = document.getElementById('anonKey').value.trim();
        localStorage.setItem('masar-supabase-config', JSON.stringify({ url, anonKey: key }));
        client = window.supabase.createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
        const { data, error: authError } = await client.auth.signInWithPassword({ email: document.getElementById('email').value.trim(), password: document.getElementById('password').value });
        if (authError) throw authError;
        const { data: isAdmin, error: roleError } = await client.rpc('is_admin');
        if (roleError) throw new Error('تعذر التحقق من صلاحية المدير: ' + roleError.message);
        if (isAdmin !== true) { await client.auth.signOut(); throw new Error('تم تسجيل الدخول، لكن هذا الحساب لا يملك صلاحية admin.'); }
        user = data.user; await loadData(); render();
      } catch (err) { error.textContent = err.message || 'تعذر تسجيل الدخول. تحقق من البيانات.'; }
    };
  }
  async function init() {
    if (!ready()) { login('أدخل Project URL ومفتاح anon/publishable من Supabase.'); return; }
    try {
      const c = cfg(); client = window.supabase.createClient(c.url, c.anonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
      const { data: { session } } = await client.auth.getSession();
      if (!session) { login(); return; }
      const { data: isAdmin, error } = await client.rpc('is_admin');
      if (error || isAdmin !== true) { await client.auth.signOut(); login('الجلسة الحالية لا تملك صلاحية المدير. سجّل الدخول بحساب المدير.'); return; }
      user = session.user; await loadData(); render();
    } catch (e) { login(e.message || 'تعذر الاتصال بـ Supabase.'); }
  }
  async function loadData() {
    const q = await Promise.all([
      client.from('destinations').select('*').order('created_at', { ascending: false }),
      client.from('governorates').select('*').order('name'),
      client.from('categories').select('*').order('name'),
      client.from('destination_images').select('*').order('created_at'),
      client.from('site_images').select('*').eq('section', 'hero').order('sort_order').order('created_at'),
      client.from('reviews').select('*').order('created_at', { ascending: false }).limit(1000),
      client.from('site_settings').select('*'),
      client.from('articles').select('*').order('published_at', { ascending: false })
    ]);
    const names = ['المواقع السياحية', 'المحافظات', 'التصنيفات', 'صور المواقع'];
    for (let i = 0; i < 4; i++) if (q[i].error) throw new Error(`تعذر تحميل ${names[i]}: ${q[i].error.message}`);
    [destinations, governorates, categories, images] = q.slice(0, 4).map(x => x.data || []);
    siteImagesError = q[4].error ? q[4].error.message : ''; siteImages = q[4].error ? [] : (q[4].data || []);
    reviewsError = q[5].error ? q[5].error.message : ''; reviews = q[5].error ? [] : (q[5].data || []);
    settingsError = q[6].error ? q[6].error.message : ''; settings = {};
    (q[6].data || []).forEach(r => { settings[r.key] = r.value; });
    articlesError = q[7].error ? q[7].error.message : ''; articles = q[7].error ? [] : (q[7].data || []);
  }

  /* -- الصور: ضغط، رفع، حذف -- */
  async function compress(file, max = 1800, qlt = .85) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || !window.createImageBitmap) return file;
    try {
      const bmp = await createImageBitmap(file); let w = bmp.width, h = bmp.height; const k = Math.min(1, max / Math.max(w, h));
      if (k === 1 && file.size < 1.2e6) { bmp.close?.(); return file; }
      w = Math.round(w * k); h = Math.round(h * k);
      const c = document.createElement('canvas'); c.width = w; c.height = h; const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.drawImage(bmp, 0, 0, w, h); bmp.close?.();
      const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', qlt));
      return blob && blob.size < file.size ? blob : file;
    } catch { return file; }
  }
  async function uploadImage(file, folder) {
    if (!file.type.startsWith('image/')) throw new Error('الملف ليس صورة: ' + file.name);
    if (file.size > 15 * 1024 * 1024) throw new Error('حجم الصورة أكبر من 15MB: ' + file.name);
    const blob = await compress(file), type = blob.type || file.type;
    const ext = type === 'image/jpeg' ? 'jpg' : (type.split('/')[1] || 'jpg').replace(/[^a-z0-9]/g, '').slice(0, 5);
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await client.storage.from(bucket()).upload(path, blob, { contentType: type, cacheControl: '31536000', upsert: false });
    if (error) throw new Error('تعذر رفع ' + file.name + ': ' + error.message);
    return client.storage.from(bucket()).getPublicUrl(path).data.publicUrl;
  }
  const storagePath = url => { const p = String(url || '').split(`/object/public/${bucket()}/`); return p.length > 1 ? decodeURIComponent(p[1].split('?')[0]) : null; };
  async function removeFiles(urls) { const paths = urls.map(storagePath).filter(Boolean); if (paths.length) { try { await client.storage.from(bucket()).remove(paths); } catch { /* تجاهل */ } } }
  const validUrl = u => /^https?:\/\/\S+$/i.test(u);
  async function insertRows(table, rows) { if (!rows.length) return; const { error } = await client.from(table).insert(rows); if (error) throw error; }

  /* -- عناصر الواجهة -- */
  const nm = row => row.name || row.name_ar || row.title || row.id;
  const destName = id => { const d = destinations.find(x => x.slug === id || x.id === id); return d ? d.name : id; };
  const govName = id => governorates.find(g => g.id === id)?.name || '—';
  const catName = id => categories.find(c => c.id === id)?.name || '—';
  const imgCount = id => images.filter(i => i.destination_id === id).length;
  const fmtDate = s => String(s || '').slice(0, 10);
  const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);
  const MENU = [['dashboard', 'لوحة المعلومات'], ['destinations', 'المواقع السياحية'], ['images', 'صور المواقع'], ['hero', 'صور الصفحة الرئيسية'], ['governorates', 'المحافظات'], ['categories', 'التصنيفات'], ['articles', 'المقالات'], ['reviews', 'التقييمات والتعليقات'], ['settings', 'الإعدادات والاستيراد']];
  function shell(content, title) {
    const pend = reviews.length;
    return `<div class="layout"><aside class="sidebar" id="side"><div class="brand"><img src="logo-white.png" alt=""><div><b>مسار MASAR</b><small>إدارة الموقع — متصل بقاعدة البيانات</small></div></div><div class="menu">${MENU.map(([id, label]) => `<button class="${section === id ? 'active' : ''}" data-section="${id}">${label}${id === 'reviews' && pend ? ` <span class="badge">${pend}</span>` : ''}</button>`).join('')}</div><div class="bottom"><a class="back" href="index.html">← فتح الموقع</a><button class="menu" data-action="logout" style="margin-top:12px;background:transparent;color:#f5caca;border:0;text-align:right;width:100%;padding:10px">تسجيل الخروج</button></div></aside><section class="main"><div class="topbar"><div style="display:flex;align-items:center;gap:14px"><button class="mobile-menu" data-action="mobile">☰</button><h1>${title}</h1></div><div class="user"><span>${esc(user?.email || 'مدير مسار')}</span><span class="avatar">م</span></div></div><div class="content">${content}</div></section></div><div id="modal" class="modal"></div>`;
  }
  function dashboard() {
    const tips = [];
    if (destinations.length < 5) tips.push('مواقع الموقع الجاهزة (حوالي 80 موقعًا) ما زالت في الكود فقط. افتح «الإعدادات والاستيراد» واضغط «استيراد المواقع الجاهزة» لتتمكن من تعديلها وحذفها من هنا.');
    if (!siteImages.length) tips.push('لم تضف صورًا مخصصة للصفحة الرئيسية بعد (يستخدم الموقع الصور الافتراضية).');
    if (settingsError) tips.push('جدول إعدادات الموقع غير متاح: ' + settingsError);
    if (reviewsError) tips.push('جدول التقييمات غير متاح: ' + reviewsError);
    if (articlesError) tips.push('جدول المقالات غير متاح: ' + articlesError);
    const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : '—';
    return `<div class="notice">هذه اللوحة متصلة مباشرة بقاعدة بيانات Supabase. كل عمليات الحفظ تمر عبر تسجيل الدخول وسياسات RLS.</div>${tips.map(t => `<div class="notice warn">${esc(t)}</div>`).join('')}
    <div class="grid stats"><div class="stat"><small>المواقع السياحية</small><strong>${destinations.length}</strong></div><div class="stat"><small>منشور</small><strong>${destinations.filter(x => x.published).length}</strong></div><div class="stat"><small>مسودات</small><strong>${destinations.filter(x => !x.published).length}</strong></div><div class="stat"><small>المحافظات</small><strong>${governorates.length}</strong></div><div class="stat"><small>صور المواقع</small><strong>${images.length}</strong></div><div class="stat"><small>صور الرئيسية</small><strong>${siteImages.length}</strong></div><div class="stat"><small>تقييمات الزوار</small><strong>${reviews.length}</strong></div><div class="stat"><small>متوسط التقييم</small><strong>${avg}</strong></div><div class="stat"><small>المقالات</small><strong>${articles.length}</strong></div></div>
    <div class="panel list"><div class="toolbar"><h2>أحدث المواقع السياحية</h2>${btn('＋ إضافة موقع', 'add-destinations', 'primary')}</div>${destinations.slice(0, 8).map(d => `<div class="list-item"><span>${esc(d.name)}</span><span class="badge">${d.published ? 'منشور' : 'مسودة'}</span></div>`).join('') || '<div class="empty">لا توجد مواقع في قاعدة البيانات بعد.</div>'}</div>`;
  }

  /* جداول المواقع / المحافظات / التصنيفات */
  function listSection(type) {
    const cfgs = {
      destinations: { title: 'المواقع السياحية', add: 'إضافة موقع', heads: ['الصورة', 'اسم الموقع', 'المحافظة', 'التصنيف', 'الصور', 'الحالة', 'إجراءات'], rows: destinations },
      governorates: { title: 'المحافظات', add: 'إضافة محافظة', heads: ['الصورة', 'المحافظة', 'بالإنجليزية', 'المركز', 'عدد المواقع', 'إجراءات'], rows: governorates },
      categories: { title: 'التصنيفات', add: 'إضافة تصنيف', heads: ['التصنيف', 'بالإنجليزية', 'عدد المواقع', 'إجراءات'], rows: categories },
      articles: { title: 'المقالات', add: 'إضافة مقال', heads: ['الصورة', 'العنوان', 'التاريخ', 'الحالة', 'إجراءات'], rows: articles }
    }[type];
    return `<div class="toolbar"><h2>${cfgs.title} <span class="badge">${cfgs.rows.length}</span></h2><div class="tools"><input class="input search" id="search" placeholder="بحث…">${btn('＋ ' + cfgs.add, 'add-' + type, 'primary')}</div></div><div class="panel table-wrap"><table class="table"><thead><tr>${cfgs.heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${cfgs.rows.map(x => rowHtml(x, type)).join('') || `<tr><td colspan="8"><div class="empty">لا توجد بيانات</div></td></tr>`}</tbody></table></div>`;
  }
  function rowHtml(x, type) {
    if (type === 'destinations') {
      const cover = x.image_url || images.find(i => i.destination_id === x.id)?.image_url;
      return `<tr data-search="${esc(x.name + ' ' + (x.name_en || ''))}"><td>${cover ? `<img class="thumb" src="${esc(cover)}" alt="">` : '<span class="thumb ph">—</span>'}</td><td><b>${esc(x.name)}</b><div style="font-size:11px;color:#888">${esc(x.name_en || '')}</div></td><td>${esc(govName(x.governorate_id))}</td><td>${esc(catName(x.category_id))}</td><td><span class="badge">${imgCount(x.id) || (x.image_url ? 1 : 0)} صورة</span></td><td><span class="badge">${x.published ? 'منشور' : 'مسودة'}</span></td><td class="actions"><button class="mini" data-edit="destinations" data-id="${x.id}">تعديل</button><button class="mini" data-toggle-publish="${x.id}">${x.published ? 'إخفاء' : 'نشر'}</button><button class="mini" data-delete="destinations" data-id="${x.id}">حذف</button></td></tr>`;
    }
    if (type === 'articles') return `<tr data-search="${esc(x.title)}"><td>${x.image_url ? `<img class="thumb" src="${esc(x.image_url)}" alt="">` : '<span class="thumb ph">—</span>'}</td><td><b>${esc(x.title)}</b><div style="font-size:11px;color:#888">${esc(x.slug)}</div></td><td>${esc(fmtDate(x.published_at))}</td><td><span class="badge">${x.published ? 'منشور' : 'مسودة'}</span></td><td class="actions"><button class="mini" data-edit="articles" data-id="${x.id}">تعديل</button><button class="mini" data-toggle-article="${x.id}">${x.published ? 'إخفاء' : 'نشر'}</button><button class="mini danger" data-delete="articles" data-id="${x.id}">حذف</button></td></tr>`;
    const used = type === 'governorates' ? destinations.filter(d => d.governorate_id === x.id).length : destinations.filter(d => d.category_id === x.id).length;
    const act = `<td class="actions"><button class="mini" data-edit="${type}" data-id="${x.id}">تعديل</button><button class="mini" data-delete="${type}" data-id="${x.id}">حذف</button></td>`;
    return type === 'governorates'
      ? `<tr data-search="${esc(x.name + ' ' + (x.name_en || ''))}"><td>${x.image_url ? `<img class="thumb" src="${esc(x.image_url)}" alt="">` : '<span class="badge">افتراضية</span>'}</td><td><b>${esc(x.name)}</b></td><td>${esc(x.name_en || '—')}</td><td>${esc(x.capital || '—')}</td><td><span class="badge">${used}</span></td>${act}</tr>`
      : `<tr data-search="${esc(x.name + ' ' + (x.name_en || ''))}"><td><b>${esc(x.name)}</b></td><td>${esc(x.name_en || '—')}</td><td><span class="badge">${used}</span></td>${act}</tr>`;
  }

  const field = (label, n, value = '', o = {}) => `<div class="field ${o.full ? 'full' : ''}"><label>${label}</label><input class="input" name="${n}" type="${o.type || 'text'}" ${o.type === 'number' ? 'step="any"' : ''} value="${esc(value ?? '')}" ${o.required ? 'required' : ''} ${o.readonly ? 'readonly' : ''} ${o.dir ? `dir="${o.dir}"` : ''} ${o.ph ? `placeholder="${esc(o.ph)}"` : ''}></div>`;
  const area = (label, n, value = '', rows = 4) => `<div class="field full"><label>${label}</label><textarea class="textarea" name="${n}" rows="${rows}">${esc(value || '')}</textarea></div>`;
  const select = (label, n, rows, value) => `<div class="field"><label>${label}</label><select class="select" name="${n}"><option value="">— اختر —</option>${rows.map(r => `<option value="${r.id}" ${r.id === value ? 'selected' : ''}>${esc(nm(r))}</option>`).join('')}</select></div>`;

  /* -- نموذج الإضافة/التعديل -- */
  function form(type, id) {
    const editing = !!id; G = null; S1 = null;
    const x = (type === 'destinations' ? destinations : type === 'governorates' ? governorates : type === 'articles' ? articles : categories).find(r => r.id === id) || {};
    let html = '';
    if (type === 'destinations') {
      html = field('اسم الموقع (عربي)', 'name', x.name, { required: true }) + field('الاسم بالإنجليزية', 'name_en', x.name_en, { dir: 'ltr' })
        + select('المحافظة', 'governorate_id', governorates, x.governorate_id) + select('التصنيف', 'category_id', categories, x.category_id)
        + area('وصف مختصر (يظهر في البطاقة)', 'description', x.description, 3) + area('وصف مفصّل (صفحة الموقع)', 'long_description', x.long_description, 6)
        + field('خط العرض (Latitude)', 'latitude', x.latitude, { type: 'number' }) + field('خط الطول (Longitude)', 'longitude', x.longitude, { type: 'number' })
        + field('عدد الزوار', 'visitors', x.visitors, { ph: 'مثل: +50 ألف سنويًا' }) + field('أوقات الزيارة', 'hours', x.hours, { ph: 'مثل: 8 ص – 5 م' })
        + field('رسوم الدخول', 'fee', x.fee, { ph: 'مثل: مجانًا' }) + field('أفضل وقت للزيارة', 'best_time', x.best_time, { ph: 'مثل: أكتوبر – مارس' })
        + field('إمكانية الوصول', 'access', x.access) + field('الإقامة القريبة', 'stay', x.stay)
        + field('معرّف الرابط (إنجليزي، اختياري ولا يُغيَّر بعد الحفظ)', 'slug', x.slug, { readonly: editing && !!x.slug, dir: 'ltr', ph: 'مثل: old-sanaa' })
        + field('الصورة الرئيسية (الغلاف) — رابط، أو اتركه فارغًا ليُختار من المعرض', 'image_url', x.image_url, { full: true })
        + `<div class="field"><label>حالة النشر</label><select class="select" name="published"><option value="false" ${!x.published ? 'selected' : ''}>مسودة</option><option value="true" ${x.published ? 'selected' : ''}>منشور</option></select></div><div class="field full"><label>معرض الصور — ارفع عدة صور دفعة واحدة، وتُقلَّب تلقائيًا في الموقع</label><div id="galleryBox"></div></div>`;
      G = { existing: id ? images.filter(i => i.destination_id === id) : [], removed: new Set(), files: [], urls: [] };
    } else if (type === 'governorates') {
      html = field('اسم المحافظة', 'name', x.name, { required: true }) + field('بالإنجليزية', 'name_en', x.name_en, { dir: 'ltr' }) + field('مركز المحافظة', 'capital', x.capital) + field('المعرّف (إنجليزي، لا يُغيَّر)', 'slug', x.slug, { readonly: editing && !!x.slug, dir: 'ltr' }) + area('وصف', 'description', x.description, 3) + imgField('صورة المحافظة (تظهر في بطاقتها وصفحتها؛ اتركها فارغة لاستخدام الصورة الافتراضية)', x.image_url);
    } else if (type === 'articles') {
      html = field('عنوان المقال', 'title', x.title, { required: true, full: true })
        + field('معرّف الرابط (إنجليزي، اختياري ولا يُغيَّر بعد الحفظ)', 'slug', x.slug, { readonly: editing && !!x.slug, dir: 'ltr', ph: 'مثل: best-places-yemen' })
        + field('تاريخ النشر', 'published_at', x.published_at || new Date().toISOString().slice(0, 10), { type: 'date' })
        + area('ملخص قصير (يظهر في قائمة المقالات)', 'summary', x.summary, 3)
        + area('نص المقال — افصل بين الفقرات بسطر فارغ', 'body', x.body, 14)
        + `<div class="field full"><label>الوجهات المذكورة في المقال (اختياري — اضغط Ctrl/⌘ لاختيار أكثر من وجهة)</label><select class="select" name="related" multiple size="7">${destinations.map(d => { const v = d.slug || d.id; return `<option value="${esc(v)}" ${(x.related || []).includes(v) ? 'selected' : ''}>${esc(d.name)}</option>`; }).join('')}</select></div>`
        + imgField('صورة المقال (الغلاف)', x.image_url)
        + `<div class="field"><label>حالة النشر</label><select class="select" name="published"><option value="false" ${!x.published ? 'selected' : ''}>مسودة</option><option value="true" ${x.published ? 'selected' : ''}>منشور</option></select></div>`;
    } else {
      html = field('اسم التصنيف', 'name', x.name, { required: true }) + field('بالإنجليزية', 'name_en', x.name_en, { dir: 'ltr' }) + field('المعرّف (إنجليزي، لا يُغيَّر)', 'slug', x.slug, { readonly: editing && !!x.slug, dir: 'ltr' });
    }
    const label = type === 'destinations' ? 'موقع سياحي' : type === 'governorates' ? 'محافظة' : type === 'articles' ? 'مقال' : 'تصنيف';
    document.getElementById('modal').innerHTML = `<div class="dialog"><div class="dialog-head"><b>${editing ? 'تعديل' : 'إضافة'} ${label}</b><button data-action="close">×</button></div><form id="editForm" data-type="${type}" data-id="${id || ''}"><div class="dialog-body"><div class="form-grid">${html}</div></div><div class="modal-foot"><button class="btn primary">حفظ</button><button type="button" class="btn secondary" data-action="close">إلغاء</button></div></form></div>`;
    document.getElementById('modal').classList.add('open');
    if (G) paintGallery();
    if (S1) paintOne();
  }
  function closeModal() { if (S1 && S1.preview) URL.revokeObjectURL(S1.preview); S1 = null; if (G) { G.files.forEach(f => URL.revokeObjectURL(f.preview)); G = null; } document.getElementById('modal')?.classList.remove('open'); }
  /* حقل صورة واحدة (المحافظات والمقالات) */
  const imgField = (label, url) => { S1 = { url: url || '', file: null, preview: '', old: url || '' }; return `<div class="field full"><label>${label}</label><div id="oneImg"></div></div>`; };
  function paintOne() {
    const box = document.getElementById('oneImg'); if (!box || !S1) return;
    const src = S1.preview || S1.url;
    box.innerHTML = `${src ? `<img src="${esc(src)}" alt="" style="max-width:100%;max-height:190px;border-radius:12px;display:block;margin-bottom:10px">` : '<div class="muted" style="margin-bottom:10px">لا توجد صورة</div>'}<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><label class="btn secondary">اختيار صورة<input type="file" id="oneFile" accept="image/*" hidden></label>${src ? '<button type="button" class="btn secondary" data-one-clear="1">إزالة الصورة</button>' : ''}<input class="input" id="oneUrl" type="url" placeholder="أو الصق رابط صورة https://…" style="flex:1;min-width:200px" value="${S1.file ? '' : esc(S1.url)}"></div>`;
  }
  async function resolveOne(folder) {
    if (!S1) return null;
    if (S1.file) return await uploadImage(S1.file, folder);
    const u = (S1.url || '').trim(); if (u && !validUrl(u)) throw new Error('رابط الصورة غير صحيح (يجب أن يبدأ بـ https://).');
    return u || null;
  }
  const coverInput = () => document.querySelector('#editForm [name=image_url]');
  function paintGallery() {
    const box = document.getElementById('galleryBox'); if (!box || !G) return;
    const cover = (coverInput()?.value || '').trim(), ex = G.existing.filter(r => !G.removed.has(r.id));
    const item = (src, cls, inner) => `<div class="g-item ${cls}"><img src="${esc(src)}" alt="" loading="lazy">${inner}</div>`;
    box.innerHTML = `<div class="gallery-grid">${
      ex.map(r => item(r.image_url, r.image_url === cover ? 'is-cover' : '', (r.image_url === cover ? '<span class="g-badge">الغلاف</span>' : `<button type="button" class="g-btn star" title="تعيين كغلاف" data-g-cover="${esc(r.id)}">★</button>`) + `<button type="button" class="g-btn del" title="حذف" data-g-del="${esc(r.id)}">✕</button>`)).join('')}${
      G.urls.map((u, i) => item(u, 'pending', `<span class="g-badge new">جديدة</span><button type="button" class="g-btn del" data-g-delurl="${i}">✕</button>`)).join('')}${
      G.files.map((f, i) => item(f.preview, 'pending', `<span class="g-badge new">جديدة</span><button type="button" class="g-btn del" data-g-delfile="${i}">✕</button>`)).join('')}
      <label class="g-add"><input type="file" id="gFiles" accept="image/*" multiple hidden><span>＋</span><small>رفع صور</small></label></div>
      <div class="g-url"><input class="input" id="gUrl" type="url" placeholder="أو الصق رابط صورة (https://…) ثم اضغط إضافة"><button type="button" class="btn secondary" data-g-addurl>إضافة الرابط</button></div>
      <small class="hint">الصور الجديدة تُرفع عند الضغط على «حفظ». ★ تعيّن الصورة كغلاف للموقع.</small>`;
  }
  function addPendingFiles(fileList) {
    if (!G) return; const bad = [];
    [...fileList].forEach(f => { if (!f.type.startsWith('image/')) bad.push(f.name + ' (ليست صورة)'); else if (f.size > 15 * 1024 * 1024) bad.push(f.name + ' (أكبر من 15MB)'); else G.files.push({ file: f, preview: URL.createObjectURL(f) }); });
    if (bad.length) alert('تم تجاهل:\n' + bad.join('\n')); paintGallery();
  }

  /* -- الحفظ -- */
  const txt = (f, k) => { const v = String(f.get(k) ?? '').trim(); return v === '' ? null : v; };
  async function saveDestination(formEl) {
    const id = formEl.dataset.id, f = new FormData(formEl), now = new Date().toISOString(), destId = id || uid(), uploaded = [];
    const name = String(f.get('name') || '').trim(); if (!name) throw new Error('اسم الموقع مطلوب.');
    const lat = txt(f, 'latitude'), lng = txt(f, 'longitude');
    if ((lat === null) !== (lng === null)) throw new Error('أدخل خط العرض وخط الطول معًا أو اتركهما فارغين.');
    if (lat !== null && (!(Math.abs(+lat) <= 90) || !(Math.abs(+lng) <= 180))) throw new Error('الإحداثيات غير صحيحة (العرض بين -90 و90، الطول بين -180 و180).');
    const o = { name, name_en: txt(f, 'name_en'), description: txt(f, 'description'), long_description: txt(f, 'long_description'),
      governorate_id: txt(f, 'governorate_id'), category_id: txt(f, 'category_id'), latitude: lat === null ? null : +lat, longitude: lng === null ? null : +lng,
      visitors: txt(f, 'visitors'), hours: txt(f, 'hours'), fee: txt(f, 'fee'), best_time: txt(f, 'best_time'), access: txt(f, 'access'), stay: txt(f, 'stay'),
      published: f.get('published') === 'true', updated_at: now };
    if (!id) { o.id = destId; o.created_at = now; o.slug = slugify(txt(f, 'slug') || txt(f, 'name_en')) || null; }
    try { for (let k = 0; k < G.files.length; k++) { toast(`جارٍ رفع الصورة ${k + 1} من ${G.files.length}…`); uploaded.push(await uploadImage(G.files[k].file, 'destinations/' + destId)); } }
    catch (err) { await removeFiles(uploaded); throw err; }
    const newUrls = [...G.urls, ...uploaded], remaining = G.existing.filter(r => !G.removed.has(r.id));
    o.image_url = (txt(f, 'image_url') || '') || remaining[0]?.image_url || newUrls[0] || null;
    toast('جارٍ حفظ الموقع…');
    const res = id ? await client.from('destinations').update(o).eq('id', id) : await client.from('destinations').insert(o);
    if (res.error) { await removeFiles(uploaded); throw res.error; }
    const gone = G.existing.filter(r => G.removed.has(r.id));
    if (gone.length) { const { error } = await client.from('destination_images').delete().in('id', gone.map(r => r.id)); if (error) throw error; await removeFiles(gone.map(r => r.image_url).filter(u => u !== o.image_url)); }
    await insertRows('destination_images', newUrls.map(u => ({ id: uid(), destination_id: destId, image_url: u, created_at: now })));
  }
  async function saveArticle(formEl) {
    const id = formEl.dataset.id, f = new FormData(formEl), now = new Date().toISOString();
    const title = String(f.get('title') || '').trim(); if (!title) throw new Error('عنوان المقال مطلوب.');
    const body = String(f.get('body') || '').trim(); if (body.length < 20) throw new Error('نص المقال قصير جدًا (20 حرفًا على الأقل).');
    const o = { title, summary: txt(f, 'summary'), body, related: f.getAll('related').map(String).filter(Boolean),
      published: f.get('published') === 'true', published_at: txt(f, 'published_at') || now.slice(0, 10), updated_at: now };
    if (!id) o.slug = slugify(txt(f, 'slug')) || ('a-' + Date.now().toString(36));
    const newImg = await resolveOne('articles'); o.image_url = newImg;
    const r = id ? await client.from('articles').update(o).eq('id', id) : await client.from('articles').insert(o);
    if (r.error) { if (S1?.file && newImg) await removeFiles([newImg]); throw r.error; }
    if (S1?.old && S1.old !== newImg) await removeFiles([S1.old]);
  }
  async function saveForm(formEl) {
    const type = formEl.dataset.type, id = formEl.dataset.id;
    if (type === 'destinations') await saveDestination(formEl);
    else if (type === 'articles') await saveArticle(formEl);
    else {
      const f = new FormData(formEl), name = String(f.get('name') || '').trim(); if (!name) throw new Error('الاسم مطلوب.');
      const o = type === 'governorates'
        ? { name, name_en: txt(f, 'name_en'), capital: txt(f, 'capital'), description: txt(f, 'description') }
        : { name, name_en: txt(f, 'name_en') };
      let newImg = null;
      if (type === 'governorates') { newImg = await resolveOne('governorates'); o.image_url = newImg; }
      if (!id) o.slug = slugify(txt(f, 'slug') || txt(f, 'name_en')) || null;
      const r = id ? await client.from(type).update(o).eq('id', id) : await client.from(type).insert(o);
      if (r.error) { if (type === 'governorates' && S1?.file && newImg) await removeFiles([newImg]); throw r.error; }
      if (type === 'governorates' && S1?.old && S1.old !== newImg) await removeFiles([S1.old]);
    }
    closeModal(); await loadData(); render(); toast('تم الحفظ ✓', 2000);
  }
  async function remove(type, id) {
    if (type === 'destinations') {
      if (!confirm('سيتم حذف الموقع وجميع صوره. هل أنت متأكد؟')) return;
      const urls = images.filter(i => i.destination_id === id).map(i => i.image_url), cover = destinations.find(d => d.id === id)?.image_url;
      await client.from('destination_images').delete().eq('destination_id', id);
      const { error } = await client.from('destinations').delete().eq('id', id); if (error) throw error;
      await removeFiles([...urls, cover].filter(Boolean));
    } else if (type === 'articles') {
      if (!confirm('هل تريد حذف هذا المقال نهائيًا؟')) return;
      const row = articles.find(r => r.id === id);
      const { error } = await client.from('articles').delete().eq('id', id); if (error) throw error;
      if (row?.image_url) await removeFiles([row.image_url]);
    } else if (type === 'governorates' || type === 'categories') {
      const key = type === 'governorates' ? 'governorate_id' : 'category_id', n = destinations.filter(d => d[key] === id).length;
      if (n) return alert(`لا يمكن الحذف: مرتبط بـ ${n} موقعًا. غيّر محافظة/تصنيف هذه المواقع أولًا.`);
      if (!confirm('هل أنت متأكد من الحذف؟')) return;
      const imgRow = (type === 'governorates' ? governorates : categories).find(r => r.id === id);
      const { error } = await client.from(type).delete().eq('id', id); if (error) throw error;
      if (imgRow?.image_url) await removeFiles([imgRow.image_url]);
    } else {
      if (!confirm('هل أنت متأكد من الحذف؟')) return;
      const table = type === 'images' ? 'destination_images' : type === 'hero' ? 'site_images' : type, row = (type === 'images' ? images : type === 'hero' ? siteImages : []).find(r => r.id === id);
      const { error } = await client.from(table).delete().eq('id', id); if (error) throw error;
      if (row) await removeFiles([row.image_url]);
    }
    await loadData(); render();
  }
  async function togglePublish(id) { const x = destinations.find(d => d.id === id); const { error } = await client.from('destinations').update({ published: !x.published, updated_at: new Date().toISOString() }).eq('id', id); if (error) throw error; await loadData(); render(); }

  async function toggleArticle(id) { const x = articles.find(a => a.id === id); const { error } = await client.from('articles').update({ published: !x.published, updated_at: new Date().toISOString() }).eq('id', id); if (error) throw error; await loadData(); render(); }

  /* -- صور المواقع -- */
  function imagesSection() {
    const rows = images.filter(i => !mgrDest || i.destination_id === mgrDest), d = destinations.find(x => x.id === mgrDest), cover = d?.image_url;
    const tile = (src, label, inner, cls = '') => `<div class="g-item big ${cls}"><img src="${esc(src)}" alt="" loading="lazy">${label ? `<span class="g-name">${esc(label)}</span>` : ''}${inner}</div>`;
    return `<div class="toolbar"><h2>صور المواقع السياحية</h2><div class="tools"><select class="select" id="mgrDest" style="min-width:230px"><option value="">كل المواقع</option>${destinations.map(x => `<option value="${x.id}" ${x.id === mgrDest ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div></div>
    <div class="panel pad">${mgrDest ? `<div class="mgr-add"><label class="btn primary">＋ رفع صور (يمكن اختيار عدة ملفات)<input type="file" id="mgrFiles" accept="image/*" multiple hidden></label><div class="g-url" style="flex:1;margin:0"><input class="input" id="mgrUrl" type="url" placeholder="أو الصق رابط صورة https://…"><button class="btn secondary" data-action="mgr-addurl">إضافة الرابط</button></div></div>` : `<div class="notice" style="margin:0 0 16px">اختر موقعًا من القائمة لإضافة صور له.</div>`}
    <div class="gallery-grid mgr">${cover ? tile(cover, '', '<span class="g-badge">الغلاف</span>', 'is-cover') : ''}${rows.filter(r => r.image_url !== cover).map(r => tile(r.image_url, mgrDest ? '' : destName(r.destination_id), `<button type="button" class="g-btn del" title="حذف" data-delete="images" data-id="${r.id}">✕</button>`)).join('') || (!cover ? '<div class="empty" style="grid-column:1/-1">لا توجد صور بعد.</div>' : '')}</div></div>`;
  }
  async function addImagesTo(destId, files, urls = []) {
    const out = [...urls], arr = [...files];
    for (let k = 0; k < arr.length; k++) { toast(`جارٍ رفع الصورة ${k + 1} من ${arr.length}…`); out.push(await uploadImage(arr[k], 'destinations/' + destId)); }
    toast('جارٍ الحفظ…');
    try { await insertRows('destination_images', out.map(u => ({ id: uid(), destination_id: destId, image_url: u, created_at: new Date().toISOString() }))); }
    catch (err) { await removeFiles(out); throw err; }
    const d = destinations.find(x => x.id === destId); if (d && !d.image_url) await client.from('destinations').update({ image_url: out[0], updated_at: new Date().toISOString() }).eq('id', destId);
    await loadData(); render(); toast(`تمت إضافة ${out.length} صورة ✓`, 2500);
  }

  /* -- صور الصفحة الرئيسية -- */
  const heroSorted = () => [...siteImages].sort((a, b) => (a.sort_order - b.sort_order) || String(a.created_at).localeCompare(String(b.created_at)));
  function heroSection() {
    const list = heroSorted();
    return `<div class="toolbar"><h2>صور الصفحة الرئيسية</h2></div>${siteImagesError ? `<div class="notice warn">تعذر تحميل صور الصفحة الرئيسية: ${esc(siteImagesError)}</div>` : ''}
    <div class="panel pad"><p class="muted" style="margin-top:0;font-size:13px;line-height:1.9">هذه الصور تظهر في أعلى الموقع وتتبدّل تلقائيًا. اكتب عنوانًا قصيرًا لكل صورة، ورتّبها بالأسهم، وأوقف أي صورة دون حذفها. إن لم تضف أي صورة تُستخدم الصور الافتراضية.</p>
    <div class="mgr-add"><label class="btn primary">＋ رفع صور (يمكن اختيار عدة ملفات)<input type="file" id="heroFiles" accept="image/*" multiple hidden></label><div class="g-url" style="flex:1;margin:0"><input class="input" id="heroUrl" type="url" placeholder="أو الصق رابط صورة https://…"><button class="btn secondary" data-action="hero-addurl">إضافة الرابط</button></div></div>
    <div class="hero-list">${list.map((r, i) => `<div class="hero-item ${r.active ? '' : 'off'}"><img src="${esc(r.image_url)}" alt="" loading="lazy"><div class="hero-main"><input class="input" data-hero-title="${r.id}" value="${esc(r.title || '')}" placeholder="عنوان الصورة (اختياري)"><div class="hero-act"><span class="badge">${i + 1}</span><button class="mini" data-hero-move="${r.id}" data-dir="-1" ${i === 0 ? 'disabled' : ''}>↑</button><button class="mini" data-hero-move="${r.id}" data-dir="1" ${i === list.length - 1 ? 'disabled' : ''}>↓</button><button class="mini" data-hero-toggle="${r.id}">${r.active ? 'إيقاف' : 'تفعيل'}</button><button class="mini danger" data-delete="hero" data-id="${r.id}">حذف</button></div></div></div>`).join('') || '<div class="empty">لا توجد صور مخصصة. الموقع يستخدم الصور الافتراضية حاليًا.</div>'}</div></div>`;
  }
  async function addHero(files, urls = []) {
    const out = [...urls], arr = [...files]; for (let k = 0; k < arr.length; k++) { toast(`جارٍ رفع الصورة ${k + 1} من ${arr.length}…`); out.push(await uploadImage(arr[k], 'hero')); }
    let next = siteImages.reduce((m, r) => Math.max(m, r.sort_order || 0), 0) + 1;
    try { await insertRows('site_images', out.map(u => ({ id: uid(), section: 'hero', image_url: u, title: '', sort_order: next++, active: true, created_at: new Date().toISOString() }))); }
    catch (err) { await removeFiles(out); throw err; }
    await loadData(); render(); toast(`تمت إضافة ${out.length} صورة ✓`, 2500);
  }
  async function moveHero(id, dir) {
    const list = heroSorted(), i = list.findIndex(r => r.id === id), j = i + dir; if (i < 0 || j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    for (let k = 0; k < list.length; k++) if (list[k].sort_order !== k + 1) { const { error } = await client.from('site_images').update({ sort_order: k + 1 }).eq('id', list[k].id); if (error) throw error; }
    await loadData(); render();
  }

  /* -- التقييمات -- */
  function reviewsSection() {
    const rows = reviews.filter(r => revFilter === 'all' || (revFilter === 'hidden' ? !r.approved : r.approved));
    return `<div class="toolbar"><h2>التقييمات والتعليقات <span class="badge">${reviews.length}</span></h2><div class="tools"><input class="input search" id="search" placeholder="بحث في الاسم أو التعليق…"><select class="select" id="revFilter"><option value="all" ${revFilter === 'all' ? 'selected' : ''}>الكل</option><option value="visible" ${revFilter === 'visible' ? 'selected' : ''}>ظاهرة</option><option value="hidden" ${revFilter === 'hidden' ? 'selected' : ''}>مخفية</option></select></div></div>
    ${reviewsError ? `<div class="notice warn">${esc(reviewsError)}</div>` : ''}<div class="panel table-wrap"><table class="table"><thead><tr><th>الموقع</th><th>الاسم</th><th>التقييم</th><th>التعليق</th><th>التاريخ</th><th>الحالة</th><th>إجراءات</th></tr></thead><tbody>${rows.map(r => `<tr data-search="${esc(r.name + ' ' + r.comment + ' ' + destName(r.destination_id))}"><td>${esc(destName(r.destination_id))}</td><td><b>${esc(r.name)}</b></td><td style="color:#c58a2b;white-space:nowrap">${stars(r.rating)}</td><td style="max-width:320px">${esc(r.comment)}</td><td>${esc(fmtDate(r.created_at))}</td><td><span class="badge">${r.approved ? 'ظاهر' : 'مخفي'}</span></td><td class="actions"><button class="mini" data-rev-toggle="${r.id}">${r.approved ? 'إخفاء' : 'إظهار'}</button><button class="mini danger" data-delete="reviews" data-id="${r.id}">حذف</button></td></tr>`).join('') || '<tr><td colspan="7"><div class="empty">لا توجد تقييمات.</div></td></tr>'}</tbody></table></div>`;
  }

  /* -- الإعدادات والاستيراد -- */
  const SET = [['phone', 'الهاتف الأساسي (للاتصال)', '+967772989194'], ['phone_display', 'الهاتف الأساسي (للعرض)', '00967772989194'], ['whatsapp', 'واتساب الأساسي (بدون + أو أصفار)', '967772989194'],
    ['phone2', 'الهاتف الثاني (للاتصال)', '+967780788105'], ['phone_display2', 'الهاتف الثاني (للعرض)', '00967780788105'], ['whatsapp2', 'واتساب الثاني', '967780788105'],
    ['email', 'البريد الإلكتروني', 'info@msar-ye.com']];
  const SOC = [['instagram', 'إنستغرام — الرابط', 'https://www.instagram.com/…'], ['instagram_handle', 'إنستغرام — اسم الحساب', '@masar.ym.2026'], ['facebook', 'فيسبوك', 'https://www.facebook.com/…'], ['x', 'إكس (تويتر)', 'https://x.com/…'], ['youtube', 'يوتيوب', 'https://www.youtube.com/@…'], ['tiktok', 'تيك توك', 'https://www.tiktok.com/@…'], ['snapchat', 'سناب شات', 'https://www.snapchat.com/add/…'], ['telegram', 'تيليجرام', 'https://t.me/…'], ['linkedin', 'لينكدإن', 'https://www.linkedin.com/company/…'],
    ['custom1_label', 'رابط إضافي 1 — الاسم', 'مثل: موقعنا'], ['custom1_url', 'رابط إضافي 1 — الرابط', 'https://…'], ['custom2_label', 'رابط إضافي 2 — الاسم', ''], ['custom2_url', 'رابط إضافي 2 — الرابط', 'https://…'], ['custom3_label', 'رابط إضافي 3 — الاسم', ''], ['custom3_url', 'رابط إضافي 3 — الرابط', 'https://…']];
  const SOC_URLS = ['instagram', 'facebook', 'x', 'youtube', 'tiktok', 'snapchat', 'telegram', 'linkedin', 'custom1_url', 'custom2_url', 'custom3_url'];
  function settingsSection() {
    return `<div class="toolbar"><h2>الإعدادات والاستيراد</h2></div>${settingsError ? `<div class="notice warn">${esc(settingsError)}</div>` : ''}
    <form id="settingsForm" class="panel pad"><h3 style="margin-top:0">وسائل التواصل (تظهر في الموقع كله والمساعد الذكي)</h3><div class="form-grid">${SET.map(([k, l, ph]) => field(l, k, settings[k] ?? '', { dir: k === 'email' || k.startsWith('inst') ? 'ltr' : 'ltr', ph })).join('')}</div>
    <h3>حسابات التواصل الاجتماعي (اترك أي خانة فارغة لإخفائها من الموقع)</h3><div class="form-grid">${SOC.map(([k, l, ph]) => field(l, k, settings[k] ?? '', { dir: k.endsWith('_label') || k === 'instagram_handle' ? 'auto' : 'ltr', ph })).join('')}</div>
    <h3>مصدر المواقع والمقالات في الموقع</h3><label style="display:flex;gap:10px;align-items:flex-start;line-height:1.8"><input type="checkbox" name="use_db_only" ${settings.use_db_only === 'true' ? 'checked' : ''} style="margin-top:6px"><span>الاعتماد على قاعدة البيانات فقط — تظهر المواقع والمقالات المنشورة في اللوحة وحدها، ويؤدي حذف أي موقع أو مقال إلى اختفائه من الموقع. فعّله بعد «استيراد المواقع الجاهزة» فقط، وإلا سيظهر عدد قليل من المواقع.</span></label>
    <div style="margin-top:16px"><button class="btn primary">حفظ الإعدادات</button></div></form>
    <div class="panel pad"><h3 style="margin-top:0">استيراد المواقع الجاهزة</h3><p class="muted" style="line-height:1.9;font-size:13px">ينسخ كل المواقع الجاهزة في الموقع (بنصوصها وصورها وإحداثياتها) إلى قاعدة البيانات مرة واحدة، لتعدّلها وتحذفها وتنشرها من اللوحة. المواقع الموجودة مسبقًا لا تُستبدل، وتقييمات الزوار تبقى مرتبطة بها.</p>${btn('استيراد المواقع الجاهزة إلى القاعدة', 'import', 'primary')}</div>`;
  }
  const loadScript = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src + '?v=' + Date.now(); s.onload = res; s.onerror = () => rej(new Error('تعذر تحميل ' + src)); document.head.appendChild(s); });
  async function importBundled() {
    if (!confirm('سيتم نسخ المواقع والمقالات الجاهزة إلى قاعدة البيانات (دون استبدال الموجود). هل تريد المتابعة؟')) return;
    toast('جارٍ تحميل المحتوى الجاهز…');
    if (!window.MASAR_DATA) { await loadScript('data.js'); await loadScript('places-data.js'); await loadScript('destination-media.js'); }
    const B = window.MASAR_DATA; if (!B || !B.destinations) throw new Error('تعذر قراءة بيانات الموقع الجاهزة.');
    const absUrl = p => { try { return new URL(p, location.href).href; } catch { return p; } };
    const gId = Object.fromEntries(governorates.filter(g => g.slug).map(g => [g.slug, g.id])), cId = Object.fromEntries(categories.filter(c => c.slug).map(c => [c.slug, c.id]));
    const have = new Set(destinations.map(d => d.slug).filter(Boolean)), haveArt = new Set(articles.map(a => a.slug));
    const fresh = B.destinations.filter(d => d.id && !have.has(d.id)), freshArt = (B.articles || []).filter(a => a.slug && !haveArt.has(a.slug));
    if (!fresh.length && !freshArt.length) return alert('كل المحتوى الجاهز موجود في القاعدة بالفعل.');
    const now = new Date().toISOString();
    if (fresh.length) {
      const gal = d => [...new Set([...(d.gallery || []), d.image].filter(Boolean))].map(absUrl);
      const rows = fresh.map(d => { const g = gal(d); return { slug: d.id, name: d.ar, name_en: d.en || null, description: d.descAr || null, description_en: d.descEn || null, long_description: d.longAr || null,
        governorate_id: gId[d.gov] || null, category_id: cId[d.category] || null, image_url: g[0] || null, latitude: d.lat ?? null, longitude: d.lng ?? null,
        visitors: d.visitors || null, hours: d.hours || null, fee: d.fee || null, best_time: d.bestTime || null, access: d.access || null, stay: d.stay || null, published: true, created_at: now, updated_at: now }; });
      for (let i = 0; i < rows.length; i += 25) { toast(`جارٍ استيراد المواقع ${Math.min(i + 25, rows.length)} من ${rows.length}…`); const { error } = await client.from('destinations').upsert(rows.slice(i, i + 25), { onConflict: 'slug', ignoreDuplicates: true }); if (error) throw error; }
      const { data: got, error: e2 } = await client.from('destinations').select('id,slug').in('slug', fresh.map(d => d.id)); if (e2) throw e2;
      const idBySlug = Object.fromEntries(got.map(r => [r.slug, r.id])), imgRows = [];
      fresh.forEach(d => gal(d).forEach(u => { if (idBySlug[d.id]) imgRows.push({ id: uid(), destination_id: idBySlug[d.id], image_url: u, created_at: now }); }));
      for (let i = 0; i < imgRows.length; i += 100) { toast('جارٍ استيراد الصور…'); await insertRows('destination_images', imgRows.slice(i, i + 100)); }
    }
    if (freshArt.length) {
      toast('جارٍ استيراد المقالات…');
      const aRows = freshArt.map(a => ({ slug: a.slug, title: a.title, summary: a.summary || null, body: (a.body || []).join('\n\n'), image_url: a.image ? absUrl(a.image) : null, related: a.related || [], published: true, published_at: a.date || now.slice(0, 10), created_at: now, updated_at: now }));
      const { error } = await client.from('articles').upsert(aRows, { onConflict: 'slug', ignoreDuplicates: true }); if (error) throw error;
    }
    await loadData(); render(); toast('', 0);
    alert(`تم استيراد ${fresh.length} موقعًا و${freshArt.length} مقالًا ✓\nيمكنك الآن تعديلها من اللوحة. لتختفي المحذوفات من الموقع فعّل «الاعتماد على قاعدة البيانات فقط» في الإعدادات.`);
  }
  async function saveSettings(formEl) {
    const f = new FormData(formEl), now = new Date().toISOString();
    for (const k of SOC_URLS) { const v = String(f.get(k) || '').trim(); if (v && !validUrl(v)) throw new Error('الرابط غير صحيح (يجب أن يبدأ بـ https://): ' + k); }
    const rows = [...SET, ...SOC].map(([k]) => ({ key: k, value: String(f.get(k) || '').trim(), updated_at: now }));
    rows.push({ key: 'use_db_only', value: f.get('use_db_only') ? 'true' : 'false', updated_at: now });
    if (f.get('use_db_only') && destinations.filter(d => d.published).length < 5 && !confirm('عدد المواقع المنشورة في القاعدة قليل. سيظهر في الموقع هذا العدد فقط. هل أنت متأكد؟')) return;
    const { error } = await client.from('site_settings').upsert(rows, { onConflict: 'key' }); if (error) throw error;
    await loadData(); render(); toast('تم حفظ الإعدادات ✓ (تظهر في الموقع فورًا)', 3000);
  }

  function render() {
    const titles = Object.fromEntries(MENU);
    const content = { dashboard, destinations: () => listSection('destinations'), governorates: () => listSection('governorates'), categories: () => listSection('categories'), articles: () => listSection('articles'), images: imagesSection, hero: heroSection, reviews: reviewsSection, settings: settingsSection }[section]();
    root.innerHTML = shell(content, titles[section]);
  }

  /* -- الأحداث -- */
  document.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    try {
      const d = b.dataset;
      if (d.section) { section = d.section; render(); document.getElementById('side')?.classList.remove('open'); }
      else if (d.action === 'logout') { await client.auth.signOut(); user = null; login('تم تسجيل الخروج.'); }
      else if (d.action === 'mobile') document.getElementById('side')?.classList.toggle('open');
      else if (d.action === 'close') closeModal();
      else if (d.action === 'add-destinations' || d.action === 'add-governorates' || d.action === 'add-categories' || d.action === 'add-articles') form(d.action.slice(4));
      else if (d.action === 'import') await guarded(importBundled);
      else if (d.action === 'mgr-addurl') { const u = document.getElementById('mgrUrl').value.trim(); if (!validUrl(u)) return alert('ألصق رابط صورة صحيحًا يبدأ بـ https://'); await guarded(() => addImagesTo(mgrDest, [], [u])); }
      else if (d.action === 'hero-addurl') { const u = document.getElementById('heroUrl').value.trim(); if (!validUrl(u)) return alert('ألصق رابط صورة صحيحًا يبدأ بـ https://'); await guarded(() => addHero([], [u])); }
      else if (d.edit) form(d.edit, d.id);
      else if (d.delete) await guarded(() => remove(d.delete, d.id));
      else if (d.togglePublish) await guarded(() => togglePublish(d.togglePublish));
      else if (d.toggleArticle) await guarded(() => toggleArticle(d.toggleArticle));
      else if (d.oneClear) { if (S1) { if (S1.preview) URL.revokeObjectURL(S1.preview); S1.file = null; S1.preview = ''; S1.url = ''; paintOne(); } }
      else if (d.revToggle) { const r = reviews.find(x => x.id === d.revToggle); await guarded(async () => { const { error } = await client.from('reviews').update({ approved: !r.approved }).eq('id', r.id); if (error) throw error; await loadData(); render(); }); }
      else if (d.heroToggle) { const r = siteImages.find(x => x.id === d.heroToggle); await guarded(async () => { const { error } = await client.from('site_images').update({ active: !r.active }).eq('id', r.id); if (error) throw error; await loadData(); render(); }); }
      else if (d.heroMove) await guarded(() => moveHero(d.heroMove, +d.dir));
      else if (d.gDel !== undefined) { const r = G.existing.find(x => x.id === d.gDel); G.removed.add(d.gDel); if (r && coverInput() && coverInput().value.trim() === r.image_url) coverInput().value = ''; paintGallery(); }
      else if (d.gCover !== undefined) { const r = G.existing.find(x => x.id === d.gCover); if (r && coverInput()) { coverInput().value = r.image_url; paintGallery(); } }
      else if (d.gDelurl !== undefined) { G.urls.splice(+d.gDelurl, 1); paintGallery(); }
      else if (d.gDelfile !== undefined) { const [f] = G.files.splice(+d.gDelfile, 1); if (f) URL.revokeObjectURL(f.preview); paintGallery(); }
      else if (d.gAddurl !== undefined) { const u = document.getElementById('gUrl').value.trim(); if (!validUrl(u)) return alert('ألصق رابط صورة صحيحًا يبدأ بـ https://'); G.urls.push(u); paintGallery(); }
    } catch (err) { showError(err); }
  });
  document.addEventListener('change', async e => {
    const t = e.target;
    if (t.id === 'gFiles') { addPendingFiles(t.files); t.value = ''; }
    else if (t.id === 'oneFile') { const f = t.files[0]; t.value = ''; if (f && S1) { if (!f.type.startsWith('image/')) return alert('الملف ليس صورة.'); if (f.size > 15 * 1024 * 1024) return alert('حجم الصورة أكبر من 15MB.'); if (S1.preview) URL.revokeObjectURL(S1.preview); S1.file = f; S1.preview = URL.createObjectURL(f); paintOne(); } }
    else if (t.id === 'oneUrl') { if (S1) { S1.url = t.value.trim(); S1.file = null; if (S1.preview) URL.revokeObjectURL(S1.preview); S1.preview = ''; paintOne(); } }
    else if (t.id === 'mgrDest') { mgrDest = t.value; render(); }
    else if (t.id === 'revFilter') { revFilter = t.value; render(); }
    else if (t.id === 'mgrFiles') { const fs = [...t.files]; t.value = ''; if (fs.length) await guarded(() => addImagesTo(mgrDest, fs)); }
    else if (t.id === 'heroFiles') { const fs = [...t.files]; t.value = ''; if (fs.length) await guarded(() => addHero(fs)); }
    else if (t.dataset?.heroTitle) { const id = t.dataset.heroTitle; await guarded(async () => { const { error } = await client.from('site_images').update({ title: t.value.trim() }).eq('id', id); if (error) throw error; const r = siteImages.find(x => x.id === id); if (r) r.title = t.value.trim(); toast('تم حفظ العنوان ✓', 1500); }); }
  });
  document.addEventListener('submit', async e => {
    const id = e.target.id; if (id !== 'editForm' && id !== 'settingsForm') return;
    e.preventDefault(); if (busy) return;
    const submit = e.target.querySelector('button:not([type]),button[type="submit"]'); if (submit) { submit.disabled = true; submit.dataset.t = submit.textContent; submit.textContent = 'جارٍ الحفظ…'; }
    busy = true;
    try { if (id === 'editForm') await saveForm(e.target); else await saveSettings(e.target); }
    catch (err) { showError(err); }
    finally { busy = false; toast('', 0); const s = document.querySelector('#editForm button:not([type]), #settingsForm button:not([type])'); if (s) { s.disabled = false; s.textContent = s.dataset.t || 'حفظ'; } }
  });
  document.addEventListener('input', e => {
    if (e.target.id === 'search') { const q = e.target.value.toLowerCase(); document.querySelectorAll('tbody tr[data-search]').forEach(r => { r.style.display = r.dataset.search.toLowerCase().includes(q) ? '' : 'none'; }); }
    else if (e.target.name === 'image_url' && G) paintGallery();
  });
  init();
})();
