const db = require('../../../config/db');
const productModel = require('../../../models/productModel');
const { sampleProducts, newProductPayload } = require('../../fixtures/products');

describe('models/productModel', () => {
  it('getAllProducts memetakan angka harga, rating, koordinat default, dan menormalisasi status', async () => {
    vi.spyOn(db, 'query').mockResolvedValueOnce({
      rows: [{
        ...sampleProducts[0],
        price: '12000',
        rating: '4.5',
        seller_status: 'keliling',
        seller_lat: null,
        seller_lng: null,
        lat: null,
        lng: null
      }]
    });

    const products = await productModel.getAllProducts();

    expect(products[0].price).toBe(12000);
    expect(products[0].rating).toBe(4.5);
    expect(products[0].status).toBe('Sedang Berjalan');
    expect(products[0].lat).toBe(-7.766);
    expect(products[0].lng).toBe(110.38);
  });

  it('getProductById menangani ID tidak valid, tidak ditemukan, dan pemetaan data', async () => {
    const querySpy = vi.spyOn(db, 'query');
    expect(await productModel.getProductById('bukan-angka')).toBeNull();
    expect(querySpy).not.toHaveBeenCalled();

    querySpy.mockResolvedValueOnce({ rows: [] });
    expect(await productModel.getProductById('999')).toBeNull();

    querySpy.mockResolvedValueOnce({
      rows: [{ ...sampleProducts[0], price: '15000', rating: '0', seller_status: null, status: 'Libur' }]
    });
    const product = await productModel.getProductById('1');
    expect(product.price).toBe(15000);
    expect(product.status).toBe('Libur');
    expect(product.rating).toBe(0);
  });

  it('createProduct menyisipkan produk baru beserta default fallback', async () => {
    const querySpy = vi.spyOn(db, 'query').mockResolvedValueOnce({
      rows: [{ id: 10, ...newProductPayload }]
    });

    const created = await productModel.createProduct({
      seller_id: 2,
      name: 'Bakwan Kawi',
      price: '8000'
    });

    expect(created.id).toBe(10);
    expect(querySpy).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO products'),
      [2, 'Bakwan Kawi', 'Lainnya', 8000, 'Mangkal', '', '', -7.766, 110.38, '', '', '/assets/images/kebab-placeholder.svg']
    );
  });

  it('updateProduct mempertahankan field lama yang tidak dikirim dan mengembalikan null jika ID tidak valid/hilang', async () => {
    expect(await productModel.updateProduct('abc', { price: 1000 })).toBeNull();

    vi.spyOn(productModel, 'getProductById').mockResolvedValueOnce(null);
    expect(await productModel.updateProduct(999, { price: 1000 })).toBeNull();

    vi.spyOn(productModel, 'getProductById').mockResolvedValueOnce(sampleProducts[0]);
    const querySpy = vi.spyOn(db, 'query').mockResolvedValueOnce({
      rows: [{ ...sampleProducts[0], price: 16000 }]
    });

    const updated = await productModel.updateProduct('1', { price: '16000' });
    expect(updated.price).toBe(16000);
    expect(querySpy).toHaveBeenCalledWith(
      expect.stringContaining('UPDATE products'),
      expect.arrayContaining([sampleProducts[0].name, sampleProducts[0].category, 16000, 1])
    );

    vi.spyOn(productModel, 'getProductById').mockResolvedValueOnce(sampleProducts[0]);
    querySpy.mockResolvedValueOnce({ rows: [{ ...sampleProducts[0], name: 'Baru' }] });
    const fullUpdate = await productModel.updateProduct('1', {
      name: 'Baru',
      category: 'Gurih',
      price: 'invalid',
      status: 'Tutup',
      location: 'Lokasi Baru',
      route: 'Rute Baru',
      lat: 'bad-lat',
      lng: 'bad-lng',
      whatsapp: '08111',
      description: 'Desc',
      image: '/img.jpg'
    });
    expect(fullUpdate.name).toBe('Baru');
    expect(querySpy).toHaveBeenLastCalledWith(
      expect.stringContaining('UPDATE products'),
      ['Baru', 'Gurih', 0, 'Tutup', 'Lokasi Baru', 'Rute Baru', -7.766, 110.38, '08111', 'Desc', '/img.jpg', 1]
    );
  });

  it('deleteProduct, getProductsBySeller, dan updateSellerLocationAndStatus beroperasi sesuai hasil query', async () => {
    expect(await productModel.deleteProduct('invalid')).toBe(false);
    vi.spyOn(db, 'query').mockResolvedValueOnce({ rowCount: 1 });
    expect(await productModel.deleteProduct('1')).toBe(true);

    vi.spyOn(db, 'query').mockResolvedValueOnce({
      rows: [{ ...sampleProducts[0], price: '12000', rating: '4.9' }]
    });
    const bySeller = await productModel.getProductsBySeller(2);
    expect(bySeller[0].price).toBe(12000);

    vi.spyOn(db, 'query').mockResolvedValueOnce({ rows: [sampleProducts[0]] });
    const synced = await productModel.updateSellerLocationAndStatus(2, {
      status: 'Tutup',
      location: 'Area Kampus',
      route: 'Libur',
      lat: -7.76,
      lng: 110.38
    });
    expect(synced).toHaveLength(1);
  });

  it('searchProducts memanggil getAllProducts jika query kosong dan melakukan LIKE search jika ada query', async () => {
    const allSpy = vi.spyOn(productModel, 'getAllProducts').mockResolvedValueOnce(sampleProducts);
    expect(await productModel.searchProducts('')).toEqual(sampleProducts);
    expect(allSpy).toHaveBeenCalledTimes(1);

    const querySpy = vi.spyOn(db, 'query').mockResolvedValueOnce({
      rows: [{ ...sampleProducts[2], price: '10000', rating: '5.0' }]
    });
    const found = await productModel.searchProducts('PEDAS');
    expect(querySpy).toHaveBeenCalledWith(expect.stringContaining('LIKE $1'), ['%pedas%']);
    expect(found[0].category).toBe('Pedas');
  });
});
