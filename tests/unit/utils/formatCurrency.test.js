const formatCurrency = require('../../../utils/formatCurrency');

describe('utils/formatCurrency', () => {
  it('memformat angka positif menjadi format Rupiah IDR tanpa desimal', () => {
    expect(formatCurrency(15000)).toBe('Rp\u00a015.000');
    expect(formatCurrency(0)).toBe('Rp\u00a00');
    expect(formatCurrency(1250000)).toBe('Rp\u00a01.250.000');
  });

  it('mengembalikan "Rp 0" jika input bukan angka atau NaN', () => {
    expect(formatCurrency(NaN)).toBe('Rp 0');
    expect(formatCurrency('15000')).toBe('Rp 0');
    expect(formatCurrency(null)).toBe('Rp 0');
    expect(formatCurrency(undefined)).toBe('Rp 0');
    expect(formatCurrency({})).toBe('Rp 0');
  });
});
