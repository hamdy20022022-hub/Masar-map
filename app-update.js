(function () {
  'use strict';
  const CONFIG_URLS = ['https://raw.githubusercontent.com/hamdy20022022-hub/Masar-map/main/app-update.json', 'https://masar-ym.vercel.app/app-update.json'];
  const FALLBACK_APK = 'https://github.com/hamdy20022022-hub/Masar-map/releases/latest/download/app-debug.apk';
  const VERSION = String(window.MASAR_APP_VERSION || '1.0.0');
  const native = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
  if (!native) return;

  function compare(a, b) {
    const aa = String(a).split(/[.+-]/).map(x => parseInt(x, 10) || 0);
    const bb = String(b).split(/[.+-]/).map(x => parseInt(x, 10) || 0);
    for (let i = 0; i < Math.max(aa.length, bb.length); i++) {
      const diff = (aa[i] || 0) - (bb[i] || 0);
      if (diff) return diff;
    }
    return 0;
  }

  function showUpdate(config) {
    const minimum = String(config.minimumVersion || '1.0.0');
    if (compare(VERSION, minimum) >= 0) return;
    const forced = config.forceUpdate === true;
    const dismissedKey = 'masar-update-dismissed-' + minimum;
    try { if (!forced && sessionStorage.getItem(dismissedKey) === '1') return; } catch (_) {}

    const apk = typeof config.apkUrl === 'string' && /^https:\/\//i.test(config.apkUrl) ? config.apkUrl : FALLBACK_APK;
    const overlay = document.createElement('div');
    overlay.id = 'masar-update-gate';
    overlay.dir = 'rtl';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(7,24,21,.82);display:grid;place-items:center;padding:22px;font-family:system-ui,sans-serif;';
    overlay.innerHTML = '<section role="dialog" aria-modal="true" aria-labelledby="masar-update-title" style="width:min(100%,420px);background:#fff;border-radius:24px;padding:28px 22px;text-align:center;color:#18332e;box-shadow:0 24px 80px #0005"><div style="width:66px;height:66px;margin:0 auto 16px;border-radius:20px;background:#eaf2ef;display:grid;place-items:center;color:#174d43;font-size:30px">↻</div><h2 id="masar-update-title" style="margin:0 0 10px;color:#174d43;font-size:22px">' + (forced ? 'يلزم تحديث تطبيق مسار' : 'يتوفر تحديث جديد لمسار') + '</h2><p style="margin:0 0 20px;line-height:1.9;color:#65766f">' + (forced ? 'لضمان عمل التطبيق بصورة صحيحة، حدّث مسار إلى أحدث إصدار قبل المتابعة.' : 'أصدرنا نسخة أحدث من تطبيق مسار. حدّث التطبيق للاستفادة من التحسينات والميزات الجديدة.') + '</p><div style="display:grid;gap:10px"><a id="masar-update-now" href="' + apk.replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '" style="display:block;padding:15px;border-radius:13px;background:#174d43;color:#fff;text-decoration:none;font-weight:700">تحديث الآن</a>' + (forced ? '' : '<button id="masar-update-later" type="button" style="padding:13px;border:1px solid #dce6e1;border-radius:13px;background:#fff;color:#174d43;font:inherit;font-weight:600">لاحقًا</button>') + '</div><small style="display:block;margin-top:16px;color:#91a099">الإصدار الحالي ' + VERSION + ' · الإصدار المطلوب ' + minimum + '</small></section>';
    document.body.appendChild(overlay);
    const later = document.getElementById('masar-update-later');
    if (later) later.addEventListener('click', function () {
      try { sessionStorage.setItem(dismissedKey, '1'); } catch (_) {}
      overlay.remove();
    });
  }

  function check() {
    const load = (index) => {
      if (index >= CONFIG_URLS.length) throw new Error('All update sources unavailable');
      return fetch(CONFIG_URLS[index] + '?t=' + Date.now(), { cache: 'no-store' })
        .then(response => { if (!response.ok) throw new Error('Update config unavailable'); return response.json(); })
        .catch(error => {
          if (index + 1 < CONFIG_URLS.length) return load(index + 1);
          throw error;
        });
    };
    load(0).then(showUpdate).catch(error => console.warn('[MASAR] Update check skipped:', error));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check, { once: true });
  else check();
})();
