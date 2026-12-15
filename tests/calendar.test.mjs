import test from 'node:test';
import assert from 'node:assert/strict';
import { UNIGHT, LAB, PERFORMANCE_SNAPSHOT, romeToday, validDay, editorialEvents, normalizePerformances, upcomingEvents, dateLabel, escapeHTML, routes } from '../src/data/agenda.mjs';
import { renderEvents, renderAgenda } from '../src/lib/agenda-render.mjs';
import { renderHome } from '../src/lib/homepage.mjs';
import { renderUnight } from '../src/lib/unight.mjs';
import { extractArchive, renderAppointments } from '../src/lib/appointments.mjs';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const today = '2026-09-22';
const row = (props = {}) => ({ id:'test', title:'Macbett', starts_on:'2026-11-14', ends_on:null, is_published:true, ...props });
test('Initial homepage order: UNIGHT, laboratory, library readings', () => {
  const items=upcomingEvents({today,limit:3});
  assert.deepEqual(items.map(x=>x.start),['2026-09-25','2026-10-02','2026-10-28']);
});
test('Full calendar also includes December and 2027', () => assert.equal(upcomingEvents({today}).length,7));
test('Passed two-day event disappears on 27 September', () => assert(!upcomingEvents({today:'2026-09-27'}).some(x=>x.id===UNIGHT.id)));
test('Two-day event stays visible on its final day', () => assert(upcomingEvents({today:'2026-09-26'}).some(x=>x.id===UNIGHT.id)));
test('Ongoing laboratory remains visible', () => assert(upcomingEvents({today:'2026-11-01'}).some(x=>x.id===LAB.id)));
test('Laboratory leaves the upcoming list after 16 December', () => assert(!upcomingEvents({today:'2026-12-17'}).some(x=>x.id===LAB.id)));
test('Registration is open through 25 September in Rome', () => {
  const lab=editorialEvents('it','2026-09-25')[1]; assert(lab.registrationOpen);assert.equal(lab.href,'/iscrizioni/?slug=lab-training');
});
test('Registration CTA disappears from 26 September', () => {
  const lab=editorialEvents('it','2026-09-26')[1];assert(!lab.registrationOpen);assert.equal(lab.href,'/laboratorio');assert(!lab.detail);
});
test('Rome date rolls over before UTC in summer', () => assert.equal(romeToday(new Date('2026-09-25T22:01:00Z')),'2026-09-26'));
test('Rome date also handles winter time', () => assert.equal(romeToday(new Date('2026-12-15T23:01:00Z')),'2026-12-16'));
test('Impossible dates are not valid', () => {
  assert(!validDay('2026-02-30')); assert(!validDay('garbage')); assert(validDay('2028-02-29'));
});
test('Invalid or unpublished API rows are ignored', () => assert.equal(normalizePerformances([null,{},row({is_published:false}),row({starts_on:'bad'}),row({title:''})]).length,0));
test('Malformed API payload is an error, not an empty live calendar', () => assert.throws(()=>normalizePerformances({error:'bad'})));
test('Valid empty API response removes fallback shows', () => assert.equal(upcomingEvents({today,rows:[]}).filter(x=>x.kind==='show').length,0));
test('Live response replaces snapshot rather than duplicating it', () => {
  const items=upcomingEvents({today,rows:[row()]});assert.equal(items.filter(x=>x.kind==='show').length,1);
});
test('An ongoing multi-day performance stays in the list', () => {
  const items=upcomingEvents({today:'2026-09-22',rows:[row({starts_on:'2026-09-21',ends_on:'2026-09-23'})]}); assert(items.some(x=>x.id==='performance-test'));
});
test('Published duplicate rows are deduplicated', () => {
  const items=upcomingEvents({today,rows:[row(),row({id:'second'})]}); assert.equal(items.filter(x=>x.kind==='show').length,1);
});
test('English labels, show links and registration routes are translated', () => {
  assert.equal(editorialEvents('en',today)[1].href,'/en/iscrizioni/?slug=lab-training');
  const item=normalizePerformances([row({title:'Il matrimonio'})],'en')[0];assert.equal(item.title,'The Marriage');assert.equal(item.href,routes('en').marriage);
  assert(renderHome('en',today).includes('Upcoming events'));
});
test('Date range formatting works across years', () => {
  const d=dateLabel('2026-12-30','2027-01-02','it');assert(d.until.includes('2027'));assert(d.long.includes('2026'));
});
test('Remote titles and venues cannot inject HTML', () => {
  const html=renderEvents({today,limit:0,rows:[row({title:'<script>alert(1)</script>',venue:'<img src=x onerror=alert(1)>', city:'" onmouseover="boom'})]});
  assert(!html.includes('<script>'));assert(!html.includes('<img src=x'));assert(html.includes('&lt;script&gt;'));
});
test('Unexpected show title has a working contact link, never a made-up URL', () => assert.equal(normalizePerformances([row({title:'New show'})])[0].href,'/contatti'));
test('Open internal bookings link to the website booking page', () => {
  const item=normalizePerformances([row({source_key:'macbett-test',booking_enabled:true,booking_capacity:80,booking_max_per_request:6})])[0];
  assert.equal(item.bookingHref,'/prenota/?evento=macbett-test');
  assert(renderEvents({today,limit:0,rows:[row({source_key:'macbett-test',booking_enabled:true})]}).includes('Prenota'));
});
test('English bookings are localized and external theatre links are respected', () => {
  assert.equal(normalizePerformances([row({source_key:'macbett-test',booking_enabled:true})],'en')[0].bookingHref,'/en/book/?event=macbett-test');
  assert.equal(normalizePerformances([row({booking_enabled:true,booking_url:'https://tickets.example.org/show'})])[0].bookingHref,'https://tickets.example.org/show');
});
test('Closed bookings do not expose a booking link', () => assert.equal(normalizePerformances([row({booking_enabled:false})])[0].bookingHref,''));
test('Escape helper handles quotes', () => assert.equal(escapeHTML('<&"\''),'&lt;&amp;&quot;&#39;'));
test('SSR agenda contains dates and links without JavaScript', () => {
  const html=renderAgenda({today});assert(html.includes('UNIGHT'));assert(html.includes('2026-10-28'));assert(!html.includes('Caricamento'));
});
test('Calendar empty state is useful after all dates have ended', () => assert(renderEvents({today:'2030-01-01'}).includes('Resta in contatto')));
test('Homepage has one h1 and no fake newsletter or invented photos', () => {
  const html=renderHome('it',today);assert.equal((html.match(/<h1/g)||[]).length,1);assert(!html.includes('<form'));assert(!html.includes('Teatro per un mondo'));assert(html.includes('Il matrimonio'));
});
test('All homepage and UNIGHT images exist in the uploaded assets', () => {
  for(const locale of ['it','en'])for(const html of [renderHome(locale,today),renderUnight(locale)])for(const [,src] of html.matchAll(/<img[^>]+src="([^"]+)"/g))assert(existsSync(resolve(root,'public',src.slice(1))),src);
});
test('UNIGHT keeps the two supplied schedules and Saturday room', () => {
  const html=renderUnight('it');assert(html.includes('22:00'));assert(html.includes('24:00'));assert(html.includes('16:30'));assert(html.includes('17:30'));assert(html.includes('Salone d'));assert(html.includes('Parco del Valentino'));
});
test('Old archives are preserved and extracted in both languages', () => {
  for(const locale of ['it','en']) {
    const md=readFileSync(resolve(root,'src/content/pages',locale==='it'?'appuntamenti.md':'news-en.md'),'utf8');
    const archive=extractArchive(md,locale);assert(archive.past.includes('2025'));assert(archive.projects.includes('Kathakali'));
    const html=renderAppointments(locale,archive,today);assert(html.includes('unight-2026'));assert(html.includes('2027-02-12'));
  }
});
test('Library readings: 28 October, 11-13, address and dedicated page; gone on 29 October', () => {
  const ev=upcomingEvents({today:'2026-10-28'}).find(x=>x.id==='biblioteca-scienze-letterarie-20-anni');
  assert(ev);assert.equal(ev.detail,'11:00\u201313:00');assert.equal(ev.href,'/appuntamenti/biblioteca-20-anni/');assert(existsSync(resolve(root,'public',ev.image.slice(1))));
  const html=renderEvents({today:'2026-10-28',mode:'list',limit:0});assert(html.includes('Via Eusebio Bava 31, 10124 Torino'));
  assert(!upcomingEvents({today:'2026-10-29'}).some(x=>x.id==='biblioteca-scienze-letterarie-20-anni'));
});
test('Library readings page: both languages, date, time, address, library link', async () => {
  const { renderBiblioteca } = await import('../src/lib/biblioteca.mjs');
  for (const locale of ['it','en']) { const html=renderBiblioteca(locale); for (const s of ['11:00\u201313:00','Via Eusebio Bava 31, 10124 Torino','https://www.bibliosum.unito.it/','2026-10-28T11:00']) assert(html.includes(s), s); assert(existsSync(resolve(root,'public',src(html)))); }
  assert(renderBiblioteca('it').includes('Mercoled\u00ec 28 ottobre 2026'));
  for (const s of ['Canto XXXIV','Capitolo VIII','Arnaut Daniel','Canzoni VIII e XIII','Balletto','Cesare Pavese','La Terra Santa','Alda Merini']) assert(renderBiblioteca('it').includes(s), s);
  for (const p of ['src/pages/appuntamenti/biblioteca-20-anni.astro','src/pages/en/news/library-20-years.astro']) assert(existsSync(resolve(root,p)), p);
});
const src=(html)=>html.match(/<img[^>]+src="\/([^"]+)"/)[1];
test('Broken archive shape is detected, never silently discarded', () => assert.throws(()=>extractArchive('no archive')));
test('First performance snapshot matches the existing site', () => assert.equal(PERFORMANCE_SNAPSHOT[0].starts_on,'2026-11-14'));
test('Show page dates list only that show, with booking link when enabled', () => {
  const rows=[row({id:'a',source_key:'2026-11-14-macbett-dravelli',venue:'Teatro Dravelli',booking_enabled:true}),row({id:'b',title:'Il matrimonio',starts_on:'2027-01-30'})];
  const html=renderEvents({today,mode:'dates',limit:0,rows,show:'macbett'});
  assert(html.includes('/prenota/?evento=2026-11-14-macbett-dravelli'));assert(!html.includes('2027-01-30'));assert(html.includes('Via Praciosa 11'));
  assert(renderAgenda({today,mode:'dates',limit:0,show:'macbett'}).includes('data-show="macbett"'));
});
test('Show page without upcoming dates renders nothing, so the whole block is hidden', () => {
  assert.equal(renderEvents({today,mode:'dates',limit:0,rows:[],show:'macbett'}),'');
  // Dal giorno dopo l'ultima replica di Macbett; Il matrimonio ha ancora date.
  assert.equal(renderEvents({today:'2026-12-13',mode:'dates',limit:0,show:'macbett'}),'');
  assert(renderEvents({today:'2026-12-12',mode:'dates',limit:0,show:'macbett'}).includes('2026-12-12'));
  assert(renderEvents({today:'2026-12-13',mode:'dates',limit:0,show:'matrimonio'}).includes('2027-01-30'));
});
test('Show page block is hidden at build time and follows the live calendar in the browser', () => {
  assert(readFileSync(resolve(root,'src/components/ShowDates.astro'),'utf8').includes('data-show-dates hidden={!hasDates}'));
  assert(readFileSync(resolve(root,'src/scripts/agenda.mjs'),'utf8').includes('showDates.hidden = !html'));
});
test('Show page date without open booking shows no fake booking link', () => {
  const html=renderEvents({today,mode:'dates',limit:0,rows:[row({booking_enabled:false})],show:'macbett'});
  assert(!html.includes('/prenota/'));assert(html.includes('Prenotazioni in apertura'));
  assert(!renderEvents({today,mode:'dates',limit:0,show:'macbett'}).includes('Prenotazioni in apertura'));
});

// --- Archivio automatico delle rappresentazioni passate ---
import { mergeArchive, rowDateKey } from '../src/lib/archive.mjs';
import { pastPerformances } from '../src/data/agenda.mjs';
const itArchive = () => extractArchive(readFileSync(resolve(root, 'src/content/pages/appuntamenti.md'), 'utf8'), 'it').past;
const enArchive = () => extractArchive(readFileSync(resolve(root, 'src/content/pages/news-en.md'), 'utf8'), 'en').past;
const strongs = (html) => [...html.matchAll(/<strong>([^<]+)<\/strong>/g)].map((m) => m[1]);
test('Row dates are read from every handwritten format', () => {
  assert.equal(rowDateKey('26/09/2026'), '2026-09-26');
  assert.equal(rowDateKey('05-06/09/2026'), '2026-09-05');
  assert.equal(rowDateKey('10–11/01/2026'), '2026-01-10');
  assert.equal(rowDateKey('boh'), null);
});
test('A show stays upcoming on its day and moves to the archive the day after', () => {
  const r = [row({ title: 'Macbett', venue: 'Auditorium Franca Rame', city: 'Rivalta di Torino', starts_on: '2026-12-12' })];
  assert(upcomingEvents({ today: '2026-12-12', rows: r }).some((x) => x.start === '2026-12-12'));
  assert(!pastPerformances({ today: '2026-12-12', rows: r }).some((x) => x.start === '2026-12-12'));
  assert(!upcomingEvents({ today: '2026-12-13', rows: r }).some((x) => x.start === '2026-12-12'));
  const html = mergeArchive(itArchive(), pastPerformances({ today: '2026-12-13', rows: r }));
  assert(html.includes('<strong>12/12/2026</strong>'));
  assert(html.includes('Auditorium Franca Rame, Rivalta di Torino'));
});
test('Archive is newest first and 14 November Macbett appears once', () => {
  const html = mergeArchive(itArchive(), pastPerformances({ today: '2026-12-13' }));
  const dates = strongs(html);
  assert.deepEqual(dates.slice(0, 3), ['12/12/2026', '14/11/2026', '26/09/2026']);
  assert.equal(dates.filter((d) => d === '14/11/2026').length, 1);
  assert.equal(dates.length, strongs(itArchive()).length + 1);
});
test('Multi-day shows move only after their last day, and a new year opens first', () => {
  assert(!pastPerformances({ today: '2027-02-13' }).some((x) => x.start === '2027-02-12'));
  const html = mergeArchive(itArchive(), pastPerformances({ today: '2027-02-14' }));
  assert(html.includes('<strong>12–13/02/2027</strong>'));
  assert(/<details open>\s*<summary>2027<\/summary>/.test(html));
  assert(/<details>\s*<summary>2026<\/summary>/.test(html));
});
test('Laboratories and meetings never enter the archive', () => {
  const names = pastPerformances({ today: '2027-06-01' }).map((x) => x.kind);
  assert(names.every((k) => k === 'show'));
});
test('Live rows already present in the handwritten archive are not duplicated', () => {
  const html = mergeArchive(itArchive(), pastPerformances({ today: '2026-12-13', rows: [row({ title: 'Il matrimonio', starts_on: '2026-09-26' })] }));
  assert.equal(strongs(html).filter((d) => d === '26/09/2026').length, 1);
});
test('English archive gets English months and titles', () => {
  const html = mergeArchive(enArchive(), pastPerformances({ locale: 'en', today: '2027-02-01' }), 'en');
  assert(html.includes('<em>The Marriage</em>'));
  assert(html.includes('<span>January</span>'));
  assert.equal(strongs(html).filter((d) => d === '14/11/2026').length, 1);
});
test('Remote data cannot inject HTML into the archive', () => {
  const html = mergeArchive(itArchive(), pastPerformances({ today: '2026-12-13', rows: [row({ title: '<img src=x onerror=alert(1)>', starts_on: '2026-12-01' })] }));
  assert(!html.includes('<img src=x'));
});
test('Appointments page renders the merged archive without JavaScript', () => {
  const html = renderAppointments('it', extractArchive(readFileSync(resolve(root, 'src/content/pages/appuntamenti.md'), 'utf8'), 'it'), '2026-12-13');
  assert(html.includes('<tt-archive'));
  assert(html.includes('data-auto-archive'));
});

// --- «Precedenti rappresentazioni» nelle pagine degli spettacoli ---
import { mergeShowPerformances, renderShowPerformances } from '../src/lib/archive.mjs';
const cms = [
  { date: '14/11/2026', name: 'Teatro Dravelli', details: '(Moncalieri, TO)' },
  { date: '10/07/2026', name: 'International University Theatre Festival', url: 'https://www.vu.lt/en/events/macbett' },
];
test('Show page adds the finished date of that show only, newest first, without duplicates', () => {
  const items = mergeShowPerformances(cms, pastPerformances({ today: '2026-12-13' }), 'macbett');
  assert.deepEqual(items.map((p) => p.date), ['12/12/2026', '14/11/2026', '10/07/2026']);
  assert.equal(items[0].name, 'Auditorium “Franca Rame”');
  assert.equal(items[0].details, 'Rivalta di Torino');
  assert(!mergeShowPerformances([], pastPerformances({ today: '2026-12-13' }), 'matrimonio').some((p) => p.date === '12/12/2026'));
});
test('Show page keeps an upcoming date out of the history until the day after', () => {
  assert(!mergeShowPerformances([], pastPerformances({ today: '2027-01-30' }), 'matrimonio').some((p) => p.date === '30/01/2027'));
  assert(mergeShowPerformances([], pastPerformances({ today: '2027-01-31' }), 'matrimonio').some((p) => p.date === '30/01/2027'));
});
test('Show history markup matches the existing rows and escapes text', () => {
  const html = renderShowPerformances(mergeShowPerformances(cms, [], 'macbett'));
  assert(html.startsWith('<div class="show-performance"><strong>14/11/2026</strong><span>Teatro Dravelli (Moncalieri, TO)</span></div>'));
  assert(html.includes('<a href="https://www.vu.lt/en/events/macbett" target="_blank" rel="noopener noreferrer">'));
  assert(!renderShowPerformances([{ date: '01/01/2027', name: '<b>x</b>' }]).includes('<b>'));
});
