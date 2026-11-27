const months = new Intl.DateTimeFormat('ru', { month: 'long', timeZone: 'UTC' });

function getPeriod(date) {
  const iso = /^(\d{4})-(\d{2})-\d{2}$/.exec(date);
  const legacy = /^\d{1,2}\.(\d{1,2})$/.exec(date);
  const month = Number(iso?.[2] ?? legacy?.[1]);
  if (month < 1 || month > 12 || !Number.isInteger(month)) return null;

  const name = months.format(new Date(Date.UTC(2000, month - 1)));
  const sortMonth = String(month).padStart(2, '0');
  return iso ? [iso[1] + '-' + sortMonth, name + ' ' + iso[1]] :
    ['0000-' + sortMonth, name + ' (без года)'];
}

export function summarizeStatistics(records) {
  const byMode = new Map();
  let time = 0;
  let count = 0;
  for (const row of records) {
    if (!row || typeof row.modeName !== 'string' ||
        ![row.speed, row.accuracy, row.time].every(Number.isFinite)) continue;
    time += row.time;
    count++;
    const mode = byMode.get(row.modeName) ?? { count: 0, speed: 0, accuracy: 0, periods: new Map() };
    mode.count++;
    mode.speed += row.speed;
    mode.accuracy += row.accuracy;
    const period = getPeriod(row.date);
    if (period) {
      const [key, label] = period;
      const previous = mode.periods.get(key);
      mode.periods.set(key, { label, speed: Math.max(previous?.speed ?? 0, row.speed) });
    }
    byMode.set(row.modeName, mode);
  }

  let name = 'Отсутствует';
  let selected;
  for (const [key, mode] of byMode) {
    if (!selected || mode.count >= selected.count) {
      name = key;
      selected = mode;
    }
  }
  const points = selected ? [...selected.periods.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, point]) => point) : [];
  const average = key => selected ? Math.round(selected[key] / selected.count * 10) / 10 : 0;
  return { count, time, name, speed: average('speed'), accuracy: average('accuracy'), points };
}

export function localDate(date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((value, index) => String(value).padStart(index === 0 ? 4 : 2, '0')).join('-');
}
