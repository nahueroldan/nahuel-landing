// Smoke test del build: corre después de `npm run build` y revisa dist/.
import { existsSync, readFileSync } from 'node:fs';

const errors = [];
const check = (cond, msg) => { if (!cond) errors.push(msg); };
const read = (p) => readFileSync(new URL(`../dist/${p}`, import.meta.url), 'utf8');
const strict = process.env.SITE_STRICT === '1';

const pages = {
  'es/index.html': 'es',
  'en/index.html': 'en',
  'es/privacidad/index.html': 'es',
  'en/privacy/index.html': 'en',
};

for (const f of ['404.html', 'index.html', 'robots.txt', 'sitemap-index.xml', 'og.png', 'favicon.svg']) {
  check(existsSync(new URL(`../dist/${f}`, import.meta.url)), `falta dist/${f}`);
}

for (const [file, lang] of Object.entries(pages)) {
  if (!existsSync(new URL(`../dist/${file}`, import.meta.url))) { errors.push(`falta dist/${file}`); continue; }
  const html = read(file);
  check(html.includes(`<html lang="${lang}"`), `${file}: lang distinto de ${lang}`);
  check((html.match(/<h1[\s>]/g) ?? []).length === 1, `${file}: debe tener exactamente un h1`);
  check(/<title>[^<]+<\/title>/.test(html), `${file}: sin title`);
  check(/<meta name="description" content="[^"]+"/.test(html), `${file}: sin meta description`);
  check(/<link rel="canonical" href="https?:\/\//.test(html), `${file}: sin canonical absoluto`);
  check(!/\{\{|undefined|\[object Object\]/.test(html), `${file}: texto roto o placeholder`);
  if (strict) check(!html.includes('example.com'), `${file}: contiene example.com`);
}

const home = read('es/index.html');
for (const id of ['ai', 'services', 'process', 'budget', 'faq', 'contact']) {
  check(home.includes(`id="${id}"`), `es/index.html: falta la sección #${id}`);
}
check(/href="mailto:[^"]+"/.test(home), 'es/index.html: sin enlace mailto');

// Logos del carrusel: 8 <img> a /logos/ en la copia visible (la copia duplicada los repite) y cada archivo en dist/
const logoSrcs = [...home.matchAll(/<img[^>]*src="(\/logos\/[^"]+)"/g)].map((m) => m[1]);
const uniqueLogos = [...new Set(logoSrcs)];
check(uniqueLogos.length === 8, `es/index.html: se esperaban 8 logos distintos, hay ${uniqueLogos.length}`);
check(logoSrcs.length === 16, `es/index.html: se esperaban 8 <img> de logos por copia del carrusel (16), hay ${logoSrcs.length}`);
for (const src of uniqueLogos) check(existsSync(new URL(`../dist${src}`, import.meta.url)), `falta dist${src}`);

// Timeline de contratacion: 8 items por idioma y sin el texto de los pasos viejos
for (const [file, old] of [['es/index.html', 'Lanzar y acompañar'], ['en/index.html', 'Launch and support']]) {
  const h = read(file);
  check((h.match(/data-timeline-item/g) ?? []).length === 8, `${file}: el timeline debe tener 8 items`);
  check(!h.includes(old), `${file}: sigue el paso viejo "${old}"`);
}

// 404: sin canonical, hreflang ni JSON-LD, y con noindex
const nf = read('404.html');
check(!/rel="canonical"/.test(nf), '404.html: no debe tener canonical');
check(!/hreflang=/.test(nf), '404.html: no debe tener hreflang');
check(!/application\/ld\+json/.test(nf), '404.html: no debe tener JSON-LD');
check(/<meta name="robots" content="noindex"/.test(nf), '404.html: falta noindex');

// x-default apunta a la version es de la misma pagina
const xd = (html) => html.match(/hreflang="x-default" href="([^"]+)"/)?.[1] ?? '';
check(new URL(xd(read('en/privacy/index.html')) || 'http://x/').pathname === '/es/privacidad/', 'en/privacy: x-default debe apuntar a /es/privacidad/');
check(new URL(xd(read('en/index.html')) || 'http://x/').pathname === '/es/', 'en/index.html: x-default debe apuntar a /es/');

// JSON-LD solo en el home
for (const [file] of Object.entries(pages)) {
  const has = /application\/ld\+json/.test(read(file));
  check(file.endsWith('privacidad/index.html') || file.endsWith('privacy/index.html') ? !has : has, `${file}: JSON-LD ${has ? 'no esperado' : 'faltante'}`);
}
// LinkedIn: misma URL en el botón y en sameAs de ambos idiomas, y sin rastro de la vieja
for (const f of ['es/index.html', 'en/index.html']) {
  const html = read(f);
  check(html.includes('"sameAs":["https://www.linkedin.com/in/nahuroldan/"]'), `${f}: sameAs debe usar la URL de LinkedIn vigente`);
  check(html.includes('href="https://www.linkedin.com/in/nahuroldan/"'), `${f}: falta el enlace a LinkedIn`);
  check(!html.includes('nahuel-roldan-1b2220121'), `${f}: quedó la URL vieja de LinkedIn`);
}
check(read('robots.txt').includes('Sitemap:'), 'robots.txt sin Sitemap');

if (errors.length) {
  console.error('Smoke test FALLÓ:\n- ' + errors.join('\n- '));
  process.exit(1);
}
console.log(`Smoke test OK (${Object.keys(pages).length} páginas revisadas)`);
