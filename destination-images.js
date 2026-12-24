/* MASAR — صور الوجهات المحسّنة من masar_destinations_images.json (يُرفع بجانب index.html).
   التحسينات المضافة:
   1) تنظيف الروابط تلقائيًا: فك تغليف روابط /_next/image، إزالة معلمات utm_* من روابط ويكيميديا،
      توحيد الشرطات المائلة المكررة في المسار، واستبعاد الخرائط الإدارية والشعارات الواضحة عند توفر بديل.
   2) نظام بدائل ذكي (Fallback) عند فشل أي صورة في المتصفح:
      wsrv.nl  -->  الرابط المباشر الأصلي  -->  الصورة التالية في معرض الوجهة.
   3) الحفاظ على جميع الصور الحالية (الموثقة من ويكيميديا وصور Supabase) ثم إضافة صور الملف بعدها.
   يُحمَّل هذا الملف بعد destination-media.js وقبل app.js. */
(function () {
  var D = window.MASAR_DATA;
  if (!D || !D.destinations) return;

  var JSON_FILE = "masar_destinations_images.json";
  var WIDTH = 1280, MAX_IMAGES = 12;
  var byKey = null, byName = null;
  var directToGallery = {}; // لتعقب بدائل كل صورة عند حدوث خطأ تحميل

  var BAD_MAP_OR_LOGO_RE = /(التقسيم_الإداري|location_of_[^/]+\.svg|adm1_divs|zones-of-control|logo2\.svg|logob\.jpg|شعار[-_]المطعم|خريطة-مديريات)/i;

  function norm(s) {
    return String(s || "")
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/[^\u0600-\u06FFa-zA-Z0-9]+/g, " ").trim().toLowerCase();
  }

  function cleanUrl(u) {
    u = String(u || "").trim();
    if (!/^https?:\/\//i.test(u)) return "";
    // فك تغليف روابط /_next/image?url=...
    if (u.indexOf("/_next/image") >= 0) {
      try {
        var nextUrl = new URL(u);
        var raw = nextUrl.searchParams.get("url");
        if (raw) {
          var dec = decodeURIComponent(raw);
          if (dec.charAt(0) === "/") u = nextUrl.origin + dec;
          else if (/^https?:\/\//i.test(dec)) u = dec;
        }
      } catch (e) {}
    }
    // إزالة معلمات utm_* وتنظيف // المكررة في المسار
    try {
      var parsed = new URL(u);
      var dropKeys = [];
      parsed.searchParams.forEach(function (_, k) {
        if (/^utm_/i.test(k)) dropKeys.push(k);
      });
      dropKeys.forEach(function (k) { parsed.searchParams.delete(k); });
      if (parsed.pathname.indexOf("//") >= 0) {
        parsed.pathname = parsed.pathname.replace(/\/{2,}/g, "/");
      }
      u = parsed.toString();
    } catch (e) {}
    return u;
  }

  function isBadNonPhoto(u) {
    try { return BAD_MAP_OR_LOGO_RE.test(decodeURIComponent(u)); }
    catch (e) { return BAD_MAP_OR_LOGO_RE.test(u); }
  }

  function proxy(u) {
    return "https://wsrv.nl/?w=" + WIDTH + "&output=jpg&q=82&url=" + encodeURIComponent(u);
  }

  function unwrapProxy(u) {
    if (!u || u.indexOf("wsrv.nl/") < 0) return u;
    try {
      var p = new URL(u);
      var orig = p.searchParams.get("url");
      return orig ? decodeURIComponent(orig) : u;
    } catch (e) { return u; }
  }

  function index(list) {
    byKey = {}; byName = {};
    list.forEach(function (x) {
      var rawImgs = (x.images || []).map(cleanUrl).filter(Boolean);
      if (!rawImgs.length) return;
      var filtered = rawImgs.filter(function (u) { return !isBadNonPhoto(u); });
      var imgs = filtered.length ? filtered : rawImgs;
      byKey[norm(x.name) + "|" + norm(x.governorate)] = imgs;
      var n = norm(x.name);
      byName[n] = (n in byName) ? null : imgs; // null = الاسم مكرر في أكثر من محافظة
    });
  }

  function find(d) {
    var gov = D.govBySlug ? D.govBySlug(d.gov) : null;
    var n = norm(d.ar);
    return byKey[n + "|" + norm(gov && gov.ar)] || byName[n] || null;
  }

  function apply() {
    if (!byKey) return false;
    var changed = false;
    directToGallery = {};
    D.destinations.forEach(function (d) {
      var ours = find(d);
      if (!ours) return;
      // 1) الإبقاء على كل الصور الحالية أولًا (الموثقة من ويكيميديا وصور Supabase وغيرها)
      var gallery = [], sources = [];
      var oldG = d.gallery || [], oldS = d.imageSourceUrls || [];
      if (d.image && oldG.indexOf(d.image) < 0) {
        gallery.push(d.image);
        sources.push(d.imageSourceUrl || d.image);
      }
      oldG.forEach(function (u, i) {
        if (u && gallery.indexOf(u) < 0) {
          gallery.push(u);
          sources.push(oldS[i] || u);
        }
      });
      // 2) ثم إضافة صور الملف النظيفة عبر wsrv.nl
      ours.forEach(function (u) {
        var p = proxy(u);
        if (gallery.length < MAX_IMAGES && gallery.indexOf(p) < 0) {
          gallery.push(p);
          sources.push(u);
        }
      });
      // تخزين قائمة البدائل لكل رابط صورة في المعرض
      gallery.forEach(function (gUrl) {
        directToGallery[gUrl] = gallery;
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

  // نظام استرداد تلقائي للصور المعطّلة (wsrv.nl -> الرابط المباشر -> الصورة التالية في المعرض)
  function installFallbackHandler() {
    if (window.__masarImgFallbackInstalled) return;
    window.__masarImgFallbackInstalled = true;

    document.addEventListener("error", function (ev) {
      var img = ev.target;
      if (!img || img.tagName !== "IMG") return;
      var src = img.getAttribute("src") || "";
      if (!src || src.indexOf("data:") === 0) return;

      var step = parseInt(img.getAttribute("data-masar-retry") || "0", 10);

      // المحاولة 1: إذا فشل وكيل wsrv.nl جرّب الرابط الأصلي مباشرة
      if (step === 0 && src.indexOf("wsrv.nl/") >= 0) {
        var direct = unwrapProxy(src);
        if (direct && direct !== src) {
          img.setAttribute("data-masar-retry", "1");
          img.setAttribute("data-masar-orig-proxy", src);
          img.src = direct;
          return;
        }
      }

      // المحاولة 2+: انتقل إلى الصورة التالية داخل نفس المعرض
      var proxyKey = img.getAttribute("data-masar-orig-proxy") || src;
      var list = directToGallery[proxyKey] || directToGallery[src];
      if (list && list.length > 1) {
        var tried = (img.getAttribute("data-masar-tried") || "").split("|").filter(Boolean);
        if (tried.indexOf(proxyKey) < 0) tried.push(proxyKey);
        if (tried.indexOf(src) < 0) tried.push(src);

        for (var i = 0; i < list.length; i++) {
          var candidate = list[i];
          if (tried.indexOf(candidate) < 0) {
            tried.push(candidate);
            img.setAttribute("data-masar-tried", tried.join("|"));
            img.setAttribute("data-masar-retry", "0");
            img.setAttribute("data-masar-orig-proxy", candidate);
            img.src = candidate;
            return;
          }
        }
      }
    }, true); // capturing phase مهم لأن حدث error لا يتصاعد للـ DOM
  }

  function rerender() { if (typeof window.render === "function") window.render(); }

  // قبل كل رسم نعيد تثبيت الصور (تحسّبًا لمزامنة Supabase التي تستبدل بيانات الوجهات)
  function install() {
    installFallbackHandler();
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
