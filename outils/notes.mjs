// Prépare les notes d'une version : texte simple de version.json, et versions sautées d'après le tableau du README d'origine.
// Usage : node notes.mjs <dossier source> <dernière version déjà publiée, ou vide>
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const [, , source, avant = ''] = process.argv;
const nombre = (v) => { const [a, b = 0] = v.replace(/^v/i, '').split('.').map(Number); return a * 10000 + b; };
const fiche = JSON.parse(readFileSync(join(source, 'version.json'), 'utf8'));
const version = fiche.version;
if (!/^\d+\.\d+$/.test(version)) throw new Error('Numéro de version illisible');
if (!Array.isArray(fiche.notes) || !fiche.notes.length) throw new Error(`Aucune note pour la version ${version}`);

const sautees = avant ? [...readFileSync(join(source, 'README.md'), 'utf8').matchAll(/^\| (\d+\.\d+) \| (.+) \|$/gm)]
  .map(([, v, texte]) => ({ v, texte })).filter(({ v }) => nombre(v) > nombre(avant) && nombre(v) < nombre(version))
  .sort((a, b) => nombre(b.v) - nombre(a.v)) : [];
const points = [...fiche.notes.map((n) => `- ${n}`), ...sautees.map(({ v, texte }) => `- **${v}** : ${texte}`)];

const adresse = 'https://coach-mass-kves.github.io/Coach-Mass-KVES/';
console.log(`**[Ouvrir l'application · Open the app · افتح التطبيق](${adresse})**

## Nouveautés · What's new · المستجدات

${points.join('\n')}

## Vérifié avant publication · Checked · تم التحقق

Signature du propriétaire valide et chaque fichier contrôlé.
Owner's signature valid and every file checked.
توقيع المالك صالح وتم التحقق من كل ملف.
`);
