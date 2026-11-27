// Formats a numeric salary into exact Indonesian Rupiah format: "Rp. xx.xxx,xx"
export function formatRupiah(amount: number): string {
  if (!Number.isFinite(amount)) {
    return 'Rp. 0,00';
  }

  const isNegative = amount < 0;
  const absoluteAmount = Math.abs(amount);
  const [wholePart, decimalPart] = absoluteAmount.toFixed(2).split('.');
  const withDots = wholePart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  return `${isNegative ? '-Rp. ' : 'Rp. '}${withDots},${decimalPart}`;
}

// Formats canonical numeric string ("1000000.75") into Indonesian display ("1.000.000,75")
export function formatCurrencyDisplay(canonical: string): string {
  const trimmed = canonical.trim();
  if (!trimmed || !/^\d+(\.\d+)?$/.test(trimmed)) {
    return trimmed;
  }

  const [wholeRaw, decRaw] = trimmed.split('.');
  const cleanWhole = wholeRaw.replace(/^0+(?=\d)/, '');
  const withDots = cleanWhole.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  return decRaw !== undefined ? `${withDots},${decRaw.slice(0, 2)}` : withDots;
}

// Parses pasted strings ("Rp. 1.000.000,75", "1000000.75", "1,000,000.75") into canonical "1000000.75".
// Returns null when input contains invalid non-numeric characters (e.g. "10juta").
export function parsePastedCurrency(raw: string): string | null {
  const withoutPrefix = raw
    .trim()
    .replace(/^(rp\.?|idr)\s*/i, '')
    .replace(/\s+/g, '');

  if (!withoutPrefix) {
    return '';
  }

  if (!/^[\d.,]+$/.test(withoutPrefix) || !/\d/.test(withoutPrefix)) {
    return null;
  }

  const hasDot = withoutPrefix.includes('.');
  const hasComma = withoutPrefix.includes(',');

  let wholePart = '';
  let decimalPart = '';

  if (hasDot && hasComma) {
    const lastDot = withoutPrefix.lastIndexOf('.');
    const lastComma = withoutPrefix.lastIndexOf(',');
    if (lastComma > lastDot) {
      // Indonesian style: 1.000.000,75
      wholePart = withoutPrefix.slice(0, lastComma).replace(/[.,]/g, '');
      decimalPart = withoutPrefix.slice(lastComma + 1).replace(/\D/g, '');
    } else {
      // US style: 1,000,000.75
      wholePart = withoutPrefix.slice(0, lastDot).replace(/[.,]/g, '');
      decimalPart = withoutPrefix.slice(lastDot + 1).replace(/\D/g, '');
    }
  } else if (hasComma) {
    if (/^\d{1,3}(,\d{3})+$/.test(withoutPrefix)) {
      // US thousand grouping: 1,000,000
      wholePart = withoutPrefix.replace(/,/g, '');
    } else {
      const commaIdx = withoutPrefix.indexOf(',');
      const extraCommas = withoutPrefix.indexOf(',', commaIdx + 1) !== -1;
      if (extraCommas) {
        return null;
      }
      wholePart = withoutPrefix.slice(0, commaIdx);
      decimalPart = withoutPrefix.slice(commaIdx + 1);
    }
  } else if (hasDot) {
    if (/^\d{1,3}(\.\d{3})+$/.test(withoutPrefix)) {
      // Indonesian thousand grouping: 1.000.000
      wholePart = withoutPrefix.replace(/\./g, '');
    } else {
      const dotIdx = withoutPrefix.indexOf('.');
      const extraDots = withoutPrefix.indexOf('.', dotIdx + 1) !== -1;
      if (extraDots) {
        return null;
      }
      wholePart = withoutPrefix.slice(0, dotIdx);
      decimalPart = withoutPrefix.slice(dotIdx + 1);
    }
  } else {
    wholePart = withoutPrefix;
  }

  if (!/^\d+$/.test(wholePart)) {
    return null;
  }

  const cleanWhole = wholePart.replace(/^0+(?=\d)/, '');
  const cleanDec = decimalPart.slice(0, 2);

  return cleanDec ? `${cleanWhole}.${cleanDec}` : cleanWhole;
}
