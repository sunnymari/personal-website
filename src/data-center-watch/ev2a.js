const clock = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});
const MINUTE = 60_000;

function civilTime(time) {
  return Object.fromEntries(clock.formatToParts(time).filter(part => part.type !== "literal").map(part => [part.type, part.value]));
}

export function pacificInput(time = Date.now()) {
  const { year, month, day, hour, minute } = civilTime(time);
  return `${year}-${month}-${day}T${hour}:${minute}`;
}

export function parsePacific(input) {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(input)) return null;
  // Pacific observes UTC−7 and UTC−8. Reject ambiguous or skipped local times.
  const local = Date.parse(input + "Z");
  const candidates = [7, 8].map(hours => local + hours * 60 * MINUTE)
    .filter(time => Number.isFinite(time) && pacificInput(time) === input);
  return candidates.length === 1 ? candidates[0] : null;
}

export function rateBand(time) {
  const hour = Number(civilTime(time).hour);
  if (hour >= 16 && hour < 21) return "peak";
  return hour === 15 || hour >= 21 ? "partial" : "off";
}

export function readRates(fields) {
  const rates = {};
  for (const band of ["off", "partial", "peak"]) {
    const text = fields[band].trim();
    const value = Number(text);
    if (!text || !Number.isFinite(value) || value < 0 || value > 100) return null;
    rates[band] = value;
  }
  return rates.off <= rates.partial && rates.partial <= rates.peak ? rates : null;
}

export function planCharge({ from, until, energy, power, rates }) {
  const span = Math.floor((until - from) / MINUTE);
  const exactMinutes = energy / power * 60;
  const length = Math.ceil(exactMinutes);
  if (![from, until, energy, power].every(Number.isFinite) || energy < 0.1 || energy > 300 || power < 0.1 || power > 50 ||
      span > 48 * 60 || length < 1 || length > span) return null;

  const minuteRates = Array.from({ length: span }, (_, index) => rates[rateBand(from + index * MINUTE)]);
  const prefix = [0];
  for (const rate of minuteRates) prefix.push(prefix.at(-1) + rate);
  const estimate = (start) => (prefix[start + length] - prefix[start] -
    (length - exactMinutes) * minuteRates[start + length - 1]) * power / 60;

  let offset = 0;
  let cost = estimate(0);
  for (let start = 1; start + length <= span; start++) {
    const amount = estimate(start);
    if (amount + 1e-8 < cost) {
      offset = start;
      cost = amount;
    }
  }
  return { start: from + offset * MINUTE, finish: from + (offset + length) * MINUTE,
    cost, baseline: estimate(0) };
}

export function readChargingCSV(csv, rates) {
  const lines = csv.trim().split(/\r?\n/);
  const columns = (line) => line.split(",").map(value => value.trim().replace(/^"|"$/g, ""));
  const header = columns(lines.shift()).map(value => value.toLowerCase());
  const stamp = header.indexOf("timestamp");
  const kwh = header.indexOf("kwh");
  const minutes = header.indexOf("minutes");
  const price = header.indexOf("rate_usd_per_kwh");
  if (stamp < 0 || kwh < 0 || !lines.length) throw new Error("Include timestamp and kwh columns and at least one full day.");
  const intervals = lines.map((line, index) => {
    const fields = columns(line);
    const start = Date.parse(fields[stamp]);
    const length = minutes < 0 ? 60 : Number(fields[minutes]);
    const energy = Number(fields[kwh]);
    const supplied = price >= 0 && fields[price] !== "";
    const rate = supplied ? Number(fields[price]) : rates[rateBand(Number.isFinite(start) ? start : 0)];
    if (fields.length !== header.length || !/T\d\d:\d\d(?::00)?(?:Z|[+-]\d\d:\d\d)$/.test(fields[stamp] || "") ||
        !Number.isFinite(start) || ![15,30,60].includes(length) || Number(civilTime(start).minute) % length !== 0 ||
        !fields[kwh] || !Number.isFinite(energy) || energy < 0 || !Number.isFinite(rate) || rate < 0) {
      throw new Error(`Check CSV row ${index + 2}. Use an ISO timestamp with a time-zone offset and valid kWh and rates.`);
    }
    return { start, length, energy, rate };
  }).sort((a, b) => a.start - b.start);
  const start = intervals[0].start;
  let end = start, total = 0, peak = 0, cost = 0;
  for (const row of intervals) {
    if (row.start !== end) throw new Error("Include every interval, even when charging was zero.");
    total += row.energy;
    if (rateBand(row.start) === "peak") peak += row.energy;
    cost += row.energy * row.rate;
    end = row.start + row.length * MINUTE;
  }
  if (![start, end].every(date => pacificInput(date).endsWith("T00:00"))) {
    throw new Error("Use complete Pacific-time days from midnight to midnight.");
  }
  return { start, end, peakShare: total ? peak / total : null, costPerKWh: total ? cost / total : null };
}

export function chargingCalendarFile(start) {
  const stamp = time => new Date(time).toISOString().replace(/[-:]|\.\d{3}/g, "");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Sprout//EV2-A Pilot//EN",
    "BEGIN:VEVENT", `UID:sprout-ev-${start}@marissacodes.com`, `DTSTAMP:${stamp(Date.now())}`,
    `DTSTART:${stamp(start)}`, "DURATION:PT5M", "SUMMARY:Start EV charging",
    "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:PT0S", "DESCRIPTION:Start EV charging", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
}
