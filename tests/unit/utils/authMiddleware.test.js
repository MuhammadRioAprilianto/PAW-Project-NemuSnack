const authMiddleware = require('../../../middlewares/authMiddleware');
const { sessionUsers } = require('../../fixtures/users');

function createMockRes() {
  const res = {
    locals: {},
    statusCode: 200,
    status: vi.fn(function status(code) {
      res.statusCode = code;
      return res;
    }),
    json: vi.fn(() => res),
    redirect: vi.fn(() => res),
    render: vi.fn(() => res)
  };
  return res;
}

describe('middlewares/authMiddleware', () => {
  describe('injectUser', () => {
    it('menyuntikkan currentUser dari session ke res.locals', () => {
      const req = { session: { user: sessionUsers.pembeli } };
      const res = createMockRes();
      const next = vi.fn();

      authMiddleware.injectUser(req, res, next);

      expect(res.locals.currentUser).toEqual(sessionUsers.pembeli);
      expect(next).toHaveBeenCalledTimes(1);
    });

    it('mengatur currentUser menjadi null jika belum login', () => {
      const req = {};
      const res = createMockRes();
      const next = vi.fn();

      authMiddleware.injectUser(req, res, next);

      expect(res.locals.currentUser).toBeNull();
      expect(next).toHaveBeenCalledTimes(1);
    });
  });

  describe('isAuthenticated', () => {
    it('melanjutkan ke next() jika user sudah login', () => {
      const req = { session: { user: sessionUsers.admin }, originalUrl: '/admin/dashboard' };
      const res = createMockRes();
      const next = vi.fn();

      authMiddleware.isAuthenticated(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
    });

    it('mengembalikan 401 JSON untuk route /api jika belum login', () => {
      const req = { session: {}, originalUrl: '/api/produk' };
      const res = createMockRes();
      const next = vi.fn();

      authMiddleware.isAuthenticated(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Akses ditolak: Anda harus login terlebih dahulu'
      });
    });

    it('mengalihkan ke halaman login untuk route web jika belum login', () => {
      const req = { session: null, originalUrl: '/penjual/dashboard?tab=menu' };
      const res = createMockRes();
      const next = vi.fn();

      authMiddleware.isAuthenticated(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.redirect).toHaveBeenCalledWith(
        '/login?redirect=%2Fpenjual%2Fdashboard%3Ftab%3Dmenu'
      );
    });
  });

  describe('hasRole & helper role middleware', () => {
    it('menerima role tunggal berupa string dan mengizinkan user yang sesuai', () => {
      const middleware = authMiddleware.hasRole('admin');
      const req = { session: { user: sessionUsers.admin }, originalUrl: '/admin/dashboard', path: '/dashboard' };
      const res = createMockRes();
      const next = vi.fn();

      middleware(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
    });

    it('mengembalikan 401 JSON untuk /api jika session kosong di hasRole', () => {
      const middleware = authMiddleware.hasRole(['admin']);
      const req = { originalUrl: '/api/admin/logs', path: '/logs' };
      const res = createMockRes();
      const next = vi.fn();

      middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Akses ditolak: Anda harus login terlebih dahulu'
      });
    });

    it('mengarahkan ke /login untuk route web jika belum login di hasRole', () => {
      const req = { session: {}, originalUrl: '/admin/dashboard', path: '/dashboard' };
      const res = createMockRes();
      const next = vi.fn();

      authMiddleware.isAdmin(req, res, next);

      expect(res.redirect).toHaveBeenCalledWith('/login?redirect=%2Fadmin%2Fdashboard');
    });

    it('mengembalikan 403 JSON untuk /api jika role tidak diizinkan', () => {
      const middleware = authMiddleware.hasRole(['admin', 'penjual']);
      const req = {
        session: { user: sessionUsers.pembeli },
        originalUrl: '/api/admin/users',
        path: '/users'
      };
      const res = createMockRes();
      const next = vi.fn();

      middleware(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Akses ditolak: Fitur ini hanya untuk role [admin, penjual]'
      });
    });

    it('merender halaman 403 untuk route web jika role tidak sesuai', () => {
      const req = {
        session: { user: sessionUsers.pembeli },
        originalUrl: '/penjual/dashboard',
        path: '/dashboard'
      };
      const res = createMockRes();
      const next = vi.fn();

      authMiddleware.isPenjual(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.render).toHaveBeenCalledWith(
        'errors/404',
        expect.objectContaining({
          title: '403 - Akses Ditolak',
          appName: 'NemuSnack',
          currentPath: '/dashboard'
        })
      );
    });

    it('mengizinkan admin atau pembeli pada isPembeli dan menolak role penjual', () => {
      const nextBuyer = vi.fn();
      authMiddleware.isPembeli(
        { session: { user: sessionUsers.pembeli }, originalUrl: '/ulasan', path: '/ulasan' },
        createMockRes(),
        nextBuyer
      );
      expect(nextBuyer).toHaveBeenCalledTimes(1);

      const nextAdmin = vi.fn();
      authMiddleware.isPembeli(
        { session: { user: sessionUsers.admin }, originalUrl: '/ulasan', path: '/ulasan' },
        createMockRes(),
        nextAdmin
      );
      expect(nextAdmin).toHaveBeenCalledTimes(1);

      const resSeller = createMockRes();
      authMiddleware.isPembeli(
        { session: { user: sessionUsers.penjual }, originalUrl: '/ulasan', path: '/ulasan' },
        resSeller,
        vi.fn()
      );
      expect(resSeller.status).toHaveBeenCalledWith(403);
    });
  });
});
