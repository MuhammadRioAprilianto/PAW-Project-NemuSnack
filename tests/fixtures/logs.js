/**
 * Test Fixtures: Data Activity Logs Middleware Logger
 */

const sampleLogs = [
  {
    id: 101,
    user_id: 2,
    user_email: 'pakyono@nemusnack.id',
    user_role: 'penjual',
    method: 'POST',
    path: '/api/produk',
    status_code: 201,
    duration: 18,
    request_payload: { name: 'Kebab Turki', price: 18000 },
    response_data: { success: true, message: 'Jajanan berhasil ditambahkan' },
    action: 'Tambah jajanan',
    ip: '127.0.0.1',
    created_at: '2026-01-15T12:00:00.000Z'
  },
  {
    id: 100,
    user_id: null,
    user_email: null,
    user_role: 'guest',
    method: 'GET',
    path: '/api/produk',
    status_code: 200,
    duration: 9,
    request_payload: { info: 'Tidak ada parameter body/query dalam request' },
    response_data: { success: true, total: 4 },
    action: 'Lihat katalog jajanan',
    ip: '127.0.0.1',
    created_at: '2026-01-15T11:55:00.000Z'
  }
];

const methodBreakdown = [
  { method: 'GET', count: 12 },
  { method: 'POST', count: 5 },
  { method: 'PUT', count: 2 },
  { method: 'DELETE', count: 1 }
];

module.exports = {
  sampleLogs,
  methodBreakdown
};
