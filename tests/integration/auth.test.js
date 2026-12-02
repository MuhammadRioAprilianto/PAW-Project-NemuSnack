const request = require('supertest');
const bcrypt = require('bcryptjs');
const db = require('../../config/db');
const app = require('../../app');
const {
  TEST_PASSWORD,
  adminUser,
  sellerUser,
  buyerUser
} = require('../fixtures/users');
const { sampleProducts } = require('../fixtures/products');

describe('Integration: Authentication & Authorization (/login, /register, /logout)', () => {
  let usersStore;

  beforeEach(() => {
    usersStore = [
      { ...adminUser },
      { ...sellerUser },
      { ...buyerUser }
    ];

    vi.spyOn(db, 'query').mockImplementation(async (sql, params = []) => {
      if (sql.includes('INSERT INTO activity_logs')) {
        return { rows: [] };
      }
      if (sql.includes('FROM users WHERE LOWER(email) = LOWER($1)')) {
        const email = String(params[0] || '').toLowerCase();
        const found = usersStore.find((u) => u.email.toLowerCase() === email);
        return { rows: found ? [found] : [] };
      }
      if (sql.includes('INSERT INTO users')) {
        const [name, email, hashedPassword, role, phone] = params;
        const created = {
          id: usersStore.length + 10,
          name,
          email: email.toLowerCase(),
          password: hashedPassword,
          role,
          phone,
          created_at: new Date().toISOString()
        };
        usersStore.push(created);
        return { rows: [created] };
      }
      if (sql.includes('FROM products p')) {
        return { rows: sampleProducts };
      }
      if (sql.includes('FROM users WHERE id = $1')) {
        const found = usersStore.find((u) => u.id === Number(params[0]));
        return { rows: found ? [found] : [] };
      }
      if (sql.includes('FROM reviews')) {
        return { rows: [] };
      }
      return { rows: [] };
    });
  });

  describe('Alur Login (GET /login & POST /login)', () => {
    it('merender halaman form login untuk pengunjung tamu', async () => {
      const res = await request(app).get('/login');

      expect(res.status).toBe(200);
      expect(res.text).toContain('Masuk');
      expect(res.text).toContain('name="email"');
      expect(res.text).toContain('name="password"');
    });

    it('menolak login jika email atau password kosong', async () => {
      const res = await request(app)
        .post('/login')
        .type('form')
        .send({ email: '', password: '' });

      expect(res.status).toBe(200);
      expect(res.text).toContain('Email dan password wajib diisi');
    });

    it('menolak login jika akun dengan email tidak ditemukan', async () => {
      const res = await request(app)
        .post('/login')
        .type('form')
        .send({ email: 'notfound@nemusnack.id', password: TEST_PASSWORD });

      expect(res.status).toBe(200);
      expect(res.text).toContain('Akun dengan email tersebut tidak ditemukan');
    });

    it('menolak login jika password tidak sesuai', async () => {
      const res = await request(app)
        .post('/login')
        .type('form')
        .send({ email: buyerUser.email, password: 'salah_password' });

      expect(res.status).toBe(200);
      expect(res.text).toContain('Password yang Anda masukkan salah');
    });

    it('berhasil login sebagai pembeli, menyimpan cookie session, dan mengarahkan ke /menu', async () => {
      const agent = request.agent(app);
      const loginRes = await agent
        .post('/login')
        .type('form')
        .send({ email: buyerUser.email, password: TEST_PASSWORD });

      expect(loginRes.status).toBe(302);
      expect(loginRes.headers.location).toBe('/menu');
      expect(loginRes.headers['set-cookie']).toBeDefined();

      // Jika mengakses /login lagi saat sudah login, langsung diarahkan ke /menu
      const revisitLogin = await agent.get('/login');
      expect(revisitLogin.status).toBe(302);
      expect(revisitLogin.headers.location).toBe('/menu');
    });

    it('mengarahkan penjual ke /penjual/dashboard dan admin ke /admin/dashboard setelah login', async () => {
      const sellerRes = await request(app)
        .post('/login')
        .type('form')
        .send({ email: sellerUser.email, password: TEST_PASSWORD });
      expect(sellerRes.status).toBe(302);
      expect(sellerRes.headers.location).toBe('/penjual/dashboard');

      const adminRes = await request(app)
        .post('/login')
        .type('form')
        .send({ email: adminUser.email, password: TEST_PASSWORD });
      expect(adminRes.status).toBe(302);
      expect(adminRes.headers.location).toBe('/admin/dashboard');
    });

    it('menghormati parameter redirect internal yang valid setelah login', async () => {
      const res = await request(app)
        .post('/login')
        .type('form')
        .send({ email: buyerUser.email, password: TEST_PASSWORD, redirect: '/produk/1' });

      expect(res.status).toBe(302);
      expect(res.headers.location).toBe('/produk/1');
    });
  });

  describe('Alur Registrasi & Logout (/register & /logout)', () => {
    it('merender halaman pendaftaran dan menolak input yang tidak lengkap atau email duplikat', async () => {
      const pageRes = await request(app).get('/register');
      expect(pageRes.status).toBe(200);
      expect(pageRes.text).toContain('Daftar');

      const invalidRes = await request(app)
        .post('/register')
        .type('form')
        .send({ name: 'Baru', email: '', password: '' });
      expect(invalidRes.status).toBe(200);
      expect(invalidRes.text).toContain('Nama, email, dan password wajib diisi');

      const dupRes = await request(app)
        .post('/register')
        .type('form')
        .send({ name: 'Budi Duplikat', email: buyerUser.email, password: TEST_PASSWORD });
      expect(dupRes.status).toBe(200);
      expect(dupRes.text).toContain('Email sudah terdaftar');
    });

    it('mendaftarkan akun baru dengan password ter-hash, auto-login, dan mencegah eskalasi role admin', async () => {
      const agent = request.agent(app);
      const regRes = await agent
        .post('/register')
        .type('form')
        .send({
          name: 'Dina Kuliner',
          email: 'dina@gmail.com',
          password: 'passwordBaru123',
          role: 'admin',
          phone: '08123456789'
        });

      expect(regRes.status).toBe(302);
      expect(regRes.headers.location).toBe('/menu');

      const created = usersStore.find((u) => u.email === 'dina@gmail.com');
      expect(created).toBeDefined();
      expect(created.role).toBe('pembeli');
      expect(await bcrypt.compare('passwordBaru123', created.password)).toBe(true);

      // Akses dashboard admin harus ditolak (403)
      const adminPageRes = await agent.get('/admin/dashboard');
      expect(adminPageRes.status).toBe(403);
    });

    it('mendaftarkan penjual baru, mengarahkan ke /penjual/dashboard, lalu menghancurkan session saat logout', async () => {
      const agent = request.agent(app);
      const regSeller = await agent
        .post('/register')
        .type('form')
        .send({
          name: 'Bakso Mas Eko',
          email: 'eko@nemusnack.id',
          password: 'passwordBaru123',
          role: 'penjual',
          phone: '628199999999'
        });

      expect(regSeller.status).toBe(302);
      expect(regSeller.headers.location).toBe('/penjual/dashboard');

      const logoutRes = await agent.get('/logout');
      expect(logoutRes.status).toBe(302);
      expect(logoutRes.headers.location).toContain('/login?success=');

      // Setelah logout, akses ke /penjual/dashboard harus redirect ke /login
      const protectedRes = await agent.get('/penjual/dashboard');
      expect(protectedRes.status).toBe(302);
      expect(protectedRes.headers.location).toContain('/login?redirect=%2Fpenjual%2Fdashboard');
    });
  });
});
