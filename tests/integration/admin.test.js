const request = require('supertest');
const db = require('../../config/db');
const app = require('../../app');
const {
  TEST_PASSWORD,
  adminUser,
  sellerUser,
  buyerUser,
  allUsers
} = require('../fixtures/users');
const { sampleProducts } = require('../fixtures/products');
const { sampleLogs } = require('../fixtures/logs');

describe('Integration: Panel Admin (/admin/*)', () => {
  let usersStore;
  let productsStore;

  beforeEach(() => {
    usersStore = allUsers.map((u) => ({ ...u }));
    productsStore = sampleProducts.map((p) => ({ ...p }));

    vi.spyOn(db, 'query').mockImplementation(async (sql, params = []) => {
      if (sql.includes('INSERT INTO activity_logs')) {
        return { rows: [] };
      }
      if (sql.includes('FROM users WHERE LOWER(email) = LOWER($1)')) {
        const email = String(params[0] || '').toLowerCase();
        const found = [adminUser, sellerUser, buyerUser].find(
          (u) => u.email.toLowerCase() === email
        );
        return { rows: found ? [found] : [] };
      }
      if (sql.includes('AS "totalUsers"')) {
        return {
          rows: [{
            totalUsers: String(usersStore.length),
            totalSellers: String(usersStore.filter((u) => u.role === 'penjual').length),
            totalBuyers: String(usersStore.filter((u) => u.role === 'pembeli').length),
            totalProducts: String(productsStore.length),
            totalReviews: '5',
            totalLogs: String(sampleLogs.length)
          }]
        };
      }
      if (sql.includes('FROM users u') && sql.includes('GROUP BY u.id')) {
        return { rows: usersStore };
      }
      if (sql.includes('FROM activity_logs')) {
        return { rows: sampleLogs };
      }
      if (sql.includes('FROM products p')) {
        return { rows: productsStore };
      }
      if (sql.includes('UPDATE users SET role = $1')) {
        const [role, id] = params;
        const user = usersStore.find((u) => u.id === Number(id));
        if (!user) return { rows: [] };
        user.role = role;
        return { rows: [user] };
      }
      if (sql.includes('DELETE FROM users WHERE id = $1')) {
        const id = Number(params[0]);
        const idx = usersStore.findIndex((u) => u.id === id);
        if (idx === -1) return { rowCount: 0, rows: [] };
        usersStore.splice(idx, 1);
        return { rowCount: 1, rows: [{ id }] };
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
  });

  it('melindungi semua route admin dari tamu (302 login) dan role non-admin (403)', async () => {
    const guestRes = await request(app).get('/admin/dashboard');
    expect(guestRes.status).toBe(302);
    expect(guestRes.headers.location).toBe('/login?redirect=%2Fadmin%2Fdashboard');

    const sellerAgent = request.agent(app);
    await sellerAgent
      .post('/login')
      .type('form')
      .send({ email: sellerUser.email, password: TEST_PASSWORD });

    const forbiddenRes = await sellerAgent.get('/admin/dashboard');
    expect(forbiddenRes.status).toBe(403);
  });

  it('merender dashboard admin dan menjalankan ubah role, hapus user, cegah hapus diri sendiri, dan moderasi produk', async () => {
    const adminAgent = request.agent(app);
    await adminAgent
      .post('/login')
      .type('form')
      .send({ email: adminUser.email, password: TEST_PASSWORD });

    const dashRes = await adminAgent.get('/admin/dashboard');
    expect(dashRes.status).toBe(200);
    expect(dashRes.text).toContain('Dashboard Monitoring');
    expect(dashRes.text).toContain('Budi Santoso');
    expect(dashRes.text).toContain('Event &amp; Activity Log Monitor');

    // Ubah role tidak valid
    const badRole = await adminAgent
      .post('/admin/users/8/role')
      .type('form')
      .send({ role: 'root' });
    expect(badRole.status).toBe(302);
    expect(badRole.headers.location).toBe('/admin/dashboard?error=Role+tidak+valid');

    // Ubah role valid
    const okRole = await adminAgent
      .post('/admin/users/8/role')
      .type('form')
      .send({ role: 'penjual' });
    expect(okRole.status).toBe(302);
    expect(okRole.headers.location).toBe('/admin/dashboard?msg=Role+pengguna+berhasil+diperbarui');
    expect(usersStore.find((u) => u.id === 8).role).toBe('penjual');

    // Cegah admin menghapus akun sendiri (id 1)
    const selfDelete = await adminAgent.post('/admin/users/1/delete');
    expect(selfDelete.status).toBe(302);
    expect(selfDelete.headers.location).toBe('/admin/dashboard?error=Tidak+dapat+menghapus+akun+Anda+sendiri');

    // Hapus user lain (id 8)
    const delUser = await adminAgent.post('/admin/users/8/delete');
    expect(delUser.status).toBe(302);
    expect(delUser.headers.location).toBe('/admin/dashboard?msg=Pengguna+berhasil+dihapus');
    expect(usersStore.some((u) => u.id === 8)).toBe(false);

    // Moderasi hapus produk (id 1)
    const delProduct = await adminAgent.post('/admin/products/1/delete');
    expect(delProduct.status).toBe(302);
    expect(delProduct.headers.location).toBe('/admin/dashboard?msg=Produk+berhasil+dihapus+oleh+Admin');
    expect(productsStore.some((p) => p.id === 1)).toBe(false);
  });
});
