const longDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
});
const shortDate = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC',
});
const longMonth = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const wholeNumber = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 });

export function newsDate(value) {
  return longDate.format(new Date(value));
}

export function updatedDate(value) {
  return value ? newsDate(value) + ' (' + shortDate.format(new Date(value)).replaceAll('/', '.') + ')' : '';
}

export function monthTitle(value) {
  return longMonth.format(new Date(value + '-01'));
}

export function pounds(value) {
  return '£' + wholeNumber.format(value);
}

export function perMonth(value) {
  return pounds(value) + ' a month';
}

export function area(value) {
  return Number(value).toFixed(1) + ' m²';
}
