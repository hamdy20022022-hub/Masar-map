/* مسار — يحفظ صور كل وجهة قبل تحميل «Masar Images Patch.js»، ليعرف masar-images-guard.js أي الوجهات عدّلها التصحيح. */
(function () {
  try {
    var D = window.MASAR_DATA, pre = {};
    if (!D || !D.destinations) return;
    D.destinations.forEach(function (d) { pre[d.id] = JSON.stringify([d.image || '', d.gallery || []]); });
    window.__masarPreImages = pre;
  } catch (e) {}
})();
