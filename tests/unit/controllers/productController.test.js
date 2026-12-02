const productController = require('../../../controllers/productController');
const productModel = require('../../../models/productModel');
const { sampleProducts, newProductPayload } = require('../../fixtures/products');
const { sessionUsers } = require('../../fixtures/users');

function createMockRes() {
  const res = {
    statusCode: 200,
    status: vi.fn(function status(code) {
      res.statusCode = code;
      return res;
    }),
    json: vi.fn(() => res)
  };
  return res;
}

describe('controllers/productController', () => {
  describe('getStatus', () => {
    it('mengembalikan status API 200 dengan info aplikasi', async () => {
      const res = createMockRes();
      await productController.getStatus({}, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        status: 'OK',
        database: 'Connected (PostgreSQL)'
      }));
    });

    it('mengembalikan status 500 jika terjadi kesalahan saat menyusun status', async () => {
      const res = createMockRes();
      res.json.mockImplementationOnce(() => {
        throw new Error('Serialize error');
      });
      await productController.getStatus({}, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenLastCalledWith(expect.objectContaining({
        success: false,
        error: 'Serialize error'
      }));
    });
  });

  describe('getProducts', () => {
    it('mengembalikan seluruh daftar produk dengan status 200', async () => {
      vi.spyOn(productModel, 'getAllProducts').mockResolvedValueOnce(sampleProducts);
      const res = createMockRes();

      await productController.getProducts({}, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Data katalog jajanan PKL NemuSnack berhasil diambil dari database',
        total: sampleProducts.length,
        data: sampleProducts
      });
    });

    it('mengembalikan status 500 jika query getAllProducts gagal', async () => {
      vi.spyOn(productModel, 'getAllProducts').mockRejectedValueOnce(new Error('DB read error'));
      const res = createMockRes();

      await productController.getProducts({}, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: false,
        error: 'DB read error'
      }));
    });
  });

  describe('getProductById', () => {
    it('mengembalikan detail produk 200 jika ditemukan', async () => {
      vi.spyOn(productModel, 'getProductById').mockResolvedValueOnce(sampleProducts[0]);
      const res = createMockRes();

      await productController.getProductById({ params: { id: '1' } }, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: sampleProducts[0]
      }));
    });

    it('mengembalikan 404 jika produk tidak ditemukan', async () => {
      vi.spyOn(productModel, 'getProductById').mockResolvedValueOnce(null);
      const res = createMockRes();

      await productController.getProductById({ params: { id: '999' } }, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Jajanan dengan ID 999 tidak ditemukan di database',
        data: null
      });
    });

    it('mengembalikan 500 jika model melempar error', async () => {
      vi.spyOn(productModel, 'getProductById').mockRejectedValueOnce(new Error('Timeout'));
      const res = createMockRes();

      await productController.getProductById({ params: { id: '1' } }, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('createProduct', () => {
    it('mengembalikan 400 jika name atau price tidak diisi', async () => {
      const res = createMockRes();
      await productController.createProduct({ body: { name: 'Cilok' } }, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Nama jajanan dan harga wajib diisi'
      });
    });

    it('membuat produk baru menggunakan seller_id dari session atau fallback dan mengembalikan 201', async () => {
      const createSpy = vi.spyOn(productModel, 'createProduct').mockResolvedValueOnce({
        id: 10,
        ...newProductPayload
      });
      const resSession = createMockRes();

      await productController.createProduct({
        body: { name: 'Kebab', price: '18000' },
        session: { user: sessionUsers.penjual }
      }, resSession);

      expect(createSpy).toHaveBeenCalledWith(expect.objectContaining({
        seller_id: sessionUsers.penjual.id,
        name: 'Kebab',
        price: 18000,
        category: 'Lainnya',
        status: 'Mangkal'
      }));
      expect(resSession.status).toHaveBeenCalledWith(201);

      // Tanpa session, menggunakan body.seller_id atau fallback 2
      createSpy.mockResolvedValueOnce({ id: 11, ...newProductPayload, seller_id: 5 });
      const resBodySeller = createMockRes();
      await productController.createProduct({
        body: { ...newProductPayload, seller_id: '5' }
      }, resBodySeller);
      expect(createSpy).toHaveBeenLastCalledWith(expect.objectContaining({ seller_id: 5 }));

      createSpy.mockResolvedValueOnce({ id: 12, ...newProductPayload, seller_id: 2 });
      const resFallback = createMockRes();
      await productController.createProduct({
        body: { name: 'Martabak', price: 15000 }
      }, resFallback);
      expect(createSpy).toHaveBeenLastCalledWith(expect.objectContaining({ seller_id: 2 }));
    });

    it('mengembalikan 500 jika createProduct model gagal', async () => {
      vi.spyOn(productModel, 'createProduct').mockRejectedValueOnce(new Error('Constraint failed'));
      const res = createMockRes();

      await productController.createProduct({ body: { name: 'Test', price: 5000 } }, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('updateProduct', () => {
    it('mengembalikan 404 jika produk tidak ditemukan', async () => {
      vi.spyOn(productModel, 'getProductById').mockResolvedValueOnce(null);
      const res = createMockRes();

      await productController.updateProduct({ params: { id: '99' }, body: { price: 15000 } }, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('menolak dengan 403 jika penjual mencoba memperbarui produk milik penjual lain', async () => {
      vi.spyOn(productModel, 'getProductById').mockResolvedValueOnce(sampleProducts[0]); // seller_id: 2
      const res = createMockRes();

      await productController.updateProduct({
        params: { id: '1' },
        body: { price: 9999 },
        session: { user: sessionUsers.otherPenjual } // id: 3
      }, res);

      expect(res.status).toHaveBeenCalledWith(403);
    });

    it('memperbarui produk dengan status 200 untuk pemilik atau admin', async () => {
      vi.spyOn(productModel, 'getProductById').mockResolvedValueOnce(sampleProducts[0]);
      vi.spyOn(productModel, 'updateProduct').mockResolvedValueOnce({
        ...sampleProducts[0],
        price: 14000
      });
      const res = createMockRes();

      await productController.updateProduct({
        params: { id: '1' },
        body: { price: 14000 },
        session: { user: sessionUsers.penjual }
      }, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: expect.objectContaining({ price: 14000 })
      }));
    });

    it('mengembalikan 500 jika updateProduct melempar error', async () => {
      vi.spyOn(productModel, 'getProductById').mockRejectedValueOnce(new Error('DB error'));
      const res = createMockRes();

      await productController.updateProduct({ params: { id: '1' }, body: {} }, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('deleteProduct', () => {
    it('mengembalikan 404 jika produk tidak ditemukan', async () => {
      vi.spyOn(productModel, 'getProductById').mockResolvedValueOnce(null);
      const res = createMockRes();

      await productController.deleteProduct({ params: { id: '404' } }, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('menolak dengan 403 jika penjual bukan pemilik produk', async () => {
      vi.spyOn(productModel, 'getProductById').mockResolvedValueOnce(sampleProducts[0]);
      const res = createMockRes();

      await productController.deleteProduct({
        params: { id: '1' },
        session: { user: sessionUsers.otherPenjual }
      }, res);

      expect(res.status).toHaveBeenCalledWith(403);
    });

    it('mengembalikan 200 saat penghapusan berhasil dan 500 jika gagal hapus di DB', async () => {
      vi.spyOn(productModel, 'getProductById').mockResolvedValueOnce(sampleProducts[0]);
      vi.spyOn(productModel, 'deleteProduct').mockResolvedValueOnce(true);
      const resOk = createMockRes();

      await productController.deleteProduct({
        params: { id: '1' },
        session: { user: sessionUsers.admin }
      }, resOk);
      expect(resOk.status).toHaveBeenCalledWith(200);

      vi.spyOn(productModel, 'getProductById').mockResolvedValueOnce(sampleProducts[0]);
      vi.spyOn(productModel, 'deleteProduct').mockResolvedValueOnce(false);
      const resFail = createMockRes();

      await productController.deleteProduct({ params: { id: '1' } }, resFail);
      expect(resFail.status).toHaveBeenCalledWith(500);
    });

    it('mengembalikan 500 saat exception terjadi pada deleteProduct', async () => {
      vi.spyOn(productModel, 'getProductById').mockRejectedValueOnce(new Error('Unexpected'));
      const res = createMockRes();

      await productController.deleteProduct({ params: { id: '1' } }, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getAiRecommendation', () => {
    it('mengembalikan 3 rekomendasi default jika query kosong', async () => {
      vi.spyOn(productModel, 'getAllProducts').mockResolvedValueOnce(sampleProducts);
      const res = createMockRes();

      await productController.getAiRecommendation({ query: {} }, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        recommendations: sampleProducts.slice(0, 3)
      }));
    });

    it('menggunakan filter harga <= 12000 saat query mengandung kata "murah"', async () => {
      vi.spyOn(productModel, 'getAllProducts').mockResolvedValueOnce(sampleProducts);
      vi.spyOn(productModel, 'searchProducts').mockResolvedValueOnce([]);
      const res = createMockRes();

      await productController.getAiRecommendation({ query: { q: 'jajanan murah' } }, res);

      const payload = res.json.mock.calls[0][0];
      expect(res.status).toHaveBeenCalledWith(200);
      expect(payload.recommendations.every((p) => p.price <= 12000)).toBe(true);
      expect(payload.recommendations.length).toBe(3);
    });

    it('mengembalikan hasil pencarian atau fallback 2 produk jika tidak ada yang cocok', async () => {
      vi.spyOn(productModel, 'getAllProducts').mockResolvedValueOnce(sampleProducts);
      vi.spyOn(productModel, 'searchProducts').mockResolvedValueOnce([sampleProducts[2]]);
      const resFound = createMockRes();

      await productController.getAiRecommendation({ query: { q: 'pedas' } }, resFound);
      expect(resFound.json.mock.calls[0][0].recommendations).toEqual([sampleProducts[2]]);

      vi.spyOn(productModel, 'getAllProducts').mockResolvedValueOnce(sampleProducts);
      vi.spyOn(productModel, 'searchProducts').mockResolvedValueOnce([]);
      const resFallback = createMockRes();

      await productController.getAiRecommendation({ query: { q: 'sushi' } }, resFallback);
      expect(resFallback.json.mock.calls[0][0].recommendations).toEqual(sampleProducts.slice(0, 2));
    });

    it('mengembalikan 500 jika terjadi error saat mencari rekomendasi', async () => {
      vi.spyOn(productModel, 'getAllProducts').mockRejectedValueOnce(new Error('DB error'));
      const res = createMockRes();

      await productController.getAiRecommendation({ query: { q: 'pedas' } }, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });
});
