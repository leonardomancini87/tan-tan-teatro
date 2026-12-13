/**
 * Public calendar, shared by the homepage and the Appointments page.
 * Editorial events live here. Performances still come from the existing
 * read-only Supabase public_appointments view; the snapshot below is used
 * ONLY when that view is unavailable. No private credentials belong here.
 */
export const SOURCES = Object.freeze({
  unight: 'https://unightproject.eu/it/unight-events',
  unightProgramme: 'https://unightproject.eu/it/eventi/la-notte-europea-delle-ricercatrici-e-dei-ricercatori-2026',
  etica: 'https://www.unito.it/territorio-e-societa/condivisione-e-partecipazione/progetti-di-public-engagement-di-ateneo-45',
});

export const UNIGHT = Object.freeze({
  id: 'unight-2026',
  start: '2026-09-25', end: '2026-09-26',
  friday: { start: '2026-09-25T22:00:00+02:00', end: '2026-09-26T00:00:00+02:00',
    time: '22:00\u201324:00', venue: 'Parco del Valentino',
    detail: 'Stand istituzionali \u00b7 Stand 1', address: 'Viale Mattioli, 39 \u00b7 Torino' },
  saturday: { start: '2026-09-26T16:30:00+02:00', end: '2026-09-26T17:30:00+02:00',
    time: '16:30\u201317:30', venue: 'Castello del Valentino', detail: 'Salone d\u2019Onore' },
  // Organiser-provided time retained. Official programme currently says 22:15.
  // See NOTE-HOMEPAGE.md before publication; do not silently change the time.
});
export const LAB = Object.freeze({
  id: 'laboratorio-autunno-2026', start: '2026-10-02', end: '2026-12-16',
  deadline: '2026-09-25',
  registration: { it: '/iscrizioni/?slug=lab-training', en: '/en/iscrizioni/?slug=lab-training' },
});

export const BIBLIOTECA_20 = Object.freeze({
  id: 'biblioteca-scienze-letterarie-20-anni', start: '2026-10-28', end: '2026-10-28',
  time: '11:00\u201313:00', startsAt: '2026-10-28T11:00:00+01:00',
  // Hands and script only: no performer is recognisable.
  image: '/img/letture-biblioteca.jpg', imageWidth: 1300, imageHeight: 867, imagePosition: '62% 50%',
  url: 'https://www.bibliosum.unito.it/it/biblioteche-e-mediateca/biblioteca-di-scienze-letterarie-e-filologiche-del-dipartimento-di-studi',
  address: 'Via Eusebio Bava 31, 10124 Torino',
});

// Indirizzi dei teatri, mostrati sotto il nome del luogo negli appuntamenti
// e nella pagina di prenotazione. Il nome viene cercato nel luogo della data.
export const VENUE_ADDRESSES = Object.freeze([
  { match: /dravelli/i, address: 'Via Praciosa 11, 10024 Moncalieri (TO)' },
  { match: /franca rame/i, address: 'Via Gorizia 51, 10040 Rivalta di Torino (TO)' },
]);
export function venueAddress(venue) {
  const text = String(venue ?? '');
  return VENUE_ADDRESSES.find((v) => v.match.test(text))?.address ?? '';
}

// Source: upcoming dates already present in the uploaded site (news-en.md).
// This is a resilience snapshot, NOT a second live calendar to maintain.
export const PERFORMANCE_SNAPSHOT = [
  { id: 'snapshot-macbett-dravelli', title: 'Macbett', venue: 'Teatro Dravelli', city: 'Torino', starts_on: '2026-11-14', ends_on: null, is_published: true },
  { id: 'snapshot-macbett-rivalta', title: 'Macbett', venue: 'Auditorium \u201cFranca Rame\u201d', city: 'Rivalta di Torino', starts_on: '2026-12-12', ends_on: null, is_published: true },
  { id: 'snapshot-matrimonio-dravelli', title: 'Il matrimonio', venue: 'Teatro Dravelli', city: 'Torino', starts_on: '2027-01-30', ends_on: null, starts_at_time: '21:00:00', is_published: true },
  { id: 'snapshot-matrimonio-ptc', title: 'Il matrimonio', venue: 'Piccolo Teatro Comico', city: 'Torino', starts_on: '2027-02-12', ends_on: '2027-02-13', starts_at_time: '21:00:00', is_published: true },
];

export const LAB_OCCURRENCES_2026 = [
  '2026-10-02',
  '2026-10-07',
  '2026-10-14',
  '2026-10-21',
  '2026-10-28',
  '2026-11-11',
  '2026-11-18',
  '2026-12-04',
  '2026-12-09',
  '2026-12-16',
];

function nextLabOccurrence(today) {
  return LAB_OCCURRENCES_2026.find((day) => day >= today) ?? null;
}

export const UI = {
  it: { upcoming: 'Prossimi appuntamenti', all: 'Tutti gli appuntamenti', programme: 'Scopri il programma',
    lab: 'Scopri il laboratorio', signup: 'Iscriviti al laboratorio', show: 'Dettagli dello spettacolo',
    book: 'Prenota',
    event: 'Dettagli dell\u2019appuntamento', ongoing: 'In corso', empty: 'I prossimi appuntamenti saranno pubblicati qui.',
    emptyLink: 'Resta in contatto', monthYear: 'it-IT', kind: { research: 'Ricerca \u00b7 Public engagement', lab: 'Laboratorio', show: 'Spettacolo', other: 'Appuntamento' },
    status: 'Calendario in aggiornamento. Per le repliche, verifica le date con noi.', statusLink: 'Contattaci',
    showDates: 'Prossime date', showEmpty: 'Al momento non ci sono repliche in programma.', bookingSoon: 'Prenotazioni in apertura' },
  en: { upcoming: 'Upcoming events', all: 'All events', programme: 'Explore the programme',
    lab: 'Explore the laboratory', signup: 'Join the laboratory', show: 'Performance details',
    book: 'Book',
    event: 'Event details', ongoing: 'In progress', empty: 'Our next events will be published here.',
    emptyLink: 'Stay in touch', monthYear: 'en-GB', kind: { research: 'Research \u00b7 Public engagement', lab: 'Laboratory', show: 'Performance', other: 'Event' },
    status: 'Calendar being updated. Please check performance dates with us.', statusLink: 'Contact us',
    showDates: 'Upcoming dates', showEmpty: 'No performances are scheduled at the moment.', bookingSoon: 'Booking opens soon' },
};

export const routes = (locale = 'it') => locale === 'en'
  ? { home: '/en/', about: '/en/about', shows: '/en/performances', lab: '/en/laboratory', agenda: '/en/news',
      accessibility: '/en/accessibility', contacts: '/en/contact', unight: '/en/news/unight-2026/', macbett: '/spettacoli/en/macbett-ionesco', marriage: '/spettacoli/en/the-marriage' }
  : { home: '/', about: '/bio', shows: '/spettacoli', lab: '/laboratorio', agenda: '/appuntamenti',
      accessibility: '/accessibilita', contacts: '/contatti', unight: '/appuntamenti/unight-2026/', macbett: '/spettacoli/macbett', marriage: '/spettacoli/matrimonio' };

export function romeToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const part = (type) => parts.find((p) => p.type === type)?.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}
export function validDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
export function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
const safeText = (value) => typeof value === 'string' ? value.trim().slice(0, 500) : '';
export function dateLabel(start, end, locale = 'it') {
  const formatter = new Intl.DateTimeFormat(UI[locale].monthYear, { month: 'short', timeZone: 'Europe/Rome' });
  const month = (value) => formatter.format(new Date(`${value}T12:00:00Z`)).replace(/\.$/, '').toUpperCase();
  const long = new Intl.DateTimeFormat(UI[locale].monthYear, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Rome' });
  const a = start.slice(8), b = end.slice(8);
  if (start === end) return { day: a, month: month(start), year: start.slice(0, 4), long: long.format(new Date(`${start}T12:00:00Z`)) };
  if (start.slice(0, 7) === end.slice(0, 7)) return { day: `${a}\u2013${b}`, month: month(start), year: start.slice(0, 4), long: `${long.format(new Date(`${start}T12:00:00Z`))} \u2013 ${long.format(new Date(`${end}T12:00:00Z`))}` };
  return { day: a, month: month(start), year: start.slice(0, 4), until: `${locale === 'it' ? 'fino al' : 'until'} ${b} ${month(end)}${end.slice(0, 4) !== start.slice(0, 4) ? ` ${end.slice(0, 4)}` : ''}`, long: `${long.format(new Date(`${start}T12:00:00Z`))} \u2013 ${long.format(new Date(`${end}T12:00:00Z`))}` };
}

export function editorialEvents(locale = 'it', today = romeToday()) {
  const it = locale === 'it', r = routes(locale), t = UI[locale];
  const open = today <= LAB.deadline;
  return [
    { id: UNIGHT.id, start: UNIGHT.start, end: UNIGHT.end, kind: 'research',
      title: 'Tan Tan Teatro a UNIGHT 2026',
      subtitle: it ? 'Teatro, ricerca e accessibilit\u00e0' : 'Theatre, research and accessibility',
      venue: it ? 'Parco del Valentino \u00b7 Torino' : 'Parco del Valentino \u00b7 Turin',
      image: '/img/macbett/macbett-03.jpg', imagePosition: '50% 52%', mobileImagePosition: '50% 58%',
      imageAlt: it ? 'Macbett con sopratitoli in scena' : 'Macbett with projected surtitles',
      href: r.unight, label: t.programme,
      detail: it ? 'Due incontri, un unico programma' : 'Two events, one programme' },
    { id: LAB.id, start: nextLabOccurrence(today) ?? LAB.end, end: nextLabOccurrence(today) ?? LAB.end, kind: 'lab',
      title: it ? 'Laboratorio. Training e movimento' : 'Laboratory. Training and movement',
      subtitle: it ? 'Nuova edizione settembre\u2013dicembre 2026' : 'New edition September\u2013December 2026',
      venue: it ? 'Palazzo Nuovo · Torino' : 'Turin', image: '/img/lab01.jpeg', imagePosition: '52% 54%', mobileImagePosition: '52% 56%',
      imageAlt: it ? 'Esercizi di movimento al laboratorio Tan Tan Teatro' : 'Movement training at the Tan Tan Teatro laboratory',
      href: open ? LAB.registration[locale] : r.lab, label: open ? t.signup : t.lab,
      detail: open ? (it ? 'Iscrizioni entro il 25 settembre' : 'Apply by 25 September') : '',
      registrationOpen: open, secondaryHref: r.lab },
  ].map((e) => ({ ...e, title: !it && e.id === UNIGHT.id ? 'Tan Tan Teatro at UNIGHT 2026' : e.title }));
}
/** One-off public appointments: shown in the upcoming lists only, not in "Eventi e progetti". */
export function oneOffEvents(locale = 'it') {
  const it = locale === 'it';
  return [
    { id: BIBLIOTECA_20.id, start: BIBLIOTECA_20.start, end: BIBLIOTECA_20.end, kind: 'other',
      title: it ? 'Letture per i vent\u2019anni della Biblioteca di Scienze letterarie e filologiche'
        : 'Readings for the 20th anniversary of the Library of Literary and Philological Studies',
      subtitle: it ? 'Universit\u00e0 degli Studi di Torino' : 'University of Turin',
      venue: it ? 'Biblioteca di Scienze letterarie e filologiche \u00b7 Torino' : 'Library of Literary and Philological Studies \u00b7 Turin',
      address: BIBLIOTECA_20.address,
      image: BIBLIOTECA_20.image, imagePosition: BIBLIOTECA_20.imagePosition, mobileImagePosition: BIBLIOTECA_20.imagePosition,
      imageAlt: it ? 'Mani che sfogliano un copione' : 'Hands leafing through a script',
      href: locale === 'en' ? '/en/news/library-20-years/' : '/appuntamenti/biblioteca-20-anni/',
      label: UI[locale].event,
      detail: BIBLIOTECA_20.time },
  ];
}
export function normalizePerformances(rows, locale = 'it') {
  if (!Array.isArray(rows)) throw new TypeError('Invalid calendar response');
  const r = routes(locale), it = locale === 'it';
  return rows.flatMap((row, index) => {
    if (!row || typeof row !== 'object' || row.is_published === false || !validDay(row.starts_on)) return [];
    const title = safeText(row.title);
    if (!title) return [];
    const key = title.toLocaleLowerCase('it');
    const macbett = key.includes('macbett'), marriage = key.includes('matrimonio') || key.includes('marriage');
    const macbettPhoto = macbett ? {
      '2026-11-14': { src: '/img/home/macbett-tre.webp', position: '50% 46%' },
      '2026-12-12': { src: '/img/home/macbett-giustizia.webp', position: '58% 46%' },
    }[row.starts_on] : null;
    const venue = [safeText(row.venue), safeText(row.city)].filter(Boolean).join(' \u00b7 ');
    const time = typeof row.starts_at_time === 'string' && /^\d{2}:\d{2}(:\d{2})?$/.test(row.starts_at_time) ? row.starts_at_time.slice(0, 5) : '';
    const sourceKey = safeText(String(row.source_key ?? row.id ?? index));
    const rawBookingUrl = safeText(row.booking_url);
    const bookingHost = (() => { try { return new URL(rawBookingUrl).host.toLowerCase(); } catch { return ''; } })();
    const hasExternalBooking = rawBookingUrl && !(bookingHost === 'app.tantanteatro.it' && new URL(rawBookingUrl).pathname.startsWith('/prenota'));
    const bookingHref = row.booking_enabled === true
      ? hasExternalBooking
        ? rawBookingUrl
        : locale === 'en'
          ? `/en/book/?event=${encodeURIComponent(sourceKey)}`
          : `/prenota/?evento=${encodeURIComponent(sourceKey)}`
      : '';
    return [{ id: `performance-${safeText(String(row.id ?? index))}`, start: row.starts_on,
      end: validDay(row.ends_on) && row.ends_on >= row.starts_on ? row.ends_on : row.starts_on,
      kind: 'show', title: !it && marriage ? 'The Marriage' : title,
      subtitle: macbett ? 'Eug\u00e8ne Ionesco' : marriage ? 'Witold Gombrowicz' : '',
      venue, detail: time, image: macbettPhoto?.src ?? (macbett ? '/img/macbett01.jpg' : marriage ? '/img/matrimonio01.jpg' : '/img/tantanteatro.jpeg'),
      imagePosition: macbettPhoto?.position ?? '50% 46%', mobileImagePosition: macbettPhoto?.position ?? (macbett ? '50% 48%' : marriage ? '50% 50%' : '50% 46%'), imageAlt: title,
      href: macbett ? r.macbett : marriage ? r.marriage : r.contacts,
      showKey: macbett ? 'macbett' : marriage ? 'matrimonio' : '',
      label: macbett || marriage ? UI[locale].show : UI[locale].event,
      bookingHref, bookingLabel: UI[locale].book, bookingClosed: row.booking_enabled === false }];
  });
}
export function upcomingEvents({ locale = 'it', rows = PERFORMANCE_SNAPSHOT, today = romeToday(), limit = 0, show = '' } = {}) {
  const seen = new Set();
  const events = [...editorialEvents(locale, today), ...oneOffEvents(locale), ...normalizePerformances(rows, locale)]
    .filter((e) => e.end >= today)
    // Pagina di uno spettacolo: solo le sue repliche.
    .filter((e) => !show || (e.kind === 'show' && e.showKey === show))
    .sort((a, b) => a.start.localeCompare(b.start) || a.title.localeCompare(b.title))
    .filter((e) => {
      const key = `${e.start}|${e.end}|${e.title.toLowerCase()}|${e.venue.toLowerCase()}`;
      if (seen.has(key)) return false;
      seen.add(key); return true;
    });
  return limit > 0 ? events.slice(0, limit) : events;
}

/**
 * Spettacoli conclusi (ultima data < oggi), per l'archivio "Rappresentazioni passate".
 * Solo spettacoli: laboratori e incontri escono dal calendario e basta.
 * Dati dal vivo + snapshot: una data passata resta in archivio anche se
 * la vista pubblica di Supabase smette di restituirla.
 */
export function pastPerformances({ locale = 'it', rows, today = romeToday() } = {}) {
  const live = Array.isArray(rows) ? normalizePerformances(rows, locale) : [];
  const seen = new Set();
  return [...live, ...normalizePerformances(PERFORMANCE_SNAPSHOT, locale)]
    .filter((e) => e.end < today)
    .filter((e) => {
      const key = `${e.start}|${e.showKey || e.title.toLowerCase()}`;
      if (seen.has(key)) return false;
      seen.add(key); return true;
    });
}
