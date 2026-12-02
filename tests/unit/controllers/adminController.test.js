const adminController = require('../../../controllers/adminController');
const userModel = require('../../../models/userModel');
const logModel = require('../../../models/logModel');
const productModel = require('../../../models/productModel');
const { allUsers, dashboardStats, sessionUsers } = require('../../fixtures/users');
const { sampleProducts } = require('../../fixtures/products');
const { sampleLogs } = require('../../fixtures/logs');

function createMockRes() {
  const res = {
    statusCode: 200,
    status: vi.fn(function status(code) {
      res.statusCode = code;
      return res;
    }),
    render: vi.fn(() => res),
    redirect: vi.fn(() => res)
  };
  return res;
}

describe('controllers/adminController', () => {
  describe('getDashboard', () => {
    it('merender dashboard admin dengan stats, users, recentLogs, dan products', async () => {
      vi.spyOn(userModel, 'getDashboardStats').mockResolvedValueOnce(dashboardStats);
      vi.spyOn(userModel, 'getAllUsers').mockResolvedValueOnce(allUsers);
      vi.spyOn(logModel, 'getRecentLogs').mockResolvedValueOnce(sampleLogs);
      vi.spyOn(productModel, 'getAllProducts').mockResolvedValueOnce(sampleProducts);

      const req = { query: { msg: 'Sukses', error: '' } };
      const res = createMockRes();

      await adminController.getDashboard(req, res);

      expect(logModel.getRecentLogs).toHaveBeenCalledWith(50);
      expect(res.render).toHaveBeenCalledWith('pages/dashboard-admin', expect.objectContaining({
        currentPath: '/admin/dashboard',
        stats: dashboardStats,
        users: allUsers,
        recentLogs: sampleLogs,
        products: sampleProducts,
        msg: 'Sukses',
        error: null
      }));
    });

    it('merender halaman error 500 jika pengambilan data dashboard gagal', async () => {
      vi.spyOn(userModel, 'getDashboardStats').mockRejectedValueOnce(new Error('DB error'));
      const res = createMockRes();

      await adminController.getDashboard({ query: {} }, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.render).toHaveBeenCalledWith('errors/404', expect.objectContaining({
        title: '500 - Server Error',
        errorMessage: 'Gagal memuat data Dashboard Admin'
      }));
    });
  });

  describe('updateUserRole', () => {
    it('menolak role tidak valid dengan redirect error', async () => {
      const updateSpy = vi.spyOn(userModel, 'updateRole');
      const res = createMockRes();

      await adminController.updateUserRole({ params: { id: '2' }, body: { role: 'superadmin' } }, res);

      expect(updateSpy).not.toHaveBeenCalled();
      expect(res.redirect).toHaveBeenCalledWith('/admin/dashboard?error=Role+tidak+valid');
    });

    it('memperbarui role valid dan mengalihkan dengan pesan sukses', async () => {
      const updateSpy = vi.spyOn(userModel, 'updateRole').mockResolvedValueOnce({ id: 2, role: 'pembeli' });
      const res = createMockRes();

      await adminController.updateUserRole({ params: { id: '2' }, body: { role: 'pembeli' } }, res);

      expect(updateSpy).toHaveBeenCalledWith('2', 'pembeli');
      expect(res.redirect).toHaveBeenCalledWith('/admin/dashboard?msg=Role+pengguna+berhasil+diperbarui');
    });

    it('mengalihkan dengan pesan error jika updateRole gagal', async () => {
      vi.spyOn(userModel, 'updateRole').mockRejectedValueOnce(new Error('DB fail'));
      const res = createMockRes();

      await adminController.updateUserRole({ params: { id: '2' }, body: { role: 'penjual' } }, res);

      expect(res.redirect).toHaveBeenCalledWith('/admin/dashboard?error=Gagal+mengubah+role+pengguna');
    });
  });

  describe('deleteUser', () => {
    it('mencegah admin menghapus akunnya sendiri', async () => {
      const deleteSpy = vi.spyOn(userModel, 'deleteUser');
      const res = createMockRes();

      await adminController.deleteUser({
        params: { id: '1' },
        session: { user: sessionUsers.admin }
      }, res);

      expect(deleteSpy).not.toHaveBeenCalled();
      expect(res.redirect).toHaveBeenCalledWith('/admin/dashboard?error=Tidak+dapat+menghapus+akun+Anda+sendiri');
    });

    it('menghapus pengguna lain dan mengalihkan dengan pesan sukses', async () => {
      const deleteSpy = vi.spyOn(userModel, 'deleteUser').mockResolvedValueOnce(true);
      const res = createMockRes();

      await adminController.deleteUser({
        params: { id: '8' },
        session: { user: sessionUsers.admin }
      }, res);

      expect(deleteSpy).toHaveBeenCalledWith('8');
      expect(res.redirect).toHaveBeenCalledWith('/admin/dashboard?msg=Pengguna+berhasil+dihapus');
    });

    it('mengalihkan dengan pesan error jika penghapusan pengguna gagal', async () => {
      vi.spyOn(userModel, 'deleteUser').mockRejectedValueOnce(new Error('Delete error'));
      const res = createMockRes();

      await adminController.deleteUser({
        params: { id: '8' },
        session: { user: sessionUsers.admin }
      }, res);

      expect(res.redirect).toHaveBeenCalledWith('/admin/dashboard?error=Gagal+menghapus+pengguna');
    });
  });

  describe('deleteProduct', () => {
    it('menghapus produk moderasi dan mengalihkan dengan pesan sukses', async () => {
      const deleteSpy = vi.spyOn(productModel, 'deleteProduct').mockResolvedValueOnce(true);
      const res = createMockRes();

      await adminController.deleteProduct({ params: { id: '4' } }, res);

      expect(deleteSpy).toHaveBeenCalledWith('4');
      expect(res.redirect).toHaveBeenCalledWith('/admin/dashboard?msg=Produk+berhasil+dihapus+oleh+Admin');
    });

    it('mengalihkan dengan pesan error jika moderasi produk gagal', async () => {
      vi.spyOn(productModel, 'deleteProduct').mockRejectedValueOnce(new Error('Delete fail'));
      const res = createMockRes();

      await adminController.deleteProduct({ params: { id: '4' } }, res);

      expect(res.redirect).toHaveBeenCalledWith('/admin/dashboard?error=Gagal+menghapus+produk');
    });
  });
});
