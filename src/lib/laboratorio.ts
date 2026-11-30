import { getCollection } from 'astro:content';

// Quando la cartella resta vuota Astro ripropone le pagine dalla cache della
// build precedente: si tengono solo le edizioni il cui file esiste davvero.
const files = new Set(
  Object.keys(import.meta.glob('../content/laboratorio/*.md')).map((path) => path.split('/').pop()),
);

/** Tutte le edizioni, dalla più recente. */
export async function getLabEditions() {
  const editions = (await getCollection('laboratorio')).filter(({ id }) => files.has(id));
  return editions.sort((a, b) =>
    (b.data.startDate || b.slug).localeCompare(a.data.startDate || a.slug));
}

const format = (iso: string, options: Intl.DateTimeFormatOptions) => {
  const date = new Date(`${iso}T12:00:00Z`);
  if (!iso || Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('it-IT', { timeZone: 'UTC', ...options }).format(date);
};

/** "Venerdì 2 ottobre 2026" */
export function longDate(iso: string) {
  const text = format(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Inizio e fine del periodo; l'anno iniziale compare solo se è diverso da quello finale. */
export function period(start: string, end: string) {
  const full: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };
  const sameYear = Boolean(end) && start.slice(0, 4) === end.slice(0, 4);
  return {
    from: format(start, sameYear ? { day: 'numeric', month: 'long' } : full),
    to: format(end, full),
  };
}
