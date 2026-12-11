/* مسار — يثبّت صور «Masar Images Patch.js» فلا تُستبدل بصور قاعدة البيانات عند المزامنة مع Supabase.
   - يوضع مباشرة بعد Masar Images Patch.js ويعلّم الوجهات التي عدّلها التصحيح (d._pImage / d._pGallery).
   - عند اكتمال تحميل الصفحة يلفّ window.render ليعيد صور التصحيح قبل كل رسم.
   - صور القاعدة المرفوعة على Supabase Storage (من لوحة التحكم) تبقى ظاهرة، أما الروابط الخارجية القديمة فلا تطغى. */
(function () {
  var D = window.MASAR_DATA, pre = window.__masarPreImages;
  if (!D || !D.destinations || !pre) return;

  D.destinations.forEach(function (d) {
    var before = pre[d.id];
    if (before === undefined) return;
    if (JSON.stringify([d.image || '', d.gallery || []]) !== before) {
      d._pImage = d.image;
      d._pGallery = (d.gallery || []).slice();
    }
  });

  function host() {
    try { return new URL((window.MASAR_SUPABASE_CONFIG || {}).url).host; } catch (e) { return ''; }
  }
  function mine(u, h) { return !!h && String(u).indexOf(h) > -1; }

  function restore() {
    var h = host(), changed = false;
    (D.destinations || []).forEach(function (d) {
      if (!d._pImage) return;
      var ownImage = mine(d.image, h) ? d.image : '';
      var uploads = (d.gallery || []).filter(function (u) { return mine(u, h); });
      var gallery = [];
      (d._pGallery || []).concat(uploads).forEach(function (u) { if (u && gallery.indexOf(u) < 0) gallery.push(u); });
      var image = ownImage || d._pImage;
      if (d.image !== image || JSON.stringify(d.gallery || []) !== JSON.stringify(gallery)) {
        d.image = image; d.gallery = gallery; changed = true;
      }
    });
    return changed;
  }

  function install() {
    if (typeof window.render !== 'function' || window.render.__masarGuard) return;
    var original = window.render;
    var wrapped = function () { restore(); return original.apply(this, arguments); };
    wrapped.__masarGuard = true;
    window.render = wrapped;
    if (restore()) wrapped();     // إن كانت المزامنة قد انتهت قبل التثبيت نعيد الرسم بالصور الصحيحة
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
  else install();
  window.addEventListener('load', install);
})();
