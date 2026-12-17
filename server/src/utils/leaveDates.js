const dayMs = 86_400_000;
const ethiopicCalendar = new Intl.DateTimeFormat('en-u-ca-ethiopic-nu-latn', {
  timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric',
});
const eastAfricaDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Addis_Ababa', year: 'numeric', month: '2-digit', day: '2-digit',
});

export const dateInEastAfrica = (instant) => eastAfricaDate.format(new Date(instant));

export function isDateOnly(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function countLeaveDays(startDate, endDate, mode) {
  if (!isDateOnly(startDate) || !isDateOnly(endDate) || endDate < startDate) return 0;
  const start = new Date(startDate);
  const days = (Date.parse(endDate) - start.getTime()) / dayMs + 1;
  if (mode !== 'weekdays') return days;
  let total = Math.floor(days / 7) * 5;
  for (let offset = 0; offset < days % 7; offset++) {
    const weekday = (start.getUTCDay() + offset) % 7;
    if (weekday > 0 && weekday < 6) total++;
  }
  return total;
}

export function shiftDate(date, days) {
  return new Date(Date.parse(date) + days * dayMs).toISOString().slice(0, 10);
}

export function getLeaveYear(date) {
  const parts = ethiopicCalendar.formatToParts(new Date(date));
  const number = (name) => Number(parts.find((part) => part.type === name).value);
  const year = number('year');
  const start = shiftDate(date, -((number('month') - 1) * 30 + number('day') - 1));
  const yearDays = year % 4 === 3 ? 366 : 365;
  return { year, start, end: shiftDate(start, yearDays - 1), nextStart: shiftDate(start, yearDays) };
}
