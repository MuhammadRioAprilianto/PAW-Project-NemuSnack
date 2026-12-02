/**
 * Test Fixtures: Data Ulasan & Rating Pelanggan
 */

const sampleReviews = [
  {
    id: 1,
    product_id: 1,
    rating: 5,
    comment: 'Cokelatnya beneran lumer parah! Kulitnya super renyah.',
    created_at: '2026-01-10T10:30:00.000Z',
    user_id: 8,
    user_name: 'Budi Santoso',
    user_role: 'pembeli'
  },
  {
    id: 2,
    product_id: 1,
    rating: 5,
    comment: 'Langganan sejak maba! Paling enak dimakan hangat sore hari.',
    created_at: '2026-01-11T15:20:00.000Z',
    user_id: 9,
    user_name: 'Siti Rahma',
    user_role: 'pembeli'
  }
];

const sellerReviews = [
  {
    id: 1,
    rating: 5,
    comment: 'Cokelatnya beneran lumer parah!',
    created_at: '2026-01-10T10:30:00.000Z',
    product_id: 1,
    product_name: 'Pisang Cokelat Lumer Pak Yono',
    product_image: '/assets/images/snack-piscok.jpg',
    reviewer_name: 'Budi Santoso',
    reviewer_email: 'budi@gmail.com'
  }
];

const allReviews = [
  {
    id: 1,
    rating: 5,
    comment: 'Cokelatnya beneran lumer parah!',
    created_at: '2026-01-10T10:30:00.000Z',
    product_name: 'Pisang Cokelat Lumer Pak Yono',
    reviewer_name: 'Budi Santoso'
  }
];

module.exports = {
  sampleReviews,
  sellerReviews,
  allReviews
};
