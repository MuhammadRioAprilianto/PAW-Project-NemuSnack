const telegramConfig = require('../../../config/telegram');
const telegramService = require('../../../services/telegram.service');
const productModel = require('../../../models/productModel');
const userModel = require('../../../models/userModel');
const logModel = require('../../../models/logModel');

describe('services/telegram.service & config/telegram', () => {
  const originalEnv = { ...process.env };
  const originalFetch = global.fetch;

  beforeEach(() => {
    process.env.TELEGRAM_BOT_TOKEN = '123456:TEST_BOT_TOKEN';
    process.env.TELEGRAM_CHAT_ID = '999888777';
    telegramService._resetStateForTest();
  });

  afterEach(() => {
    telegramService._resetStateForTest();
    process.env = { ...originalEnv };
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  describe('config/telegram', () => {
    it('mengenali token & chat ID yang valid serta menolak placeholder', () => {
      expect(telegramConfig.isTelegramConfigured()).toBe(true);
      expect(telegramConfig.isAuthorizedAdmin('999888777')).toBe(true);
      expect(telegramConfig.isAuthorizedAdmin(999888777)).toBe(true);
      expect(telegramConfig.isAuthorizedAdmin('111222333')).toBe(false);

      process.env.TELEGRAM_BOT_TOKEN = 'your_bot_token';
      expect(telegramConfig.isBotTokenConfigured()).toBe(false);
      expect(telegramConfig.isTelegramConfigured()).toBe(false);
    });

    it('mendukung beberapa chat ID admin yang dipisahkan koma', () => {
      process.env.TELEGRAM_CHAT_ID = '111, 222, 333';
      expect(telegramConfig.isAuthorizedAdmin('222')).toBe(true);
      expect(telegramConfig.isAuthorizedAdmin('444')).toBe(false);
    });
  });

  describe('sendMessage & notifikasi bisnis', () => {
    it('mengirim pesan ke Telegram Bot API saat konfigurasi valid', async () => {
      const fetchMock = vi.fn().mockResolvedValue({
        json: async () => ({ ok: true, result: { message_id: 42 } })
      });
      global.fetch = fetchMock;

      const res = await telegramService.notifyNewProduct({
        product: { id: 10, name: 'Cilok Bakar', category: 'Gorengan', price: 10000 },
        sellerName: 'Pak Yono'
      });

      expect(res.ok).toBe(true);
      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [url, options] = fetchMock.mock.calls[0];
      expect(url).toBe('https://api.telegram.org/bot123456:TEST_BOT_TOKEN/sendMessage');
      const body = JSON.parse(options.body);
      expect(body.chat_id).toBe('999888777');
      expect(body.text).toContain('PRODUK BARU DITAMBAHKAN');
      expect(body.text).toContain('Cilok Bakar');
      expect(body.text).toContain('Pak Yono');
      expect(body.text).toContain('Status: Berhasil ditambahkan');
    });

    it('mengirim notifikasi pendaftaran akun baru', async () => {
      const fetchMock = vi.fn().mockResolvedValue({
        json: async () => ({ ok: true, result: { message_id: 43 } })
      });
      global.fetch = fetchMock;

      const res = await telegramService.notifyNewUser({
        user: { id: 25, name: 'Siti', email: 'siti@test.com', role: 'penjual', phone: '08123456789' }
      });

      expect(res.ok).toBe(true);
      const body = JSON.parse(fetchMock.mock.calls[0][1].body);
      expect(body.text).toContain('PENDAFTARAN AKUN BARU');
      expect(body.text).toContain('Siti');
      expect(body.text).toContain('Penjual (Pedagang)');
    });

    it('tidak melempar error ketika Telegram API gagal atau jaringan putus', async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error('Network timeout'));

      const res = await telegramService.sendMessage('Test gagal');
      expect(res.ok).toBe(false);
      expect(res.error).toContain('Network timeout');
    });

    it('melewati pengiriman dengan aman jika token belum dikonfigurasi', async () => {
      process.env.TELEGRAM_BOT_TOKEN = 'your_bot_token';
      const fetchMock = vi.fn();
      global.fetch = fetchMock;

      const res = await telegramService.sendMessage('Halo');
      expect(res.ok).toBe(false);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe('handleIncomingMessage (Commands & Otorisasi Admin)', () => {
    beforeEach(() => {
      global.fetch = vi.fn().mockResolvedValue({
        json: async () => ({ ok: true, result: { message_id: 100 } })
      });
    });

    it('merespons command /start dengan informasi bot dan daftar perintah', async () => {
      const result = await telegramService.handleIncomingMessage({
        chat: { id: 12345 },
        from: { first_name: 'Budi' },
        text: '/start'
      });

      expect(result.handled).toBe(true);
      expect(result.replyText).toContain('Halo, Budi!');
      expect(result.replyText).toContain('/stok');
      expect(result.replyText).toContain('/statistik');
    });

    it('mengambil data produk dari database saat menerima command /stok', async () => {
      vi.spyOn(productModel, 'getAllProducts').mockResolvedValueOnce([
        { id: 1, name: 'Tahu Bulat', category: 'Gorengan', price: 5000, shop_name: 'Lapak Pak Yono', status: 'Mangkal' },
        { id: 2, name: 'Es Teh', category: 'Minuman', price: 3000, shop_name: 'Lapak Bu Ani', status: 'Berjalan' }
      ]);

      const result = await telegramService.handleIncomingMessage({
        chat: { id: 12345 },
        from: { first_name: 'Budi' },
        text: '/stok'
      });

      expect(result.handled).toBe(true);
      expect(result.replyText).toContain('DAFTAR PRODUK JAJANAN NEMUSNACK (Total: 2)');
      expect(result.replyText).toContain('Tahu Bulat');
      expect(result.replyText).toContain('Lapak Pak Yono');
    });

    it('memfilter produk berdasarkan kata kunci pada command /stok <keyword>', async () => {
      const searchSpy = vi.spyOn(productModel, 'searchProducts').mockResolvedValueOnce([
        { id: 3, name: 'Cilok Pedas', category: 'Gorengan', price: 7000, shop_name: 'Mang Ujang', status: 'Mangkal' }
      ]);

      const result = await telegramService.handleIncomingMessage({
        chat: { id: 12345 },
        from: { first_name: 'Budi' },
        text: '/stok cilok'
      });

      expect(searchSpy).toHaveBeenCalledWith('cilok');
      expect(result.replyText).toContain('Cilok Pedas');
    });

    it('mengizinkan Admin mengakses /statistik dan menolak non-Admin', async () => {
      const statsSpy = vi.spyOn(userModel, 'getDashboardStats').mockResolvedValueOnce({
        totalUsers: 12,
        totalSellers: 4,
        totalBuyers: 7,
        totalProducts: 20,
        totalReviews: 15,
        totalLogs: 120
      });

      // Non-admin ditolak
      const unauthorized = await telegramService.handleIncomingMessage({
        chat: { id: 111222333 },
        from: { first_name: 'Tamu' },
        text: '/statistik'
      });
      expect(unauthorized.replyText).toContain('Akses ditolak');
      expect(statsSpy).not.toHaveBeenCalled();

      // Admin diizinkan
      const authorized = await telegramService.handleIncomingMessage({
        chat: { id: 999888777 },
        from: { first_name: 'Admin' },
        text: '/statistik'
      });
      expect(statsSpy).toHaveBeenCalledTimes(1);
      expect(authorized.replyText).toContain('STATISTIK SISTEM NEMUSNACK');
      expect(authorized.replyText).toContain('Total Pengguna: 12');
      expect(authorized.replyText).toContain('Total Produk Jajanan: 20');
    });

    it('mengizinkan Admin mengakses /logs dan menolak non-Admin', async () => {
      const logsSpy = vi.spyOn(logModel, 'getRecentLogs').mockResolvedValueOnce([
        { method: 'POST', path: '/api/produk', status_code: 201, response_time_ms: 15, created_at: new Date().toISOString() }
      ]);

      const unauthorized = await telegramService.handleIncomingMessage({
        chat: { id: 555 },
        text: '/logs'
      });
      expect(unauthorized.replyText).toContain('Akses ditolak');
      expect(logsSpy).not.toHaveBeenCalled();

      const authorized = await telegramService.handleIncomingMessage({
        chat: { id: 999888777 },
        text: '/logs'
      });
      expect(logsSpy).toHaveBeenCalledWith(5);
      expect(authorized.replyText).toContain('5 LOG AKTIVITAS TERBARU');
      expect(authorized.replyText).toContain('/api/produk');
    });
  });

  describe('Long Polling (single active instance & offset)', () => {
    it('memastikan hanya ada satu proses polling aktif untuk satu bot token', () => {
      global.fetch = vi.fn().mockImplementation(() => new Promise(() => {}));

      const firstStart = telegramService.startPolling();
      const secondStart = telegramService.startPolling();

      expect(firstStart).toBe(true);
      expect(secondStart).toBe(false);
      expect(telegramService.getPollingStatus()).toBe(true);

      telegramService.stopPolling();
      expect(telegramService.getPollingStatus()).toBe(false);
    });

    it('memperbarui offset setelah memproses update di pollOnce', async () => {
      const fetchMock = vi.fn()
        .mockResolvedValueOnce({
          json: async () => ({
            ok: true,
            result: [
              {
                update_id: 500,
                message: { chat: { id: 123 }, from: { first_name: 'Ani' }, text: '/start' }
              }
            ]
          })
        })
        .mockResolvedValueOnce({
          json: async () => ({ ok: true, result: { message_id: 1 } })
        })
        .mockResolvedValueOnce({
          json: async () => ({ ok: true, result: [] })
        });
      global.fetch = fetchMock;

      const firstPoll = await telegramService.pollOnce();
      expect(firstPoll).toEqual({ ok: true, processed: 1 });

      const secondPoll = await telegramService.pollOnce();
      expect(secondPoll).toEqual({ ok: true, processed: 0 });

      const secondGetUpdatesBody = JSON.parse(fetchMock.mock.calls[2][1].body);
      expect(secondGetUpdatesBody.offset).toBe(501);
    });
  });
});
