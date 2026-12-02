const bcrypt = require('bcryptjs');
const db = require('../../../config/db');
const userModel = require('../../../models/userModel');
const {
  adminUser,
  sellerUser,
  buyerUser,
  allUsers,
  dashboardStats,
  TEST_PASSWORD,
  HASHED_PASSWORD
} = require('../../fixtures/users');
const { sampleProducts } = require('../../fixtures/products');

describe('models/userModel', () => {
  describe('findByEmail & findById', () => {
    it('mencari user berdasarkan email yang di-trim atau mengembalikan null jika kosong', async () => {
      expect(await userModel.findByEmail('')).toBeNull();
      expect(await userModel.findByEmail(null)).toBeNull();

      const querySpy = vi.spyOn(db, 'query').mockResolvedValueOnce({ rows: [buyerUser] });
      const user = await userModel.findByEmail('  budi@gmail.com  ');

      expect(querySpy).toHaveBeenCalledWith(expect.any(String), ['budi@gmail.com']);
      expect(user).toEqual(buyerUser);

      querySpy.mockResolvedValueOnce({ rows: [] });
      expect(await userModel.findByEmail('unknown@mail.com')).toBeNull();
    });

    it('mengembalikan null untuk ID non-numerik atau data tidak ditemukan', async () => {
      const querySpy = vi.spyOn(db, 'query');
      expect(await userModel.findById('abc')).toBeNull();
      expect(querySpy).not.toHaveBeenCalled();

      querySpy.mockResolvedValueOnce({ rows: [] });
      expect(await userModel.findById(999)).toBeNull();
    });

    it('menormalisasi status, koordinat default, dan routePoints (string, array, object, out-of-range)', async () => {
      vi.spyOn(db, 'query').mockResolvedValueOnce({
        rows: [{
          ...sellerUser,
          seller_status: 'keliling kampus',
          seller_lat: null,
          seller_lng: null,
          seller_route_points: JSON.stringify([
            [-7.76, 110.38],
            { lat: -7.77, lng: 110.39 },
            [95, 110.38],
            [-7.76, 200]
          ])
        }]
      });

      const user = await userModel.findById('2');

      expect(user.seller_status).toBe('Sedang Berjalan');
      expect(user.seller_lat).toBe(-7.766);
      expect(user.seller_lng).toBe(110.38);
      expect(user.seller_route_points).toEqual([[-7.76, 110.38], [-7.77, 110.39]]);

      // Uji juga JSON invalid dan non-array routePoints
      vi.spyOn(db, 'query').mockResolvedValueOnce({
        rows: [{ ...sellerUser, seller_route_points: '{bad-json' }]
      });
      const userBadJson = await userModel.findById(2);
      expect(userBadJson.seller_route_points).toEqual([]);

      vi.spyOn(db, 'query').mockResolvedValueOnce({
        rows: [{ ...sellerUser, seller_route_points: { invalid: true } }]
      });
      const userObj = await userModel.findById(2);
      expect(userObj.seller_route_points).toEqual([]);
    });
  });

  describe('createUser & verifyPassword', () => {
    it('melakukan hash password dengan bcrypt sebelum menyimpan user baru', async () => {
      const hashSpy = vi.spyOn(bcrypt, 'hash').mockResolvedValueOnce('$2b$10$mockedhash');
      const querySpy = vi.spyOn(db, 'query').mockResolvedValueOnce({
        rows: [{ id: 15, name: 'Rina', email: 'rina@mail.com', role: 'pembeli', phone: '0812' }]
      });

      const created = await userModel.createUser({
        name: '  Rina  ',
        email: '  rina@mail.com ',
        password: TEST_PASSWORD,
        phone: ' 0812 '
      });

      expect(hashSpy).toHaveBeenCalledWith(TEST_PASSWORD, 10);
      expect(querySpy).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO users'),
        ['Rina', 'rina@mail.com', '$2b$10$mockedhash', 'pembeli', '0812']
      );
      expect(created.id).toBe(15);
    });

    it('memverifikasi kecocokan password plaintext dan hash', async () => {
      expect(await userModel.verifyPassword(TEST_PASSWORD, HASHED_PASSWORD)).toBe(true);
      expect(await userModel.verifyPassword('wrongpass', HASHED_PASSWORD)).toBe(false);
    });
  });

  describe('Admin & Seller queries', () => {
    it('mengambil daftar semua user, mengubah role, menghapus user, dan mengambil statistik dashboard', async () => {
      vi.spyOn(db, 'query').mockResolvedValueOnce({ rows: allUsers });
      expect(await userModel.getAllUsers()).toEqual(allUsers);

      expect(await userModel.updateRole('invalid', 'admin')).toBeNull();
      vi.spyOn(db, 'query').mockResolvedValueOnce({ rows: [{ id: 8, role: 'penjual' }] });
      expect(await userModel.updateRole('8', 'penjual')).toEqual({ id: 8, role: 'penjual' });

      vi.spyOn(db, 'query').mockResolvedValueOnce({ rows: [] });
      expect(await userModel.updateRole(999, 'admin')).toBeNull();

      expect(await userModel.deleteUser('invalid')).toBe(false);
      vi.spyOn(db, 'query').mockResolvedValueOnce({ rowCount: 1 });
      expect(await userModel.deleteUser('8')).toBe(true);

      vi.spyOn(db, 'query').mockResolvedValueOnce({
        rows: [{
          totalUsers: '10',
          totalSellers: '6',
          totalBuyers: '3',
          totalProducts: '8',
          totalReviews: '12',
          totalLogs: '45'
        }]
      });
      expect(await userModel.getDashboardStats()).toEqual({
        totalUsers: 10,
        totalSellers: 6,
        totalBuyers: 3,
        totalProducts: 8,
        totalReviews: 12,
        totalLogs: 45
      });
    });

    it('mengambil getAllSellers dan getSellerById beserta daftar produknya', async () => {
      vi.spyOn(db, 'query').mockResolvedValueOnce({
        rows: [{ ...sellerUser, rating: '4.7', categories: null, lat: null, lng: null }]
      });
      const sellers = await userModel.getAllSellers();
      expect(sellers[0].rating).toBe(4.7);
      expect(sellers[0].categories).toEqual([]);
      expect(sellers[0].lat).toBe(-7.766);

      expect(await userModel.getSellerById('bad')).toBeNull();
      vi.spyOn(db, 'query').mockResolvedValueOnce({ rows: [] });
      expect(await userModel.getSellerById(999)).toBeNull();

      vi.spyOn(db, 'query')
        .mockResolvedValueOnce({ rows: [{ ...sellerUser, rating: '0', categories: ['Manis'] }] })
        .mockResolvedValueOnce({ rows: [{ ...sampleProducts[0], price: '12000', rating: '5.0' }] });

      const detail = await userModel.getSellerById(2);
      expect(detail.products[0].price).toBe(12000);
      expect(detail.products[0].rating).toBe(5);
    });

    it('mengambil getActiveSellersForMap beserta ringkasan produk masing-masing lapak', async () => {
      vi.spyOn(db, 'query')
        .mockResolvedValueOnce({ rows: [{ ...sellerUser, rating: '4.8', categories: ['Manis'] }] })
        .mockResolvedValueOnce({ rows: [{ id: 1, name: 'Piscok', price: '12000', category: 'Manis', image: '/a.jpg' }] });

      const active = await userModel.getActiveSellersForMap();
      expect(active).toHaveLength(1);
      expect(active[0].products[0].price).toBe(12000);
    });
  });

  describe('updateSellerStatusAndLocation & updateSellerProfile', () => {
    it('melakukan COMMIT transaksi saat memperbarui lokasi lapak dan menyinkronkan tabel products', async () => {
      const mockClient = {
        query: vi.fn()
          .mockResolvedValueOnce({}) // BEGIN
          .mockResolvedValueOnce({ rows: [sellerUser] }) // UPDATE users
          .mockResolvedValueOnce({}) // UPDATE products
          .mockResolvedValueOnce({}), // COMMIT
        release: vi.fn()
      };
      vi.spyOn(db.pool, 'connect').mockResolvedValueOnce(mockClient);

      const result = await userModel.updateSellerStatusAndLocation(2, {
        status: 'Mangkal',
        location: 'Jl. Kaliurang',
        route: 'Sore',
        lat: -7.765,
        lng: 110.3785,
        routePoints: [[-7.765, 110.3785]]
      });

      expect(result).toEqual(sellerUser);
      expect(mockClient.query.mock.calls.map((c) => c[0])).toContain('BEGIN');
      expect(mockClient.query.mock.calls.map((c) => c[0])).toContain('COMMIT');
      expect(mockClient.release).toHaveBeenCalledTimes(1);
    });

    it('melakukan ROLLBACK jika seller tidak ditemukan atau terjadi error SQL', async () => {
      const notFoundClient = {
        query: vi.fn()
          .mockResolvedValueOnce({}) // BEGIN
          .mockResolvedValueOnce({ rows: [] }) // UPDATE users -> empty
          .mockResolvedValueOnce({}), // ROLLBACK
        release: vi.fn()
      };
      vi.spyOn(db.pool, 'connect').mockResolvedValueOnce(notFoundClient);

      const missingRes = await userModel.updateSellerStatusAndLocation(999, { status: 'Libur' });
      expect(missingRes).toBeNull();
      expect(notFoundClient.query.mock.calls.map((c) => c[0])).toContain('ROLLBACK');
      expect(notFoundClient.release).toHaveBeenCalledTimes(1);

      const errClient = {
        query: vi.fn()
          .mockResolvedValueOnce({}) // BEGIN
          .mockRejectedValueOnce(new Error('SQL deadlocked')),
        release: vi.fn()
      };
      vi.spyOn(db.pool, 'connect').mockResolvedValueOnce(errClient);

      await expect(userModel.updateSellerStatusAndLocation(2, { status: 'Tutup' })).rejects.toThrow('SQL deadlocked');
      expect(errClient.query).toHaveBeenCalledWith('ROLLBACK');
      expect(errClient.release).toHaveBeenCalledTimes(1);
    });

    it('memperbarui profil lapak via updateSellerProfile', async () => {
      const querySpy = vi.spyOn(db, 'query').mockResolvedValueOnce({ rows: [sellerUser] });
      const updated = await userModel.updateSellerProfile(2, {
        shop_name: 'Gerobak Baru',
        shop_description: 'Deskripsi baru'
      });

      expect(updated).toEqual(sellerUser);
      expect(querySpy).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE users'),
        ['Gerobak Baru', 'Deskripsi baru', null, null, 2]
      );
    });
  });
});
