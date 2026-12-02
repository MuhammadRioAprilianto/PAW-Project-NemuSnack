const EventEmitter = require('events');
const db = require('../../../config/db');
const loggerMiddleware = require('../../../middlewares/loggerMiddleware');
const { sessionUsers } = require('../../fixtures/users');

function createMockRes(statusCode = 200) {
  const res = new EventEmitter();
  res.statusCode = statusCode;
  res.statusMessage = 'OK';
  res.json = vi.fn((data) => data);
  res.redirect = vi.fn((url) => url);
  res.render = vi.fn((view) => view);
  res.send = vi.fn((body) => body);
  return res;
}

describe('middlewares/loggerMiddleware', () => {
  beforeEach(() => {
    vi.spyOn(db, 'query').mockResolvedValue({ rows: [] });
  });

  it('menangkap res.json, menyensor password/secret/token, dan mencatat log ke memory serta database', async () => {
    const req = {
      method: 'POST',
      originalUrl: '/login',
      path: '/login',
      body: {
        email: 'budi@gmail.com',
        password: 'rahasia',
        nested: { apiSecret: 'abc', authToken: 'xyz', items: [{ pass: '123' }] }
      },
      query: {},
      headers: { 'x-forwarded-for': '10.0.0.5' },
      socket: { remoteAddress: '127.0.0.1' },
      session: { user: sessionUsers.pembeli }
    };
    const res = createMockRes(200);
    const next = vi.fn();

    loggerMiddleware(req, res, next);
    expect(next).toHaveBeenCalledTimes(1);

    res.json({ success: true, message: 'Login ok' });
    res.emit('finish');
    await Promise.resolve();

    const latest = loggerMiddleware.getLatestMemoryLog();
    expect(latest).toBeTruthy();
    expect(latest.action).toBe('Autentikasi Masuk Akun (POST)');
    expect(latest.ip).toBe('10.0.0.5');
    expect(latest.user_email).toBe(sessionUsers.pembeli.email);
    expect(latest.request_payload.password).toBe('••••••••');
    expect(latest.request_payload.nested.apiSecret).toBe('••••••••');
    expect(latest.request_payload.nested.authToken).toBe('••••••••');
    expect(latest.request_payload.nested.items[0].pass).toBe('••••••••');
    expect(latest.response_data).toEqual({ success: true, message: 'Login ok' });
    expect(req.session.lastActivityLog).toEqual(latest);
    expect(db.query).toHaveBeenCalledTimes(1);
  });

  it('menangkap res.redirect dan res.render dengan metadata yang sesuai', async () => {
    const reqRedirect = {
      method: 'POST',
      originalUrl: '/register',
      path: '/register',
      body: {},
      query: { ref: 'promo' },
      headers: {},
      socket: { remoteAddress: '127.0.0.1' },
      session: {}
    };
    const resRedirect = createMockRes(302);
    loggerMiddleware(reqRedirect, resRedirect, vi.fn());
    resRedirect.redirect('/menu');
    resRedirect.emit('finish');

    expect(loggerMiddleware.getLatestMemoryLog().response_data).toMatchObject({
      redirect: true,
      targetUrl: '/menu',
      statusCode: 302
    });
    expect(loggerMiddleware.getLatestMemoryLog().action).toBe('Daftar Akun Baru (POST)');

    const reqRender = {
      method: 'GET',
      originalUrl: '/menu',
      path: '/menu',
      body: {},
      query: {},
      headers: {},
      socket: { remoteAddress: '127.0.0.1' }
    };
    const resRender = createMockRes(200);
    loggerMiddleware(reqRender, resRender, vi.fn());
    resRender.render('pages/menu', { title: 'Katalog', error: null, success: 'Loaded' });
    resRender.emit('finish');

    expect(loggerMiddleware.getLatestMemoryLog().response_data).toEqual({
      view: 'pages/menu',
      statusCode: 200,
      title: 'Katalog',
      error: null,
      success: 'Loaded'
    });

    const resRenderNoOpts = createMockRes(200);
    loggerMiddleware({
      method: 'GET',
      originalUrl: '/produk/9',
      path: '/produk/9',
      body: {},
      query: {},
      headers: {},
      socket: {}
    }, resRenderNoOpts, vi.fn());
    resRenderNoOpts.render('pages/product-detail');
    resRenderNoOpts.emit('finish');
    expect(loggerMiddleware.getLatestMemoryLog().response_data).toEqual({
      view: 'pages/product-detail',
      statusCode: 200,
      title: 'pages/product-detail',
      error: null,
      success: null
    });
  });

  it('menangkap res.send untuk JSON string, HTML document, object, angka, dan teks biasa', () => {
    const cases = [
      { url: '/api/produk', method: 'GET', payload: '{"ok":true}', expected: { ok: true } },
      { url: '/api/produk/1', method: 'PUT', payload: '{invalid-json', expected: { data: '{invalid-json' } },
      { url: '/', method: 'GET', payload: '<!DOCTYPE html><html></html>', expected: { type: 'HTML Document', contentLength: 28, statusCode: 200 } },
      { url: '/produk/1', method: 'GET', payload: 'Plain text response', expected: { message: 'Plain text response', statusCode: 200 } },
      { url: '/api/produk/1', method: 'DELETE', payload: { deleted: true }, expected: { deleted: true } },
      { url: '/api/produk/1', method: 'PATCH', payload: 12345, expected: { statusCode: 200, statusMessage: 'OK' } }
    ];

    for (const item of cases) {
      const req = {
        method: item.method,
        originalUrl: item.url,
        path: item.url,
        body: {},
        query: {},
        headers: {},
        socket: {}
      };
      const res = createMockRes(200);
      loggerMiddleware(req, res, vi.fn());
      res.send(item.payload);
      res.emit('finish');
      expect(loggerMiddleware.getLatestMemoryLog().response_data).toEqual(item.expected);
    }
  });

  it('memetakan nama aksi yang deskriptif untuk semua grup route', () => {
    const routes = [
      ['GET', '/register', 'Buka Halaman Register (GET)'],
      ['GET', '/login', 'Buka Halaman Login (GET)'],
      ['GET', '/logout', 'Keluar Akun / Logout'],
      ['POST', '/api/produk', 'Tambah jajanan'],
      ['POST', '/api/produk/1/reviews', 'Kirim ulasan dan rating'],
      ['GET', '/api/produk/1', 'Lihat detail jajanan'],
      ['POST', '/api/chat', 'Kirim pesan ke Asisten NemuSnack'],
      ['GET', '/api/rekomendasi?q=pedas', 'Minta rekomendasi jajanan'],
      ['GET', '/api/status', 'Periksa ketersediaan layanan'],
      ['GET', '/penjual/dashboard', 'Buka dashboard lapak'],
      ['POST', '/penjual/status-location', 'Perbarui status dan lokasi lapak'],
      ['POST', '/penjual/products', 'Tambah menu jajanan'],
      ['GET', '/penjual/products/1/edit', 'Buka Form Edit Menu (GET)'],
      ['POST', '/penjual/products/1/edit', 'Simpan Perubahan Menu Penjual (POST)'],
      ['POST', '/penjual/products/1/delete', 'Hapus Menu Jajanan Penjual (POST)'],
      ['GET', '/admin/dashboard', 'Akses Dashboard Monitoring Admin (GET)'],
      ['POST', '/admin/users/2/role', 'Ubah Role Pengguna oleh Admin (POST)'],
      ['POST', '/admin/users/2/delete', 'Hapus Pengguna oleh Admin (POST)'],
      ['POST', '/admin/products/1/delete', 'Moderasi Hapus Jajanan oleh Admin (POST)'],
      ['GET', '/custom/unknown', 'GET /custom/unknown']
    ];

    for (const [method, url, expectedAction] of routes) {
      const req = {
        method,
        originalUrl: url,
        path: url.split('?')[0],
        body: {},
        query: {},
        headers: {},
        socket: { remoteAddress: '127.0.0.1' }
      };
      const res = createMockRes(200);
      loggerMiddleware(req, res, vi.fn());
      res.emit('finish');
      expect(loggerMiddleware.getLatestMemoryLog().action).toBe(expectedAction);
    }
  });

  it('melewati pencatatan untuk aset statis, /api/logs, dan GET /api/lapak/peta serta menahan error DB', async () => {
    const beforeCount = loggerMiddleware.getMemoryLogs().length;

    const skippedRequests = [
      { method: 'GET', originalUrl: '/assets/images/snack-piscok.jpg', path: '/assets/images/snack-piscok.jpg' },
      { method: 'GET', originalUrl: '/style.css', path: '/style.css' },
      { method: 'GET', originalUrl: '/api/logs?limit=10', path: '/api/logs' },
      { method: 'GET', originalUrl: '/api/lapak/peta', path: '/api/lapak/peta' }
    ];

    for (const r of skippedRequests) {
      const req = { ...r, body: {}, query: {}, headers: {}, socket: {} };
      const res = createMockRes(200);
      loggerMiddleware(req, res, vi.fn());
      res.emit('finish');
    }

    expect(loggerMiddleware.getMemoryLogs().length).toBe(beforeCount);
    expect(db.query).not.toHaveBeenCalled();

    // Uji batas ring buffer maksimal 50 & error DB tidak melempar unhandled rejection
    db.query.mockRejectedValue(new Error('DB write failed'));
    for (let i = 0; i < 55; i++) {
      const req = {
        method: 'GET',
        originalUrl: `/produk/${i}`,
        path: `/produk/${i}`,
        body: {},
        query: {},
        headers: {},
        socket: {}
      };
      const res = createMockRes(200);
      loggerMiddleware(req, res, vi.fn());
      res.emit('finish');
    }
    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(loggerMiddleware.getMemoryLogs().length).toBe(50);
  });
});
