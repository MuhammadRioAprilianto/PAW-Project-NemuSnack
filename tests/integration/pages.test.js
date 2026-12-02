const request = require('supertest');
const db = require('../../config/db');
const app = require('../../app');
const {
  TEST_PASSWORD,
  sellerUser,
  secondSellerUser,
  buyerUser
} = require('../fixtures/users');
const { sampleProducts } = require('../fixtures/products');
const { sampleReviews, sellerReviews } = require('../fixtures/reviews');

describe('Integration: Halaman Publik, Pencarian, Direktori Lapak & Ulasan', () => {
  let reviewsStore;

  beforeEach(() => {
    reviewsStore = [...sampleReviews];

    vi.spyOn(db, 'query').mockImplementation(async (sql, params = []) => {
      if (sql.includes('INSERT INTO activity_logs')) {
        return { rows: [] };
      }
      if (sql.includes('FROM users WHERE LOWER(email) = LOWER($1)')) {
        const email = String(params[0] || '').toLowerCase();
        const found = [sellerUser, secondSellerUser, buyerUser].find(
          (u) => u.email.toLowerCase() === email
        );
        return { rows: found ? [found] : [] };
      }
      if (sql.includes("AND COALESCE(u.seller_status, 'Mangkal') IN")) {
        return { rows: [sellerUser, secondSellerUser] };
      }
      if (sql.includes("WHERE u.role = 'penjual'")) {
        return { rows: [sellerUser, secondSellerUser] };
      }
      if (sql.includes("WHERE u.id = $1 AND u.role = 'penjual'")) {
        const id = Number(params[0]);
        const found = [sellerUser, secondSellerUser].find((u) => u.id === id);
        return { rows: found ? [found] : [] };
      }
      if (sql.includes('SELECT id, name, price, category, image') && sql.includes('WHERE seller_id = $1')) {
        const sellerId = Number(params[0]);
        return { rows: sampleProducts.filter((p) => p.seller_id === sellerId) };
      }
      if (sql.includes('WHERE p.seller_id = $1') && sql.includes('FROM products p')) {
        const sellerId = Number(params[0]);
        return { rows: sampleProducts.filter((p) => p.seller_id === sellerId) };
      }
      if (sql.includes('WHERE p.id = $1') && sql.includes('FROM products p')) {
        const id = Number(params[0]);
        const found = sampleProducts.find((p) => p.id === id);
        return { rows: found ? [found] : [] };
      }
      if (sql.includes('FROM products p')) {
        return { rows: sampleProducts };
      }
      if (sql.includes('FROM reviews r') && sql.includes('WHERE r.product_id = $1')) {
        return { rows: reviewsStore };
      }
      if (sql.includes('FROM reviews r') && sql.includes('WHERE p.seller_id = $1')) {
        return { rows: sellerReviews };
      }
      if (sql.includes('INSERT INTO reviews')) {
        const [product_id, user_id, rating, comment] = params;
        const created = {
          id: reviewsStore.length + 10,
          product_id,
          user_id,
          rating,
          comment,
          user_name: buyerUser.name,
          created_at: new Date().toISOString()
        };
        reviewsStore.push(created);
        return { rows: [created] };
      }
      return { rows: [] };
    });
  });

  it('merender beranda (/), katalog (/menu), dan pencarian nama produk', async () => {
    const homeRes = await request(app).get('/');
    expect(homeRes.status).toBe(200);
    expect(homeRes.text).toContain('id="ai-assistant"');
    expect(homeRes.text).toContain('Pisang Cokelat Lumer Pak Yono');

    const menuRes = await request(app).get('/menu');
    expect(menuRes.status).toBe(200);
    expect(menuRes.text).toContain('Telur Gulung Crispy Mas Danang');

    const searchRes = await request(app).get('/menu?q=Telur%20Gulung');
    expect(searchRes.status).toBe(200);
    expect(searchRes.text).toContain('Telur Gulung Crispy Mas Danang');
    expect(searchRes.text).not.toContain('Pisang Cokelat Lumer Pak Yono');

    const emptySearchRes = await request(app).get('/menu?q=TidakAdaJajananIni');
    expect(emptySearchRes.status).toBe(200);
    expect(emptySearchRes.text).toContain('Jajanan tidak ditemukan');
  });

  it('merender direktori lapak (/lapak) dan profil lapak (/lapak/:id) beserta 404 saat tidak ditemukan', async () => {
    const dirRes = await request(app).get('/lapak');
    expect(dirRes.status).toBe(200);
    expect(dirRes.text).toContain('Lapak / PKL');
    expect(dirRes.text).toContain('Lapak Gerobak Pak Yono');

    const filteredDir = await request(app).get('/lapak?q=Pogung');
    expect(filteredDir.status).toBe(200);
    expect(filteredDir.text).toContain('Telur Gulung Mas Danang');
    expect(filteredDir.text).not.toContain('Lapak Gerobak Pak Yono');

    const detailRes = await request(app).get('/lapak/2');
    expect(detailRes.status).toBe(200);
    expect(detailRes.text).toContain('Katalog Lapak');

    const notFoundRes = await request(app).get('/lapak/999');
    expect(notFoundRes.status).toBe(404);
  });

  it('merender detail produk (/produk/:id), menangani 404, serta alur pengiriman ulasan pembeli', async () => {
    const detailRes = await request(app).get('/produk/1');
    expect(detailRes.status).toBe(200);
    expect(detailRes.text).toContain('Pisang Cokelat Lumer Pak Yono');

    const missingProduct = await request(app).get('/produk/999');
    expect(missingProduct.status).toBe(404);

    // Tamu mengirim ulasan diarahkan ke login
    const guestReview = await request(app)
      .post('/produk/1/reviews')
      .type('form')
      .send({ rating: '5', comment: 'Enak sekali' });
    expect(guestReview.status).toBe(302);
    expect(guestReview.headers.location).toBe('/login?redirect=/produk/1');

    // Pembeli login mengirim ulasan valid dan invalid
    const buyerAgent = request.agent(app);
    await buyerAgent
      .post('/login')
      .type('form')
      .send({ email: buyerUser.email, password: TEST_PASSWORD });

    const invalidReview = await buyerAgent
      .post('/produk/1/reviews')
      .type('form')
      .send({ rating: '7', comment: 'Invalid' });
    expect(invalidReview.status).toBe(302);
    expect(invalidReview.headers.location).toBe('/produk/1?error=Rating+dan+komentar+ulasan+wajib+diisi');

    const validReview = await buyerAgent
      .post('/produk/1/reviews')
      .type('form')
      .send({ rating: '5', comment: 'Cokelat lumer terenak!' });
    expect(validReview.status).toBe(302);
    expect(validReview.headers.location).toBe('/produk/1?msg=Terima+kasih!+Ulasan+Anda+berhasil+ditambahkan');
    expect(reviewsStore.some((r) => r.comment === 'Cokelat lumer terenak!')).toBe(true);
  });

  it('menangani route HTML yang tidak ditemukan (404) dan malformed JSON payload pada global error handler (500)', async () => {
    const notFoundPage = await request(app).get('/rute-acak-tidak-ada');
    expect(notFoundPage.status).toBe(404);
    expect(notFoundPage.text).toContain('Halaman Tidak Ditemukan');

    const malformedJsonApi = await request(app)
      .post('/api/produk')
      .set('Content-Type', 'application/json')
      .send('{"name": ');
    expect(malformedJsonApi.status).toBe(500);
    expect(malformedJsonApi.body.success).toBe(false);

    const malformedJsonWeb = await request(app)
      .post('/login')
      .set('Content-Type', 'application/json')
      .send('{"email": ');
    expect(malformedJsonWeb.status).toBe(500);
    expect(malformedJsonWeb.text).toContain('Halaman Tidak Ditemukan');
  });
});
