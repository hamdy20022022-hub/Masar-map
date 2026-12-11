#!/usr/bin/env python3
"""مسار — يستبدل أيقونة تطبيق الأندرويد (الروبوت الافتراضي) بشعار مسار المختصر: السهم + حرف S.

يعمل داخل مجلد android-app بعد `npx cap add android`:
  1) يقرأ شكل الشعار من ../robot-logo.svg (إحداثيات المسارات) ويرسمه بمكتبة Pillow — لا يحتاج أي أداة SVG.
  2) يحذف موارد أيقونة Capacitor الافتراضية (ومنها drawable-v24/ic_launcher_foreground.xml الذي كان يُظهر الروبوت).
  3) يكتب موارد جديدة بأسماء خاصة بمسار (masar_launcher*) فلا يمكن أن تتعارض مع القالب.
  4) يربطها بـ AndroidManifest.xml ثم يتحقق من كل شيء، ويفشل البناء إن تعذّر أي أمر.
  5) يشغّل patch-android.py: إصلاح شريط الحالة + توقيع ثابت للتحديث فوق النسخة القديمة + رقم إصدار تصاعدي.
"""
import re
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw

HERE = Path(__file__).resolve().parent.parent          # android-app/
SVG = HERE.parent / 'robot-logo.svg'                    # شعار مسار المختصر في جذر المستودع
RES = HERE / 'android/app/src/main/res'
MANIFEST = HERE / 'android/app/src/main/AndroidManifest.xml'
CREAM = (251, 250, 245)
DENSITIES = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}

# حجم الشعار داخل الأيقونة (نسبة من الارتفاع) — صُغّر قليلًا ليظهر بمساحة هواء أوسع
SQUARE_FRAC = 0.60      # كان 0.72
ROUND_FRAC = 0.50       # كان 0.60
FOREGROUND_FRAC = 0.46  # كان 0.54 (الأيقونة التكيفية Android 8+)


def fail(msg):
    print('ERROR:', msg)
    sys.exit(1)


# ───────── قراءة شكل الشعار ─────────
def load_glyph():
    svg = SVG.read_text(encoding='utf-8')
    m = re.search(r'translate\(\s*([-\d.]+)[ ,]+([-\d.]+)\s*\)', svg)
    ox, oy = (float(m.group(1)), float(m.group(2))) if m else (0.0, 0.0)
    shapes = []
    for fill, d in re.findall(r'fill="(#[0-9a-fA-F]{6})"\s+d="([^"]+)"', svg):
        color = tuple(int(fill[i:i + 2], 16) for i in (1, 3, 5))
        subs = []
        for part in d.split('Z'):
            pts = [tuple(map(float, t.split(','))) for t in re.findall(r'-?\d+\.?\d*,-?\d+\.?\d*', part)]
            if len(pts) >= 3:
                subs.append([(x + ox, y + oy) for x, y in pts])
        shapes.append((color, subs))
    pts = [p for _, subs in shapes for s in subs for p in s]
    if not shapes or not pts:
        fail('تعذّرت قراءة شكل الشعار من ' + str(SVG))
    box = (min(p[0] for p in pts), min(p[1] for p in pts), max(p[0] for p in pts), max(p[1] for p in pts))
    return shapes, box


SHAPES, BOX = load_glyph()
GW, GH = BOX[2] - BOX[0], BOX[3] - BOX[1]


def glyph(canvas, height_frac, ss=4):
    """الشعار بألوانه الأصلية على لوحة شفافة مربعة؛ ارتفاعه height_frac من اللوحة."""
    S = canvas * ss
    k = S * height_frac / GH
    ox = (S - GW * k) / 2 - BOX[0] * k
    oy = (S - GH * k) / 2 - BOX[1] * k
    out = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    for color, subs in SHAPES:
        mask = Image.new('1', (S, S), 0)
        for sp in subs:                                    # even-odd: XOR بين المسارات الفرعية
            m = Image.new('1', (S, S), 0)
            ImageDraw.Draw(m).polygon([(x * k + ox, y * k + oy) for x, y in sp], fill=1)
            mask = ImageChops.logical_xor(mask, m)
        out.paste(Image.new('RGBA', (S, S), color + (255,)), (0, 0), mask.convert('L').point(lambda v: 255 if v else 0))
    return out.resize((canvas, canvas), Image.LANCZOS)


def shape_bg(size, kind):
    ss = 4
    S = size * ss
    m = Image.new('L', (S, S), 0)
    d = ImageDraw.Draw(m)
    if kind == 'round':
        d.ellipse([0, 0, S - 1, S - 1], fill=255)
    else:
        d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.22), fill=255)
    bg = Image.new('RGBA', (size, size), CREAM + (255,))
    bg.putalpha(m.resize((size, size), Image.LANCZOS))
    return bg


def main():
    if not RES.is_dir() or not MANIFEST.is_file():
        fail('مجلد android غير موجود. شغّل `npx cap add android` أولًا.')

    # 1) حذف أيقونة Capacitor الافتراضية بكل أشكالها (الروبوت)
    removed = []
    for pattern in ('mipmap-*/ic_launcher*', 'drawable*/ic_launcher_*', 'values*/ic_launcher_*'):
        for p in RES.glob(pattern):
            if p.is_file():
                p.unlink()
                removed.append(p.relative_to(RES).as_posix())
    print('حُذفت موارد الأيقونة الافتراضية:', len(removed))

    # 2) رسم الأيقونات الجديدة لكل الكثافات
    for name, k in DENSITIES.items():
        d = RES / f'mipmap-{name}'
        d.mkdir(parents=True, exist_ok=True)
        s = int(48 * k)                                    # أيقونة قديمة 48dp
        sq = shape_bg(s, 'square'); sq.alpha_composite(glyph(s, SQUARE_FRAC)); sq.save(d / 'masar_launcher.png')
        rd = shape_bg(s, 'round'); rd.alpha_composite(glyph(s, ROUND_FRAC)); rd.save(d / 'masar_launcher_round.png')
        glyph(int(108 * k), FOREGROUND_FRAC).save(d / 'masar_launcher_foreground.png')   # طبقة المقدمة 108dp داخل المنطقة الآمنة

    # 3) الأيقونة التكيفية (Android 8+) وخلفيتها
    (RES / 'mipmap-anydpi-v26').mkdir(parents=True, exist_ok=True)
    adaptive = ('<?xml version="1.0" encoding="utf-8"?>\n'
                '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
                '    <background android:drawable="@color/masar_launcher_background"/>\n'
                '    <foreground android:drawable="@mipmap/masar_launcher_foreground"/>\n'
                '</adaptive-icon>\n')
    (RES / 'mipmap-anydpi-v26/masar_launcher.xml').write_text(adaptive, encoding='utf-8')
    (RES / 'mipmap-anydpi-v26/masar_launcher_round.xml').write_text(adaptive, encoding='utf-8')
    (RES / 'values').mkdir(parents=True, exist_ok=True)
    (RES / 'values/masar_colors.xml').write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="masar_launcher_background">#FBFAF5</color>\n</resources>\n',
        encoding='utf-8')

    # 4) ربطها بالتطبيق في AndroidManifest.xml
    text = MANIFEST.read_text(encoding='utf-8')
    m = re.search(r'<application\b[^>]*>', text, re.S)
    if not m:
        fail('عنصر <application> غير موجود في AndroidManifest.xml')
    tag = m.group(0)
    for attr, val in (('icon', '@mipmap/masar_launcher'), ('roundIcon', '@mipmap/masar_launcher_round')):
        if re.search(rf'android:{attr}="[^"]*"', tag):
            tag = re.sub(rf'android:{attr}="[^"]*"', f'android:{attr}="{val}"', tag)
        else:
            tag = tag.replace('<application', f'<application android:{attr}="{val}"', 1)
    MANIFEST.write_text(text[:m.start()] + tag + text[m.end():], encoding='utf-8')

    # 5) تحقق نهائي
    final = MANIFEST.read_text(encoding='utf-8')
    for needle in ('android:icon="@mipmap/masar_launcher"', 'android:roundIcon="@mipmap/masar_launcher_round"'):
        if needle not in final:
            fail('لم يُربط الشعار بالـ Manifest: ' + needle)
    must = [f'mipmap-{n}/masar_launcher{s}.png' for n in DENSITIES for s in ('', '_round', '_foreground')]
    must += ['mipmap-anydpi-v26/masar_launcher.xml', 'mipmap-anydpi-v26/masar_launcher_round.xml', 'values/masar_colors.xml']
    missing = [f for f in must if not (RES / f).is_file()]
    if missing:
        fail('ملفات أيقونة ناقصة: ' + ', '.join(missing))
    left = [p.relative_to(RES).as_posix() for pat in ('mipmap-*/ic_launcher*', 'drawable*/ic_launcher_*') for p in RES.glob(pat)]
    if left:
        fail('بقيت موارد أيقونة افتراضية: ' + ', '.join(left))
    print('MASAR ICON APPLIED: السهم + حرف S أصبح أيقونة التطبيق')

    # 6) شريط الحالة + التوقيع الثابت + رقم الإصدار (يعمل في كل بناء تلقائيًا)
    patch = Path(__file__).with_name('patch-android.py')
    if not patch.is_file():
        fail('patch-android.py غير موجود بجانب apply-icon.py')
    subprocess.check_call([sys.executable, str(patch)])


if __name__ == '__main__':
    main()
