const TZ = 'Asia/Hong_Kong';

function toDate(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

function parts(d) {
  const f = new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
  return Object.fromEntries(f.formatToParts(d).map((p) => [p.type, p.value]));
}

/** "Sun 6 Dec, 23:00" in Hong Kong time; '' for invalid input. */
export function formatHKT(iso) {
  const d = toDate(iso);
  if (!d) return '';
  const p = parts(d);
  return `${p.weekday} ${p.day} ${p.month}, ${p.hour}:${p.minute}`;
}

/** Kick-off between 00:00 and 05:59 Hong Kong time. */
export function isNightMatch(iso) {
  const d = toDate(iso);
  if (!d) return false;
  return Number(parts(d).hour) < 6;
}

/** True when generatedAt is more than 36 hours before now (or invalid). */
export function isStale(generatedAt, now = new Date()) {
  const d = toDate(generatedAt);
  if (!d) return true;
  return now.getTime() - d.getTime() > 36 * 3600 * 1000;
}
