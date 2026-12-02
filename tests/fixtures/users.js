/**
 * Test Fixtures: Data Pengguna & Lapak Pedagang (Users & Sellers)
 * Digunakan secara konsisten untuk unit testing dan integration testing.
 */

const TEST_PASSWORD = 'password123';
// Hash bcryptjs valid untuk 'password123' (sama dengan seed.sql)
const HASHED_PASSWORD = '$2b$10$Inr4yfXUZmXNVNyLuc01ROe1QXE5S1dYoOPnChYsq0gVxh6d4uM7W';

const adminUser = {
  id: 1,
  name: 'Admin NemuSnack',
  email: 'admin@nemusnack.id',
  password: HASHED_PASSWORD,
  role: 'admin',
  phone: '081200000001',
  shop_name: 'Admin NemuSnack',
  shop_description: null,
  shop_image: '/assets/images/hero-nemusnack.jpg',
  seller_status: 'Mangkal',
  seller_location: 'Area Sekitar Kampus',
  seller_route: 'Standby sore hari',
  seller_route_points: [],
  seller_lat: -7.766,
  seller_lng: 110.38,
  created_at: '2026-01-01T08:00:00.000Z'
};

const sellerUser = {
  id: 2,
  name: 'Lapak Gerobak Pak Yono',
  email: 'pakyono@nemusnack.id',
  password: HASHED_PASSWORD,
  role: 'penjual',
  phone: '6281234567890',
  shop_name: 'Lapak Gerobak Pak Yono',
  shop_description: 'Spesialis pisang cokelat lumer legendaris berbalut kulit lumpia renyah.',
  shop_image: '/assets/images/snack-piscok.jpg',
  seller_status: 'Mangkal',
  seller_location: 'Jl. Kaliurang km 5 (Depan Apotek)',
  seller_route: 'Mangkal tetap mulai pukul 16.00 - 22.00 WIB',
  seller_route_points: [[-7.765, 110.3785], [-7.7653, 110.3789]],
  seller_lat: -7.765,
  seller_lng: 110.3785,
  lat: -7.765,
  lng: 110.3785,
  productCount: 2,
  rating: 4.8,
  reviewsCount: 2,
  categories: ['Manis'],
  created_at: '2026-01-01T08:00:00.000Z'
};

const secondSellerUser = {
  id: 3,
  name: 'Telur Gulung Mas Danang',
  email: 'masdanang@nemusnack.id',
  password: HASHED_PASSWORD,
  role: 'penjual',
  phone: '6281234567891',
  shop_name: 'Telur Gulung Mas Danang',
  shop_description: 'Telur gulung gurih berbalut bihun renyah dan sosis.',
  shop_image: '/assets/images/snack-telur-gulung.jpg',
  seller_status: 'Sedang Berjalan',
  seller_location: 'Sekitar Pogung Raya -> Flamboyan',
  seller_route: 'Rute sore: Gerbang Asrama -> Pogung Baru -> Pogung Raya',
  seller_route_points: [[-7.7625, 110.3805], [-7.763, 110.381]],
  seller_lat: -7.7625,
  seller_lng: 110.3805,
  lat: -7.7625,
  lng: 110.3805,
  productCount: 1,
  rating: 4.5,
  reviewsCount: 2,
  categories: ['Gurih'],
  created_at: '2026-01-01T08:00:00.000Z'
};

const inactiveSellerUser = {
  id: 4,
  name: 'Tahu Gejrot Cirebon Bu Siti',
  email: 'busiti@nemusnack.id',
  password: HASHED_PASSWORD,
  role: 'penjual',
  phone: '6281234567892',
  shop_name: 'Tahu Gejrot Cirebon Bu Siti',
  shop_description: 'Tahu pong kopong renyah kuah gula merah asam segar.',
  shop_image: '/assets/images/snack-tahu-gejrot.jpg',
  seller_status: 'Libur',
  seller_location: 'Depan Gerbang Barat Kampus',
  seller_route: 'Libur sementara hari ini',
  seller_route_points: [],
  seller_lat: -7.768,
  seller_lng: 110.377,
  lat: -7.768,
  lng: 110.377,
  productCount: 1,
  rating: 5.0,
  reviewsCount: 1,
  categories: ['Pedas'],
  created_at: '2026-01-01T08:00:00.000Z'
};

const buyerUser = {
  id: 8,
  name: 'Budi Santoso',
  email: 'budi@gmail.com',
  password: HASHED_PASSWORD,
  role: 'pembeli',
  phone: '081299999991',
  shop_name: 'Budi Santoso',
  shop_description: null,
  shop_image: '/assets/images/hero-nemusnack.jpg',
  seller_status: 'Mangkal',
  seller_location: 'Area Sekitar Kampus',
  seller_route: 'Standby sore hari',
  seller_route_points: [],
  seller_lat: -7.766,
  seller_lng: 110.38,
  created_at: '2026-01-01T08:00:00.000Z'
};

const allUsers = [
  { id: adminUser.id, name: adminUser.name, email: adminUser.email, role: adminUser.role, phone: adminUser.phone, productCount: 0 },
  { id: sellerUser.id, name: sellerUser.name, email: sellerUser.email, role: sellerUser.role, phone: sellerUser.phone, productCount: 2 },
  { id: secondSellerUser.id, name: secondSellerUser.name, email: secondSellerUser.email, role: secondSellerUser.role, phone: secondSellerUser.phone, productCount: 1 },
  { id: buyerUser.id, name: buyerUser.name, email: buyerUser.email, role: buyerUser.role, phone: buyerUser.phone, productCount: 0 }
];

const sessionUsers = {
  admin: { id: adminUser.id, name: adminUser.name, email: adminUser.email, role: adminUser.role, phone: adminUser.phone },
  penjual: { id: sellerUser.id, name: sellerUser.name, email: sellerUser.email, role: sellerUser.role, phone: sellerUser.phone },
  otherPenjual: { id: secondSellerUser.id, name: secondSellerUser.name, email: secondSellerUser.email, role: secondSellerUser.role, phone: secondSellerUser.phone },
  pembeli: { id: buyerUser.id, name: buyerUser.name, email: buyerUser.email, role: buyerUser.role, phone: buyerUser.phone }
};

const dashboardStats = {
  totalUsers: 4,
  totalSellers: 2,
  totalBuyers: 1,
  totalProducts: 4,
  totalReviews: 4,
  totalLogs: 10
};

module.exports = {
  TEST_PASSWORD,
  HASHED_PASSWORD,
  adminUser,
  sellerUser,
  secondSellerUser,
  inactiveSellerUser,
  buyerUser,
  allUsers,
  sessionUsers,
  dashboardStats
};
