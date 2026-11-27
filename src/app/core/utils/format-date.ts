const MONTHS_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

export function formatDateTime(isoValue: string): string {
  const parsed = new Date(isoValue);
  if (Number.isNaN(parsed.getTime())) {
    return '-';
  }

  const day = padTwo(parsed.getDate());
  const month = MONTHS_ID[parsed.getMonth()] ?? '';
  const year = parsed.getFullYear();
  const hours = padTwo(parsed.getHours());
  const minutes = padTwo(parsed.getMinutes());

  return `${day} ${month} ${year}, ${hours}:${minutes}`;
}

export function formatDateShort(isoValue: string): string {
  const parsed = new Date(isoValue);
  if (Number.isNaN(parsed.getTime())) {
    return '-';
  }

  const day = padTwo(parsed.getDate());
  const month = (MONTHS_ID[parsed.getMonth()] ?? '').slice(0, 3);
  const year = parsed.getFullYear();

  return `${day} ${month} ${year}`;
}

// Formats a Date into "YYYY-MM-DDTHH:mm" for HTML datetime-local inputs
export function toDateTimeLocalValue(date: Date): string {
  const year = date.getFullYear();
  const month = padTwo(date.getMonth() + 1);
  const day = padTwo(date.getDate());
  const hours = padTwo(date.getHours());
  const minutes = padTwo(date.getMinutes());

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}
