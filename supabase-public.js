/* مزامنة الموقع العام مع Supabase (قراءة فقط، وفق سياسات RLS):
   - المواقع المنشورة بكل حقولها + صورها المتعددة (destination_images)
   - صور الصفحة الرئيسية (site_images)
   - إعدادات الموقع (أرقام التواصل والحسابات الاجتماعية) من site_settings
   - صور المحافظات وبياناتها (governorates) والمقالات المنشورة (articles)
   الوضع الافتراضي: تُدمج مواقع القاعدة مع المواقع المضمّنة في الكود. عند تفعيل «الاعتماد على قاعدة البيانات فقط»
   في لوحة التحكم (أو replaceBundled:true في supabase-config.js) تحل القاعدة محل المضمّنة بالكامل. */
(async () => {
  let cfg = window.MASAR_SUPABASE_CONFIG || {};
  try { cfg = {...cfg, ...(JSON.parse(localStorage.getItem('masar-supabase-config')||'{}'))}; } catch {}
  if (!window.supabase || !cfg?.url || cfg.url.includes('YOUR-PROJECT') || !cfg.anonKey || cfg.anonKey.includes('YOUR_SUPABASE')) return;
  try {
    const sb = window.supabase.createClient(cfg.url, cfg.anonKey, {auth:{persistSession:false,autoRefreshToken:false}});
    const [dRes,gRes,cRes,iRes,hRes,sRes,aRes] = await Promise.all([
      sb.from('destinations').select('*').eq('published', true).order('created_at', {ascending:false}),
      sb.from('governorates').select('*'),
      sb.from('categories').select('*'),
      sb.from('destination_images').select('*').order('created_at', {ascending:true}),
      sb.from('site_images').select('*').eq('section','hero').eq('active',true).order('sort_order',{ascending:true}).order('created_at',{ascending:true}),
      sb.from('site_settings').select('key,value'),
      sb.from('articles').select('*').eq('published', true).order('published_at', {ascending:false})
    ]);
    const D = window.MASAR_DATA;
    let changed = false;

    // -- إعدادات الموقع: أرقام التواصل وإنستغرام (تُعدَّل في الكائن نفسه ليراها بقية الملفات) --
    const S = {};
    if (!sRes.error) (sRes.data||[]).forEach(r => { S[r.key] = r.value; });
    const contactMap = {phone:'phone',phone_display:'phoneDisplay',whatsapp:'whatsapp',phone2:'phone2',phone_display2:'phoneDisplay2',whatsapp2:'whatsapp2',email:'email'};
    Object.entries(contactMap).forEach(([k,p]) => { if (S[k]) { D.contact[p] = S[k]; changed = true; } });
    // الحسابات الاجتماعية: الخانة الفارغة في اللوحة تعني إخفاء الحساب من الموقع
    const socialMap = {instagram:'instagram',instagram_handle:'instagramHandle',facebook:'facebook',x:'x',youtube:'youtube',tiktok:'tiktok',snapchat:'snapchat',telegram:'telegram',linkedin:'linkedin',
      custom1_label:'custom1Label',custom1_url:'custom1Url',custom2_label:'custom2Label',custom2_url:'custom2Url',custom3_label:'custom3Label',custom3_url:'custom3Url'};
    Object.entries(socialMap).forEach(([k,p]) => { if (k in S && D.contact[p] !== S[k]) { D.contact[p] = S[k]; changed = true; } });
    const dbOnly = cfg.replaceBundled === true || S.use_db_only === 'true';

    // -- المحافظات: الصورة والمركز والوصف كما تُعدَّل في اللوحة --
    const setIf = (o,k,v) => { if (v && o[k] !== v) { o[k] = v; changed = true; } };
    if (!gRes.error) (gRes.data||[]).forEach(row => {
      const m = D.governorates.find(g => g.slug === row.slug); if (!m) return;
      setIf(m,'image',row.image_url); setIf(m,'capitalAr',row.capital); setIf(m,'descAr',row.description); setIf(m,'descEn',row.description_en); setIf(m,'en',row.name_en); setIf(m,'ar',row.name);
    });

    // -- صور الصفحة الرئيسية --
    if (hRes.error) console.warn('Masar: site_images غير متاحة:', hRes.error.message);
    else if (hRes.data?.length) {
      D.heroSlides = hRes.data.filter(r => r.image_url).map(r => ({image: r.image_url, title: r.title || ''}));
      changed = true;
    }

    // -- المواقع --
    if (dRes.error) console.warn('Masar Supabase public destinations:', dRes.error.message);
    else if (dRes.data?.length) {
      if (iRes.error) console.warn('Masar: destination_images غير متاحة للقراءة العامة:', iRes.error.message);
      const norm = s => String(s||'').trim().toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه');
      const rowName = x => x.name_ar || x.name || x.title || x.name_en || '';
      const dbGovs = gRes.data || [], dbCats = cRes.data || [], dbImgs = iRes.data || [];
      const govSlug = id => {
        const row = dbGovs.find(g => g.id === id); if (!row) return '';
        const match = D.governorates.find(g => g.slug === row.slug) || D.governorates.find(g => [g.ar,g.en,g.slug].some(v => norm(v)===norm(rowName(row))));
        if (match) return match.slug;
        const slug = row.slug || 'db-'+String(row.id).slice(0,8);
        if (!D.governorates.some(g=>g.slug===slug)) D.governorates.push({slug,ar:rowName(row)||'محافظة',en:row.name_en||rowName(row)||'',capitalAr:row.capital||'',descAr:row.description||'',descEn:row.description_en||'',image:row.image_url||D.images.hero,lat:row.latitude||15.35,lng:row.longitude||44.2,mapQ:rowName(row)});
        return slug;
      };
      const catId = id => {
        const row = dbCats.find(c=>c.id===id); if(!row) return '';
        const match = D.categories.find(c=>c.id===row.slug) || D.categories.find(c=>[c.ar,c.en,c.id].some(v=>norm(v)===norm(rowName(row))));
        if (match) return match.id;
        const nid = row.slug || 'db-'+String(row.id).slice(0,8), nm = rowName(row) || 'أخرى';
        if (!D.categories.some(c=>c.id===nid)) D.categories.push({id:nid,ar:nm,en:row.name_en||nm,titleAr:nm,titleEn:row.name_en||nm,q:nm,hero:D.images.hero,descAr:'',descEn:''});
        return nid;
      };
      const imgsOf = id => dbImgs.filter(i => i.destination_id === id && i.image_url).map(i => i.image_url);
      const mapped = dRes.data.map(r => {
        const gallery = [...new Set([r.image_url, ...imgsOf(r.id)].filter(Boolean))];
        return {
          id:r.slug||r.id, ar:r.name, en:r.name_en||r.name, gov:govSlug(r.governorate_id), category:catId(r.category_id),
          rating:0, reviews:0, image:gallery[0]||'', gallery,
          descAr:r.description||'', descEn:r.description_en||'', longAr:r.long_description||r.description||'', lat:r.latitude, lng:r.longitude,
          visitors:r.visitors||'', hours:r.hours||'', fee:r.fee||'', bestTime:r.best_time||'', access:r.access||'', stay:r.stay||''
        };
      });
      const empty = v => v === '' || v === null || v === undefined || (Array.isArray(v) && !v.length);
      const clean = o => Object.fromEntries(Object.entries(o).filter(([,v]) => !empty(v)));
      const findOld = n => D.destinations.find(o => o.id === n.id) || D.destinations.find(o => norm(o.ar) === norm(n.ar));
      if (dbOnly) {
        // القاعدة هي المصدر الوحيد؛ نحتفظ فقط بالحقول الإضافية للموقع المضمّن المطابق (مثل مصادر الصور)
        const result = mapped.map(n => {
          const old = findOld(n);
          if (!old) return n;
          return {...old, ...n, rating:0, reviews:0, gallery: n.gallery.length ? n.gallery : (old.gallery||[]), image: n.image || old.image || ''};
        });
        D.destinations.splice(0, D.destinations.length, ...result);
      } else {
        // دمج: إن طابق موقعٌ في القاعدة موقعًا مضمّنًا يحل محله (مع الاحتفاظ بالحقول التي لا تحتويها القاعدة)
        const fresh = [];
        mapped.forEach(n => {
          const i = D.destinations.findIndex(o => o.id === n.id || norm(o.ar) === norm(n.ar));
          if (i >= 0) { const old = D.destinations[i]; D.destinations[i] = {...old, ...clean(n), id: old.id, rating: old.rating, reviews: old.reviews}; }
          else fresh.push(n);
        });
        D.destinations.unshift(...fresh);
      }
      changed = true;
    }
    // -- المقالات --
    if (aRes.error) console.warn('Masar: articles غير متاحة:', aRes.error.message);
    else if (aRes.data?.length) {
      const arts = aRes.data.map(a => ({
        slug:a.slug, title:a.title, summary:a.summary||'', date:String(a.published_at||a.created_at||'').slice(0,10), image:a.image_url||D.images.hero,
        body:String(a.body||'').split(/\n\s*\n/).map(x => x.trim()).filter(Boolean), related:Array.isArray(a.related) ? a.related : []
      }));
      if (dbOnly) D.articles.splice(0, D.articles.length, ...arts);
      else {
        arts.forEach(n => { const i = D.articles.findIndex(o => o.slug === n.slug); if (i >= 0) D.articles[i] = n; else D.articles.push(n); });
        D.articles.sort((a,b) => String(b.date).localeCompare(String(a.date)));
      }
      changed = true;
    }
    if (changed && typeof window.render === 'function') window.render();
  } catch (e) { console.warn('Masar public sync unavailable; using bundled data.', e); }
})();
