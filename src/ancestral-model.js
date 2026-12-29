// All arithmetic is performed in UTC calendar dates (no local DST ambiguity).
export const dates = Object.freeze({
  grandfather: '1934-12-04',
  artist: '2000-11-29',
  birthday2026: '2026-11-29',
  arrival: '2026-12-22',
  death: '2026-12-23',
  solstice: '2026-12-21',
  fullMoonEastern: '2026-12-23',
});

const DAY_MS = 86_400_000;
export const digits = value => String(value).match(/\d/g)?.map(Number) ?? [];
export const digitSum = value => digits(value).reduce((a, b) => a + b, 0);

export function reduction(value) {
  const original = digits(value);
  if (!original.length) throw new TypeError('Expected a number or date containing digits');
  const steps = [digitSum(value)];
  while (steps.at(-1) > 9) steps.push(digitSum(steps.at(-1)));
  return { digits: original, steps, root: steps.at(-1) };
}

export const daysBetween = (start, end) =>
  Math.round((Date.parse(end + 'T00:00:00Z') - Date.parse(start + 'T00:00:00Z')) / DAY_MS);

export function calendarAge(birth, end) {
  const [year, month, day] = birth.split('-').map(Number);
  const [endYear] = end.split('-').map(Number);
  let years = endYear - year;
  const anniversary = y => [String(y).padStart(4, '0'), String(month).padStart(2, '0'), String(day).padStart(2, '0')].join('-');
  if (daysBetween(anniversary(year + years), end) < 0) years--;
  return { years, days: daysBetween(anniversary(year + years), end) };
}

export function birthdayInYear(birth, year) {
  return String(year) + birth.slice(4);
}

export function ratio(a, b) {
  const gcd = (x, y) => y ? gcd(y, x % y) : x;
  const divisor = gcd(a, b);
  return [a / divisor, b / divisor];
}

const grandAge = calendarAge(dates.grandfather, dates.death);
const artistAge = calendarAge(dates.artist, dates.death);
export const facts = Object.freeze({
  grandfatherAge: grandAge,
  artistAge,
  birthdayGap: daysBetween(dates.birthday2026, dates.death),
  arrivalGap: daysBetween(dates.arrival, dates.death),
  solsticeGap: daysBetween(dates.solstice, dates.death),
  lifespanDays: daysBetween(dates.grandfather, dates.death),
  weekday: new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' }).format(new Date(dates.death + 'T00:00:00Z')),
  ageHorizon: 33 - artistAge.years,
});

const dateEntry = (id, label, source, group) => ({ id, label, source, group, ...reduction(source) });
const g = 'Grandfather';
const a = 'Marissa';
const c = 'Calendar and motifs';

export const patterns = [
  dateEntry('grand-birth', 'Grandfather · birth date', dates.grandfather, g),
  dateEntry('artist-birth', 'Marissa · birth date', dates.artist, a),
  dateEntry('death', 'Grandfather · death date', dates.death, g),
  dateEntry('grand-day', 'Birth day', 4, g),
  dateEntry('grand-year', 'Birth year', 1934, g),
  dateEntry('death-day', 'Death day', 23, g),
  dateEntry('death-year', 'Death year', 2026, g),
  dateEntry('grand-age', 'Age in years', grandAge.years, g),
  dateEntry('grand-month', 'December', 12, g),
  dateEntry('grand-days', 'Days after birthday', grandAge.days, g),
  dateEntry('artist-day', 'Birth day', 29, a),
  dateEntry('artist-month', 'November', 11, a),
  dateEntry('artist-year', 'Birth year', 2000, a),
  dateEntry('artist-age', 'Age in years', artistAge.years, a),
  dateEntry('year-2026', 'Personal year · 2026', birthdayInYear(dates.artist, 2026), a),
  dateEntry('year-2027', 'Personal year · 2027', birthdayInYear(dates.artist, 2027), a),
  dateEntry('birthday-gap', 'Days since 26th birthday', facts.birthdayGap, c),
  dateEntry('arrival-gap', 'Days from arrival', facts.arrivalGap, c),
  dateEntry('solstice-gap', 'Calendar days from solstice', facts.solsticeGap, c),
  dateEntry('clock', 'Clock motif · 3:59', '03:59', c),
  dateEntry('nine-days', 'Nine-day motif', 9, c),
  dateEntry('age-33', 'Age 33 motif', 33, c),
  dateEntry('seven-years', '33 − 26 years', facts.ageHorizon, c),
];

export const core = ['grand-birth', 'artist-birth', 'death'].map(id => patterns.find(p => p.id === id));
export const coreRatio = ratio(core[0].root, core[2].root);
export const meanings = [
  'Beginnings', 'Connection', 'Expression', 'Foundations', 'Transition',
  'Family and service', 'Reflection', 'Responsibility', 'Completion',
];

// Chosen sonification: digit 0 maps to D4, and 0–9 ascend through D major.
// This is an artistic encoding, not an acoustical property of the numbers.
export const scale = [62, 64, 66, 67, 69, 71, 73, 74, 76, 78];
export const noteNames = ['D4', 'E4', 'F♯4', 'G4', 'A4', 'B4', 'C♯5', 'D5', 'E5', 'F♯5'];
export const midiHz = midi => 440 * 2 ** ((midi - 69) / 12);
export function sequence(pattern) {
  return [...pattern.digits, ...pattern.steps.flatMap(digits)];
}
export const patternNotes = pattern => sequence(pattern).map(d => ({ midi: scale[d], beats: 1, digit: d }));

// Beethoven, Symphony No. 9, Op. 125, IV: opening Joy theme in D major.
// Public-domain first edition: Mainz, Schott (1826), plate 2322.
// https://imslp.org/wiki/Symphony_No.9,_Op.125_(Beethoven,_Ludwig_van)
// New monophonic oscillator rendering, rather than an existing recording.
const joyPhrase = [
  [66,1],[66,1],[67,1],[69,1], [69,1],[67,1],[66,1],[64,1],
  [62,1],[62,1],[64,1],[66,1], [66,1.5],[64,.5],[64,2],
  [66,1],[66,1],[67,1],[69,1], [69,1],[67,1],[66,1],[64,1],
  [62,1],[62,1],[64,1],[66,1], [64,1.5],[62,.5],[62,2],
];
export const joyNotes = joyPhrase.map(([midi, beats]) => ({ midi, beats }));
