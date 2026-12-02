const sellerController = require('../../../controllers/sellerController');
const productModel = require('../../../models/productModel');
const userModel = require('../../../models/userModel');
const reviewModel = require('../../../models/reviewModel');
const { sellerUser, sessionUsers } = require('../../fixtures/users');
const { sampleProducts } = require('../../fixtures/products');
const { sellerReviews } = require('../../fixtures/reviews');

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

describe('controllers/sellerController', () => {
  describe('getDashboard', () => {
    it('merender dashboard penjual dengan profil lapak, produk, dan ulasan', async () => {
      vi.spyOn(userModel, 'findById').mockResolvedValueOnce(sellerUser);
      vi.spyOn(productModel, 'getProductsBySeller').mockResolvedValueOnce([sampleProducts[0]]);
      vi.spyOn(reviewModel, 'getBySellerId').mockResolvedValueOnce(sellerReviews);

      const req = { session: { user: sessionUsers.penjual }, query: { msg: 'Berhasil' } };
      const res = createMockRes();

      await sellerController.getDashboard(req, res);

      expect(res.render).toHaveBeenCalledWith('pages/dashboard-penjual', expect.objectContaining({
        currentPath: '/penjual/dashboard',
        products: [sampleProducts[0]],
        reviews: sellerReviews,
        currentCart: sellerUser,
        msg: 'Berhasil',
        error: null
      }));
    });

    it('menggunakan fallback currentCart jika userModel.findById mengembalikan null', async () => {
      vi.spyOn(userModel, 'findById').mockResolvedValueOnce(null);
      vi.spyOn(productModel, 'getProductsBySeller').mockResolvedValueOnce([]);
      vi.spyOn(reviewModel, 'getBySellerId').mockResolvedValueOnce([]);

      const req = { session: { user: sessionUsers.penjual }, query: {} };
      const res = createMockRes();

      await sellerController.getDashboard(req, res);

      expect(res.render).toHaveBeenCalledWith('pages/dashboard-penjual', expect.objectContaining({
        currentCart: expect.objectContaining({
          seller_status: 'Mangkal',
          seller_location: 'Belum diatur',
          seller_route_points: []
        })
      }));
    });

    it('merender halaman 500 jika gagal memuat dashboard penjual', async () => {
      vi.spyOn(userModel, 'findById').mockRejectedValueOnce(new Error('DB failure'));
      const res = createMockRes();

      await sellerController.getDashboard({ session: { user: sessionUsers.penjual }, query: {} }, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.render).toHaveBeenCalledWith('errors/404', expect.objectContaining({
        title: '500 - Server Error'
      }));
    });
  });

  describe('createProduct', () => {
    it('mengalihkan dengan error jika nama atau harga kosong', async () => {
      const res = createMockRes();
      await sellerController.createProduct({
        session: { user: sessionUsers.penjual },
        body: { name: 'Tempe Mendoan', price: '' }
      }, res);

      expect(res.redirect).toHaveBeenCalledWith('/penjual/dashboard?error=Nama+dan+harga+produk+wajib+diisi');
    });

    it('menyimpan produk baru dengan file upload atau placeholder lalu redirect sukses', async () => {
      const createSpy = vi.spyOn(productModel, 'createProduct').mockResolvedValueOnce({ id: 99 });
      const resWithFile = createMockRes();

      await sellerController.createProduct({
        session: { user: sessionUsers.penjual },
        body: { name: 'Bakso Bakar', category: 'Pedas', price: '15000', description: 'Enak' },
        file: { filename: 'snack-123.png' }
      }, resWithFile);

      expect(createSpy).toHaveBeenCalledWith(expect.objectContaining({
        seller_id: sessionUsers.penjual.id,
        name: 'Bakso Bakar',
        price: 15000,
        whatsapp: sessionUsers.penjual.phone,
        image: '/uploads/snack-123.png'
      }));
      expect(resWithFile.redirect).toHaveBeenCalledWith('/penjual/dashboard?msg=Produk+baru+berhasil+ditambahkan');

      createSpy.mockResolvedValueOnce({ id: 100 });
      const resDefaultImg = createMockRes();
      await sellerController.createProduct({
        session: { user: sessionUsers.penjual },
        body: { name: 'Cilok', price: '5000', whatsapp: '0899' }
      }, resDefaultImg);

      expect(createSpy).toHaveBeenLastCalledWith(expect.objectContaining({
        category: 'Lainnya',
        whatsapp: '0899',
        image: '/assets/images/snack-placeholder.svg'
      }));
    });

    it('mengalihkan dengan pesan error jika penyimpanan produk gagal', async () => {
      vi.spyOn(productModel, 'createProduct').mockRejectedValueOnce(new Error('Insert fail'));
      const res = createMockRes();

      await sellerController.createProduct({
        session: { user: sessionUsers.penjual },
        body: { name: 'Cilok', price: '5000' }
      }, res);

      expect(res.redirect).toHaveBeenCalledWith('/penjual/dashboard?error=Gagal+menambahkan+produk');
    });
  });

  describe('getEditProductPage', () => {
    it('mengalihkan jika produk tidak ditemukan atau bukan milik penjual', async () => {
      vi.spyOn(productModel, 'getProductById').mockResolvedValueOnce(null);
      const resMissing = createMockRes();
      await sellerController.getEditProductPage({
        params: { id: '999' },
        session: { user: sessionUsers.penjual },
        query: {}
      }, resMissing);
      expect(resMissing.redirect).toHaveBeenCalledWith('/penjual/dashboard?error=Produk+tidak+ditemukan');

      vi.spyOn(productModel, 'getProductById').mockResolvedValueOnce(sampleProducts[0]); // seller_id 2
      const resDenied = createMockRes();
      await sellerController.getEditProductPage({
        params: { id: '1' },
        session: { user: sessionUsers.otherPenjual }, // id 3
        query: {}
      }, resDenied);
      expect(resDenied.redirect).toHaveBeenCalledWith('/penjual/dashboard?error=Akses+ditolak');
    });

    it('merender halaman edit jika pemilik sah atau admin', async () => {
      vi.spyOn(productModel, 'getProductById').mockResolvedValueOnce(sampleProducts[0]);
      const res = createMockRes();

      await sellerController.getEditProductPage({
        params: { id: '1' },
        session: { user: sessionUsers.penjual },
        query: { error: 'Contoh error' }
      }, res);

      expect(res.render).toHaveBeenCalledWith('pages/product-edit', expect.objectContaining({
        product: sampleProducts[0],
        error: 'Contoh error'
      }));
    });

    it('mengalihkan dengan error jika terjadi exception saat memuat halaman edit', async () => {
      vi.spyOn(productModel, 'getProductById').mockRejectedValueOnce(new Error('DB fail'));
      const res = createMockRes();

      await sellerController.getEditProductPage({
        params: { id: '1' },
        session: { user: sessionUsers.penjual },
        query: {}
      }, res);

      expect(res.redirect).toHaveBeenCalledWith('/penjual/dashboard?error=Gagal+memuat+halaman+edit');
    });
  });

  describe('updateProduct', () => {
    it('menolak jika produk tidak ditemukan atau bukan milik penjual', async () => {
      vi.spyOn(productModel, 'getProductById').mockResolvedValueOnce(null);
      const resNotFound = createMockRes();
      await sellerController.updateProduct({
        params: { id: '99' },
        body: {},
        session: { user: sessionUsers.penjual }
      }, resNotFound);
      expect(resNotFound.redirect).toHaveBeenCalledWith('/penjual/dashboard?error=Produk+tidak+ditemukan');

      vi.spyOn(productModel, 'getProductById').mockResolvedValueOnce(sampleProducts[0]);
      const resDenied = createMockRes();
      await sellerController.updateProduct({
        params: { id: '1' },
        body: {},
        session: { user: sessionUsers.otherPenjual }
      }, resDenied);
      expect(resDenied.redirect).toHaveBeenCalledWith('/penjual/dashboard?error=Akses+ditolak');
    });

    it('menghapus field lokasi/status lapak dari payload update dan menyimpan perubahan', async () => {
      vi.spyOn(productModel, 'getProductById').mockResolvedValueOnce(sampleProducts[0]);
      const updateSpy = vi.spyOn(productModel, 'updateProduct').mockResolvedValueOnce(sampleProducts[0]);
      const res = createMockRes();

      await sellerController.updateProduct({
        params: { id: '1' },
        body: {
          name: 'Piscok Baru',
          price: '13000',
          status: 'Tutup',
          location: 'Bypassed',
          route: 'Bypassed',
          lat: '0',
          lng: '0'
        },
        file: { filename: 'snack-new.webp' },
        session: { user: sessionUsers.penjual }
      }, res);

      const passedUpdates = updateSpy.mock.calls[0][1];
      expect(passedUpdates).toEqual({
        name: 'Piscok Baru',
        price: '13000',
        image: '/uploads/snack-new.webp'
      });
      expect(res.redirect).toHaveBeenCalledWith('/penjual/dashboard?msg=Produk+berhasil+diperbarui');
    });

    it('mengalihkan ke halaman edit dengan error jika updateProduct gagal', async () => {
      vi.spyOn(productModel, 'getProductById').mockResolvedValueOnce(sampleProducts[0]);
      vi.spyOn(productModel, 'updateProduct').mockRejectedValueOnce(new Error('DB write fail'));
      const res = createMockRes();

      await sellerController.updateProduct({
        params: { id: '1' },
        body: { name: 'Piscok' },
        session: { user: sessionUsers.penjual }
      }, res);

      expect(res.redirect).toHaveBeenCalledWith('/penjual/products/1/edit?error=Gagal+memperbarui+produk');
    });
  });

  describe('deleteProduct', () => {
    it('memvalidasi keberadaan & kepemilikan lalu menghapus produk', async () => {
      vi.spyOn(productModel, 'getProductById').mockResolvedValueOnce(null);
      const resMissing = createMockRes();
      await sellerController.deleteProduct({ params: { id: '99' }, session: { user: sessionUsers.penjual } }, resMissing);
      expect(resMissing.redirect).toHaveBeenCalledWith('/penjual/dashboard?error=Produk+tidak+ditemukan');

      vi.spyOn(productModel, 'getProductById').mockResolvedValueOnce(sampleProducts[0]);
      const resDenied = createMockRes();
      await sellerController.deleteProduct({ params: { id: '1' }, session: { user: sessionUsers.otherPenjual } }, resDenied);
      expect(resDenied.redirect).toHaveBeenCalledWith('/penjual/dashboard?error=Akses+ditolak');

      vi.spyOn(productModel, 'getProductById').mockResolvedValueOnce(sampleProducts[0]);
      const delSpy = vi.spyOn(productModel, 'deleteProduct').mockResolvedValueOnce(true);
      const resOk = createMockRes();
      await sellerController.deleteProduct({ params: { id: '1' }, session: { user: sessionUsers.penjual } }, resOk);
      expect(delSpy).toHaveBeenCalledWith('1');
      expect(resOk.redirect).toHaveBeenCalledWith('/penjual/dashboard?msg=Produk+berhasil+dihapus');
    });

    it('mengalihkan dengan pesan error jika deleteProduct melempar error', async () => {
      vi.spyOn(productModel, 'getProductById').mockRejectedValueOnce(new Error('DB error'));
      const res = createMockRes();

      await sellerController.deleteProduct({ params: { id: '1' }, session: { user: sessionUsers.penjual } }, res);
      expect(res.redirect).toHaveBeenCalledWith('/penjual/dashboard?error=Gagal+menghapus+produk');
    });
  });

  describe('updateStatusLocation', () => {
    it('menolak status operasional tidak valid', async () => {
      const res = createMockRes();
      await sellerController.updateStatusLocation({
        session: { user: sessionUsers.penjual },
        body: { status: 'Nongkrong', lat: '-7.76', lng: '110.38' }
      }, res);

      expect(res.redirect).toHaveBeenCalledWith('/penjual/dashboard?error=Status+operasional+tidak+valid');
    });

    it('menolak JSON route_points yang rusak atau melebihi 30 titik', async () => {
      const resBadJson = createMockRes();
      await sellerController.updateStatusLocation({
        session: { user: sessionUsers.penjual },
        body: { status: 'Mangkal', lat: '-7.76', lng: '110.38', route_points: '{bad' }
      }, resBadJson);
      expect(resBadJson.redirect).toHaveBeenCalledWith('/penjual/dashboard?error=Data+rute+tidak+valid');

      const resTooMany = createMockRes();
      await sellerController.updateStatusLocation({
        session: { user: sessionUsers.penjual },
        body: {
          status: 'Sedang Berjalan',
          lat: '-7.76',
          lng: '110.38',
          route_points: JSON.stringify(Array.from({ length: 31 }, () => [-7.76, 110.38]))
        }
      }, resTooMany);
      expect(resTooMany.redirect).toHaveBeenCalledWith('/penjual/dashboard?error=Rute+maksimal+30+titik');
    });

    it('menolak koordinat lat/lng yang di luar rentang geografis atau non-numerik', async () => {
      const res = createMockRes();
      await sellerController.updateStatusLocation({
        session: { user: sessionUsers.penjual },
        body: { status: 'Mangkal', lat: '95.1', lng: '110.38', route_points: '[]' }
      }, res);

      expect(res.redirect).toHaveBeenCalledWith('/penjual/dashboard?error=Koordinat+lapak+tidak+valid');
    });

    it('memperbarui status, koordinat, dan routePoints dengan sukses', async () => {
      const updateSpy = vi.spyOn(userModel, 'updateSellerStatusAndLocation').mockResolvedValueOnce(sellerUser);
      const res = createMockRes();

      await sellerController.updateStatusLocation({
        session: { user: sessionUsers.penjual },
        body: {
          status: 'Sedang Berjalan',
          location: 'Pogung Raya',
          route: 'Keliling sore',
          lat: '-7.7625',
          lng: '110.3805',
          route_points: '[[-7.7625,110.3805],[-7.763,110.381]]'
        }
      }, res);

      expect(updateSpy).toHaveBeenCalledWith(sessionUsers.penjual.id, {
        status: 'Sedang Berjalan',
        location: 'Pogung Raya',
        route: 'Keliling sore',
        lat: -7.7625,
        lng: 110.3805,
        routePoints: [[-7.7625, 110.3805], [-7.763, 110.381]]
      });
      expect(res.redirect).toHaveBeenCalledWith('/penjual/dashboard?msg=Status+dan+posisi+lapak+berhasil+diperbarui');
    });

    it('menangani error database saat memperbarui lokasi lapak', async () => {
      vi.spyOn(userModel, 'updateSellerStatusAndLocation').mockRejectedValueOnce(new Error('TX failed'));
      const res = createMockRes();

      await sellerController.updateStatusLocation({
        session: { user: sessionUsers.penjual },
        body: { status: 'Libur', lat: '-7.76', lng: '110.38' }
      }, res);

      expect(res.redirect).toHaveBeenCalledWith('/penjual/dashboard?error=Gagal+memperbarui+status+dan+posisi');
    });
  });
});
