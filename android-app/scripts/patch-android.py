#!/usr/bin/env python3
"""مسار — يعدّل مشروع الأندرويد المولَّد بعد `npx cap add android`:
  1) شريط الحالة: يجعل المحتوى يبدأ تحت شريط الإشعارات (لا يتداخل مع الشعار) وفوق أزرار التنقل.
  2) التوقيع الثابت: كل نسخة تُوقَّع بنفس المفتاح فيقبلها الهاتف كتحديث فوق النسخة السابقة.
  3) رقم الإصدار: versionCode يزيد تلقائيًا مع كل بناء (شرط لازم لقبول التحديث).
"""
import os
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent            # android-app/
ANDROID = HERE / 'android'
APP = ANDROID / 'app'
JAVA = APP / 'src/main/java/com/masar/yemen'
RES = APP / 'src/main/res'
BUILD_GRADLE = APP / 'build.gradle'


def fail(msg):
    print('ERROR:', msg)
    sys.exit(1)


# ───────── مفتاح توقيع ثابت (يُشتق من بذرة ثابتة فيكون نفسه في كل بناء) ─────────
SEED = os.environ.get('MASAR_SIGNING_SEED', 'masar-yemen-2026-signing-key-v1')
STORE_PASS = 'masar-android-2026'
KEY_ALIAS = 'masar'


def _stream(seed, label, n_bytes):
    import hashlib
    out, i = b'', 0
    while len(out) < n_bytes:
        out += hashlib.sha256(f'{seed}|{label}|{i}'.encode()).digest()
        i += 1
    return out[:n_bytes]


def _is_prime(n):
    if n < 2:
        return False
    small = (2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37)
    for p in small:
        if n % p == 0:
            return n == p
    d, r = n - 1, 0
    while d % 2 == 0:
        d //= 2
        r += 1
    for a in small:
        x = pow(a, d, n)
        if x in (1, n - 1):
            continue
        for _ in range(r - 1):
            x = pow(x, 2, n)
            if x == n - 1:
                break
        else:
            return False
    return True


def _prime(label, bits=1024):
    ctr = 0
    while True:
        cand = int.from_bytes(_stream(SEED, f'{label}{ctr}', bits // 8), 'big')
        cand |= (1 << (bits - 1)) | (1 << (bits - 2)) | 1
        if _is_prime(cand) and (cand - 1) % 65537 != 0:
            return cand
        ctr += 1


def ensure_keystore(path):
    """ينشئ نفس المفتاح بالضبط في كل بناء، فيعتبره أندرويد نفس التطبيق ويقبل التحديث."""
    if path.is_file():
        return
    try:
        from cryptography import x509
        from cryptography.hazmat.primitives import hashes, serialization
        from cryptography.hazmat.primitives.asymmetric import rsa
        from cryptography.x509.oid import NameOID
    except ImportError:
        import subprocess
        subprocess.check_call([sys.executable, '-m', 'pip', 'install', '--quiet', 'cryptography'])
        from cryptography import x509
        from cryptography.hazmat.primitives import hashes, serialization
        from cryptography.hazmat.primitives.asymmetric import rsa
        from cryptography.x509.oid import NameOID
    from cryptography.hazmat.primitives.serialization import pkcs12
    import datetime
    p, q = _prime('p'), _prime('q')
    if p < q:
        p, q = q, p
    e = 65537
    d = pow(e, -1, (p - 1) * (q - 1))
    nums = rsa.RSAPrivateNumbers(p, q, d, d % (p - 1), d % (q - 1), pow(q, -1, p),
                                 rsa.RSAPublicNumbers(e, p * q))
    key = nums.private_key()
    name = x509.Name([
        x509.NameAttribute(NameOID.COMMON_NAME, 'Masar Yemen'),
        x509.NameAttribute(NameOID.ORGANIZATION_NAME, 'Masar'),
        x509.NameAttribute(NameOID.COUNTRY_NAME, 'YE'),
    ])
    cert = (x509.CertificateBuilder()
            .subject_name(name).issuer_name(name).public_key(key.public_key())
            .serial_number(int.from_bytes(_stream(SEED, 'serial', 8), 'big') >> 1 | 1)
            .not_valid_before(datetime.datetime(2026, 1, 1))
            .not_valid_after(datetime.datetime(2126, 1, 1))
            .sign(key, hashes.SHA256()))
    data = pkcs12.serialize_key_and_certificates(
        KEY_ALIAS.encode(), key, cert, None,
        serialization.BestAvailableEncryption(STORE_PASS.encode()))
    path.write_bytes(data)
    print('تم إنشاء مفتاح التوقيع الثابت:', path)


# ───────── 1) شريط الحالة / الحواف ─────────
MAIN_ACTIVITY = '''package com.masar.yemen;

import android.graphics.Color;
import android.os.Bundle;
import android.view.View;

import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private static final int MASAR_GREEN = Color.parseColor("#174D43");

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // أندرويد 15+ يرسم التطبيق خلف شريط الحالة إجباريًا؛ نعوّض ذلك بحشوة تساوي ارتفاع الأشرطة
        getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        getWindow().setStatusBarColor(MASAR_GREEN);
        getWindow().setNavigationBarColor(MASAR_GREEN);
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        View root = findViewById(android.R.id.content);
        root.setBackgroundColor(MASAR_GREEN);
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().setBackgroundColor(MASAR_GREEN);
        }

        ViewCompat.setOnApplyWindowInsetsListener(root, (v, insets) -> {
            Insets bars = insets.getInsets(
                    WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            Insets ime = insets.getInsets(WindowInsetsCompat.Type.ime());
            v.setPadding(bars.left, bars.top, bars.right, Math.max(bars.bottom, ime.bottom));
            return WindowInsetsCompat.CONSUMED;
        });

        // أيقونات شريط الحالة بيضاء فوق الأخضر الداكن
        WindowInsetsControllerCompat controller =
                WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        controller.setAppearanceLightStatusBars(false);
        controller.setAppearanceLightNavigationBars(false);
    }

    // زر الرجوع يتنقل داخل صفحات الموقع أولًا، ولا يغلق التطبيق إلا عند عدم وجود صفحة سابقة.
    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (getBridge() != null && getBridge().getWebView() != null
                && getBridge().getWebView().canGoBack()) {
            getBridge().getWebView().goBack();
            return;
        }
        super.onBackPressed();
    }
}
'''


def patch_window():
    JAVA.mkdir(parents=True, exist_ok=True)
    (JAVA / 'MainActivity.java').write_text(MAIN_ACTIVITY, encoding='utf-8')
    (RES / 'values').mkdir(parents=True, exist_ok=True)
    (RES / 'values/masar_bars.xml').write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n'
        '    <color name="masar_bar">#174D43</color>\n</resources>\n', encoding='utf-8')
    styles = RES / 'values/styles.xml'
    if styles.is_file():
        s = styles.read_text(encoding='utf-8')
        if 'masar_bar' not in s:
            s = re.sub(r'(<style name="AppTheme\.NoActionBar"[^>]*>)',
                       r'\1\n        <item name="android:statusBarColor">@color/masar_bar</item>'
                       r'\n        <item name="android:navigationBarColor">@color/masar_bar</item>', s, count=1)
            styles.write_text(s, encoding='utf-8')
    if not (JAVA / 'MainActivity.java').is_file():
        fail('MainActivity.java لم يُكتب')


# ───────── 2 + 3) التوقيع الثابت ورقم الإصدار ─────────
SIGNING_TMPL = '''
    signingConfigs {
        masar {
            storeFile file("%(store)s")
            storePassword "%(spass)s"
            keyAlias "%(alias)s"
            keyPassword "%(spass)s"
        }
    }
'''


def patch_gradle(store_path):
    if not BUILD_GRADLE.is_file():
        fail('build.gradle غير موجود')
    g = BUILD_GRADLE.read_text(encoding='utf-8')
    if 'signingConfigs.masar' in g:
        print('build.gradle معدّل مسبقًا')
        return
    run = int(os.environ.get('GITHUB_RUN_NUMBER', '0') or 0)
    vals = {
        'store': str(store_path).replace('\\', '/'),
        'spass': STORE_PASS,
        'alias': KEY_ALIAS,
        'vcode': str(run + 100),           # أعلى من أي نسخة مثبّتة سابقًا ويزيد مع كل بناء
        'vname': f'1.0.{run}' if run else '1.0',
    }
    g, n1 = re.subn(r'(\n\s*)versionCode\s+\d+', lambda m: m.group(1) + 'versionCode %(vcode)s' % vals, g, count=1)
    g, n2 = re.subn(r'(\n\s*)versionName\s+"[^"]*"', lambda m: m.group(1) + 'versionName "%(vname)s"' % vals, g, count=1)
    g, n3 = re.subn(r'(\nandroid\s*\{)', lambda m: m.group(1) + SIGNING_TMPL % vals, g, count=1)
    g, n4 = re.subn(r'(\n\s*buildTypes\s*\{)',
                    lambda m: m.group(1) + '\n        debug {\n            signingConfig signingConfigs.masar\n        }', g, count=1)
    if not (n1 and n2 and n3 and n4):
        fail(f'تعذّر تعديل build.gradle (versionCode={n1}, versionName={n2}, android={n3}, buildTypes={n4})')
    g = g.replace('        release {', '        release {\n            signingConfig signingConfigs.masar', 1)
    BUILD_GRADLE.write_text(g, encoding='utf-8')
    print('versionCode =', vals['vcode'], '| versionName =', vals['vname'])


def main():
    if not APP.is_dir():
        fail('مجلد android غير موجود. شغّل `npx cap add android` أولًا.')
    store = HERE / 'masar-release.keystore'
    ensure_keystore(store)
    patch_window()
    patch_gradle(store)
    print('MASAR ANDROID PATCHED: شريط الحالة + التوقيع الثابت + versionCode تلقائي')


if __name__ == '__main__':
    main()
