/* مسار — إصلاح ظهور شعار الصدر في الروبوت ثلاثي الأبعاد
   المشكلة: لوحة الصدر خامة مضاءة (MeshStandardMaterial) تتعرض لإضاءة المفتاح والبيئة القوية فتتبيّض
   ويضيع الشعار. الحل: نعرض لوحة الصدر بألوانها كما رُسمت (بدون إضاءة منتشرة وبدون tone-mapping).
   robot3d.js ملف مضغوط جاهز لا نعدّله؛ لذلك نلتقط مشهد Three.js عبر خطّاف __THREE_DEVTOOLS__ (تدعمه المكتبة)
   ونعدّل خامة اللوحة بعد إنشاء المجسّم مباشرة. إن أُعيد بناء robot3d.js من src/ بخامة غير مضاءة يتوقف هذا الإصلاح تلقائيًا.
   يجب تحميل هذا الملف قبل robot3d.js (يحمّله assistant.js بعد اكتمال الصفحة). */
(function () {
  'use strict';
  let lastScene = null;

  if (typeof window.__THREE_DEVTOOLS__ === 'undefined') {
    const hub = new EventTarget();
    hub.addEventListener('observe', (e) => { if (e.detail && e.detail.isScene) lastScene = e.detail; });
    window.__THREE_DEVTOOLS__ = hub;
  }

  function fixChest(scene) {
    if (!scene || typeof scene.traverse !== 'function') return false;
    let done = false;
    scene.traverse((o) => {
      const m = o && o.isMesh && o.material;
      // لوحة الصدر هي الشبكة الوحيدة التي خامتها المضاءة تملك map و emissiveMap بنفس الصورة
      if (!m || !m.isMeshStandardMaterial || !m.map || m.map !== m.emissiveMap) return;
      m.color.setRGB(0, 0, 0);                  // لا إضاءة منتشرة تُبيّض اللوحة
      m.emissive.setRGB(1, 1, 1);               // اللون النهائي = ألوان الصورة نفسها (الشعار الأخضر والذهبي على خلفية فاتحة)
      m.emissiveIntensity = 1;
      m.metalness = 0; m.roughness = 1;         // أقل لمعان ممكن
      m.envMapIntensity = 0;
      m.toneMapped = false;                     // لا ضغط ألوان ACES يبهّت الشعار
      m.needsUpdate = true;
      done = true;
    });
    return done;
  }

  function wrap(api) {
    if (!api || typeof api.create !== 'function' || api.__chestFix) return api;
    const create = api.create;
    const wrapped = Object.assign({}, api, {
      create: function () {
        lastScene = null;
        const r = create.apply(this, arguments);
        try { fixChest(lastScene); } catch (e) { if (window.console) console.warn('[masar-bot] chest fix skipped', e); }
        return r;
      },
    });
    wrapped.__chestFix = true;
    return wrapped;
  }

  // robot3d.js يكتب window.MasarRobot3D = {...} عند تحميله: نلتقط القيمة ونغلّف create
  let current = window.MasarRobot3D;
  try {
    Object.defineProperty(window, 'MasarRobot3D', {
      configurable: true, enumerable: true,
      get() { return current; },
      set(v) { current = wrap(v); },
    });
    if (current) current = wrap(current);
  } catch (e) { /* لا بأس: يبقى الروبوت كما كان */ }
})();
