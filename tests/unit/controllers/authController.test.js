const authController = require('../../../controllers/authController');
const userModel = require('../../../models/userModel');
const { adminUser, sellerUser, buyerUser, sessionUsers, TEST_PASSWORD } = require('../../fixtures/users');

function createMockRes() {
  const res = {
    render: vi.fn(() => res),
    redirect: vi.fn(() => res)
  };
  return res;
}

describe('controllers/authController', () => {
  describe('getLoginPage', () => {
    it('merender halaman login jika user belum login', () => {
      const req = { session: {}, query: { error: 'Sesi habis', redirect: '/menu' } };
      const res = createMockRes();

      authController.getLoginPage(req, res);

      expect(res.render).toHaveBeenCalledWith('pages/login', expect.objectContaining({
        currentPath: '/login',
        error: 'Sesi habis',
        success: null,
        redirect: '/menu'
      }));
    });

    it('mengalihkan sesuai role jika user sudah memiliki session login', () => {
      const resAdmin = createMockRes();
      authController.getLoginPage({ session: { user: sessionUsers.admin }, query: {} }, resAdmin);
      expect(resAdmin.redirect).toHaveBeenCalledWith('/admin/dashboard');

      const resSeller = createMockRes();
      authController.getLoginPage({ session: { user: sessionUsers.penjual }, query: {} }, resSeller);
      expect(resSeller.redirect).toHaveBeenCalledWith('/penjual/dashboard');

      const resBuyer = createMockRes();
      authController.getLoginPage({ session: { user: sessionUsers.pembeli }, query: {} }, resBuyer);
      expect(resBuyer.redirect).toHaveBeenCalledWith('/menu');
    });
  });

  describe('handleLogin', () => {
    it('menampilkan error jika email atau password kosong', async () => {
      const req = { body: { email: '', password: '', redirect: '/lapak' } };
      const res = createMockRes();

      await authController.handleLogin(req, res);

      expect(res.render).toHaveBeenCalledWith('pages/login', expect.objectContaining({
        error: 'Email dan password wajib diisi',
        redirect: '/lapak'
      }));
    });

    it('menampilkan error jika email tidak ditemukan', async () => {
      vi.spyOn(userModel, 'findByEmail').mockResolvedValueOnce(null);
      const req = { body: { email: 'tidakada@mail.com', password: TEST_PASSWORD } };
      const res = createMockRes();

      await authController.handleLogin(req, res);

      expect(res.render).toHaveBeenCalledWith('pages/login', expect.objectContaining({
        error: 'Akun dengan email tersebut tidak ditemukan'
      }));
    });

    it('menampilkan error jika password tidak cocok', async () => {
      vi.spyOn(userModel, 'findByEmail').mockResolvedValueOnce(buyerUser);
      vi.spyOn(userModel, 'verifyPassword').mockResolvedValueOnce(false);
      const req = { body: { email: buyerUser.email, password: 'wrong' } };
      const res = createMockRes();

      await authController.handleLogin(req, res);

      expect(res.render).toHaveBeenCalledWith('pages/login', expect.objectContaining({
        error: 'Password yang Anda masukkan salah'
      }));
    });

    it('menyimpan session dan mengarahkan ke URL redirect yang valid atau dashboard role', async () => {
      vi.spyOn(userModel, 'findByEmail').mockResolvedValueOnce(buyerUser);
      vi.spyOn(userModel, 'verifyPassword').mockResolvedValueOnce(true);
      const reqWithRedirect = {
        body: { email: buyerUser.email, password: TEST_PASSWORD, redirect: '/produk/1' },
        session: {}
      };
      const resWithRedirect = createMockRes();

      await authController.handleLogin(reqWithRedirect, resWithRedirect);

      expect(reqWithRedirect.session.user).toEqual(sessionUsers.pembeli);
      expect(resWithRedirect.redirect).toHaveBeenCalledWith('/produk/1');

      // Mengabaikan redirect eksternal yang tidak diawali '/'
      vi.spyOn(userModel, 'findByEmail').mockResolvedValueOnce(adminUser);
      vi.spyOn(userModel, 'verifyPassword').mockResolvedValueOnce(true);
      const reqExternalRedirect = {
        body: { email: adminUser.email, password: TEST_PASSWORD, redirect: 'https://evil.test' },
        session: {}
      };
      const resAdmin = createMockRes();

      await authController.handleLogin(reqExternalRedirect, resAdmin);
      expect(resAdmin.redirect).toHaveBeenCalledWith('/admin/dashboard');
    });

    it('menampilkan error sistem jika terjadi exception saat login', async () => {
      vi.spyOn(userModel, 'findByEmail').mockRejectedValueOnce(new Error('DB down'));
      const req = { body: { email: buyerUser.email, password: TEST_PASSWORD }, session: {} };
      const res = createMockRes();

      await authController.handleLogin(req, res);

      expect(res.render).toHaveBeenCalledWith('pages/login', expect.objectContaining({
        error: 'Terjadi kesalahan sistem saat mencoba masuk'
      }));
    });
  });

  describe('getRegisterPage & handleRegister', () => {
    it('merender halaman register jika belum login dan redirect jika sudah login', () => {
      const resGuest = createMockRes();
      authController.getRegisterPage({ session: {} }, resGuest);
      expect(resGuest.render).toHaveBeenCalledWith('pages/register', expect.objectContaining({
        currentPath: '/register',
        error: null
      }));

      const resLogged = createMockRes();
      authController.getRegisterPage({ session: { user: sessionUsers.penjual } }, resLogged);
      expect(resLogged.redirect).toHaveBeenCalledWith('/penjual/dashboard');
    });

    it('menampilkan error validasi jika nama, email, atau password kosong', async () => {
      const req = { body: { name: 'Andi', email: '', password: '' } };
      const res = createMockRes();

      await authController.handleRegister(req, res);

      expect(res.render).toHaveBeenCalledWith('pages/register', expect.objectContaining({
        error: 'Nama, email, dan password wajib diisi'
      }));
    });

    it('menolak registrasi jika email sudah terdaftar', async () => {
      vi.spyOn(userModel, 'findByEmail').mockResolvedValueOnce(buyerUser);
      const req = { body: { name: 'Budi', email: buyerUser.email, password: TEST_PASSWORD } };
      const res = createMockRes();

      await authController.handleRegister(req, res);

      expect(res.render).toHaveBeenCalledWith('pages/register', expect.objectContaining({
        error: 'Email sudah terdaftar. Silakan gunakan email lain atau login.'
      }));
    });

    it('mendaftarkan akun penjual dan pembeli (mencegah eskalasi role admin) lalu auto-login', async () => {
      vi.spyOn(userModel, 'findByEmail').mockResolvedValueOnce(null);
      const createSpy = vi.spyOn(userModel, 'createUser').mockResolvedValueOnce({
        id: 20,
        name: 'Pedagang Baru',
        email: 'baru@nemusnack.id',
        role: 'penjual',
        phone: '081111111'
      });

      const reqSeller = {
        body: { name: 'Pedagang Baru', email: 'baru@nemusnack.id', password: TEST_PASSWORD, role: 'penjual', phone: '081111111' },
        session: {}
      };
      const resSeller = createMockRes();
      await authController.handleRegister(reqSeller, resSeller);

      expect(createSpy).toHaveBeenCalledWith({
        name: 'Pedagang Baru',
        email: 'baru@nemusnack.id',
        password: TEST_PASSWORD,
        role: 'penjual',
        phone: '081111111'
      });
      expect(reqSeller.session.user.role).toBe('penjual');
      expect(resSeller.redirect).toHaveBeenCalledWith('/penjual/dashboard');

      // Mencoba daftar sebagai admin harus diturunkan ke pembeli
      vi.spyOn(userModel, 'findByEmail').mockResolvedValueOnce(null);
      createSpy.mockResolvedValueOnce({
        id: 21,
        name: 'User Biasa',
        email: 'user@nemusnack.id',
        role: 'pembeli',
        phone: ''
      });
      const reqAdminAttempt = {
        body: { name: 'User Biasa', email: 'user@nemusnack.id', password: TEST_PASSWORD, role: 'admin' },
        session: {}
      };
      const resBuyer = createMockRes();
      await authController.handleRegister(reqAdminAttempt, resBuyer);

      expect(createSpy).toHaveBeenLastCalledWith(expect.objectContaining({ role: 'pembeli', phone: '' }));
      expect(resBuyer.redirect).toHaveBeenCalledWith('/menu');
    });

    it('menangani error tak terduga saat proses register', async () => {
      vi.spyOn(userModel, 'findByEmail').mockRejectedValueOnce(new Error('Insert failure'));
      const req = { body: { name: 'Test', email: 'test@mail.com', password: '123' }, session: {} };
      const res = createMockRes();

      await authController.handleRegister(req, res);

      expect(res.render).toHaveBeenCalledWith('pages/register', expect.objectContaining({
        error: 'Terjadi kesalahan sistem saat mendaftar'
      }));
    });
  });

  describe('handleLogout', () => {
    it('menghancurkan session dan mengarahkan ke halaman login', () => {
      const destroyMock = vi.fn((cb) => cb(null));
      const req = { session: { destroy: destroyMock } };
      const res = createMockRes();

      authController.handleLogout(req, res);

      expect(destroyMock).toHaveBeenCalledTimes(1);
      expect(res.redirect).toHaveBeenCalledWith('/login?success=Anda+telah+berhasil+keluar');
    });

    it('tetap mengarahkan ke login dan mencatat error jika session.destroy gagal', () => {
      const destroyMock = vi.fn((cb) => cb(new Error('Session store error')));
      const req = { session: { destroy: destroyMock } };
      const res = createMockRes();

      authController.handleLogout(req, res);

      expect(console.error).toHaveBeenCalled();
      expect(res.redirect).toHaveBeenCalledWith('/login?success=Anda+telah+berhasil+keluar');
    });
  });
});
