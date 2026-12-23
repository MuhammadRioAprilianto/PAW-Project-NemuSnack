const request = require('supertest');
const app = require('../../app');
const db = require('../../config/db');
const telegramService = require('../../services/telegram.service');

describe('Integration: Telegram Notification Resilience & Business Process', () => {
  const originalEnv = { ...process.env };
  const originalFetch = global.fetch;

  beforeEach(() => {
    process.env.TELEGRAM_BOT_TOKEN = '123456:TEST_BOT_TOKEN';
    process.env.TELEGRAM_CHAT_ID = '999888777';
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('tetap berhasil membuat produk melalui POST /api/produk meskipun pengiriman notifikasi Telegram gagal', async () => {
    vi.spyOn(db, 'query').mockResolvedValueOnce({
      rows: [
        {
          id: 777,
          seller_id: 2,
          name: 'Martabak Mini Telegram Test',
          category: 'Manis',
          price: 12000,
          status: 'Mangkal'
        }
      ]
    });

    // Simulasikan kegagalan koneksi ke Telegram Bot API
    global.fetch = vi.fn().mockRejectedValue(new Error('Telegram API unreachable'));
    const notifySpy = vi.spyOn(telegramService, 'notifyNewProduct');

    const res = await request(app)
      .post('/api/produk')
      .send({
        name: 'Martabak Mini Telegram Test',
        category: 'Manis',
        price: 12000
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe('Martabak Mini Telegram Test');
    expect(notifySpy).toHaveBeenCalledTimes(1);
  });
});
