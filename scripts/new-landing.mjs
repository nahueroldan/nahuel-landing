// Genera una landing nueva a partir de esta plantilla (sin dependencias).
// Uso: node scripts/new-landing.mjs <destino> --name "Cliente" --email a@b.c [--lang es|en|both] [--site-url https://...]
//      [--whatsapp https://wa.me/...] [--linkedin https://www.linkedin.com/...]
// Ver docs/template.md.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const SRC = fileURLToPath(new URL('../', import.meta.url));
const USAGE = `Uso: node scripts/new-landing.mjs <destino> --name "Cliente" --email a@b.c [--lang es|en|both] [--site-url https://...]
Opcionales: --whatsapp https://wa.me/<numero>  --linkedin https://www.linkedin.com/...`;

function fail(msg) {
  console.error(`Error: ${msg}\n\n${USAGE}`);
  process.exit(1);
}

// --- argumentos ---
const argv = process.argv.slice(2);
const flags = {};
const positional = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '-h' || a === '--help') { console.log(USAGE); process.exit(0); }
  if (a.startsWith('--')) {
    const key = a.slice(2);
    const val = argv[i + 1];
    if (!['name', 'email', 'lang', 'site-url', 'whatsapp', 'linkedin'].includes(key)) fail(`opción desconocida: ${a}`);
    if (val === undefined || val.startsWith('--')) fail(`falta el valor de ${a}`);
    flags[key] = val;
    i++;
  } else positional.push(a);
}
if (positional.length !== 1) fail(positional.length === 0 ? 'falta el directorio de destino' : `sobran argumentos: ${positional.slice(1).join(' ')}`);
const name = flags.name?.trim();
const email = flags.email?.trim();
if (!name) fail('falta --name');
if (!email) fail('falta --email');
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(`--email no es un email válido: ${email}`);
const lang = flags.lang ?? 'both';
if (!['es', 'en', 'both'].includes(lang)) fail(`--lang debe ser es, en o both (recibido: ${lang})`);
const httpsOnly = (opt) => {
  const v = flags[opt];
  if (v === undefined) return undefined;
  let u;
  try { u = new URL(v); } catch { fail(`--${opt} no es una URL válida: ${v}`); }
  if (u.protocol !== 'https:') fail(`--${opt} debe ser https: ${v}`);
  return v;
};
const siteUrl = httpsOnly('site-url');
const whatsapp = httpsOnly('whatsapp') ?? 'https://wa.me/5490000000000';
const linkedin = httpsOnly('linkedin') ?? 'https://www.linkedin.com/company/editar-linkedin/';

const slug = name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
if (!slug) fail(`no se pudo derivar un slug de --name "${name}"`);

const dest = resolve(positional[0]);
if (dest === resolve(SRC) || dest.startsWith(resolve(SRC) + '/')) fail('el destino no puede estar dentro de la plantilla');
if (existsSync(dest) && readdirSync(dest).length > 0) fail(`el destino ya existe y no está vacío: ${dest}`);

// --- copia ---
const EXCLUDE_TOP = new Set(['.git', 'node_modules', 'dist', '.astro', '.vercel']);
mkdirSync(dest, { recursive: true });
cpSync(SRC, dest, {
  recursive: true,
  filter: (src) => {
    const rel = src.slice(SRC.length).replace(/\/$/, '');
    if (!rel) return true;
    const top = rel.split('/')[0];
    if (EXCLUDE_TOP.has(top)) return false;
    if (top.startsWith('.env') && !rel.includes('/')) return false;
    return basename(rel) !== '.DS_Store';
  },
});
const at = (...p) => join(dest, ...p);
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const writeJson = (p, d) => writeFileSync(p, JSON.stringify(d, null, 2) + '\n');

// --- package.json y lockfile ---
const pkg = readJson(at('package.json'));
pkg.name = slug;
delete pkg.scripts.new;
writeJson(at('package.json'), pkg);
if (existsSync(at('package-lock.json'))) {
  const lock = readJson(at('package-lock.json'));
  lock.name = slug;
  if (lock.packages?.['']) lock.packages[''].name = slug;
  writeJson(at('package-lock.json'), lock);
}

// --- contenido es/en ---
const OLD_NAME = /Nahuel Roldan/g;
const MARK = {
  es: { edit: '[Editar] ', other: '[Traducir] ' },
  en: { edit: '[Edit] ', other: '[Translate] ' },
};
// Claves cuyo texto es copy de ejemplo a reescribir; el resto (etiquetas, nav, a11y) se deja tal cual
const PREFIX_KEYS = new Set(['intro', 'text', 'subtitle', 'a', 'description']);
const PREFIX_PATHS = new Set(['meta.title', 'meta.ogAlt', 'hero.title', 'hero.proof', 'hero.eyebrow', 'tagline']);

function transform(node, prefix, path = '') {
  if (typeof node === 'string') return node.replace(OLD_NAME, name);
  if (Array.isArray(node)) return node.map((v) => transform(v, prefix, path));
  if (node && typeof node === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(node)) {
      const p = path ? `${path}.${k}` : k;
      let nv = transform(v, prefix, p);
      if (typeof nv === 'string' && (PREFIX_KEYS.has(k) || PREFIX_PATHS.has(p)) && !nv.startsWith(prefix)) nv = prefix + nv;
      out[k] = nv;
    }
    return out;
  }
  return node;
}

for (const l of ['es', 'en']) {
  const file = at('src', 'content', 'site', `${l}.json`);
  const selected = lang === 'both' || lang === l;
  const d = transform(readJson(file), selected ? MARK[l].edit : MARK[l].other);
  d.brand = {
    name,
    jobTitle: `${MARK[l].edit}${l === 'es' ? 'Cargo o rol' : 'Job title'}`,
    knowsAbout: [1, 2, 3].map((n) => `${MARK[l].edit}${l === 'es' ? 'Especialidad' : 'Topic'} ${n}`),
    themeColor: d.brand.themeColor,
    copyrightHolder: name,
  };
  d.contact.email = email;
  d.contact.whatsapp = whatsapp;
  d.contact.linkedin = linkedin;
  d.terminal.title = d.terminal.title.replace(/^[^@]+@/, `${slug}@`);
  d.companies.items = [];
  writeJson(file, d);
}

// --- logos y proyectos de ejemplo ---
rmSync(at('public', 'logos'), { recursive: true, force: true });
mkdirSync(at('public', 'logos'), { recursive: true });
writeFileSync(at('public', 'logos', '.gitkeep'), '');
rmSync(at('docs', 'logos.md'), { force: true });
rmSync(at('docs', 'template.md'), { force: true });
if (readdirSync(at('docs')).length === 0) rmSync(at('docs'), { recursive: true });
rmSync(at('scripts', 'new-landing.mjs'), { force: true });

const projDir = at('src', 'content', 'projects');
rmSync(projDir, { recursive: true, force: true });
mkdirSync(projDir, { recursive: true });
const example = {
  es: { title: '[Editar] Proyecto de ejemplo', summary: '[Editar] Describí en una o dos frases qué problema resolvió el proyecto y qué lograste.' },
  en: { title: '[Edit] Example project', summary: '[Edit] Describe in one or two sentences what problem the project solved and what you achieved.' },
};
for (const l of ['es', 'en']) {
  writeFileSync(
    join(projDir, `ejemplo-${l}.md`),
    `---\nlang: ${l}\norder: 1\ntitle: ${JSON.stringify(example[l].title)}\nsummary: ${JSON.stringify(example[l].summary)}\nstack: [Astro, TypeScript]\n---\n`,
  );
}

// --- README sin menciones personales ---
let readme = readFileSync(at('README.md'), 'utf8');
readme = readme
  .replace(/<!-- template:start -->[\s\S]*?<!-- template:end -->\n*/g, '')
  .replace(/^# .*$/m, `# ${slug}`)
  .replace(/^Landing bilingüe \(es\/en\) de .*$/m, `Landing bilingüe (es/en) de ${name}. Sitio estático, sin cookies ni analítica.`)
  .replace(/^Los logos de empresas.*\n\n?/m, '')
  .replace(/\| `npm run new`.*\n/, '')
  .replace(/https:\/\/nahuel\.dev/g, siteUrl ?? 'https://tu-dominio.com');
writeFileSync(at('README.md'), readme);

// --- git ---
const git = (...a) => spawnSync('git', a, { cwd: dest, encoding: 'utf8' });
if (git('init', '-q', '-b', 'main').status !== 0) fail('git init falló');
git('add', '-A');
const commit = git('commit', '-q', '-m', `chore: landing inicial de ${name} desde la plantilla`);
if (commit.status !== 0) console.warn('Aviso: no se pudo crear el commit inicial (¿falta user.name/user.email?). Los archivos quedaron en stage.');

console.log(`Landing generada en ${dest}
  nombre: ${name}  slug: ${slug}  email: ${email}  idioma: ${lang}${siteUrl ? `  site: ${siteUrl}` : ''}

Siguientes pasos:
  cd ${dest}
  npm install
  # editar src/content/site/es.json y en.json (buscá "${MARK.es.edit.trim()}", "${MARK.en.edit.trim()}" y "${MARK.es.other.trim()}")
  npm run dev
Ver docs/template.md del repo plantilla para el flujo completo y el checklist de entrega.`);
