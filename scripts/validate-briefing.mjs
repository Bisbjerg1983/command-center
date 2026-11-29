// Usage: node scripts/validate-briefing.mjs data/briefing.json
import { readFileSync } from 'node:fs';
import { parseBriefing, safeUrl } from '../lib/briefing.js';

const file = process.argv[2] || 'data/briefing.json';
const b = parseBriefing(readFileSync(file, 'utf8'));
if (!b) {
  console.error(`INVALID: ${file} does not match the briefing schema (see BRIEFING_TASK.md).`);
  process.exit(1);
}
const problems = [];
if (b.bim.length < 3) problems.push(`bim has ${b.bim.length} items (want 5-8)`);
if (b.think.length !== 3) problems.push(`think has ${b.think.length} quotes (want exactly 3)`);
for (const [name, t] of Object.entries(b.football)) if (t.news.length < 1) problems.push(`${name} has no news`);
const urls = [...b.bim, ...b.football.liverpool.news, ...b.football.agf.news].map((i) => i.url).filter(Boolean);
for (const u of urls) if (!safeUrl(u)) problems.push(`non-https url: ${u}`);
if (problems.length) {
  console.error('INVALID:\n- ' + problems.join('\n- '));
  process.exit(1);
}
console.log(`OK: ${b.bim.length} BIM, ${b.football.liverpool.news.length}+${b.football.agf.news.length} football, ${b.think.length} quotes, generated ${b.generated_at}`);
