const normalizeSellerStatus = require('../../../utils/sellerStatus');

describe('utils/sellerStatus (normalizeSellerStatus)', () => {
  it('mengembalikan "Mangkal" untuk input kosong, null, undefined, atau mengandung "mangkal"', () => {
    expect(normalizeSellerStatus()).toBe('Mangkal');
    expect(normalizeSellerStatus('')).toBe('Mangkal');
    expect(normalizeSellerStatus(null)).toBe('Mangkal');
    expect(normalizeSellerStatus('  Mangkal  ')).toBe('Mangkal');
    expect(normalizeSellerStatus('Sedang mangkal di kampus')).toBe('Mangkal');
  });

  it('mengembalikan "Libur" dan "Tutup" sesuai kata kunci', () => {
    expect(normalizeSellerStatus('Libur')).toBe('Libur');
    expect(normalizeSellerStatus('sedang libur')).toBe('Libur');
    expect(normalizeSellerStatus('Tutup')).toBe('Tutup');
    expect(normalizeSellerStatus('sudah tutup')).toBe('Tutup');
  });

  it('mengembalikan "Sedang Berjalan" untuk status berjalan atau keliling', () => {
    expect(normalizeSellerStatus('Sedang Berjalan')).toBe('Sedang Berjalan');
    expect(normalizeSellerStatus('Berjalan')).toBe('Sedang Berjalan');
    expect(normalizeSellerStatus('Keliling komplek')).toBe('Sedang Berjalan');
  });

  it('mengembalikan "Tutup" untuk nilai status lain yang tidak dikenal', () => {
    expect(normalizeSellerStatus('tidak aktif')).toBe('Tutup');
    expect(normalizeSellerStatus('unknown')).toBe('Tutup');
  });
});
