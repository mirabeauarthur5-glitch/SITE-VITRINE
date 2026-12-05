// Génère sitemap.xml (pages + photos du catalogue) au build, à partir de js/data.js.
// Le domaine vient de SITE_URL (variable Vercel) ; sinon l'adresse actuelle du site.
// Les photos aident Google Images à trouver les réalisations CALVIN HOME.
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const base = (process.env.SITE_URL || 'https://site-vitrine-ciry.vercel.app').replace(/\/+$/, '') + '/';
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'js', 'data.js'), 'utf8'), sandbox);
const items = (sandbox.window.CH_CATALOGUE || []).filter(i => !i.hidden && i.type === 'photo' && i.file);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const today = new Date().toISOString().slice(0, 10);
const img = f => `<image:image><image:loc>${esc(base + f)}</image:loc></image:image>`;
const home = ['assets/img/IMG-20261112-WA0045.webp', 'assets/img/IMG-20261112-WA0043.webp', 'assets/img/IMG-20261112-WA0042.webp'];
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
<url><loc>${base}</loc><lastmod>${today}</lastmod>${home.map(img).join('')}</url>
<url><loc>${base}catalogue.html</loc><lastmod>${today}</lastmod>${items.map(i => img(i.file)).join('')}</url>
</urlset>
`;
fs.writeFileSync(path.join(root, 'sitemap.xml'), xml);
fs.writeFileSync(path.join(root, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${base}sitemap.xml\n`);
console.log(`sitemap.xml : 2 pages, ${items.length} photos (${base})`);
