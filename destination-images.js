/* MASAR — صور الوجهات من الملف masar_destinations_images.json (يُرفع بجانب index.html).
   - كل وجهة تُطابَق بالاسم العربي والمحافظة؛ تُضاف صورها بعد الصور الموثقة الموجودة في destination-media.js.
   - الصور تُحمَّل عبر wsrv.nl أولًا (يعمل داخل اليمن)، وإن فشلت يعيد destination-media.js المحاولة مباشرة ثم يعرض صورة بديلة.
   - زر «مصدر الصورة» يفتح الرابط الأصلي لكل صورة مضافة.
   - عند مزامنة Supabase تبقى صور اللوحة المرفوعة على Supabase، أما الروابط الخارجية القديمة في القاعدة فلا تطغى على هذه الصور.
   يُحمَّل هذا الملف بعد destination-media.js وقبل app.js. */
(function () {
  var D = window.MASAR_DATA;
  if (!D || !D.destinations) return;

  var JSON_FILE = "masar_destinations_images.json";
  var WIDTH = 1280, MAX_IMAGES = 5;
  var byKey = null, byName = null;

  function norm(s) {
    return String(s || "")
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/[^\u0600-\u06FFa-zA-Z0-9]+/g, " ").trim().toLowerCase();
  }
  function proxy(u) { return "https://wsrv.nl/?w=" + WIDTH + "&output=jpg&q=82&url=" + encodeURIComponent(u); }
  function supabaseHost() {
    try { return new URL((window.MASAR_SUPABASE_CONFIG || {}).url).host; } catch (e) { return ""; }
  }

  function index(list) {
    byKey = {}; byName = {};
    list.forEach(function (x) {
      var imgs = (x.images || []).filter(function (u) { return /^https?:\/\//i.test(u); });
      if (!imgs.length) return;
      byKey[norm(x.name) + "|" + norm(x.governorate)] = imgs;
      var n = norm(x.name);
      byName[n] = byName[n] ? null : imgs;        // null = الاسم مكرر في أكثر من محافظة
    });
  }
  function find(d) {
    var gov = D.govBySlug ? D.govBySlug(d.gov) : null;
    var n = norm(d.ar);
    return byKey[n + "|" + norm(gov && gov.ar)] || byName[n] || null;
  }

  function apply() {
    if (!byKey) return false;
    var host = supabaseHost(), changed = false;
    D.destinations.forEach(function (d) {
      var ours = find(d);
      if (!ours) return;
      var gallery = [], sources = [];
      var oldG = d.gallery || [], oldS = d.imageSourceUrls || [];
      oldG.forEach(function (u, i) {
        var keep = u && (u.indexOf("wsrv.nl") > -1 || (host && u.indexOf(host) > -1));
        if (keep && gallery.indexOf(u) < 0) { gallery.push(u); sources.push(oldS[i] || u); }
      });
      if (d.image && gallery.indexOf(d.image) < 0 && (d.image.indexOf("wsrv.nl") > -1 || (host && d.image.indexOf(host) > -1))) {
        gallery.unshift(d.image); sources.unshift(d.imageSourceUrl || d.image);
      }
      ours.forEach(function (u) {
        var p = proxy(u);
        if (gallery.length < MAX_IMAGES && gallery.indexOf(p) < 0) { gallery.push(p); sources.push(u); }
      });
      if (JSON.stringify(gallery) !== JSON.stringify(d.gallery || []) || d.image !== gallery[0]) {
        d.gallery = gallery;
        d.image = gallery[0] || "";
        d.imageSourceUrls = sources;
        d.imageSourceUrl = sources[0] || "";
        changed = true;
      }
    });
    return changed;
  }

  function rerender() { if (typeof window.render === "function") window.render(); }

  // قبل كل رسم نعيد تثبيت الصور (تحسّبًا لمزامنة Supabase التي تستبدل بيانات الوجهات)
  function install() {
    if (typeof window.render !== "function" || window.render.__masarImages) return;
    var original = window.render;
    var wrapped = function () { apply(); return original.apply(this, arguments); };
    wrapped.__masarImages = true;
    window.render = wrapped;
    if (apply()) wrapped();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install);
  else install();
  window.addEventListener("load", install);

  fetch(JSON_FILE, { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (data) {
      index(Array.isArray(data) ? data : (data.destinations || []));
      if (apply()) rerender();
    })
    .catch(function (e) { console.warn("MASAR: تعذّر تحميل " + JSON_FILE, e); });
})();
