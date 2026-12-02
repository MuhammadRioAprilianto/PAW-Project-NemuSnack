const request = require('supertest');
const db = require('../../config/db');
const loggerMiddleware = require('../../middlewares/loggerMiddleware');
const app = require('../../app');
const { sampleProducts, newProductPayload } = require('../fixtures/products');
const {
  adminUser,
  sellerUser,
  secondSellerUser,
  inactiveSellerUser,
  TEST_PASSWORD
} = require('../fixtures/users');

describe('Integration: REST API Produk, Review, Peta & Logs (/api/*)', () => {
  let productsStore;
  let reviewsStore;
  let nextProductId;

  beforeEach(() => {
    productsStore = sampleProducts.map((p) => ({ ...p }));
    reviewsStore = [];
    nextProductId = 100;

    vi.spyOn(db, 'query').mockImplementation(async (sql, params = []) => {
      if (sql.includes('INSERT INTO activity_logs')) {
        return { rows: [] };
      }

      // Auth lookup untuk session tests
      if (sql.includes('FROM users WHERE LOWER(email) = LOWER($1)')) {
        const email = String(params[0] || '').toLowerCase();
        const found = [adminUser, sellerUser, secondSellerUser].find(
          (u) => u.email.toLowerCase() === email
        );
        return { rows: found ? [found] : [] };
      }

      // Active sellers untuk GET /api/lapak/peta
      if (sql.includes("AND COALESCE(u.seller_status, 'Mangkal') IN")) {
        return { rows: [sellerUser, secondSellerUser] };
      }
      if (sql.includes('SELECT id, name, price, category, image') && sql.includes('WHERE seller_id = $1')) {
        const sellerId = Number(params[0]);
        return { rows: productsStore.filter((p) => p.seller_id === sellerId) };
      }

      // Search products
      if (sql.includes('LOWER(p.name) LIKE $1')) {
        const keyword = String(params[0] || '').replace(/%/g, '');
        const matched = productsStore.filter((p) =>
          [p.name, p.category, p.description, p.location, p.seller]
            .some((v) => String(v || '').toLowerCase().includes(keyword))
        );
        return { rows: matched };
      }

      // Get single product by ID
      if (sql.includes('WHERE p.id = $1')) {
        const id = Number(params[0]);
        const found = productsStore.find((p) => p.id === id);
        return { rows: found ? [found] : [] };
      }

      // Get all products
      if (sql.includes('FROM products p')) {
        return { rows: productsStore };
      }

      // Create product
      if (sql.includes('INSERT INTO products')) {
        const [seller_id, name, category, price, status, location, route, lat, lng, whatsapp, description, image] = params;
        const created = {
          id: nextProductId++,
          seller_id,
          seller: seller_id === sellerUser.id ? sellerUser.name : secondSellerUser.name,
          name,
          category,
          price,
          status,
          location,
          route,
          lat,
          lng,
          whatsapp,
          description,
          image,
          rating: 0,
          reviewsCount: 0
        };
        productsStore.push(created);
        return { rows: [created] };
      }

      // Update product
      if (sql.includes('UPDATE products')) {
        const [name, category, price, status, location, route, lat, lng, whatsapp, description, image, id] = params;
        const idx = productsStore.findIndex((p) => p.id === Number(id));
        if (idx === -1) return { rows: [] };
        productsStore[idx] = {
          ...productsStore[idx],
          name,
          category,
          price,
          status,
          location,
          route,
          lat,
          lng,
          whatsapp,
          description,
          image
        };
        return { rows: [productsStore[idx]] };
      }

      // Delete product
      if (sql.includes('DELETE FROM products WHERE id = $1')) {
        const id = Number(params[0]);
        const idx = productsStore.findIndex((p) => p.id === id);
        if (idx === -1) return { rowCount: 0, rows: [] };
        productsStore.splice(idx, 1);
        return { rowCount: 1, rows: [{ id }] };
      }

      // Insert review
      if (sql.includes('INSERT INTO reviews')) {
        const [product_id, user_id, rating, comment] = params;
        const review = { id: reviewsStore.length + 1, product_id, user_id, rating, comment };
        reviewsStore.push(review);
        return { rows: [review] };
      }

      // Logs queries
      if (sql.includes('FROM activity_logs')) {
        return { rows: [{ id: 1, method: 'GET', path: '/api/status', status_code: 200 }] };
      }

      return { rows: [] };
    });
  });

  it('GET /api/status mengembalikan status kesehatan API', async () => {
    const res = await request(app).get('/api/status');

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      success: true,
      status: 'OK',
      database: 'Connected (PostgreSQL)'
    });
  });

  it('melakukan alur CRUD produk lengkap: GET all -> POST -> GET one -> PUT -> DELETE -> GET 404', async () => {
    const listRes = await request(app).get('/api/produk');
    expect(listRes.status).toBe(200);
    expect(listRes.body.total).toBe(sampleProducts.length);

    // Validasi POST gagal jika nama/harga kosong
    const badCreate = await request(app).post('/api/produk').send({ name: 'Cilok' });
    expect(badCreate.status).toBe(400);
    expect(badCreate.body.success).toBe(false);

    // Create berhasil
    const createRes = await request(app).post('/api/produk').send(newProductPayload);
    expect(createRes.status).toBe(201);
    expect(createRes.body.success).toBe(true);
    const createdId = createRes.body.data.id;

    // Read by ID
    const detailRes = await request(app).get(`/api/produk/${createdId}`);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.data.name).toBe(newProductPayload.name);

    // Update
    const updateRes = await request(app)
      .put(`/api/produk/${createdId}`)
      .send({ price: 22000, status: 'Sedang Berjalan' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.price).toBe(22000);
    expect(updateRes.body.data.status).toBe('Sedang Berjalan');

    // Delete
    const deleteRes = await request(app).delete(`/api/produk/${createdId}`);
    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body.success).toBe(true);

    // Verifikasi sudah tidak ada
    const afterDeleteRes = await request(app).get(`/api/produk/${createdId}`);
    expect(afterDeleteRes.status).toBe(404);
  });

  it('menjaga otorisasi kepemilikan pada PUT & DELETE /api/produk/:id untuk penjual dan mengizinkan admin', async () => {
    const otherSellerAgent = request.agent(app);
    await otherSellerAgent
      .post('/login')
      .type('form')
      .send({ email: secondSellerUser.email, password: TEST_PASSWORD });

    // Produk ID 1 milik seller_id 2 (Pak Yono), tidak boleh diubah/dihapus Mas Danang (id 3)
    const putForbidden = await otherSellerAgent.put('/api/produk/1').send({ price: 5000 });
    expect(putForbidden.status).toBe(403);

    const delForbidden = await otherSellerAgent.delete('/api/produk/1');
    expect(delForbidden.status).toBe(403);

    // Admin boleh memoderasi (menghapus) produk manapun
    const adminAgent = request.agent(app);
    await adminAgent
      .post('/login')
      .type('form')
      .send({ email: adminUser.email, password: TEST_PASSWORD });

    const delAdmin = await adminAgent.delete('/api/produk/1');
    expect(delAdmin.status).toBe(200);
  });

  it('mengembalikan 404 pada PUT/DELETE produk yang tidak ditemukan dan 404 pada endpoint API tak dikenal', async () => {
    const putMissing = await request(app).put('/api/produk/9999').send({ price: 10000 });
    expect(putMissing.status).toBe(404);

    const delMissing = await request(app).delete('/api/produk/9999');
    expect(delMissing.status).toBe(404);

    const unknownRoute = await request(app).get('/api/route-yang-tidak-ada');
    expect(unknownRoute.status).toBe(404);
    expect(unknownRoute.body.success).toBe(false);
  });

  it('GET /api/rekomendasi melayani pencarian normal, filter "murah", tanpa query, dan fallback', async () => {
    const defaultRes = await request(app).get('/api/rekomendasi');
    expect(defaultRes.status).toBe(200);
    expect(defaultRes.body.recommendations).toHaveLength(3);

    const pedasRes = await request(app).get('/api/rekomendasi?q=pedas');
    expect(pedasRes.status).toBe(200);
    expect(pedasRes.body.recommendations.some((p) => p.category === 'Pedas')).toBe(true);

    const murahRes = await request(app).get('/api/rekomendasi?q=murah');
    expect(murahRes.status).toBe(200);
    expect(murahRes.body.recommendations.every((p) => p.price <= 12000)).toBe(true);

    const fallbackRes = await request(app).get('/api/rekomendasi?q=sushi');
    expect(fallbackRes.status).toBe(200);
    expect(fallbackRes.body.recommendations).toHaveLength(2);
  });

  it('POST /api/produk/:id/reviews memvalidasi rating 1-5 & komentar lalu menyimpan ulasan', async () => {
    const badRating = await request(app)
      .post('/api/produk/1/reviews')
      .send({ rating: 6, comment: 'Terlalu tinggi' });
    expect(badRating.status).toBe(400);

    const emptyComment = await request(app)
      .post('/api/produk/1/reviews')
      .send({ rating: 5, comment: '   ' });
    expect(emptyComment.status).toBe(400);

    const okReview = await request(app)
      .post('/api/produk/1/reviews')
      .send({ rating: 5, comment: 'Cokelatnya lumer sekali!' });
    expect(okReview.status).toBe(201);
    expect(okReview.body.data).toMatchObject({
      product_id: 1,
      rating: 5,
      comment: 'Cokelatnya lumer sekali!'
    });

    db.query.mockRejectedValueOnce(new Error('DB review error'));
    const reviewErr = await request(app)
      .post('/api/produk/1/reviews')
      .send({ rating: 5, comment: 'Gagal simpan' });
    expect(reviewErr.status).toBe(500);
    expect(reviewErr.body.success).toBe(false);
  });

  it('GET /api/lapak/peta hanya mengembalikan lapak aktif dan menangani error database', async () => {
    const mapRes = await request(app).get('/api/lapak/peta');
    expect(mapRes.status).toBe(200);
    expect(mapRes.body.total).toBe(2);
    expect(mapRes.body.data.some((s) => s.id === inactiveSellerUser.id)).toBe(false);

    db.query.mockRejectedValueOnce(new Error('DB connection error'));
    const errRes = await request(app).get('/api/lapak/peta');
    expect(errRes.status).toBe(500);
    expect(errRes.body.success).toBe(false);
  });

  it('GET /api/logs dan GET /api/logs/latest mengembalikan riwayat dari memory, fallback database, dan status 500 saat error', async () => {
    // Trigger minimal satu request yang tercatat logger
    await request(app).get('/api/status');

    const latestRes = await request(app).get('/api/logs/latest');
    expect(latestRes.status).toBe(200);
    expect(latestRes.body.success).toBe(true);
    expect(latestRes.body.source).toBe('memory');
    expect(latestRes.body.data.path).toBe('/api/status');

    const logsRes = await request(app).get('/api/logs?limit=10');
    expect(logsRes.status).toBe(200);
    expect(logsRes.body.success).toBe(true);
    expect(logsRes.body.source).toBe('memory+database');
    expect(Array.isArray(logsRes.body.data)).toBe(true);
    expect(logsRes.body.data.some((l) => l.path === '/api/logs')).toBe(false);

    // Fallback ke database saat memory log kosong
    const latestMemorySpy = vi.spyOn(loggerMiddleware, 'getLatestMemoryLog').mockReturnValue(null);
    const latestDbRes = await request(app).get('/api/logs/latest');
    expect(latestDbRes.status).toBe(200);
    expect(latestDbRes.body.source).toBe('database');

    const memoryLogsSpy = vi.spyOn(loggerMiddleware, 'getMemoryLogs').mockReturnValue([]);
    const logsDbRes = await request(app).get('/api/logs');
    expect(logsDbRes.status).toBe(200);
    expect(logsDbRes.body.source).toBe('database');

    // Penanganan error DB pada /api/logs/latest dan /api/logs
    db.query.mockRejectedValueOnce(new Error('DB logs error'));
    const latestErr = await request(app).get('/api/logs/latest');
    expect(latestErr.status).toBe(500);

    db.query.mockRejectedValueOnce(new Error('DB logs error'));
    const logsErr = await request(app).get('/api/logs');
    expect(logsErr.status).toBe(500);

    latestMemorySpy.mockRestore();
    memoryLogsSpy.mockRestore();
  });
});
