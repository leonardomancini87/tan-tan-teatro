/**
 * Archivio "Rappresentazioni passate".
 * L'elenco storico resta scritto a mano in appuntamenti.md / news-en.md
 * (modificabile da Pages CMS). A questo si aggiungono in automatico gli
 * spettacoli del calendario (Supabase + snapshot) il giorno dopo l'ultima
 * data: stessa regola che li toglie dai "Prossimi appuntamenti".
 * Funzione pura su stringhe: la usano sia il build sia il browser.
 */
import { escapeHTML as e } from '../data/agenda.mjs';

const MONTHS = {
  it: ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};
const pad = (n) => String(n).padStart(2, '0');

/** "26/09/2026", "05-06/09/2026", "10–11/01/2026" -> "2026-09-26" (primo giorno). */
export function rowDateKey(text) {
  const m = String(text ?? '').match(/(\d{1,2})(?:\s*[-–—]\s*\d{1,2})?\/(\d{1,2})\/(\d{4})/);
  return m ? `${m[3]}-${pad(m[2])}-${pad(m[1])}` : null;
}
const plain = (html) => String(html).replace(/<[^>]+>/g, ' ').toLocaleLowerCase('it');
const showKeyOf = (text) => /macbett/.test(text) ? 'macbett' : /matrimonio|marriage/.test(text) ? 'matrimonio' : '';

function dateText(start, end) {
  const [y1, m1, d1] = start.split('-'), [y2, m2, d2] = end.split('-');
  if (start === end) return `${d1}/${m1}/${y1}`;
  if (y1 === y2 && m1 === m2) return `${d1}–${d2}/${m1}/${y1}`;
  return `${d1}/${m1}/${y1}–${d2}/${m2}/${y2}`;
}
export function renderArchiveRow(event, locale = 'it') {
  const month = MONTHS[locale === 'en' ? 'en' : 'it'][Number(event.start.slice(5, 7)) - 1];
  return `<div class="appointment-row" data-auto-archive="${e(event.id)}">
<div class="appointment-date">
<strong>${e(dateText(event.start, event.end))}</strong>
<span>${e(month)}</span>
</div>
<div class="appointment-content">
<em>${e(event.title)}</em> — ${e(event.venue.replace(/ · /g, ', '))}
</div>
</div>`;
}

const DETAILS_RE = /<details[^>]*>\s*<summary>\s*(\d{4})\s*<\/summary>([\s\S]*?)<\/details>/g;
const ROW_RE = /<div class="appointment-row"[^>]*>[\s\S]*?<div class="appointment-content">[\s\S]*?<\/div>\s*<\/div>/g;

/**
 * pastHTML: archivio scritto a mano (dentro c'è .appointments-accordion).
 * events: spettacoli già conclusi (vedi pastPerformances in agenda.mjs).
 */
export function mergeArchive(pastHTML = '', events = [], locale = 'it') {
  const first = pastHTML.search(/<details[\s>]/), last = pastHTML.lastIndexOf('</details>');
  const years = new Map();
  if (first >= 0 && last > first) {
    for (const [, year, inner] of pastHTML.slice(first, last + 10).matchAll(DETAILS_RE)) {
      const rows = years.get(year) ?? [];
      let previous = `${year}-12-31`;
      for (const [html] of inner.matchAll(ROW_RE)) {
        const strong = html.match(/<strong>([\s\S]*?)<\/strong>/)?.[1] ?? '';
        const content = plain(html.match(/<div class="appointment-content">([\s\S]*)<\/div>\s*<\/div>$/)?.[1] ?? html);
        // Una data illeggibile resta al suo posto.
        const key = rowDateKey(strong) ?? previous;
        previous = key;
        rows.push({ key, html, show: showKeyOf(content), content });
      }
      years.set(year, rows);
    }
  }
  for (const event of events) {
    const year = event.start.slice(0, 4);
    const rows = years.get(year) ?? [];
    const show = showKeyOf(event.title.toLocaleLowerCase('it'));
    const title = event.title.toLocaleLowerCase('it');
    // Già nell'archivio a mano (stessa data, stesso spettacolo)? Non duplicare.
    const known = rows.some((r) => r.key === event.start && (show ? r.show === show : r.content.includes(title)));
    if (!known) rows.push({ key: event.start, html: renderArchiveRow(event, locale) });
    years.set(year, rows);
  }
  if (!years.size) return pastHTML;
  const body = [...years.keys()].sort((a, b) => b.localeCompare(a)).map((year, index) => {
    const rows = years.get(year)
      .map((row, i) => ({ ...row, i }))
      .sort((a, b) => b.key.localeCompare(a.key) || a.i - b.i);
    return `<details${index === 0 ? ' open' : ''}>
<summary>${year}</summary>
<div class="appointments-list appointments-list--compact">
${rows.map((r) => r.html).join('\n')}
</div>
</details>`;
  }).join('\n\n');
  if (first < 0) return `<div class="appointments-accordion">\n${body}\n</div>`;
  return `${pastHTML.slice(0, first)}${body}${pastHTML.slice(last + 10)}`;
}

/**
 * "Precedenti rappresentazioni" nella pagina di uno spettacolo.
 * list: le date scritte in Pages CMS (frontmatter `performances`).
 * events: spettacoli conclusi; si aggiungono quelli di questo spettacolo
 * che non sono già nell'elenco (stessa data).
 */
export function mergeShowPerformances(list = [], events = [], show = '') {
  let previous = '9999-12-31';
  const items = list.map((p, i) => {
    const key = rowDateKey(p.date) ?? previous;
    previous = key;
    return { ...p, key, i };
  });
  for (const event of events) {
    if (!show || event.showKey !== show || items.some((p) => p.key === event.start)) continue;
    const [name, ...rest] = String(event.venue ?? '').split(' · ');
    items.push({ key: event.start, i: items.length, date: dateText(event.start, event.end), name, details: rest.join(', '), auto: event.id });
  }
  return items.sort((a, b) => b.key.localeCompare(a.key) || a.i - b.i);
}
export function renderShowPerformances(items = []) {
  return items.map((p) => {
    const name = String(p.name ?? '').trim(), details = String(p.details ?? '').trim();
    const label = p.url ? `<a href="${e(p.url)}" target="_blank" rel="noopener noreferrer">${e(name)}</a>` : e(name);
    const tail = details ? `${details.startsWith('(') ? ' ' : ', '}${e(details)}` : '';
    return `<div class="show-performance"${p.auto ? ` data-auto-archive="${e(p.auto)}"` : ''}><strong>${e(String(p.date ?? '').trim())}</strong><span>${label}${tail}</span></div>`;
  }).join('');
}
