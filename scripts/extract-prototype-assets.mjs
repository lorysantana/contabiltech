// Extrai fontes e logos do protótipo "ERM Gestor" (bundle HTML exportado do Claude Design).
// Uso: node scripts/extract-prototype-assets.mjs <caminho do HTML do bundle>
// Só lê os dados do bundle (manifesto em base64/gzip e template); nada do bundle é executado.
// Gera apps/web/src/assets/fonts/*.woff2, apps/web/src/assets/brand/*.svg e apps/web/src/styles/fonts.css.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';

const input = process.argv[2];
if (!input) {
  console.error('Uso: node scripts/extract-prototype-assets.mjs <bundle.html>');
  process.exit(1);
}

const root = path.resolve(import.meta.dirname, '..');
const web = path.join(root, 'apps', 'web', 'src');
const html = readFileSync(input, 'utf8');

function block(type) {
  const open = `<script type="__bundler/${type}">`;
  const start = html.indexOf(open);
  if (start < 0) throw new Error(`Bloco ${type} não encontrado`);
  const from = start + open.length;
  return html.slice(from, html.indexOf('</script>', from));
}

const manifest = JSON.parse(block('manifest'));
const template = JSON.parse(block('template'));

function bytes(uuid) {
  const entry = manifest[uuid];
  if (!entry) throw new Error(`Asset ${uuid} ausente do manifesto`);
  const raw = Buffer.from(entry.data, 'base64');
  return entry.compressed ? gunzipSync(raw) : raw;
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// Fontes: cada @font-face do template (com o comentário de subset que o precede).
const fontsDir = path.join(web, 'assets', 'fonts');
mkdirSync(fontsDir, { recursive: true });
const faceRe = /(?:\/\*\s*([\w-]+)\s*\*\/\s*)?@font-face\s*\{([^}]*)\}/g;
const css = ['/* Fontes exatas do protótipo ERM Gestor (Google Fonts, self-hosted). Gerado por scripts/extract-prototype-assets.mjs; não editar à mão. */'];
let count = 0;
for (const m of template.matchAll(faceRe)) {
  const subset = m[1] ?? 'all';
  const body = m[2];
  const family = /font-family:\s*'([^']+)'/.exec(body)[1];
  const weight = /font-weight:\s*(\d+)/.exec(body)[1];
  const uuid = /url\("([0-9a-f-]{36})"\)/.exec(body)[1];
  const file = family.startsWith('Material Symbols') ? `${slug(family)}-${weight}.woff2` : `${slug(family)}-${weight}-${subset}.woff2`;
  writeFileSync(path.join(fontsDir, file), bytes(uuid));
  const rule = body.replace(/url\("[0-9a-f-]{36}"\)/, `url("../assets/fonts/${file}")`).trim();
  css.push(`/* ${subset} */\n@font-face {\n  ${rule.split('\n').map((l) => l.trim()).filter(Boolean).join('\n  ')}\n}`);
  count++;
}
writeFileSync(path.join(web, 'styles', 'fonts.css'), `${css.join('\n')}\n`);

// Logos: o grande (login) e o compacto (sidebar), na ordem em que aparecem no template.
const brandDir = path.join(web, 'assets', 'brand');
mkdirSync(brandDir, { recursive: true });
const svgs = [...template.matchAll(/<img src="([0-9a-f-]{36})"/g)].map((m) => m[1]);
const names = ['erm-logo.svg', 'erm-mark.svg'];
svgs.slice(0, 2).forEach((uuid, i) => writeFileSync(path.join(brandDir, names[i]), bytes(uuid)));

console.log(`${count} fontes e ${Math.min(svgs.length, 2)} logos extraídos.`);
