const db = require('../../../config/db');
const logModel = require('../../../models/logModel');
const { methodBreakdown } = require('../../fixtures/logs');

describe('models/logModel', () => {
  it('getRecentLogs mengurai JSON string pada payload & response serta menangani nilai non-JSON dengan aman', async () => {
    vi.spyOn(db, 'query').mockResolvedValueOnce({
      rows: [
        {
          id: 1,
          method: 'POST',
          path: '/api/produk',
          request_payload: '{"name":"Kebab"}',
          response_data: { success: true }
        },
        {
          id: 2,
          method: 'GET',
          path: '/menu',
          request_payload: null,
          response_data: 'plain-text-not-json'
        }
      ]
    });

    const logs = await logModel.getRecentLogs(10);

    expect(logs[0].request_payload).toEqual({ name: 'Kebab' });
    expect(logs[0].response_data).toEqual({ success: true });
    expect(logs[1].request_payload).toBeNull();
    expect(logs[1].response_data).toBe('plain-text-not-json');
  });

  it('getLatestLog mengembalikan log terakhir terurai atau null jika tabel kosong', async () => {
    const querySpy = vi.spyOn(db, 'query')
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({
        rows: [{
          id: 5,
          method: 'GET',
          path: '/api/status',
          request_payload: '{"q":"test"}',
          response_data: '{"status":"OK"}'
        }]
      });

    expect(await logModel.getLatestLog()).toBeNull();
    const latest = await logModel.getLatestLog();
    expect(latest.request_payload).toEqual({ q: 'test' });
    expect(latest.response_data).toEqual({ status: 'OK' });
    expect(querySpy).toHaveBeenCalledTimes(2);
  });

  it('getMethodBreakdown mengembalikan statistik agregasi metode HTTP', async () => {
    vi.spyOn(db, 'query').mockResolvedValueOnce({ rows: methodBreakdown });
    const stats = await logModel.getMethodBreakdown();
    expect(stats).toEqual(methodBreakdown);
  });
});
