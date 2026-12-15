import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { galleryCaptions } from '../src/data/gallery-captions.js';
import { captionToEnglish } from '../src/lib/captions-en.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');

test('Il matrimonio and The Marriage are the same template in two languages', () => {
  assert(read('src/pages/spettacoli/matrimonio/index.astro').includes('<Matrimonio locale="it" />'));
  assert(read('src/pages/spettacoli/en/the-marriage/index.astro').includes('<Matrimonio locale="en" />'));
  // Il vecchio modello non deve generare una seconda volta la pagina inglese.
  assert(read('src/pages/spettacoli/[...slug].astro').includes("'en/the-marriage'"));
});
test('Macbett is the same template in two languages', () => {
  assert(read('src/pages/spettacoli/macbett/index.astro').includes('<Macbett locale="it" />'));
  assert(read('src/pages/spettacoli/en/macbett-ionesco/index.astro').includes('<Macbett locale="en" />'));
  assert(read('src/pages/spettacoli/[...slug].astro').includes("'en/macbett-ionesco'"));
});
test('English captions keep the names and leave no Italian role behind', () => {
  const studium = [...read('src/data/matrimonio-albums.ts').matchAll(/: '(.+)',$/gm)].map((m) => m[1]);
  assert.equal(studium.length, 13);
  const macbett = [...read('src/data/macbett-albums.ts').matchAll(/: '(.+)',$/gm)].map((m) => m[1]);
  assert(macbett.length > 30);
  const english = [...Object.values(galleryCaptions.matrimonio), ...studium, ...Object.values(galleryCaptions.macbett), ...macbett].map(captionToEnglish);
  for (const caption of english) assert.doesNotMatch(caption, /Fotografi|Davanti|spalle|ubriac|polizia|\b(dama|lacchè|dignitari[oa]|cancelliere|Padre|Madre|Soldato|Venditore|Ufficiale|Vescovo|maggio|e)\b/i, caption);
  assert.equal(captionToEnglish('Pablo Comune (Padre), Viola Cicoria (lacchè). Fotografia: Alessio Dell’Anna'), 'Pablo Comune (Father), Viola Cicoria (lackey). Photo: Alessio Dell’Anna');
});
