// Compare le site en ligne avec la liste signée. Échoue si un seul fichier diffère.
// Usage : node controle-site.mjs <adresse du site> <SIGNATURE-KVES.txt attendu>
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const [, , site, attendu] = process.argv;
const liste = readFileSync(attendu, 'utf8');
const fichiers = [...liste.matchAll(/^([0-9a-f]{64}) {2}(\S+)$/gm)].map(([, h, f]) => ({ h, f }));
if (!fichiers.length) throw new Error('Liste signée vide');
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const lire = async (f) => {
  const r = await fetch(`${site}${f}?controle=${Date.now()}`, { cache: 'no-store' });
  if (!r.ok) throw new Error(`${f} : réponse ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
};

let ecarts = [];
for (let essai = 1; essai <= 8; essai++) {
  ecarts = [];
  try {
    if ((await lire('SIGNATURE-KVES.txt')).toString('utf8') !== liste) ecarts.push('SIGNATURE-KVES.txt');
  } catch (e) { ecarts.push(e.message); }
  for (const { h, f } of ecarts.length ? [] : fichiers) {
    try {
      if (createHash('sha256').update(await lire(f)).digest('hex') !== h) ecarts.push(f);
    } catch (e) { ecarts.push(e.message); }
  }
  if (!ecarts.length) { console.log(`${fichiers.length} fichiers conformes`); process.exit(0); }
  console.log(`Essai ${essai} : ${ecarts.length} écart(s)`);
  if (essai < 8) await pause(30000);
}
console.error(`Écarts : ${ecarts.join(', ')}`);
process.exit(1);
