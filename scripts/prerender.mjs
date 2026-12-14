/* MASAR prerender — يعمل أثناء البناء على Vercel (buildCommand في vercel.json).
   يولّد صفحة HTML ثابتة لكل رابط (الوجهات، المحافظات، التصنيفات، المقالات…) فيها العنوان والوصف وcanonical
   وJSON-LD ومحتوى نصي وروابط داخلية، بحيث يراها قوقل وواتساب وفيسبوك دون تشغيل JavaScript.
   كما يولّد sitemap.xml. السكربت لا يُفشل البناء أبدًا: عند أي خطأ يترك الموقع كما هو. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const root = process.cwd();
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

function loadData() {
  const ctx = vm.createContext({ window: {}, console });
  for (const f of ['data.js', 'places-data.js']) vm.runInContext(read(f), ctx, { filename: f });
  return ctx.window.MASAR_DATA;
}

/* مواقع Supabase المنشورة (اختياري): تُضاف للصفحات والـ sitemap إن توفرت */
async function addSupabaseDestinations(D) {
  try {
    const ctx = vm.createContext({ window: {} });
    vm.runInContext(read('supabase-config.js'), ctx);
    const cfg = ctx.window.MASAR_SUPABASE_CONFIG || {};
    if (!cfg.url || !cfg.anonKey || /YOUR/.test(cfg.url + cfg.anonKey)) return 0;
    const get = async q => {
      const r = await fetch(`${cfg.url}/rest/v1/${q}`, { headers: { apikey: cfg.anonKey }, signal: AbortSignal.timeout(10000) });
      if (!r.ok) throw new Error(q + ' -> ' + r.status);
      return r.json();
    };
    const [dests, govs, cats] = await Promise.all([
      get('destinations?select=id,slug,name,name_en,description,long_description,image_url,latitude,longitude,governorate_id,category_id&published=eq.true'),
      get('governorates?select=id,slug'), get('categories?select=id,slug')
    ]);
    const norm = s => String(s || '').trim().toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه');
    const known = new Set(D.destinations.map(d => d.id));
    const names = new Set(D.destinations.map(d => norm(d.ar)));
    let n = 0;
    for (const r of dests) {
      const id = r.slug || r.id;
      if (!r.name || known.has(id) || names.has(norm(r.name))) continue;
      const g = govs.find(x => x.id === r.governorate_id), c = cats.find(x => x.id === r.category_id);
      D.destinations.push({
        id, ar: r.name, en: r.name_en || r.name,
        gov: g && D.governorates.some(x => x.slug === g.slug) ? g.slug : '',
        category: c && D.categories.some(x => x.id === c.slug) ? c.slug : '',
        descAr: r.description || '', longAr: r.long_description || r.description || '',
        image: r.image_url || '', gallery: r.image_url ? [r.image_url] : [], lat: r.latitude, lng: r.longitude
      });
      known.add(id); n++;
    }
    return n;
  } catch (e) {
    console.warn('[prerender] Supabase destinations skipped:', e.message);
    return 0;
  }
}

async function main() {
  const SEO = require('../seo.js');
  const D = loadData();
  const extra = await addSupabaseDestinations(D);
  const template = read('index.html');
  const { esc, ORIGIN } = SEO;
  const ldJson = o => JSON.stringify(o).replace(/</g, '\\u003c');

  const head = s => [
    `<title>${esc(s.title)}</title>`,
    `<meta name="description" content="${esc(s.description)}">`,
    `<meta name="robots" content="${s.robots}">`,
    `<link rel="canonical" href="${esc(s.canonical)}">`,
    `<meta property="og:type" content="${s.type}">`,
    `<meta property="og:site_name" content="مسار | MASAR">`,
    `<meta property="og:locale" content="ar_AR">`,
    `<meta property="og:title" content="${esc(s.title)}">`,
    `<meta property="og:description" content="${esc(s.description)}">`,
    `<meta property="og:url" content="${esc(s.canonical)}">`,
    `<meta property="og:image" content="${esc(s.image)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(s.title)}">`,
    `<meta name="twitter:description" content="${esc(s.description)}">`,
    `<meta name="twitter:image" content="${esc(s.image)}">`,
    `<script type="application/ld+json" id="masar-jsonld">${s.jsonld.length ? ldJson(s.jsonld.length === 1 ? s.jsonld[0] : s.jsonld) : ''}</script>`
  ].join('\n');

  const paths = SEO.indexablePaths(D);
  for (const p of paths) {
    const s = SEO.seoFor(p, new URLSearchParams(), D);
    if (!s.found) continue;
    const html = template
      .replace(/<!--PRERENDER-HEAD-START-->[\s\S]*?<!--PRERENDER-HEAD-END-->/, () => `<!--PRERENDER-HEAD-START-->\n${head(s)}\n<!--PRERENDER-HEAD-END-->`)
      .replace(/<!--APP-START-->[\s\S]*?<!--APP-END-->/, () => `<!--APP-START--><div id="app">${SEO.fallbackHtml(s)}</div><!--APP-END-->`);
    const file = p === '/' ? 'index.html' : path.join(p.slice(1), 'index.html');
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), html);
  }

  const today = new Date().toISOString().slice(0, 10);
  const prio = p => p === '/' ? '1.0' : /^\/(destinations|governorates|category|discover)$/.test(p) ? '0.8' : p.startsWith('/destinations/') ? '0.7' : '0.6';
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    paths.map(p => `  <url><loc>${ORIGIN}${p === '/' ? '/' : p}</loc><lastmod>${today}</lastmod><priority>${prio(p)}</priority></url>`).join('\n') + '\n</urlset>\n';
  fs.writeFileSync(path.join(root, 'sitemap.xml'), sitemap);
  console.log(`[prerender] ${paths.length} pages generated (${extra} from Supabase) + sitemap.xml`);
}

main().catch(e => console.warn('[prerender] skipped:', e)).finally(() => { process.exitCode = 0; });
