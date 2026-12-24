// From the connected site checkout: vercel env run -e production -- node scripts/links-report.mjs
import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL);
if (process.argv.includes("--setup")) {
  await sql.transaction([
    sql`CREATE SCHEMA IF NOT EXISTS mari_links`,
    sql`CREATE TABLE IF NOT EXISTS mari_links.daily_counts (
      day date NOT NULL DEFAULT (now() at time zone 'UTC')::date,
      event text NOT NULL, source text NOT NULL, device text NOT NULL,
      total bigint NOT NULL DEFAULT 1, PRIMARY KEY(day, event, source, device)
    )`,
  ]);
}
console.log("Mari Summers · /links · last 30 days (UTC)");
const records = await sql`
  SELECT event, source, device, SUM(total)::int AS total
  FROM mari_links.daily_counts WHERE day >= (now() at time zone 'UTC')::date - 29
  GROUP BY event, source, device ORDER BY event, source, device`;
function totals(rows, group) {
  const map = new Map();
  for (const row of rows) map.set(row[group], (map.get(row[group]) || 0) + row.total);
  return Array.from(map, ([name,count]) => ({ [group]: name, count })).sort((a,b) => b.count-a.count);
}
const views = records.filter(r => r.event === 'view');
console.log('Page views by referral source'); console.table(totals(views,'source'));
console.log('Page views by screen size'); console.table(totals(views,'device'));
console.log('Link clicks, copies and shares'); console.table(totals(records.filter(r=>r.event!=='view'),'event'));
