/**
 * Didascalie delle foto in inglese, ricavate da quelle italiane.
 * I nomi di interpreti e personaggi restano uguali; si traducono ruoli e diciture.
 * Un ruolo nuovo nelle didascalie italiane va aggiunto qui.
 */
const MONTHS = { gennaio: 'January', febbraio: 'February', marzo: 'March', aprile: 'April', maggio: 'May', mai: 'May', giugno: 'June', luglio: 'July', agosto: 'August', settembre: 'September', ottobre: 'October', novembre: 'November', dicembre: 'December' };
const month = (text) => text.replace(new RegExp(`\\b(${Object.keys(MONTHS).join('|')})(?= \\d{4})`, 'g'), (name) => MONTHS[name]);
const TERMS = [
  [/Fotografie:/g, 'Photos:'], [/Fotografia:/g, 'Photo:'], [/Davanti:/g, 'Front:'],
  [/di spalle/g, 'from behind'], [/ubriaco e capo della polizia/g, 'drunkard and chief of police'],
  [/Ubriaco/g, 'Drunkard'], [/Padre/g, 'Father'], [/Madre/g, 'Mother'],
  [/\(dama\)/g, '(lady)'], [/\(lacchè\)/g, '(lackey)'], [/\(dignitari[oa]\)/g, '(dignitary)'], [/\(cancelliere\)/g, '(chancellor)'],
  [/Soldato ferito/g, 'Wounded soldier'], [/Soldato/g, 'Soldier'], [/Venditore di limonate/g, 'Lemonade seller'],
  [/Dama di compagnia/g, 'Lady-in-waiting'], [/Ufficiale/g, 'Officer'], [/Vescovo/g, 'Bishop'], [/ e /g, ' and '],
];
export const captionToEnglish = (caption) => month(TERMS.reduce((text, [italian, english]) => text.replace(italian, english), String(caption ?? '')));
/** Durate, date e note brevi scritte nel CMS: «1 ora e 15 minuti», «21 febbraio 2026», «(da maggio 2026)». */
export const textToEnglish = (text) => month(String(text ?? ''))
  .replace(/\(da /g, '(since ').replace(/\bminuti\b/g, 'minutes').replace(/\bore\b/g, 'hours').replace(/\bora\b/g, 'hour')
  .replace(/\bTorino\b/g, 'Turin').replace(/ e /g, ' and ');
