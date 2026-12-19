// Contrôle la présentation : fichiers obligatoires, liens internes, mêmes rubriques dans les trois langues.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const erreurs = [];
const langues = ['README.md', 'README.en.md', 'README.ar.md'];
const pages = [...langues, 'SECURITY.md', 'CONTRIBUTING.md', 'HISTORIQUE.md'];
for (const f of [...pages, 'LICENSE']) if (!existsSync(f)) erreurs.push(`${f} manque`);

const nombres = {};
for (const f of pages.filter(existsSync)) {
  const t = readFileSync(f, 'utf8');
  nombres[f] = (t.match(/^## /gm) || []).length;
  for (const [, a, b] of t.matchAll(/\]\(([^)\s]+)\)|(?:src|href)="([^"]+)"/g)) {
    const cible = (a || b).split('#')[0];
    if (!cible || /^[a-z]+:/i.test(cible)) continue;
    if (!existsSync(join(dirname(f), decodeURIComponent(cible)))) erreurs.push(`${f} : lien cassé vers ${cible}`);
  }
}
if (new Set(langues.map((f) => nombres[f])).size > 1) {
  erreurs.push(`Rubriques différentes : ${langues.map((f) => `${f} ${nombres[f]}`).join(', ')}`);
}
if (erreurs.length) { console.error(erreurs.join('\n')); process.exit(1); }
console.log('Présentation conforme');
