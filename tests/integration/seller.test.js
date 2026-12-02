const fs = require('fs');
const path = require('path');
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
const { sellerReviews } = require('../fixtures/reviews');

const SMOKE_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/1ioAAAAASUVORK5CYII=',
  'base64'
);

describe('Integration: Operasional Penjual (/penjual/*)', () => {
  let productsStore;
  let currentSeller;
  let uploadedFiles;
  let nextProductId;

  beforeEach(() => {
    productsStore = sampleProducts.map((p) => ({ ...p }));
    currentSeller = { ...sellerUser };
    uploadedFiles = [];
    nextProductId = 50;

    vi.spyOn(db, 'query').mockImplementation(async (sql, params = []) => {
      if (sql.includes('INSERT INTO activity_logs')) {
        return { rows: [] };
      }
      if (sql.includes('FROM users WHERE LOWER(email) = LOWER($1)')) {
        const email = String(params[0] || '').toLowerCase();
        const found = [currentSeller, secondSellerUser, buyerUser].find(
          (u) => u.email.toLowerCase() === email
        );
        return { rows: found ? [found] : [] };
      }
      if (sql.includes('FROM users WHERE id = $1')) {
        const id = Number(params[0]);
        if (id === currentSeller.id) return { rows: [currentSeller] };
        if (id === secondSellerUser.id) return { rows: [secondSellerUser] };
        return { rows: [] };
      }
      if (sql.includes('WHERE p.seller_id = $1') && sql.includes('FROM products p')) {
        const sellerId = Number(params[0]);
        return { rows: productsStore.filter((p) => p.seller_id === sellerId) };
      }
      if (sql.includes('FROM reviews r') && sql.includes('WHERE p.seller_id = $1')) {
        return { rows: sellerReviews };
      }
      if (sql.includes('WHERE p.id = $1') && sql.includes('FROM products p')) {
        const id = Number(params[0]);
        const found = productsStore.find((p) => p.id === id);
        return { rows: found ? [found] : [] };
      }
      if (sql.includes('INSERT INTO products')) {
        const [seller_id, name, category, price, status, location, route, lat, lng, whatsapp, description, image] = params;
        const created = {
          id: nextProductId++,
          seller_id,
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
        if (image && image.startsWith('/uploads/')) {
          uploadedFiles.push(path.join(__dirname, '../../public', image.replace(/^\//, '')));
        }
        return { rows: [created] };
      }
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
        if (image && image.startsWith('/uploads/')) {
          uploadedFiles.push(path.join(__dirname, '../../public', image.replace(/^\//, '')));
        }
        return { rows: [productsStore[idx]] };
      }
      if (sql.includes('DELETE FROM products WHERE id = $1')) {
        const id = Number(params[0]);
        const idx = productsStore.findIndex((p) => p.id === id);
        if (idx === -1) return { rowCount: 0, rows: [] };
        productsStore.splice(idx, 1);
        return { rowCount: 1, rows: [{ id }] };
      }
      return { rows: [] };
    });

    vi.spyOn(db.pool, 'connect').mockImplementation(async () => ({
      query: vi.fn(async (sql, params = []) => {
        if (sql.includes('UPDATE users')) {
          const [status, location, route, lat, lng, routePointsJson, id] = params;
          if (Number(id) !== currentSeller.id) return { rows: [] };
          currentSeller = {
            ...currentSeller,
            seller_status: status || currentSeller.seller_status,
            seller_location: location || currentSeller.seller_location,
            seller_route: route || currentSeller.seller_route,
            seller_lat: lat ?? currentSeller.seller_lat,
            seller_lng: lng ?? currentSeller.seller_lng,
            seller_route_points: routePointsJson ? JSON.parse(routePointsJson) : currentSeller.seller_route_points
          };
          return { rows: [currentSeller] };
        }
        return { rows: [] };
      }),
      release: vi.fn()
    }));
  });

  afterEach(() => {
    for (const filePath of uploadedFiles) {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  });

  it('mengalihkan tamu ke /login dan menolak role pembeli dengan status 403', async () => {
    const guestRes = await request(app).get('/penjual/dashboard');
    expect(guestRes.status).toBe(302);
    expect(guestRes.headers.location).toBe('/login?redirect=%2Fpenjual%2Fdashboard');

    const buyerAgent = request.agent(app);
    await buyerAgent
      .post('/login')
      .type('form')
      .send({ email: buyerUser.email, password: TEST_PASSWORD });

    const buyerAccess = await buyerAgent.get('/penjual/dashboard');
    expect(buyerAccess.status).toBe(403);
  });

  it('menampilkan dashboard penjual beserta peta, formulir unggah gambar, dan ulasan pembeli', async () => {
    const sellerAgent = request.agent(app);
    await sellerAgent
      .post('/login')
      .type('form')
      .send({ email: sellerUser.email, password: TEST_PASSWORD });

    const dashRes = await sellerAgent.get('/penjual/dashboard');

    expect(dashRes.status).toBe(200);
    expect(dashRes.text).toContain('seller-location-map');
    expect(dashRes.text).toContain('route_points');
    expect(dashRes.text).toContain('Pisang Cokelat Lumer Pak Yono');
  });

  it('memperbarui status & koordinat lokasi lapak serta memvalidasi input yang salah', async () => {
    const sellerAgent = request.agent(app);
    await sellerAgent
      .post('/login')
      .type('form')
      .send({ email: sellerUser.email, password: TEST_PASSWORD });

    const validUpdate = await sellerAgent
      .post('/penjual/status-location')
      .type('form')
      .send({
        status: 'Sedang Berjalan',
        location: 'Depan Fakultas Teknik',
        route: 'Keliling sore 16.00 - 20.00',
        lat: '-7.7655',
        lng: '110.3790',
        route_points: JSON.stringify([[-7.7655, 110.379], [-7.766, 110.3795]])
      });

    expect(validUpdate.status).toBe(302);
    expect(validUpdate.headers.location).toBe('/penjual/dashboard?msg=Status+dan+posisi+lapak+berhasil+diperbarui');
    expect(currentSeller.seller_status).toBe('Sedang Berjalan');

    const invalidStatus = await sellerAgent
      .post('/penjual/status-location')
      .type('form')
      .send({ status: 'StatusTidakSah', lat: '-7.76', lng: '110.38' });
    expect(invalidStatus.status).toBe(302);
    expect(invalidStatus.headers.location).toContain('error=Status+operasional+tidak+valid');
  });

  it('melakukan tambah produk dengan unggah gambar multipart, edit, dan hapus produk dengan validasi kepemilikan', async () => {
    const sellerAgent = request.agent(app);
    await sellerAgent
      .post('/login')
      .type('form')
      .send({ email: sellerUser.email, password: TEST_PASSWORD });

    // Upload format salah harus ditolak middleware handleProductImage
    const badUpload = await sellerAgent
      .post('/penjual/products')
      .field('name', 'Produk File Salah')
      .field('price', '10000')
      .attach('image', Buffer.from('plain text'), { filename: 'note.txt', contentType: 'text/plain' });
    expect(badUpload.status).toBe(302);
    expect(badUpload.headers.location).toContain('/penjual/dashboard?error=');

    // Upload gambar PNG valid berhasil
    const goodUpload = await sellerAgent
      .post('/penjual/products')
      .field('name', 'Piscok Keju Spesial Test')
      .field('category', 'Manis')
      .field('price', '15000')
      .field('description', 'Deskripsi test')
      .attach('image', SMOKE_PNG, { filename: 'piscok.png', contentType: 'image/png' });

    expect(goodUpload.status).toBe(302);
    expect(goodUpload.headers.location).toBe('/penjual/dashboard?msg=Produk+baru+berhasil+ditambahkan');

    const created = productsStore.find((p) => p.name === 'Piscok Keju Spesial Test');
    expect(created).toBeDefined();
    expect(created.image).toMatch(/^\/uploads\/snack-.*\.png$/);

    // Buka halaman edit produk milik sendiri
    const editPage = await sellerAgent.get(`/penjual/products/${created.id}/edit`);
    expect(editPage.status).toBe(200);
    expect(editPage.text).toContain('Piscok Keju Spesial Test');

    // Update produk milik sendiri
    const updateRes = await sellerAgent
      .post(`/penjual/products/${created.id}/edit`)
      .type('form')
      .send({ name: 'Piscok Keju Updated', price: '16000', category: 'Manis' });
    expect(updateRes.status).toBe(302);
    expect(updateRes.headers.location).toBe('/penjual/dashboard?msg=Produk+berhasil+diperbarui');

    // Tidak boleh edit atau hapus produk milik penjual lain (produk ID 2 milik Mas Danang)
    const deniedEdit = await sellerAgent.get('/penjual/products/2/edit');
    expect(deniedEdit.status).toBe(302);
    expect(deniedEdit.headers.location).toBe('/penjual/dashboard?error=Akses+ditolak');

    const deniedDelete = await sellerAgent.post('/penjual/products/2/delete');
    expect(deniedDelete.status).toBe(302);
    expect(deniedDelete.headers.location).toBe('/penjual/dashboard?error=Akses+ditolak');

    // Hapus produk milik sendiri
    const deleteRes = await sellerAgent.post(`/penjual/products/${created.id}/delete`);
    expect(deleteRes.status).toBe(302);
    expect(deleteRes.headers.location).toBe('/penjual/dashboard?msg=Produk+berhasil+dihapus');
  });
});
