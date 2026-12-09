/* مسار — إصلاح ظهور شعار الصدر في الروبوت ثلاثي الأبعاد
   المشكلة: لوحة الصدر خامة مضاءة تتعرض لإضاءة المفتاح والبيئة القوية فتتبيّض، والشعار أخضر داكن على خلفية بيضاء
   فيضيع. نعالجها من جهتين معًا حتى يظهر الشعار حتى لو اختلفت الإضاءة:
   (1) تصميم اللوحة: نرسم قرصًا أخضر داكنًا وشعارًا بألوان فاتحة (كريمي وذهبي) — التباين العالي يصمد أمام أي إضاءة قوية.
       robot3d.js يرسم اللوحة على Canvas بحجم 256×256 بصورة robot-logo.svg؛ نلتقط هذا الرسم فقط ونستبدله.
   (2) خامة اللوحة: بعد إنشاء المجسّم نجعلها تعرض ألوان الصورة كما هي بلا إضاءة منتشرة ولا tone-mapping
       (نلتقط مشهد Three.js عبر خطّاف __THREE_DEVTOOLS__ الذي تدعمه المكتبة).
   robot3d.js ملف مضغوط جاهز لا نعدّله. يجب تحميل هذا الملف قبله (يحمّله assistant.js بعد اكتمال الصفحة). */
(function () {
  'use strict';

  /* ───── (1) رسم لوحة الصدر بتباين عالٍ ───── */
  const proto = window.CanvasRenderingContext2D && window.CanvasRenderingContext2D.prototype;
  const origDraw = proto && proto.drawImage;

  function lightPanel(ctx, S) {
    const g = ctx.createRadialGradient(S * .5, S * .42, S * .05, S * .5, S * .5, S * .55);
    g.addColorStop(0, '#f6f1e6'); g.addColorStop(1, '#d9d2c2');
    ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  }

  function paintChest(ctx, img, args) {
    const S = ctx.canvas.width;
    try {
      const nw = img.naturalWidth || 512, nh = img.naturalHeight || 512;
      // نقرأ بكسلات الشعار الأصلي ونحوّل ألوانه الداكنة إلى ألوان فاتحة مع الحفاظ على الشفافية
      const tmp = document.createElement('canvas'); tmp.width = nw; tmp.height = nh;
      const tc = tmp.getContext('2d');
      origDraw.call(tc, img, 0, 0, nw, nh);
      const id = tc.getImageData(0, 0, nw, nh), px = id.data;
      for (let i = 0; i < px.length; i += 4) {
        if (!px[i + 3]) continue;
        if (px[i] < 95) { px[i] = 244; px[i + 1] = 239; px[i + 2] = 227; }      // الأخضر الداكن → كريمي
        else { px[i] = 245; px[i + 1] = 196; px[i + 2] = 72; }                  // الذهبي الداكن → ذهبي ساطع
      }
      tc.putImageData(id, 0, 0);

      lightPanel(ctx, S);                                                         // إطار فاتح حول القرص
      const R = S * .45, g = ctx.createRadialGradient(S * .5, S * .42, S * .04, S * .5, S * .5, R);
      g.addColorStop(0, '#1f6a5c'); g.addColorStop(1, '#0c3a32');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(S / 2, S / 2, R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d6a63c'; ctx.lineWidth = S * .012;
      ctx.beginPath(); ctx.arc(S / 2, S / 2, R * .97, 0, Math.PI * 2); ctx.stroke();
      const w = S * .86 * .9, h = w * nh / nw;
      origDraw.call(ctx, tmp, (S - w) / 2, (S - h) / 2, w, h);
    } catch (e) {
      // تعذّرت قراءة البكسلات: نعود للرسم الأصلي دون كسر الروبوت
      lightPanel(ctx, S);
      origDraw.apply(ctx, args);
    }
  }

  if (proto && typeof origDraw === 'function' && !proto.__masarChest) {
    proto.drawImage = function (img) {
      if (img && typeof img.src === 'string' && /robot-logo/.test(img.src) && this.canvas && this.canvas.width === 256 && this.canvas.height === 256) {
        paintChest(this, img, arguments);
        return;
      }
      return origDraw.apply(this, arguments);
    };
    proto.__masarChest = true;
  }

  /* ───── (2) خامة اللوحة بلا إضاءة منتشرة ───── */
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
      m.emissive.setRGB(1, 1, 1);               // اللون النهائي = ألوان الصورة نفسها
      m.emissiveIntensity = 1;
      m.metalness = 0; m.roughness = 1;
      m.envMapIntensity = 0;
      m.toneMapped = false;                     // بلا ضغط ألوان ACES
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
        try { fixChest(lastScene); } catch (e) { if (window.console) console.warn('[masar-bot] chest material fix skipped', e); }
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
