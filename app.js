/* MASAR — واجهة الموقع (SPA بسيطة بدون مكتبات). الروابط حقيقية (/destinations/shibam) عبر router.js، والروابط القديمة #/ تتحوّل تلقائيًا.
   أداء: الصور بمقاس مناسب للعرض (WebP عبر wsrv)، والتقليب يحمّل الصورة التالية فقط، والشعار المتحرك يُحمَّل بعد اكتمال الصفحة. */
const D=window.MASAR_DATA, A=D.articles, DEST=D.destinations, GOV=D.governorates, CATS=D.categories, TYPES=D.tripTypes;
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
const ar=()=>localStorage.getItem('masar-lang')!=='en'; const lang=()=>ar()?'ar':'en'; const t=(a,b)=>ar()?a:b;
function setLang(){localStorage.setItem('masar-lang',ar()?'en':'ar'); render();}
function favs(){try{return JSON.parse(localStorage.getItem('masar-favs')||'[]')}catch{return[]}} function saveFavs(x){localStorage.setItem('masar-favs',JSON.stringify(x))}
function trip(){try{return JSON.parse(localStorage.getItem('masar-trip')||'[]')}catch{return[]}} function saveTrip(x){localStorage.setItem('masar-trip',JSON.stringify(x))}
function reviews(){try{return JSON.parse(localStorage.getItem('masar-reviews')||'[]')}catch{return[]}} function saveReviews(x){localStorage.setItem('masar-reviews',JSON.stringify(x))}
function isFav(id){return favs().includes(id)} function toggleFav(id){let x=favs();x=x.includes(id)?x.filter(v=>v!==id):[...x,id];saveFavs(x);render()}
function hasTrip(id){return trip().includes(id)} function toggleTrip(id){let x=trip();x=x.includes(id)?x.filter(v=>v!==id):[...x,id];saveTrip(x);render()}
function gov(id){return D.govBySlug(id)} function dest(id){return D.destById(id)} function cat(id){return D.catLabel(id,lang())}
function stars(v){return `<span class="stars">${[1,2,3,4,5].map(i=>i<=Math.round(v)?'★':'☆').join('')}</span>`}

/* ───────── أدوات الأداء: مقاسات الصور، الشبكة البطيئة، التحميل بعد اكتمال الصفحة ───────── */
const WS=/^https:\/\/wsrv\.nl\/\?/;
/* روابط wsrv تُطلب بعرض مناسب لمكان العرض وبصيغة WebP (بدل 1280 بكسل JPG لكل صورة) */
function imgSized(src,w,q){src=String(src||'');if(!WS.test(src))return src;try{const u=new URL(src);u.searchParams.set('w',w);u.searchParams.set('output','webp');u.searchParams.set('q',q||72);return u.toString()}catch{return src}}
const wCard=()=>innerWidth<=650?480:640, wBig=()=>innerWidth<=650?900:1280;
const slowNet=()=>{const c=navigator.connection;return !!(c&&(c.saveData||/^(slow-2g|2g|3g)$/.test(c.effectiveType||'')))};
const whenLoaded=fn=>{const run=()=>{'requestIdleCallback' in window?requestIdleCallback(fn,{timeout:3000}):setTimeout(fn,1200)};document.readyState==='complete'?run():addEventListener('load',run,{once:true})};

/* ───────── أيقونات SVG ───────── */
const svg=(d,s=20)=>`<svg class="ico" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC={
  mountain:'<path d="M3 19 9 8l4 6 2-3 6 8z"/>',
  beach:'<circle cx="16.5" cy="7" r="2.6"/><path d="M2.5 14.5c1.8 0 2.2-1.2 4-1.2s2.2 1.2 4 1.2 2.2-1.2 4-1.2 2.2 1.2 4 1.2 1.8-.8 3-1.2"/><path d="M2.5 19c1.8 0 2.2-1.2 4-1.2s2.2 1.2 4 1.2 2.2-1.2 4-1.2 2.2 1.2 4 1.2 1.8-.8 3-1.2"/>',
  heritage:'<path d="M3 20h18M5 20v-9m14 9v-9M9.5 20v-9m5 9v-9M3.5 11 12 4l8.5 7z"/>',
  nature:'<path d="M19 5c-9 0-14 5-14 11 0 1.2.3 2.2.8 3C6.5 19 12 19 14.5 16.5 17 14 19 10 19 5z"/><path d="M5.8 19C9 14 12 11.5 16 9.5"/>',
  desert:'<circle cx="17.5" cy="6" r="2.2"/><path d="M2 19c3.5-5 6.5-7.5 9-5.5s5 .5 11-3"/><path d="M2 21h20"/>',
  market:'<path d="M4 9h16l-1.2-4.5H5.2z"/><path d="M5 9v10h14V9"/><path d="M9.5 19v-5h5v5"/>',
  food:'<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10"/><path d="M17 21V3c-2.2 1.5-3 4-3 7 0 2 1 3 3 3.2"/>',
  hotel:'<path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/>',
  activity:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  pin:'<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  search:'<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  phone:'<path d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5L16 14l4 1.5V19a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  whatsapp:'<path d="M20 11.5A8 8 0 0 1 8 18.4L4 19.5l1.2-3.8A8 8 0 1 1 20 11.5z"/><path d="M9.2 8.8c.1 2.5 2.7 5.1 5.6 5.5l1.1-1.2-1.8-1-.9.6c-.8-.4-1.5-1.1-1.9-1.9l.6-.9-1-1.8z"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
  chev:'<path d="m15 5-7 7 7 7"/>',
  ext:'<path d="M7 17 17 7M8 7h9v9"/>',
};
const ICON_BY_CAT={mountain:'mountain',beach:'beach',island:'beach',historic:'heritage',museum:'heritage',nature:'nature',valley:'nature',desert:'desert',market:'market',restaurant:'food',hotel:'hotel',leisure:'activity',garden:'nature'};
const catIcon=(id,s=20)=>svg(IC[ICON_BY_CAT[id]||'pin'],s);

/* ───────── الروابط والخرائط ───────── */
const gsearch=q=>`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const gembed=(q,z=11)=>`https://maps.google.com/maps?q=${encodeURIComponent(q)}&hl=${lang()}&z=${z}&output=embed`;
function maps(lat,lng){return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`} function embed(lat,lng,z=12){return `https://maps.google.com/maps?q=${lat},${lng}&z=${z}&output=embed`}
const hasXY=d=>Number.isFinite(+d.lat)&&Number.isFinite(+d.lng)&&d.lat!==null&&d.lng!==null&&d.lat!==''&&d.lng!=='';
// المواقع المضافة من Google Maps تُفتح بالاسم (gq) فتصل للمكان الحقيقي، وغيرها بالإحداثيات
const placeQuery=d=>d.gq||(hasXY(d)?'':`${d.ar} ${gov(d.gov)?.ar||''} اليمن`);
const pt=d=>{const q=placeQuery(d);return q?encodeURIComponent(q):`${d.lat},${d.lng}`};
const gdir=d=>`https://www.google.com/maps/dir/?api=1&destination=${pt(d)}`;
const gplace=d=>{const q=placeQuery(d);return q?gsearch(q):`https://www.google.com/maps/search/?api=1&query=${d.lat},${d.lng}`};
const dembed=(d,z=13)=>{const q=placeQuery(d);return q?gembed(q,z):embed(d.lat,d.lng,z)};

/* ───────── التوجيه (hash) ─────────
   هذه النسخ تُستبدل في router.js بنسخ تعتمد على History API (روابط حقيقية)؛ تبقى هنا للتوافق فقط. */
function hashParts(){const raw=location.hash.replace(/^#/,'')||'/';const i=raw.indexOf('?');const p=i<0?raw:raw.slice(0,i);let path;try{path=decodeURIComponent(p)}catch{path=p}return{path:(path||'/').replace(/\/+$/,'')||'/',query:new URLSearchParams(i<0?'':raw.slice(i+1))}}
const currentPath=()=>hashParts().path; const Q=()=>hashParts().query;
function go(path){if('#'+path===location.hash)render();else location.hash=path;window.scrollTo(0,0)}
window.addEventListener('hashchange',render);

/* ───────── الهيدر والفوتر ───────── */
const NAV=[['/','الرئيسية','Home'],['/discover','اكتشف اليمن','Discover Yemen'],['/governorates','المحافظات','Governorates'],['/map','الخريطة','Map'],['/destinations','الوجهات','Destinations'],['/about','من نحن','About'],['/contact','تواصل معنا','Contact']];
const catName=c=>ar()?(c.titleAr||c.ar):(c.titleEn||c.en);
function nav(mode='h'){const cur=currentPath();const link=x=>`<a href="${x[0]}" class="${cur===x[0]||(x[0]!=='/'&&cur.startsWith(x[0]+'/'))?'active':''}">${t(x[1],x[2])}</a>`;
  const items=NAV.map(link);
  if(mode==='h'){items.splice(5,0,`<div class="nav-dd"><button type="button" class="${cur.startsWith('/category')?'active':''}" aria-haspopup="true">${t('التصنيفات','Categories')} <span class="caret">▾</span></button><div class="dd-menu">${CATS.map(c=>`<a href="/category/${c.id}">${catIcon(c.id,18)}<span>${esc(catName(c))}</span></a>`).join('')}</div></div>`)}
  return items.join('')}
/* شعار الشريط العلوي متحرك. يُنشأ مرة واحدة ويبقى حيًّا بين الصفحات حتى لا تُعاد الحركة عند كل تنقّل.
   فيه نسختان (بيضاء فوق الصور، وخضراء على الشريط الفاتح) تظهر إحداهما حسب الصفحة.
   الأداء: يظهر فورًا بصورة PNG خفيفة (~35KB) للنسخة المطلوبة فقط، وبعد اكتمال الصفحة تُستبدل بالنسخة المتحركة
   (logo-head-*.webm فيديو شفاف خفيف؛ متصفحات آبل لا تعرض شفافية WebM فتأخذ logo-head-*.webp). لا تُحمَّل النسخة المتحركة
   لمن فعّل "تقليل الحركة" أو "توفير البيانات" أو على شبكة بطيئة، ولا تُحمَّل النسخة غير المستخدمة إلا عند الحاجة. */
let logoBox=null,logoShown='';
const logoStill=()=>!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches);
function logoAnimEl(){if(logoBox)return logoBox;
  const box=document.createElement('span');box.className='logo-anim';box.setAttribute('role','img');box.setAttribute('aria-label','مسار MASAR');
  ['white','green'].forEach(c=>{const m=new Image();m.alt='';m.decoding='async';m.className='la-'+c;m.dataset.still='1';box.appendChild(m)});
  return logoBox=box}
function logoUpgrade(c){const box=logoBox;if(!box||logoStill()||box.dataset['up'+c])return;
  const cur=box.querySelector('.la-'+c);if(!cur)return;box.dataset['up'+c]='1';
  const apple=/Apple/.test(navigator.vendor||''),webm=!!document.createElement('video').canPlayType('video/webm; codecs="vp9"');let m;
  if(apple||!webm){m=new Image();m.alt='';m.decoding='async';m.src=`logo-head-${c}.webp`}
  else{m=document.createElement('video');m.muted=true;m.loop=true;m.autoplay=true;m.playsInline=true;m.preload='auto';m.setAttribute('muted','');m.setAttribute('playsinline','');m.src=`logo-head-${c}.webm`}
  m.className='la-'+c;m.dataset.anim='1';
  const done=()=>{if(cur.isConnected)cur.remove()},bad=()=>m.remove();
  m.addEventListener('error',bad,{once:true});
  if(m.tagName==='VIDEO')m.addEventListener('playing',done,{once:true});else m.addEventListener('load',done,{once:true});
  cur.after(m);
  if(m.tagName==='VIDEO'){const p=m.play();if(p)p.catch(e=>{if(e.name!=='AbortError')bad()})}}
function mountLogo(transparent){const slot=document.querySelector('.logo-slot');if(!slot)return;
  const box=logoAnimEl(),want=transparent?'white':'green';slot.replaceWith(box);
  const cur=box.querySelector('.la-'+want);if(cur&&cur.tagName==='IMG'&&!cur.getAttribute('src'))cur.src=`logo-${want}.png`;
  logoShown=want;whenLoaded(()=>logoUpgrade(want));
  box.querySelectorAll('video[data-anim]').forEach(v=>{v.muted=true;const p=v.play();if(p)p.catch(e=>{if(e.name!=='AbortError')v.remove()})})}
/* الشريط العلوي ثابت أعلى الشاشة دائمًا؛ فوق الصور يصير بخلفية خضراء عند النزول ليبقى الكلام واضحًا */
function syncHeader(){const h=document.querySelector('.header.transparent');if(h)h.classList.toggle('scrolled',window.scrollY>30)}
window.addEventListener('scroll',syncHeader,{passive:true});
function header(transparent=false){return `<header class="header ${transparent?'transparent':''}"><div class="container head-inner"><a href="/" class="logo-link"><span class="logo-slot"></span></a><nav class="nav">${nav()}</nav><div class="actions"><a class="icon-link" href="/favorites" aria-label="favorites">♡<span class="count ${favs().length?'':'hidden'}">${favs().length}</span></a><a class="icon-link" href="/trip" aria-label="trip">⌁<span class="count ${trip().length?'':'hidden'}">${trip().length}</span></a><button class="lang-btn" onclick="setLang()">${ar()?'EN':'عربي'}</button><button class="mobile-btn" onclick="openMenu()" aria-label="menu">☰</button></div></div></header>`}
function footer(){const c=D.contact;return `<footer class="footer"><div class="container footer-inner"><div><img class="footer-logo" src="logo-white.png" alt="مسار" width="160" height="80" loading="lazy" decoding="async"><p>${t('اكتشف اليمن... بطريقتك','Discover Yemen... your way')}</p><div class="footer-contact"><a href="tel:${c.phone}" dir="ltr">${svg(IC.phone,16)} ${c.phoneDisplay}</a><a href="https://wa.me/${c.whatsapp}" target="_blank" rel="noopener">${svg(IC.whatsapp,16)} ${t('واتساب','WhatsApp')}</a></div></div><div><nav class="footer-nav">${nav('f')}</nav><div class="footer-cats">${CATS.map(x=>`<a href="/category/${x.id}">${esc(catName(x))}</a>`).join('')}</div></div></div><div class="copyright">${t('© 2026 مسار MASAR — جميع الحقوق محفوظة','© 2026 MASAR — All rights reserved')}</div></footer>`}
function shell(content,transparent=false){document.documentElement.lang=ar()?'ar':'en';document.documentElement.dir=ar()?'rtl':'ltr';$('#app').innerHTML=header(transparent)+`<main class="${transparent?'':'pad-top'}">${content}</main>`+footer();mountLogo(transparent);syncHeader()}
function openMenu(){const m=document.createElement('div');m.className='mobile-menu';m.innerHTML=`<button onclick="this.parentElement.remove()" aria-label="close">×</button><div class="mobile-links">${nav('m')}<a href="/favorites">♡ ${t('المفضلة','Favorites')}</a><a href="/trip">⌁ ${t('رحلتي','My trip')}</a></div><div class="mobile-cats"><b>${t('التصنيفات','Categories')}</b>${CATS.map(c=>`<a href="/category/${c.id}">${catIcon(c.id,16)} ${esc(catName(c))}</a>`).join('')}</div>`;document.body.appendChild(m)}

/* ───────── السلايدر (تقليب الصور تلقائيًا) ─────────
   slider(['a.jpg','b.jpg'],{alt,interval,dots,arrows,counter,cls,eager,auto,w,lightbox})
   الأداء: تُحمَّل الصورة الأولى فقط عند الرسم (data-src للبقية)، ثم الصورة التالية فقط عند كل تقليب،
   بدل تحميل كل صور الوجهة (حتى 12 صورة) دفعة واحدة. auto = أقصى عدد صور يدور عليها التقليب التلقائي. */
function slider(imgs,o={}){imgs=[...new Set((imgs||[]).filter(Boolean))];if(!imgs.length)return `<div class="slider ${o.cls||''} no-photo" aria-label="${esc(o.alt||'')}"><div style="width:100%;height:100%;min-height:180px;display:grid;place-items:center;background:linear-gradient(135deg,#e8e5dc,#d8d3c7);color:#777;font-size:14px">لا تتوفر صورة موثّقة لهذا الموقع</div></div>`;const multi=imgs.length>1,w=o.w||wCard();
  const im=(src,i)=>`<img class="slide ${i?'':'active'}" width="${w}" height="${Math.round(w*3/4)}" ${i?`data-src="${esc(imgSized(src,w))}"`:`src="${esc(imgSized(src,w))}" ${o.eager?'fetchpriority="high"':'loading="lazy"'}`} alt="${esc(o.alt||'')}" decoding="async">`;
  return `<div class="slider ${o.cls||''}" data-slider data-count="${imgs.length}" data-i="0" data-alt="${esc(o.alt||'')}" ${multi&&o.interval?`data-interval="${o.interval}"`:''} ${multi&&o.auto?`data-auto="${o.auto}"`:''} ${o.lightbox?`data-lightbox="${esc(o.lightbox)}"`:''}>${imgs.map(im).join('')}${multi&&o.arrows?`<button type="button" class="sarrow prev" data-sdir="-1" aria-label="prev">${svg(IC.chev,26)}</button><button type="button" class="sarrow next" data-sdir="1" aria-label="next">${svg(IC.chev,26)}</button>`:''}${multi&&o.counter?`<span class="scount">1 / ${imgs.length}</span>`:''}${multi&&o.dots?`<div class="sdots">${imgs.map((_,i)=>`<button type="button" class="${i?'':'active'}" data-sdot="${i}" aria-label="${i+1}"></button>`).join('')}</div>`:''}</div>`}
function sliderLoad(el,i){const s=el.querySelectorAll(':scope>.slide');if(!s.length)return;const im=s[((i%s.length)+s.length)%s.length];if(im&&im.dataset.src){im.src=im.dataset.src;delete im.dataset.src}}
function sliderShow(el,i){const s=[...el.querySelectorAll(':scope>.slide')];if(s.length<2)return;i=(i+s.length)%s.length;sliderLoad(el,i);sliderLoad(el,i+1);const cur=s.findIndex(x=>x.classList.contains('active'));
  if(cur===i){el.dataset.last=Date.now();return}
  if(cur>=0){const old=s[cur];old.classList.add('leaving');setTimeout(()=>old.classList.remove('leaving'),1100)}
  s.forEach((x,j)=>x.classList.toggle('active',j===i));el.dataset.i=i;el.dataset.last=Date.now();
  const sets=[...el.querySelectorAll('.sdots')];if(el.id)sets.push(...document.querySelectorAll(`.sdots[data-for="${el.id}"]`));
  sets.forEach(d=>d.querySelectorAll('button').forEach((b,j)=>b.classList.toggle('active',j===i)));
  const c=el.querySelector('.scount');if(c)c.textContent=`${i+1} / ${s.length}`;
  el.closest('.detail-slider')?.querySelectorAll('.thumbs button').forEach((b,j)=>b.classList.toggle('active',j===i));
  if(el.dataset.cap){const tg=$(el.dataset.cap);if(tg){try{tg.textContent=JSON.parse(el.dataset.caps||'[]')[i]||''}catch{}}}}
const sliderOf=el=>{const f=el.closest('.sdots')?.dataset.for;return f?document.getElementById(f):el.closest('[data-slider]')||el.closest('.detail-slider')?.querySelector('[data-slider]')};
const reduceMotion=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
setInterval(()=>{if(reduceMotion||document.hidden||slowNet())return;const now=Date.now();
  document.querySelectorAll('[data-slider][data-interval]').forEach(el=>{const iv=+el.dataset.interval;if(!iv||+el.dataset.count<2)return;
    if(!el.dataset.last)el.dataset.last=now-Math.random()*iv*.7;
    if(!el.dataset.nopause&&el.matches(':hover'))return;
    const r=el.getBoundingClientRect();if(r.width===0||r.bottom<0||r.top>innerHeight)return;
    if(now-(+el.dataset.last)>=iv){let n=(+el.dataset.i||0)+1;const cap=+el.dataset.auto;if(cap&&n>=cap)n=0;sliderShow(el,n)}})},600);
/* سلايدر الصفحة الرئيسية: نجهّز الصورة الثانية بعد اكتمال الصفحة لتكون جاهزة عند أول انتقال */
function primeHero(){const h=document.getElementById('heroSlider');if(!h||+h.dataset.count<2||slowNet())return;whenLoaded(()=>{if(document.getElementById('heroSlider')===h)sliderLoad(h,1)})}

/* ───────── عارض الصور (Lightbox) ───────── */
function imgsOf(d){return [...new Set([d.image,...(d.gallery||[])].filter(Boolean))]}
function openLightbox(id,i=0){const d=dest(id);if(!d)return;closeLightbox();const im=imgsOf(d).map(u=>imgSized(u,wBig(),78));if(!im.length)return;const box=document.createElement('div');box.id='lb';box.className='lightbox';box._im=im;box._i=i;
  box.innerHTML=`<button class="close" data-lbclose aria-label="close">×</button>${im.length>1?`<button class="lb-arrow prev" data-lbdir="-1" aria-label="prev">${svg(IC.chev,30)}</button><button class="lb-arrow next" data-lbdir="1" aria-label="next">${svg(IC.chev,30)}</button>`:''}<img src="${esc(im[i])}" alt="${esc(d.ar)}" width="1280" height="960" decoding="async">${im.length>1?`<div class="dots">${im.map((_,j)=>`<button class="dot ${j===i?'active':''}" data-lbdot="${j}"></button>`).join('')}</div>`:''}`;
  document.body.appendChild(box);document.body.style.overflow='hidden'}
function closeLightbox(){const b=$('#lb');if(b)b.remove();document.body.style.overflow=''}
function lbGo(n){const b=$('#lb');if(!b)return;const im=b._im;b._i=(n+im.length)%im.length;b.querySelector('img').src=im[b._i];b.querySelectorAll('.dot').forEach((x,j)=>x.classList.toggle('active',j===b._i))}

/* ───────── البحث ───────── */
const norm=s=>String(s||'').toLowerCase().replace(/[ً-ٰٟـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').trim();
const STOP=new Set(['في','من','الى','إلى','على','عن','و','في']);
function searchAll(q){const toks=norm(q).split(/\s+/).filter(k=>k&&!STOP.has(k));if(!toks.length)return{govs:[],cats:[],dests:[],combos:[],toks};
  const hit=(...f)=>{const s=norm(f.filter(Boolean).join(' '));return toks.every(k=>s.includes(k))}, any=(...f)=>{const s=norm(f.filter(Boolean).join(' '));return toks.some(k=>k.length>1&&s.includes(k))};
  const govs=GOV.filter(g=>hit(g.ar,g.en,g.capitalAr,g.mapQ)), cats=CATS.filter(c=>hit(c.ar,c.en,c.titleAr,c.titleEn));
  const dests=DEST.filter(d=>{const g=gov(d.gov);return hit(d.ar,d.en,d.descAr,d.descEn,D.catLabel(d.category,'ar'),D.catLabel(d.category,'en'),g?.ar,g?.en)});
  // «مطاعم عدن» → صفحة المطاعم في عدن
  const gAny=GOV.filter(g=>any(g.ar,g.en,g.capitalAr,g.mapQ)), cAny=CATS.filter(c=>any(c.ar,c.en,c.titleAr,c.titleEn));
  const combos=[];if(!govs.length||!cats.length)cAny.forEach(c=>gAny.forEach(g=>combos.push({c,g})));
  return{govs:govs.length?govs:[],cats:cats.length?cats:[],dests,combos:combos.slice(0,6),toks}}
function searchBox(big=false,value=''){return `<form class="search ${big?'big':''}" onsubmit="return doSearch(event,this)" autocomplete="off"><div class="searchbox"><span class="sicon">${svg(IC.search,20)}</span><input name="q" value="${esc(value)}" placeholder="${t('أين تريد أن تذهب؟','Where do you want to go?')}" oninput="showSearch(this)" onfocus="showSearch(this)" aria-label="search"><button type="submit">${t('استكشف الآن','Explore now')}</button></div><div class="suggestions hidden"></div></form>`}
function doSearch(e,f){e.preventDefault();const q=f.q.value.trim();if(!q){const ex=$('#explore');if(ex)ex.scrollIntoView({behavior:'smooth',block:'start'});else go('/destinations');return false}go('/search?q='+encodeURIComponent(q));return false}
function showSearch(inp){const box=inp.closest('.search').querySelector('.suggestions'),v=inp.value.trim();if(!v){box.classList.add('hidden');return}
  const r=searchAll(v),row=(path,label,sub,icon)=>`<button type="button" data-go="${esc(path)}"><span>${icon} ${esc(label)}</span><small>${esc(sub)}</small></button>`;
  const rows=[...r.combos.slice(0,2).map(x=>row(`/category/${x.c.id}?gov=${x.g.slug}`,`${catName(x.c)} — ${ar()?x.g.ar:x.g.en}`,t('صفحة الفئة','Category'),catIcon(x.c.id,16))),
    ...r.govs.slice(0,3).map(g=>row('/governorates/'+g.slug,ar()?g.ar:g.en,t('محافظة','Governorate'),svg(IC.pin,16))),
    ...r.cats.slice(0,2).map(c=>row('/category/'+c.id,catName(c),t('فئة','Category'),catIcon(c.id,16))),
    ...r.dests.slice(0,5).map(d=>row('/destinations/'+d.id,ar()?d.ar:(d.en||d.ar),cat(d.category),svg(IC.pin,16)))];
  rows.push(`<button type="button" class="all" data-go="${esc('/search?q='+encodeURIComponent(v))}"><span>${svg(IC.search,16)} ${t('عرض كل النتائج لـ','See all results for')} «${esc(v)}»</span></button>`);
  box.innerHTML=rows.join('');box.classList.remove('hidden')}

/* ───────── مكوّنات مشتركة ───────── */
function pageHero(image,title,sub='',children=''){return `<section class="page-hero"><img src="${esc(image)}" alt="" width="1600" height="900" fetchpriority="high" decoding="async"><div class="overlay"></div><div class="container page-hero-content"><h1>${esc(title)}</h1>${sub?`<p>${esc(sub)}</p>`:''}${children}</div></section>`}
function titleBlock(title,eyebrow='',action=''){return `<div class="section-title"><div>${eyebrow?`<div class="eyebrow">${esc(eyebrow)}</div>`:''}<h2>${esc(title)}</h2><div class="underline"></div></div>${action}</div>`}
const hashNum=s=>[...String(s)].reduce((a,c)=>a+c.charCodeAt(0),0);
function ratingRow(d){return +d.rating>0?`<div class="rating">${stars(d.rating)} <b>${d.rating}</b><span class="muted">(${d.reviews} ${t('تقييم','reviews')})</span></div>`:`<div class="rating"><span class="muted" style="font-size:12px">${t('لا توجد تقييمات بعد','No reviews yet')}</span></div>`}
function card(d){const g=gov(d.gov),im=imgsOf(d),name=ar()?d.ar:(d.en||d.ar),desc=ar()?d.descAr:(d.descEn||d.descAr);
  return `<article class="card"><div class="card-img">${slider(im,{alt:d.ar,interval:4200+(hashNum(d.id)%9)*180,dots:true,auto:4})}<a class="card-link" href="/destinations/${esc(d.id)}" aria-label="${esc(name)}"></a><span class="tag">${esc(cat(d.category))}</span><button class="heart ${isFav(d.id)?'active':''}" onclick="toggleFav('${esc(d.id)}')" aria-label="favorite">${isFav(d.id)?'♥':'♡'}</button></div><div class="card-body"><div class="location">${svg(IC.pin,14)} ${esc(g?ar()?g.ar:g.en:'')}</div><h3>${esc(name)}</h3>${ratingRow(d)}<p class="card-desc">${esc(desc)}</p><div class="card-actions"><a class="btn btn-primary" href="/destinations/${esc(d.id)}">${t('عرض التفاصيل','View details')}</a><a class="map-btn" target="_blank" rel="noopener" href="${gdir(d)}" aria-label="Google Maps">${svg(IC.pin,18)}</a></div></div></article>`}
function liveMap(g,c){const cat=c?CATS.find(x=>x.id===c):null,place=g?g.mapQ:'اليمن',q=cat?`${cat.q} في ${place}`:place,src=(!cat&&g)?embed(g.lat,g.lng,8):gembed(q,g?11:6);
  const title=cat?t(`${cat.titleAr||cat.ar} في ${g?g.ar:'اليمن'} — من Google Maps`,`${cat.titleEn||cat.en} in ${g?g.en:'Yemen'} — Google Maps`):t(`خريطة ${g?g.ar:'اليمن'}`,`${g?g.en:'Yemen'} map`);
  return `<div class="live-map"><div class="live-head"><div><span class="eyebrow">Google Maps</span><h3>${esc(title)}</h3><p class="muted">${t('نتائج مباشرة من خرائط Google — اضغط على أي نقطة لعرض الصور والتقييمات والاتجاهات.','Live Google Maps results — tap any pin for photos, reviews and directions.')}</p></div><a class="btn btn-accent" target="_blank" rel="noopener" href="${gsearch(q)}">${svg(IC.ext,18)}<span>${t('افتح في Google Maps','Open in Google Maps')}</span></a></div><iframe class="map-frame" title="${esc(title)}" src="${src}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>`}

/* ───────── الصفحة الرئيسية ───────── */
function heroBlock(){const raw=(D.heroSlides||[]).filter(s=>s&&s.image),list=raw.length?raw:[{image:D.images.hero,title:''}],multi=list.length>1;
  const chips=[['سقطرى','Socotra','/governorates/socotra'],['شبام','Shibam','/destinations/shibam'],['عدن','Aden','/governorates/aden'],['صنعاء القديمة','Old Sana\'a','/destinations/old-sanaa']];
  return `<section class="hero"><div class="slider hero-slider" id="heroSlider" data-slider data-count="${list.length}" data-i="0" ${multi?`data-interval="6500" data-nopause="1" data-cap="#heroCap" data-caps="${esc(JSON.stringify(list.map(s=>(ar()?s.title:(s.titleEn||s.title))||'')))}"`:''}>${list.map((s,i)=>`<img class="slide ${i?'':'active'}" width="${wBig()}" height="${Math.round(wBig()*9/16)}" ${i?`data-src="${esc(imgSized(s.image,wBig()))}"`:`src="${esc(imgSized(s.image,wBig()))}" fetchpriority="high"`} alt="${esc((ar()?s.title:(s.titleEn||s.title))||'')}" decoding="async">`).join('')}</div><div class="overlay"></div><div class="container hero-content"><div class="display">مسار</div><h1>${t('اكتشف اليمن... بطريقتك','Discover Yemen... your way')}</h1><p class="hero-project" style="font-weight:800;text-shadow:0 1px 3px rgba(0,0,0,.35)">${t('مشروع تخرج:','Graduation Project:')} <strong style="font-weight:900;font-size:1.2em">${t('عُلا العريقي','Ola Al-Araqi')}</strong></p><p class="hero-credit" style="font-weight:750;opacity:1;margin-top:-10px;text-shadow:0 1px 3px rgba(0,0,0,.35)">${t('إشراف: الدكتور عبدالله الكوماني، المهندس ياسر النديش.','Supervised by: Dr. Abdullah Al-Kumani and Eng. Yasser Al-Nadish.')}</p>${searchBox(true)}<div class="chips">${chips.map(x=>`<a class="chip" href="${x[2]}">${svg(IC.pin,13)} ${t(x[0],x[1])}</a>`).join('')}</div></div>${multi?`<div class="container hero-foot"><div class="hero-cap">${svg(IC.pin,15)} <span id="heroCap">${esc((ar()?list[0].title:(list[0].titleEn||list[0].title))||'')}</span></div><div class="sdots" data-for="heroSlider">${list.map((_,i)=>`<button type="button" class="${i?'':'active'}" data-sdot="${i}" aria-label="${i+1}"></button>`).join('')}</div></div>`:''}</section>`}
function exploreBlock(){return `<section class="explore" id="explore"><div class="container">${titleBlock(t('ماذا تريد أن تكتشف؟','What do you want to explore?'),t('اختر نوع رحلتك','Pick your kind of trip'))}<div class="grid grid-3">${TYPES.map(x=>{const n=DEST.filter(d=>x.cats.includes(d.category)).length;return `<a class="type-card" href="/category/${x.cats[0]}"><span class="type-ico">${catIcon(x.cats[0],26)}</span><span class="type-txt"><b>${esc(ar()?x.ar:x.en)}</b><small>${n?`${n} ${t('مكان','places')}`:t('على خرائط Google','On Google Maps')}</small></span><span class="type-go">${svg(IC.chev,20)}</span></a>`}).join('')}</div></div></section>`}
function home(){const popular=[...DEST].sort((a,b)=>b.reviews-a.reviews).slice(0,6);return shell(`${heroBlock()}<section class="container section">${titleBlock(t('اكتشف محافظات اليمن','Explore Yemen’s governorates'),'22 محافظة',`<a class="btn btn-outline" href="/governorates">${t('عرض الكل','View all')}</a>`)}<div class="grid gov-home">${GOV.slice(0,8).map((g,i)=>`<a class="tile ${i===0?'featured':''}" href="/governorates/${g.slug}"><img src="${esc(g.image)}" alt="${esc(g.ar)}" width="640" height="480" loading="lazy" decoding="async"><div class="tile-overlay"></div><div class="tile-info"><h3>${esc(ar()?g.ar:g.en)}</h3><p>${D.destCountForGov(g.slug)} ${t('وجهة','places')}</p></div></a>`).join('')}</div></section>${exploreBlock()}<section class="container section">${titleBlock(t('الوجهات الأكثر زيارة','Most visited'),'★ 4.8+',`<a class="btn btn-outline" href="/destinations">${t('عرض الكل','View all')}</a>`)}<div class="grid grid-3">${popular.map(card).join('')}</div></section><section class="container"><div class="cta"><div><div class="accent">${svg(IC.pin,34)}</div><h2>خريطة اليمن السياحية</h2><p>شاهد كل الوجهات على الخريطة، واضغط للانطلاق مباشرة عبر Google Maps.</p></div><a class="btn btn-accent" href="/map">افتح الخريطة</a></div></section><section class="container section">${titleBlock(t('اكتشف اليمن','Discover Yemen'),'',`<a class="btn btn-outline" href="/discover">${t('عرض الكل','View all')}</a>`)}<div class="grid grid-3">${A.slice(0,3).map(a=>`<a href="/discover/${a.slug}"><div class="card-img" style="border-radius:18px"><img src="${esc(a.image)}" alt="${esc(a.title)}" width="640" height="480" loading="lazy" decoding="async"></div><p class="muted" style="font-size:12px;margin-top:14px">${a.date}</p><h3>${esc(a.title)}</h3></a>`).join('')}</div></section>`,true)}

/* ───────── صفحات الفئات (طبيعية، تاريخية، ترفيهية، شواطئ، مطاعم …) ───────── */
function categoryPage(id){const c=CATS.find(x=>x.id===id);if(!c)return notFound();const gs=Q().get('gov')||'',g=gs?gov(gs):null,all=DEST.filter(d=>d.category===id),list=all.filter(d=>!g||d.gov===g.slug),name=catName(c);
  const count=s=>all.filter(d=>d.gov===s).length;
  return shell(`${pageHero(c.hero||D.images.hero,g?`${name} — ${ar()?g.ar:g.en}`:name,ar()?c.descAr:(c.descEn||c.descAr))}<section class="container section" style="padding-top:2.5rem"><div class="cat-tabs">${CATS.map(x=>`<a class="${x.id===id?'active':''}" href="/category/${x.id}${g?'?gov='+g.slug:''}">${catIcon(x.id,17)}<span>${esc(catName(x))}</span></a>`).join('')}</div><div class="gov-chips" aria-label="${t('المحافظات','Governorates')}"><a class="${!g?'active':''}" href="/category/${id}">${t('كل المحافظات','All governorates')}<b>${all.length}</b></a>${GOV.map(x=>`<a class="${g&&g.slug===x.slug?'active':''}" href="/category/${id}?gov=${x.slug}">${esc(ar()?x.ar:x.en)}${count(x.slug)?`<b>${count(x.slug)}</b>`:''}</a>`).join('')}</div>${titleBlock(g?t(`${name} في ${g.ar}`,`${name} in ${g.en}`):t(`${name} في اليمن`,`${name} in Yemen`),'',`<span class="muted">${list.length} ${t('موقع','places')}</span>`)}${list.length?`<div class="grid grid-3">${list.map(card).join('')}</div>`:`<div class="empty">${t('لا توجد مواقع مضافة يدويًا لهذه الفئة هنا بعد — تعرض الخريطة أدناه كل ما تجده Google Maps.','No hand-picked places here yet — the Google Maps below shows everything it finds.')}</div>`}<div style="margin-top:48px">${liveMap(g,id)}</div></section>`)}

/* ───────── الوجهات والمحافظات ───────── */
function destinationsPage(){const q=Q(),catq=q.get('cat')||'',govq=q.get('gov')||'';
  if(catq){location.replace('#/category/'+catq.split(',')[0]+(govq?'?gov='+govq:''));return}
  const list=DEST.filter(d=>!govq||d.gov===govq);
  return shell(`${pageHero(D.images.socotra,t('الوجهات','Destinations'),t('تصفح الوجهات السياحية اليمنية حسب النوع والمحافظة.','Browse Yemen destinations by type and governorate.'))}<section class="container section"><div class="filters"><select class="select" onchange="go('/destinations'+(this.value?'?gov='+this.value:''))"><option value="">${t('كل اليمن','All Yemen')}</option>${GOV.map(g=>`<option value="${g.slug}" ${govq===g.slug?'selected':''}>${esc(ar()?g.ar:g.en)}</option>`).join('')}</select><a class="filter active" href="/destinations${govq?'?gov='+govq:''}">${t('الكل','All')}</a>${CATS.map(c=>`<a class="filter" href="/category/${c.id}${govq?'?gov='+govq:''}">${esc(ar()?c.ar:c.en)}</a>`).join('')}</div>${list.length?`<div class="grid grid-3">${list.map(card).join('')}</div>`:`<div class="empty">لا توجد وجهات مطابقة حاليًا.</div>`}</section>`)}
function governoratesPage(){return shell(`${pageHero(D.images.waterfall,t('اكتشف محافظات اليمن','Explore Yemen’s governorates'),'22 محافظة، لكل منها حكاية وطبيعة وتاريخ.') }<section class="container section"><div class="grid gov-grid">${GOV.map(g=>`<article class="card"><div class="card-img"><img src="${esc(g.image)}" alt="${esc(g.ar)}" width="640" height="480" loading="lazy" decoding="async"></div><div class="card-body"><div style="display:flex;justify-content:space-between;gap:8px"><h2 style="margin:0">${esc(ar()?g.ar:g.en)}</h2><span class="accent" style="font-size:11px">${D.destCountForGov(g.slug)} ${t('وجهة','places')}</span></div><p class="muted">${esc(ar()?g.descAr:g.descEn)}</p><a class="btn btn-outline" href="/governorates/${g.slug}">${t('استكشف المحافظة','Explore')}</a></div></article>`).join('')}</div></section>`)}
function governoratePage(slug){const g=gov(slug);if(!g)return notFound();const c=Q().get('cat')||'',list=DEST.filter(d=>d.gov===g.slug&&(!c||d.category===c));
  return shell(`${pageHero(g.image,ar()?'محافظة '+g.ar:g.en,ar()?g.descAr:g.descEn,`<div style="display:flex;gap:32px;margin-top:18px"><div><b style="display:block;font-size:24px">${D.destCountForGov(g.slug)}</b>${t('وجهة','places')}</div><div><b style="display:block;font-size:24px">${esc(g.capitalAr)}</b>المركز</div></div>`)}<section class="container section">${titleBlock('استكشف الوجهات السياحية في '+g.ar)}<div class="filters">${[{id:'',ar:'الكل',en:'All'},...CATS].map(x=>`<a class="filter ${c===x.id?'active':''}" href="/governorates/${g.slug}${x.id?'?cat='+x.id:''}">${esc(ar()?x.ar:x.en)}</a>`).join('')}</div><div class="filters" style="margin-top:-8px"><span style="align-self:center;font-weight:700">${t('على خرائط Google:','On Google Maps:')}</span>${['garden','leisure','hotel','restaurant','nature'].map(k=>CATS.find(x=>x.id===k)).filter(Boolean).map(x=>`<a class="filter" target="_blank" rel="noopener" href="${gsearch(x.q+' في '+g.mapQ)}">${esc(ar()?x.ar:x.en)}</a>`).join('')}</div>${list.length?`<div class="grid grid-3">${list.map(card).join('')}</div>`:`<div class="empty">${t('لا توجد مواقع مضافة يدويًا لهذه الفئة هنا بعد — استعرض نتائج Google Maps أدناه.','No hand-picked places yet for this category — see the Google Maps results below.')}</div>`}<div style="margin-top:56px">${liveMap(g,c)}</div>${c?`<p style="text-align:center;margin-top:18px"><a class="btn btn-outline" href="/category/${c}?gov=${g.slug}">${t('صفحة الفئة كاملة','Full category page')}</a></p>`:''}</section>`)}

/* ───────── صفحة الوجهة ───────── */
function detailPage(id){const d=dest(id);if(!d)return notFound();const g=gov(d.gov)||{ar:'',en:'',slug:''},rev=reviews().filter(x=>x.dest===id),demo=+d.rating>0,
  sample=demo?[{name:'أحمد الحميري',rating:5,text:'مكان ساحر يستحق الزيارة، التنظيم والإطلالة رائعة.',date:'2026-09-02'},{name:'Sara M.',rating:5,text:'One of the most beautiful places I\'ve ever seen.',date:'2026-08-18'},{name:'فاطمة العولقي',rating:4,text:'تجربة جميلة جدًا، أنصح بالزيارة صباحًا.',date:'2026-07-30'}].map((x,i)=>({...x,id:'s'+i})):[],all=[...rev,...sample],im=imgsOf(d);
  const info=[[IC.pin,'الموقع',hasXY(d)?`${(+d.lat).toFixed(3)}, ${(+d.lng).toFixed(3)}`:''],[IC.heritage,'المحافظة',g.ar],[IC.activity,'التقييم',demo?`${d.rating} / 5`:''],[IC.activity,'عدد الزوار',d.visitors],[IC.activity,'أوقات الزيارة',d.hours],[IC.activity,'رسوم الدخول',d.fee],[IC.activity,'أفضل وقت للزيارة',d.bestTime],[IC.activity,'إمكانية الوصول',d.access],[IC.hotel,'الإقامة القريبة',d.stay],[IC.pin,'العنوان',d.address],[IC.activity,'رقم التواصل',d.phone]].filter(x=>x[2]);
  const name=ar()?d.ar:(d.en||d.ar);
  return shell(`<section class="container" style="padding-top:32px"><div class="detail-slider">${!im.length&&placeQuery(d)?`<iframe class="map-frame" title="${esc(d.ar)}" loading="lazy" style="width:100%;height:420px;border:0;border-radius:18px" src="https://maps.google.com/maps?q=${encodeURIComponent(placeQuery(d))}&hl=${lang()}&z=16&t=k&output=embed"></iframe><p style="font-size:13px;opacity:.75;margin:6px 4px 0">${t('لا تتوفر صورة موثّقة — هذه لقطة القمر الصناعي من خرائط Google.','No verified photo — satellite view from Google Maps.')}</p>`:slider(im,{alt:d.ar,interval:5200,dots:true,arrows:true,counter:true,cls:'big',eager:true,lightbox:id,w:wBig()})}${im.length>1?`<div class="thumbs">${im.map((s,i)=>`<button type="button" class="${i?'':'active'}" data-sthumb="${i}" aria-label="${i+1}"><img src="${esc(imgSized(s,200,60))}" alt="" loading="lazy" decoding="async" width="104" height="68"></button>`).join('')}</div>`:''}</div></section><section class="container detail-layout"><div><div class="muted">${g.slug?`<a href="/governorates/${g.slug}" class="accent">${esc(g.ar)}</a> · `:''}<a href="/category/${esc(d.category)}" class="btn-soft" style="border-radius:999px;padding:3px 10px;font-size:11px">${esc(cat(d.category))}</a></div><h1 class="detail-title">${esc(name)}</h1>${ratingRow({...d,reviews:d.reviews+rev.length})}<h2 style="margin-top:42px">عن المكان</h2><p style="line-height:2;color:#43534f">${esc(d.longAr||d.descAr)}</p><div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:18px">${(d.imageSourceUrls&&d.imageSourceUrls.length>1)?d.imageSourceUrls.map((u,i)=>`<a class="btn-soft" href="${esc(u)}" target="_blank" rel="noopener">مصدر الصورة ${i+1}</a>`).join(''):(d.imageSourceUrl?`<a class="btn-soft" href="${esc(d.imageSourceUrl)}" target="_blank" rel="noopener">مصدر الصورة</a>`:'')}${d.imageSearchUrl?`<a class="btn-soft" href="${esc(d.imageSearchUrl)}" target="_blank" rel="noopener">صور إضافية</a>`:''}${d.bingImagesUrl?`<a class="btn-soft" href="${esc(d.bingImagesUrl)}" target="_blank" rel="noopener">صور من Bing</a>`:''}${d.mapsPhotosUrl?`<a class="btn-soft" href="${esc(d.mapsPhotosUrl)}" target="_blank" rel="noopener">صور على خرائط Google</a>`:''}${d.youtubeVideoUrl?`<a class="btn-soft" href="${esc(d.youtubeVideoUrl)}" target="_blank" rel="noopener">شاهد مقطع فيديو</a>`:(d.youtubeUrl?`<a class="btn-soft" href="${esc(d.youtubeUrl)}" target="_blank" rel="noopener">ابحث عن فيديوهات المكان</a>`:'')}${d.restaurantWebsite?`<a class="btn-soft" href="${esc(d.restaurantWebsite)}" target="_blank" rel="noopener">الموقع الرسمي</a>`:''}${d.infoSourceUrl?`<a class="btn-soft" href="${esc(d.infoSourceUrl)}" target="_blank" rel="noopener">مصدر المعلومة</a>`:''}</div>${info.length?`<h2 style="margin-top:42px">معلومات مهمة</h2><div class="info-grid">${info.map(x=>`<div class="info"><span class="info-icon">${svg(x[0],20)}</span><div><small class="muted">${x[1]}</small><div style="font-weight:600">${/^[\d.,\s\/+\-]+$/.test(String(x[2]))?`<span dir="ltr">${esc(x[2])}</span>`:esc(x[2])}</div></div></div>`).join('')}</div>`:''}<div style="margin-top:40px"><iframe class="map-frame" title="map" src="${dembed(d,13)}" loading="lazy"></iframe>${placeQuery(d)&&d.gq?`<p class="muted" style="font-size:12px;margin:10px 4px 0">${t('الموقع مرتبط بخرائط Google. تحقّق من أوقات العمل والطريق والحالة الحالية قبل الزيارة.','Linked to Google Maps. Check opening hours, road and current conditions before you go.')}</p>`:''}</div><h2 style="margin-top:55px">تقييم الزوار</h2>${demo?`<div class="reviews-box"><div style="text-align:center"><div style="font-size:48px;font-weight:700">${d.rating}</div>${stars(d.rating)}<div class="muted">من 5</div></div><div>${[5,4,3,2,1].map(n=>{let pct=n===5?72:n===4?20:n===3?6:n===2?2:0;return `<div style="display:flex;align-items:center;gap:10px;font-size:12px;margin:7px 0"><span style="width:50px">${n} نجوم</span><div class="bar" style="flex:1"><i style="width:${pct}%"></i></div><span>${pct}%</span></div>`}).join('')}</div></div>`:`<p class="muted">لا توجد تقييمات بعد — كن أول من يشارك تجربته.</p>`}<div id="reviewform"></div>${all.length?`<h3 style="margin-top:38px">آراء الزوار</h3>${all.map(r=>`<div class="review"><div class="review-head"><span class="avatar">${esc(r.name[0])}</span><div class="grow"><b>${esc(r.name)}</b><div class="muted" style="font-size:11px">${r.date}</div></div>${stars(r.rating)}</div><p>${esc(r.text)}</p></div>`).join('')}`:''}</div><aside class="side"><a class="btn btn-accent" target="_blank" rel="noopener" href="${gdir(d)}">${svg(IC.pin,18)}&nbsp;${t('اذهب إلى الموقع','Get directions')}</a><small class="muted" style="display:block;text-align:center">يفتح Google Maps مع الاتجاهات مباشرة</small><a class="btn btn-soft" target="_blank" rel="noopener" href="${gplace(d)}">${t('عرض على Google Maps','View on Google Maps')}</a>${d.mapUrl?`<a class="btn btn-soft" target="_blank" rel="noopener" href="${esc(d.mapUrl)}">موقع المطعم وعنوانه</a>`:''}<button class="btn btn-outline" onclick="toggleTrip('${esc(d.id)}')">${hasTrip(d.id)?'✓ أضيف إلى رحلتك':'＋ أضف إلى رحلتي'}</button><button class="btn" style="border:1px solid var(--border);background:#fff" onclick="toggleFav('${esc(d.id)}')">${isFav(d.id)?'♥ في المفضلة':'♡ أضف للمفضلة'}</button></aside></section><section class="container" style="padding-bottom:20px"><h2>وجهات قريبة</h2><div class="grid grid-3">${DEST.filter(x=>x.id!==d.id&&(x.gov===d.gov||x.category===d.category)).sort((a,b)=>(b.gov===d.gov)-(a.gov===d.gov)).slice(0,3).map(card).join('')}</div></section>`);renderReviewForm(d.id)}
function renderReviewForm(id){const box=$('#reviewform');if(!box)return;box.innerHTML=`<button class="btn btn-primary" onclick="openReview()" id="reviewopen">أضف تقييمك</button>`;window.openReview=()=>{box.innerHTML=`<form class="review-form" onsubmit="submitReview(event,'${esc(id)}')"><div class="form-grid"><input class="input" name="name" placeholder="الاسم"><input class="input" name="email" type="email" placeholder="البريد الإلكتروني"></div><div id="rate" style="display:flex;gap:2px;margin:12px 0">${[1,2,3,4,5].map(i=>`<button type="button" style="border:0;background:none;font-size:27px" onclick="this.parentElement.dataset.v='${i}';this.parentElement.querySelectorAll('button').forEach((b,j)=>b.style.color=j<${i}?'var(--star)':'#9aa')">★</button>`).join('')}</div><textarea class="textarea" name="text" rows="4" placeholder="التعليق"></textarea><div id="reviewerr" style="color:#b23a3a;font-size:12px"></div><button class="btn btn-accent">نشر التقييم</button></form>`}}
function submitReview(e,id){e.preventDefault();const f=new FormData(e.target),rating=+$('#rate').dataset.v||0,name=String(f.get('name')||'').trim(),email=String(f.get('email')||'').trim(),textv=String(f.get('text')||'').trim();if(!name||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!rating||textv.length<3){$('#reviewerr').textContent='يرجى تعبئة جميع الحقول واختيار التقييم.';return}const rs=reviews();rs.unshift({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),dest:id,name:name.slice(0,60),rating,text:textv.slice(0,1000),date:new Date().toISOString().slice(0,10)});saveReviews(rs);render()}

/* ───────── نتائج البحث ───────── */
function searchPage(){const q=(Q().get('q')||'').trim(),r=q?searchAll(q):{govs:[],cats:[],dests:[],combos:[]},none=!r.govs.length&&!r.cats.length&&!r.dests.length&&!r.combos.length;
  return shell(`<section class="search-hero"><div class="container"><h1>${q?t(`نتائج البحث عن «${q}»`,`Results for “${q}”`):t('ابحث في مسار','Search Masar')}</h1>${searchBox(true,q)}</div></section><section class="container section" style="padding-top:3rem">
  ${r.combos.length?`<div class="res-block"><h3>${t('الأقرب لبحثك','Closest to your search')}</h3><div class="res-chips">${r.combos.map(x=>`<a class="res-chip" href="/category/${x.c.id}?gov=${x.g.slug}">${catIcon(x.c.id,18)}<span>${esc(catName(x.c))} — ${esc(ar()?x.g.ar:x.g.en)}</span></a>`).join('')}</div></div>`:''}
  ${r.cats.length?`<div class="res-block"><h3>${t('الفئات','Categories')}</h3><div class="res-chips">${r.cats.map(c=>`<a class="res-chip" href="/category/${c.id}">${catIcon(c.id,18)}<span>${esc(catName(c))}</span></a>`).join('')}</div></div>`:''}
  ${r.govs.length?`<div class="res-block"><h3>${t('المحافظات','Governorates')}</h3><div class="grid gov-grid">${r.govs.map(g=>`<a class="tile" href="/governorates/${g.slug}"><img src="${esc(g.image)}" alt="${esc(g.ar)}" width="640" height="480" loading="lazy" decoding="async"><div class="tile-overlay"></div><div class="tile-info"><h3>${esc(ar()?g.ar:g.en)}</h3><p>${D.destCountForGov(g.slug)} ${t('وجهة','places')}</p></div></a>`).join('')}</div></div>`:''}
  ${r.dests.length?`<div class="res-block"><h3>${t('الوجهات','Destinations')} (${r.dests.length})</h3><div class="grid grid-3">${r.dests.slice(0,30).map(card).join('')}</div></div>`:''}
  ${q&&none?`<div class="empty">${t('لم نجد نتائج مطابقة داخل مسار، جرّب البحث في Google Maps:','No matches inside Masar — try Google Maps:')}</div>`:''}
  ${q?`<div class="res-block">${liveMapQuery(q)}</div>`:`<div class="empty">${t('اكتب اسم مدينة أو معلم أو نوع مكان (مثل: شواطئ، مطاعم، سقطرى).','Type a city, landmark or kind of place (e.g. beaches, restaurants, Socotra).')}</div>`}</section>`)}
function liveMapQuery(q){const full=/يمن|yemen/i.test(q)?q:`${q} اليمن`;return `<div class="live-map"><div class="live-head"><div><span class="eyebrow">Google Maps</span><h3>${t(`«${q}» على الخريطة`,`“${q}” on the map`)}</h3><p class="muted">${t('نتائج مباشرة من خرائط Google.','Live results from Google Maps.')}</p></div><a class="btn btn-accent" target="_blank" rel="noopener" href="${gsearch(full)}">${svg(IC.ext,18)}<span>${t('افتح في Google Maps','Open in Google Maps')}</span></a></div><iframe class="map-frame" title="map" src="${gembed(full,6)}" loading="lazy"></iframe></div>`}

/* ───────── باقي الصفحات ───────── */
function discoverPage(){return shell(`${pageHero(D.images.shibam,t('اكتشف اليمن','Discover Yemen'),'أدلة ومقالات تأخذك إلى قلب اليمن.')}<section class="container section"><div class="grid grid-3">${A.map(a=>`<article><a href="/discover/${a.slug}"><div class="card-img" style="border-radius:18px"><img src="${esc(a.image)}" alt="${esc(a.title)}" width="640" height="480" loading="lazy" decoding="async"></div></a><p class="muted" style="font-size:12px;margin-top:14px">${a.date}</p><h2>${esc(a.title)}</h2><p class="muted">${esc(a.summary)}</p><a class="accent" href="/discover/${a.slug}">${t('اقرأ المزيد','Read more')} ←</a></article>`).join('')}</div></section>`)}
function articlePage(slug){const a=A.find(x=>x.slug===slug);if(!a)return notFound();const related=a.related.map(dest).filter(Boolean);return shell(`<article><header class="container article-head"><p class="accent">${a.date}</p><h1>${esc(a.title)}</h1><p class="muted" style="font-size:18px">${esc(a.summary)}</p></header><div class="container" style="margin-top:40px"><img class="article-image" src="${esc(a.image)}" alt="${esc(a.title)}" width="1280" height="548" fetchpriority="high" decoding="async"></div><div class="container article-body">${a.body.map(p=>`<p>${esc(p)}</p>`).join('')}</div></article>${related.length?`<section class="container" style="padding-bottom:20px"><h2 style="margin-bottom:24px">وجهات مذكورة في المقال</h2><div class="grid grid-3">${related.map(card).join('')}</div></section>`:''}`)}
function favoritesPage(){const list=favs().map(dest).filter(Boolean);return shell(`<section class="container section"><h1>رحلاتي المفضلة</h1>${list.length?`<div class="grid grid-3" style="margin-top:40px">${list.map(card).join('')}</div>`:`<div class="empty" style="margin-top:40px"><div style="font-size:42px;color:var(--accent)">♥</div><p>لم تحفظ أي مكان بعد. اضغط على القلب في أي وجهة لحفظها هنا.</p><a class="btn btn-primary" href="/destinations">تصفح الوجهات</a></div>`}</section>`)}
function tripPage(){const list=trip().map(dest).filter(Boolean);const full=list.length?`https://www.google.com/maps/dir/?api=1&destination=${pt(list.at(-1))}${list.length>1?'&waypoints='+list.slice(0,-1).map(pt).join('|'):''}`:'';return shell(`<section class="container section" style="max-width:900px"><h1>خطط رحلتك</h1><p class="muted">أضف الوجهات من صفحاتها، ثم رتّبها هنا.</p>${list.length?`<ol style="padding:0;margin-top:40px;list-style:none">${list.map((d,i)=>`<li class="trip-item"><span class="number">${i+1}</span><img src="${esc(imgSized(imgsOf(d)[0],160,60))}" alt="" width="56" height="56" loading="lazy" decoding="async"><div class="grow"><a href="/destinations/${esc(d.id)}"><b>${esc(d.ar)}</b></a><div class="muted" style="font-size:11px">${esc(gov(d.gov)?.ar||'')}</div></div><div class="trip-controls"><button ${i===0?'disabled':''} onclick="moveTrip(${i},-1)">↑</button><button ${i===list.length-1?'disabled':''} onclick="moveTrip(${i},1)">↓</button><a href="${gdir(d)}" target="_blank" rel="noopener">${svg(IC.pin,18)}</a><button onclick="removeTrip('${esc(d.id)}')">♢</button></div></li>`).join('')}</ol><a class="btn btn-accent" style="width:100%" target="_blank" rel="noopener" href="${full}">⌁ شاهد الرحلة كاملة على Google Maps</a>`:`<div class="empty" style="margin-top:40px"><p>رحلتك فارغة. أضف وجهات من زر «أضف إلى رحلتي».</p><a class="btn btn-primary" href="/destinations">تصفح الوجهات</a></div>`}</section>`)}
function moveTrip(i,dir){let x=trip(),j=i+dir;if(j<0||j>=x.length)return;[x[i],x[j]]=[x[j],x[i]];saveTrip(x);render()} function removeTrip(id){saveTrip(trip().filter(x=>x!==id));render()}
function mapPage(){const q=Q(),gq=q.get('gov')||'',cq=q.get('cat')||'',list=DEST.filter(d=>(!gq||d.gov===gq)&&(!cq||d.category===cq)),sel=q.get('dest')||list[0]?.id,current=dest(sel)||list[0],g=gov(gq);const src=current?dembed(current,11):g?embed(g.lat,g.lng,8):embed(15.5,47.5,6);
  const qs=(o)=>{const p=new URLSearchParams({...(gq?{gov:gq}:{}),...(cq?{cat:cq}:{}),...o});return '/map?'+p};
  return shell(`<section class="container section" style="padding-top:40px"><div style="display:flex;justify-content:space-between;gap:16px;align-items:end;flex-wrap:wrap"><h1>خريطة اليمن السياحية</h1><div class="tools-row"><select class="select" onchange="go('/map?'+(this.value?'gov='+this.value:'')+'${cq?'&cat='+cq:''}')"><option value="">${t('كل اليمن','All Yemen')}</option>${GOV.map(x=>`<option value="${x.slug}" ${gq===x.slug?'selected':''}>${esc(ar()?x.ar:x.en)}</option>`).join('')}</select><select class="select" onchange="go('/map?'+(this.value?'cat='+this.value:'')+'${gq?'&gov='+gq:''}')"><option value="">${t('كل الفئات','All categories')}</option>${CATS.map(x=>`<option value="${x.id}" ${cq===x.id?'selected':''}>${esc(ar()?x.ar:x.en)}</option>`).join('')}</select></div></div><div class="map-layout" style="margin-top:24px"><ul class="map-list">${list.length?list.map(d=>`<li><button class="${current?.id===d.id?'selected':''}" onclick="go('${qs({dest:d.id}).replace(/'/g,"\\'")}')"><img src="${esc(imgSized(imgsOf(d)[0],160,60))}" alt="" width="64" height="64" loading="lazy" decoding="async"><div><b>${esc(ar()?d.ar:(d.en||d.ar))}</b><div class="muted" style="font-size:11px">${svg(IC.pin,12)} ${esc(gov(d.gov)?.ar||'')} · ${esc(cat(d.category))}</div></div></button></li>`).join(''):`<li class="empty">لا توجد وجهات مسجلة لهذه المحافظة بعد.</li>`}</ul><div class="map-panel"><iframe title="map" src="${src}" loading="lazy"></iframe>${current?`<div class="map-card"><img src="${esc(imgSized(imgsOf(current)[0],160,60))}" alt="" width="64" height="64" decoding="async"><div class="grow"><div class="map-card-title">${esc(current.ar)}</div><div class="mini-actions"><a href="/destinations/${esc(current.id)}">${t('التفاصيل','Details')}</a><a href="${gdir(current)}" target="_blank" rel="noopener">Google Maps</a></div></div></div>`:''}</div></div></section>`)}
function aboutPage(){const items=[[IC.heritage,'اكتشف','دليل شامل لمحافظات اليمن ووجهاتها.'],[IC.pin,'انطلق','وصول مباشر لكل موقع عبر Google Maps.'],[IC.activity,'شارك','تقييمات وآراء حقيقية من الزوار.']];return shell(`${pageHero(D.images.sanaa,'نأخذك إلى قلب اليمن')}<section class="container" style="max-width:760px;padding:64px 20px;font-size:18px;line-height:2.2"><p>مسار منصة رقمية يمنية تهدف إلى تسهيل اكتشاف الوجهات السياحية في اليمن، وربط المسافر بالمواقع بطريقة سهلة وحديثة. نجمع لك المحافظات والمواقع التاريخية والطبيعية والترفيهية في مكان واحد، مع صور وتقييمات ومعلومات عملية، وزر واحد يأخذك إلى الموقع مباشرة.</p></section><section class="container grid grid-3" style="padding-bottom:20px">${items.map(x=>`<div class="type-card light" style="display:block;padding:32px"><div style="color:var(--accent)">${svg(x[0],38)}</div><h2>${x[1]}</h2><p class="muted">${x[2]}</p></div>`).join('')}</section>`)}
function contactPage(){const c=D.contact;return shell(`<section class="container section contact-grid"><div><h1>تواصل معنا</h1><p class="muted">نسعد بأسئلتك واقتراحاتك حول الوجهات اليمنية. أسرع طريقة للوصول إلينا هي الاتصال أو واتساب.</p><div class="contact-cards"><a class="contact-card" href="tel:${c.phone}"><span class="ci">${svg(IC.phone,22)}</span><div><small>اتصال هاتفي</small><b dir="ltr">${c.phoneDisplay}</b></div></a><a class="contact-card wa" href="https://wa.me/${c.whatsapp}" target="_blank" rel="noopener"><span class="ci">${svg(IC.whatsapp,22)}</span><div><small>واتساب</small><b dir="ltr">${c.phoneDisplay}</b></div></a><a class="contact-card" href="mailto:${c.email}"><span class="ci">${svg(IC.mail,22)}</span><div><small>البريد الإلكتروني</small><b dir="ltr">${c.email}</b></div></a><div class="contact-card"><span class="ci">${svg(IC.pin,22)}</span><div><small>العنوان</small><b>صنعاء، الجمهورية اليمنية</b></div></div></div></div><div id="contactform"><form class="review-form" onsubmit="submitContact(event)"><h3 style="margin-top:0">أرسل لنا رسالة عبر واتساب</h3><input class="input" name="name" placeholder="الاسم"><input class="input" name="email" type="email" placeholder="البريد الإلكتروني" style="margin-top:12px"><input class="input" name="phone" placeholder="رقم الهاتف (اختياري)" style="margin-top:12px"><textarea class="textarea" name="msg" rows="5" placeholder="الرسالة" style="margin-top:12px"></textarea><div id="contacterr" style="color:#b23a3a;font-size:12px;margin:6px 0"></div><button class="btn btn-accent" style="width:100%">${svg(IC.whatsapp,18)}&nbsp;إرسال عبر واتساب</button></form></div></section>`)}
function submitContact(e){e.preventDefault();const f=new FormData(e.target),name=String(f.get('name')||'').trim(),email=String(f.get('email')||'').trim(),phone=String(f.get('phone')||'').trim(),msg=String(f.get('msg')||'').trim();if(!name||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||msg.length<5){$('#contacterr').textContent='يرجى تعبئة الاسم والبريد والرسالة.';return}
  const text=`مرحبًا مسار،\nالاسم: ${name}\nالبريد: ${email}${phone?'\nالهاتف: '+phone:''}\n\n${msg}`,url=`https://wa.me/${D.contact.whatsapp}?text=${encodeURIComponent(text)}`;
  window.open(url,'_blank','noopener');$('#contactform').innerHTML=`<div class="empty" style="height:100%;display:grid;place-items:center;align-content:center;gap:14px"><div>شكرًا لك! جهّزنا رسالتك في واتساب لإرسالها إلى <b dir="ltr">${D.contact.phoneDisplay}</b>.</div><a class="btn btn-accent" href="${url}" target="_blank" rel="noopener">إذا لم يفتح واتساب اضغط هنا</a></div>`}
function notFound(){return shell(`<section class="container section"><div class="empty"><h1>الصفحة غير موجودة</h1><a class="btn btn-primary" href="/">العودة للرئيسية</a></div></section>`)}
function renderRoute(){const {path:p}=hashParts();closeLightbox();
  if(p==='/')return home();if(p==='/destinations')return destinationsPage();if(p.startsWith('/destinations/'))return detailPage(p.split('/')[2]);
  if(p==='/governorates')return governoratesPage();if(p.startsWith('/governorates/'))return governoratePage(p.split('/')[2]);
  if(p.startsWith('/category/'))return categoryPage(p.split('/')[2]);if(p==='/search')return searchPage();
  if(p==='/discover')return discoverPage();if(p.startsWith('/discover/'))return articlePage(p.split('/')[2]);
  if(p==='/favorites')return favoritesPage();if(p==='/trip')return tripPage();if(p==='/map')return mapPage();if(p==='/about')return aboutPage();if(p==='/contact')return contactPage();return notFound()}
function runOpening(){
  if(window.__masarIntroDone)return;
  // لا توجد افتتاحية داخل تطبيق Android؛ يبدأ مباشرة بالصفحة الرئيسية.
  if(window.Capacitor?.isNativePlatform?.()){window.__masarIntroDone=true;return;}
  window.__masarIntroDone=true;
  try{if(sessionStorage.getItem('masar-intro-seen')==='1')return;sessionStorage.setItem('masar-intro-seen','1')}catch{}
  if(currentPath()!=='/'||logoStill())return;
  const headerLogo=logoBox,slot=document.querySelector('.logo-link');if(!headerLogo||!slot)return;
  const overlay=document.createElement('div');overlay.className='masar-intro';overlay.setAttribute('aria-label','مشروع تخرج — مسار');overlay.setAttribute('role','presentation');
  const introTitle=document.createElement('div');introTitle.className='masar-intro-title';introTitle.textContent='مشروع تخرج';
  const introCredit=document.createElement('div');introCredit.className='masar-intro-credit';introCredit.textContent='إعداد الطالبة عُلا العريقي';
  overlay.append(introTitle,introCredit);
  const flying=headerLogo.cloneNode(true);flying.classList.add('masar-intro-logo');
  const headerRect=headerLogo.getBoundingClientRect(),w=headerRect.width,h=headerRect.height;
  const introWidth=Math.min(innerWidth*.78,560,innerHeight*.58*312/280)*.765;
  const introHeight=introWidth*280/312;
  document.body.appendChild(overlay);
  const gap=Math.max(14,Math.min(28,innerHeight*.025));
  const titleHeight=introTitle.getBoundingClientRect().height;
  const creditHeight=introCredit.getBoundingClientRect().height;
  const groupHeight=titleHeight+gap+introHeight+gap+creditHeight;
  const groupTop=Math.max(12,(innerHeight-groupHeight)/2);
  introTitle.style.top=groupTop+'px';
  introCredit.style.top=(groupTop+titleHeight+gap+introHeight+gap)+'px';
  introTitle.animate([{opacity:0,transform:'translateY(-16px)'},{opacity:1,transform:'translateY(0)'}],{duration:700,delay:120,easing:'cubic-bezier(.2,.75,.2,1)',fill:'both'});
  introCredit.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}],{duration:750,delay:320,easing:'cubic-bezier(.2,.75,.2,1)',fill:'both'});
  const startLeft=(innerWidth-introWidth)/2;
  const startTop=groupTop+titleHeight+gap-6;
  flying.style.width=introWidth+'px';flying.style.height=introHeight+'px';flying.style.left=startLeft+'px';flying.style.top=startTop+'px';
  const want=headerLogo.closest('.header')?.classList.contains('transparent')?'white':'green';
  const active=flying.querySelector('.la-'+want);
  flying.querySelectorAll('.logo-anim>*').forEach(el=>{if(el!==active)el.remove()});
  // تبقى علامة مسار ثابتة في مركز الشاشة بينما تُعرض حركتها كاملة.
  if(active&&active.tagName==='IMG'&&active.dataset.still){
    const apple=/Apple/.test(navigator.vendor||''),webm=!!document.createElement('video').canPlayType('video/webm; codecs="vp9"');
    if(!apple&&webm){
      const v=document.createElement('video');v.className=active.className;v.muted=true;v.loop=false;v.autoplay=true;v.playsInline=true;v.preload='auto';v.src='logo-head-'+want+'.webm';active.replaceWith(v);
    }else{active.src='logo-head-'+want+'.webp';active.removeAttribute('data-still')}
  }
  overlay.appendChild(flying);headerLogo.style.visibility='hidden';
  const video=flying.querySelector('video');
  if(video){video.muted=true;video.loop=false;video.play().catch(()=>{});}
  // لا تحريك للموقع أو تكبير/تصغير أثناء عرض الشعار. انتظر انتهاء الفيديو؛
  // النسخة المتحركة WebP تأخذ مهلة العرض نفسها، مع حد أقصى لتجنب التعليق.
  const waitForLogo=new Promise(resolve=>{
    let settled=false;
    const finish=()=>{if(settled)return;settled=true;resolve()};
    if(video){video.addEventListener('ended',finish,{once:true});video.addEventListener('error',finish,{once:true});}
    window.setTimeout(finish,9000);
  });
  waitForLogo.then(()=>{
    // احسب الانتقال بين مركزي الشعارين حتى يستقر الشعار تمامًا داخل مكانه في الهيدر.
    const startCenterX=startLeft+introWidth/2,startCenterY=startTop+introHeight/2;
    const targetCenterX=headerRect.left+w/2,targetCenterY=headerRect.top+h/2;
    const dx=targetCenterX-startCenterX,dy=targetCenterY-startCenterY;
    const headerScale=Math.min(w/Math.max(introWidth,1),h/Math.max(introHeight,1));
    const move=flying.animate([
      {transform:'translate(0,0) scale(1)'},
      {transform:'translate('+dx+'px,'+dy+'px) scale('+headerScale+')'}
    ],{duration:850,easing:'cubic-bezier(.22,.72,.18,1)',fill:'forwards'});
    overlay.animate([{opacity:1},{opacity:0}],{duration:650,easing:'ease-out',fill:'forwards'});
    move.finished.catch(()=>{}).then(()=>{overlay.remove();headerLogo.style.visibility='';});
  });
}
function render(){const r=renderRoute();primeHero();requestAnimationFrame(runOpening);return r}

/* ───────── أحداث عامة (روابط، سلايدر، عارض الصور، البحث) ───────── */
document.addEventListener('click',e=>{const T=e.target;
  const sg=T.closest('[data-go]');if(sg){e.preventDefault();go(sg.dataset.go);return}
  if(T.closest('[data-lbclose]')||T.id==='lb'){closeLightbox();return}
  const ld=T.closest('[data-lbdir]');if(ld){const b=$('#lb');if(b)lbGo(b._i+ +ld.dataset.lbdir);return}
  const lt=T.closest('[data-lbdot]');if(lt){lbGo(+lt.dataset.lbdot);return}
  const dot=T.closest('[data-sdot]');if(dot){e.preventDefault();const s=sliderOf(dot);if(s)sliderShow(s,+dot.dataset.sdot);return}
  const ar_=T.closest('[data-sdir]');if(ar_){e.preventDefault();const s=sliderOf(ar_);if(s)sliderShow(s,(+s.dataset.i||0)+ +ar_.dataset.sdir);return}
  const th=T.closest('[data-sthumb]');if(th){const s=sliderOf(th);if(s)sliderShow(s,+th.dataset.sthumb);return}
  const lb=T.closest('[data-lightbox]');if(lb&&!T.closest('button')){openLightbox(lb.dataset.lightbox,+lb.dataset.i||0);return}
  const a=T.closest('a[href]');if(a&&!e.defaultPrevented&&!a.target&&e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){const h=a.getAttribute('href')||'';if(/^\/(?!\/)/.test(h)){e.preventDefault();document.querySelector('.mobile-menu')?.remove();go(h);return}}
  if(!T.closest('.search'))document.querySelectorAll('.suggestions').forEach(x=>x.classList.add('hidden'))});
document.addEventListener('keydown',e=>{const b=$('#lb');if(!b)return;const rtl=document.documentElement.dir==='rtl';
  if(e.key==='Escape')closeLightbox();else if(e.key==='ArrowRight')lbGo(b._i+(rtl?-1:1));else if(e.key==='ArrowLeft')lbGo(b._i+(rtl?1:-1))});
let touchX=null;
document.addEventListener('touchstart',e=>{touchX=e.target.closest('.slider.big,#lb')?e.touches[0].clientX:null},{passive:true});
document.addEventListener('touchend',e=>{if(touchX==null)return;const dx=e.changedTouches[0].clientX-touchX;touchX=null;if(Math.abs(dx)<45)return;
  const dir=(dx<0?1:-1)*(document.documentElement.dir==='rtl'?-1:1),b=$('#lb');if(b){lbGo(b._i+dir);return}const s=e.target.closest('.slider.big');if(s)sliderShow(s,(+s.dataset.i||0)+dir)},{passive:true});
render();
