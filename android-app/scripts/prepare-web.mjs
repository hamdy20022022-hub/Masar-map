// يجهّز ملفات الموقع (من جذر المستودع) داخل android-app/www ليحزمها Capacitor داخل التطبيق.
// الموقع نفسه هو مصدر التطبيق: أي تعديل على الموقع يظهر في التطبيق عند بناء APK جديد.
import fs from 'node:fs';
import path from 'node:path';

const app = process.cwd();                    // android-app/
const repo = path.resolve(app, '..');         // جذر المستودع: ملفات الموقع
const web = path.join(app, 'www');

// ما يُنسخ: ملفات الموقع فقط. لا تُنسخ لوحة التحكم (تعمل من المتصفح) ولا ملفات SQL والتوثيق.
const INCLUDE = /\.(html|js|css|png|jpe?g|webp|webm|svg|ico)$/i;
// ملف بيانات معرض الصور مطلوب داخل APK، بينما بقية ملفات JSON لا تُنسخ.
const REQUIRED_JSON = ['masar_destinations_images.json'];
const EXCLUDE = [/^admin\.(html|js|css)$/i, /^admin-supabase\.js$/i, /^google[\w-]*\.html$/i];

fs.rmSync(web, { recursive: true, force: true });
fs.mkdirSync(web, { recursive: true });

let count = 0, bytes = 0;
for (const entry of fs.readdirSync(repo, { withFileTypes: true })) {
  if (!entry.isFile() || !INCLUDE.test(entry.name) || EXCLUDE.some((r) => r.test(entry.name))) continue;
  fs.copyFileSync(path.join(repo, entry.name), path.join(web, entry.name));
  count++; bytes += fs.statSync(path.join(repo, entry.name)).size;
}
for (const name of REQUIRED_JSON) {
  const source = path.join(repo, name);
  if (!fs.existsSync(source)) {
    console.error(`ERROR: required web data file is missing: ${name}`);
    process.exit(1);
  }
  fs.copyFileSync(source, path.join(web, name));
  count++; bytes += fs.statSync(source).size;
}

if (!fs.existsSync(path.join(web, 'index.html'))) {
  console.error('ERROR: index.html غير موجود في جذر المستودع');
  process.exit(1);
}
console.log(`Prepared MASAR web assets in www/ — ${count} files, ${(bytes / 1048576).toFixed(1)} MB`);
