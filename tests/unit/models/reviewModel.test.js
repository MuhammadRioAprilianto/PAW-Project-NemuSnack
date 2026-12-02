const db = require('../../../config/db');
const reviewModel = require('../../../models/reviewModel');
const { sampleReviews, sellerReviews, allReviews } = require('../../fixtures/reviews');

describe('models/reviewModel', () => {
  it('createReview membatasi rating antara 1 sampai 5 dan memangkas komentar', async () => {
    const querySpy = vi.spyOn(db, 'query').mockResolvedValueOnce({ rows: [sampleReviews[0]] });

    const created = await reviewModel.createReview({
      productId: '1',
      userId: '8',
      rating: 10,
      comment: '  Sangat lezat!  '
    });

    expect(created).toEqual(sampleReviews[0]);
    expect(querySpy).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO reviews'),
      [1, 8, 5, 'Sangat lezat!']
    );

    querySpy.mockResolvedValueOnce({ rows: [{ ...sampleReviews[0], rating: 1 }] });
    await reviewModel.createReview({ productId: 1, userId: 8, rating: -2, comment: 'Kurang pas' });
    expect(querySpy).toHaveBeenLastCalledWith(expect.any(String), [1, 8, 1, 'Kurang pas']);

    querySpy.mockResolvedValueOnce({ rows: [{ ...sampleReviews[0], rating: 5 }] });
    await reviewModel.createReview({ productId: 1, userId: 8, rating: 'abc', comment: 'Default rating' });
    expect(querySpy).toHaveBeenLastCalledWith(expect.any(String), [1, 8, 5, 'Default rating']);
  });

  it('mengambil ulasan per produk, per penjual, semua ulasan, dan menghapus ulasan', async () => {
    const querySpy = vi.spyOn(db, 'query')
      .mockResolvedValueOnce({ rows: sampleReviews })
      .mockResolvedValueOnce({ rows: sellerReviews })
      .mockResolvedValueOnce({ rows: allReviews })
      .mockResolvedValueOnce({ rowCount: 1 })
      .mockResolvedValueOnce({ rowCount: 0 });

    expect(await reviewModel.getByProductId('1')).toEqual(sampleReviews);
    expect(await reviewModel.getBySellerId('2')).toEqual(sellerReviews);
    expect(await reviewModel.getAllReviews()).toEqual(allReviews);
    expect(await reviewModel.deleteReview('1')).toBe(true);
    expect(await reviewModel.deleteReview('999')).toBe(false);
    expect(querySpy).toHaveBeenCalledTimes(5);
  });
});
