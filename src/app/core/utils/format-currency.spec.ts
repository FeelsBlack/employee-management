import { formatCurrencyDisplay, formatRupiah, parsePastedCurrency } from './format-currency';

describe('formatRupiah & currency parsing', () => {
  it('formats standard million amounts as Rp. xx.xxx,xx', () => {
    expect(formatRupiah(12500000)).toBe('Rp. 12.500.000,00');
  });

  it('preserves decimal cents with comma separator', () => {
    expect(formatRupiah(15750000.25)).toBe('Rp. 15.750.000,25');
    expect(formatRupiah(8500000.5)).toBe('Rp. 8.500.000,50');
  });

  it('handles zero and non-finite inputs safely', () => {
    expect(formatRupiah(0)).toBe('Rp. 0,00');
    expect(formatRupiah(Number.NaN)).toBe('Rp. 0,00');
  });

  it('formats canonical strings into Indonesian display', () => {
    expect(formatCurrencyDisplay('1000000.75')).toBe('1.000.000,75');
    expect(formatCurrencyDisplay('11800000')).toBe('11.800.000');
  });

  it('parses pasted Rp, Indonesian, and US formatted numbers and rejects non-numeric text', () => {
    expect(parsePastedCurrency('Rp. 1.000.000,75')).toBe('1000000.75');
    expect(parsePastedCurrency('11800000.75')).toBe('11800000.75');
    expect(parsePastedCurrency('1,500,000.25')).toBe('1500000.25');
    expect(parsePastedCurrency('1.250.000')).toBe('1250000');
    expect(parsePastedCurrency('10juta')).toBeNull();
  });
});
