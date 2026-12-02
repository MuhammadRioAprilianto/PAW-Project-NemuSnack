const pageController = require('../../../controllers/pageController');
const productModel = require('../../../models/productModel');
const userModel = require('../../../models/userModel');
const reviewModel = require('../../../models/reviewModel');
const { sampleProducts } = require('../../fixtures/products');
const { sellerUser, secondSellerUser, sessionUsers } = require('../../fixtures/users');
const { sampleReviews, sellerReviews } = require('../../fixtures/reviews');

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

describe('controllers/pageController', () => {
  describe('getHomePage', () => {
    it('merender halaman home dengan daftar produk, activeSellers, dan maksimal 3 featuredProducts', async () => {
      vi.spyOn(productModel, 'getAllProducts').mockResolvedValueOnce(sampleProducts);
      vi.spyOn(userModel, 'getActiveSellersForMap').mockResolvedValueOnce([sellerUser]);
      const res = createMockRes();

      await pageController.getHomePage({}, res);

      expect(res.render).toHaveBeenCalledWith('pages/home', expect.objectContaining({
        currentPath: '/',
        products: sampleProducts,
        activeSellers: [sellerUser],
        featuredProducts: sampleProducts.slice(0, 3)
      }));
    });

    it('merender error 500 jika gagal memuat beranda', async () => {
      vi.spyOn(productModel, 'getAllProducts').mockRejectedValueOnce(new Error('DB error'));
      const res = createMockRes();

      await pageController.getHomePage({}, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.render).toHaveBeenCalledWith('errors/404', expect.objectContaining({
        title: 'Terjadi Kesalahan Server'
      }));
    });
  });

  describe('getMenuPage', () => {
    it('memfilter daftar produk berdasarkan nama produk secara case-insensitive', async () => {
      vi.spyOn(productModel, 'getAllProducts').mockResolvedValueOnce(sampleProducts);
      const res = createMockRes();

      await pageController.getMenuPage({ query: { q: '  telur gulung  ' } }, res);

      const renderArgs = res.render.mock.calls[0][1];
      expect(res.render).toHaveBeenCalledWith('pages/menu', expect.any(Object));
      expect(renderArgs.query).toBe('telur gulung');
      expect(renderArgs.totalProducts).toBe(sampleProducts.length);
      expect(renderArgs.products).toHaveLength(1);
      expect(renderArgs.products[0].name).toContain('Telur Gulung');
    });

    it('menampilkan semua produk jika query kosong dan merender 500 saat error', async () => {
      vi.spyOn(productModel, 'getAllProducts').mockResolvedValueOnce(sampleProducts);
      const resAll = createMockRes();
      await pageController.getMenuPage({ query: {} }, resAll);
      expect(resAll.render.mock.calls[0][1].products).toHaveLength(sampleProducts.length);

      vi.spyOn(productModel, 'getAllProducts').mockRejectedValueOnce(new Error('Menu error'));
      const resErr = createMockRes();
      await pageController.getMenuPage({ query: {} }, resErr);
      expect(resErr.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getSellerDirectoryPage & getSellerDetailPage', () => {
    it('memfilter daftar lapak berdasarkan nama, lokasi, atau kategori', async () => {
      vi.spyOn(userModel, 'getAllSellers').mockResolvedValueOnce([sellerUser, secondSellerUser]);
      const resFiltered = createMockRes();

      await pageController.getSellerDirectoryPage({ query: { q: 'pogung' } }, resFiltered);

      expect(resFiltered.render).toHaveBeenCalledWith('pages/sellers', expect.objectContaining({
        sellers: [secondSellerUser],
        query: 'pogung',
        currentPath: '/lapak'
      }));

      vi.spyOn(userModel, 'getAllSellers').mockResolvedValueOnce([sellerUser, secondSellerUser]);
      const resAll = createMockRes();
      await pageController.getSellerDirectoryPage({ query: {} }, resAll);
      expect(resAll.render.mock.calls[0][1].sellers).toHaveLength(2);
    });

    it('merender 500 saat gagal memuat direktori lapak', async () => {
      vi.spyOn(userModel, 'getAllSellers').mockRejectedValueOnce(new Error('DB fail'));
      const res = createMockRes();

      await pageController.getSellerDirectoryPage({ query: {} }, res);
      expect(res.status).toHaveBeenCalledWith(500);
    });

    it('merender detail lapak beserta ulasan atau 404 jika lapak tidak ditemukan', async () => {
      vi.spyOn(userModel, 'getSellerById').mockResolvedValueOnce(null);
      const res404 = createMockRes();
      await pageController.getSellerDetailPage({ params: { id: '99' } }, res404);
      expect(res404.status).toHaveBeenCalledWith(404);

      vi.spyOn(userModel, 'getSellerById').mockResolvedValueOnce(sellerUser);
      vi.spyOn(reviewModel, 'getBySellerId').mockResolvedValueOnce(sellerReviews);
      const resOk = createMockRes();
      await pageController.getSellerDetailPage({ params: { id: '2' } }, resOk);
      expect(resOk.render).toHaveBeenCalledWith('pages/seller-detail', expect.objectContaining({
        seller: sellerUser,
        reviews: sellerReviews
      }));

      vi.spyOn(userModel, 'getSellerById').mockRejectedValueOnce(new Error('Crash'));
      const res500 = createMockRes();
      await pageController.getSellerDetailPage({ params: { id: '2' } }, res500);
      expect(res500.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getProductDetailPage', () => {
    it('merender detail produk beserta ulasan dan data penjual', async () => {
      vi.spyOn(productModel, 'getProductById').mockResolvedValueOnce(sampleProducts[0]);
      vi.spyOn(reviewModel, 'getByProductId').mockResolvedValueOnce(sampleReviews);
      vi.spyOn(userModel, 'getSellerById').mockResolvedValueOnce(sellerUser);
      const res = createMockRes();

      await pageController.getProductDetailPage({ params: { id: '1' }, path: '/produk/1', query: { msg: 'Ok' } }, res);

      expect(res.render).toHaveBeenCalledWith('pages/product-detail', expect.objectContaining({
        product: sampleProducts[0],
        seller: sellerUser,
        reviews: sampleReviews,
        msg: 'Ok'
      }));
    });

    it('merender 404 jika produk tidak ditemukan dan 500 jika terjadi error', async () => {
      vi.spyOn(productModel, 'getProductById').mockResolvedValueOnce(null);
      const res404 = createMockRes();
      await pageController.getProductDetailPage({ params: { id: '999' }, path: '/produk/999', query: {} }, res404);
      expect(res404.status).toHaveBeenCalledWith(404);

      vi.spyOn(productModel, 'getProductById').mockRejectedValueOnce(new Error('DB fail'));
      const res500 = createMockRes();
      await pageController.getProductDetailPage({ params: { id: '1' }, path: '/produk/1', query: {} }, res500);
      expect(res500.status).toHaveBeenCalledWith(500);
    });
  });

  describe('submitReview', () => {
    it('mengarahkan ke login jika pengguna belum terautentikasi', async () => {
      const res = createMockRes();
      await pageController.submitReview({
        params: { id: '1' },
        body: { rating: 5, comment: 'Enak' },
        session: {}
      }, res);

      expect(res.redirect).toHaveBeenCalledWith('/login?redirect=/produk/1');
    });

    it('menolak rating di luar skala 1-5 atau komentar kosong', async () => {
      const resBadRating = createMockRes();
      await pageController.submitReview({
        params: { id: '1' },
        body: { rating: '6', comment: 'Terlalu tinggi' },
        session: { user: sessionUsers.pembeli }
      }, resBadRating);
      expect(resBadRating.redirect).toHaveBeenCalledWith('/produk/1?error=Rating+dan+komentar+ulasan+wajib+diisi');

      const resEmptyComment = createMockRes();
      await pageController.submitReview({
        params: { id: '1' },
        body: { rating: '4', comment: '   ' },
        session: { user: sessionUsers.pembeli }
      }, resEmptyComment);
      expect(resEmptyComment.redirect).toHaveBeenCalledWith('/produk/1?error=Rating+dan+komentar+ulasan+wajib+diisi');
    });

    it('menyimpan ulasan valid dan mengalihkan dengan pesan terima kasih', async () => {
      const createSpy = vi.spyOn(reviewModel, 'createReview').mockResolvedValueOnce({ id: 50 });
      const res = createMockRes();

      await pageController.submitReview({
        params: { id: '1' },
        body: { rating: '5', comment: 'Mantap sekali!' },
        session: { user: sessionUsers.pembeli }
      }, res);

      expect(createSpy).toHaveBeenCalledWith({
        productId: '1',
        userId: sessionUsers.pembeli.id,
        rating: 5,
        comment: 'Mantap sekali!'
      });
      expect(res.redirect).toHaveBeenCalledWith('/produk/1?msg=Terima+kasih!+Ulasan+Anda+berhasil+ditambahkan');
    });

    it('mengalihkan dengan pesan error jika reviewModel gagal menyimpan', async () => {
      vi.spyOn(reviewModel, 'createReview').mockRejectedValueOnce(new Error('DB fail'));
      const res = createMockRes();

      await pageController.submitReview({
        params: { id: '1' },
        body: { rating: '5', comment: 'Mantap' },
        session: { user: sessionUsers.pembeli }
      }, res);

      expect(res.redirect).toHaveBeenCalledWith('/produk/1?error=Gagal+mengirim+ulasan');
    });
  });

  describe('getChatPage', () => {
    it('merender halaman chat dengan daftar produk dan redirect ke #ai-assistant saat error', async () => {
      vi.spyOn(productModel, 'getAllProducts').mockResolvedValueOnce(sampleProducts);
      const resOk = createMockRes();
      await pageController.getChatPage({}, resOk);
      expect(resOk.render).toHaveBeenCalledWith('pages/chat', expect.objectContaining({
        currentPath: '/chat',
        products: sampleProducts
      }));

      vi.spyOn(productModel, 'getAllProducts').mockRejectedValueOnce(new Error('DB fail'));
      const resErr = createMockRes();
      await pageController.getChatPage({}, resErr);
      expect(resErr.redirect).toHaveBeenCalledWith('/#ai-assistant');
    });
  });
});
