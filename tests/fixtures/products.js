/**
 * Test Fixtures: Data Produk Jajanan Kaki Lima
 */

const sampleProducts = [
  {
    id: 1,
    seller_id: 2,
    seller: 'Lapak Gerobak Pak Yono',
    shop_name: 'Lapak Gerobak Pak Yono',
    seller_email: 'pakyono@nemusnack.id',
    seller_phone: '6281234567890',
    seller_status: 'Mangkal',
    seller_location: 'Jl. Kaliurang km 5 (Depan Apotek)',
    seller_route: 'Mangkal tetap mulai pukul 16.00 - 22.00 WIB',
    seller_lat: -7.765,
    seller_lng: 110.3785,
    name: 'Pisang Cokelat Lumer Pak Yono',
    category: 'Manis',
    price: 12000,
    status: 'Mangkal',
    location: 'Jl. Kaliurang km 5 (Depan Apotek)',
    route: 'Mangkal tetap mulai pukul 16.00 - 22.00 WIB',
    lat: -7.765,
    lng: 110.3785,
    whatsapp: '6281234567890',
    description: 'Pisang cokelat lumer legendaris berbalut kulit lumpia renyah dengan taburan keju gurih.',
    image: '/assets/images/snack-piscok.jpg',
    rating: 5.0,
    reviewsCount: 2
  },
  {
    id: 2,
    seller_id: 3,
    seller: 'Telur Gulung Mas Danang',
    shop_name: 'Telur Gulung Mas Danang',
    seller_email: 'masdanang@nemusnack.id',
    seller_phone: '6281234567891',
    seller_status: 'Sedang Berjalan',
    seller_location: 'Sekitar Pogung Raya -> Flamboyan',
    seller_route: 'Rute sore: Gerbang Asrama -> Pogung Baru -> Pogung Raya',
    seller_lat: -7.7625,
    seller_lng: 110.3805,
    name: 'Telur Gulung Crispy Mas Danang',
    category: 'Gurih',
    price: 10000,
    status: 'Sedang Berjalan',
    location: 'Sekitar Pogung Raya -> Flamboyan',
    route: 'Rute sore: Gerbang Asrama -> Pogung Baru -> Pogung Raya',
    lat: -7.7625,
    lng: 110.3805,
    whatsapp: '6281234567891',
    description: 'Telur gulung gurih berbalut bihun renyah dan sosis dengan taburan bumbu balado pedas manis.',
    image: '/assets/images/snack-telur-gulung.jpg',
    rating: 4.5,
    reviewsCount: 2
  },
  {
    id: 3,
    seller_id: 4,
    seller: 'Tahu Gejrot Cirebon Bu Siti',
    shop_name: 'Tahu Gejrot Cirebon Bu Siti',
    seller_email: 'busiti@nemusnack.id',
    seller_phone: '6281234567892',
    seller_status: 'Mangkal',
    seller_location: 'Depan Gerbang Barat Kampus',
    seller_route: 'Buka setiap sore mulai 15.30 WIB sampai habis',
    seller_lat: -7.768,
    seller_lng: 110.377,
    name: 'Tahu Gejrot Pedas Nampol Bu Siti',
    category: 'Pedas',
    price: 10000,
    status: 'Mangkal',
    location: 'Depan Gerbang Barat Kampus',
    route: 'Buka setiap sore mulai 15.30 WIB sampai habis',
    lat: -7.768,
    lng: 110.377,
    whatsapp: '6281234567892',
    description: 'Tahu pong kopong renyah disiram kuah gula merah asam segar dengan ulekan cabai rawit hijau.',
    image: '/assets/images/snack-tahu-gejrot.jpg',
    rating: 5.0,
    reviewsCount: 1
  },
  {
    id: 4,
    seller_id: 2,
    seller: 'Lapak Gerobak Pak Yono',
    shop_name: 'Lapak Gerobak Pak Yono',
    seller_email: 'pakyono@nemusnack.id',
    seller_phone: '6281234567890',
    seller_status: 'Mangkal',
    seller_location: 'Jl. Kaliurang km 5 (Depan Apotek)',
    seller_route: 'Mangkal tetap mulai pukul 16.00 - 22.00 WIB',
    seller_lat: -7.765,
    seller_lng: 110.3785,
    name: 'Cireng Isi Ayam Suwir Spesial',
    category: 'Pedas',
    price: 15000,
    status: 'Mangkal',
    location: 'Jl. Kaliurang km 5 (Depan Apotek)',
    route: 'Mangkal tetap mulai pukul 16.00 - 22.00 WIB',
    lat: -7.765,
    lng: 110.3785,
    whatsapp: '6281234567890',
    description: 'Cireng renyah di luar kenyal di dalam dengan isian ayam suwir berbumbu rica-rica pedas.',
    image: '/assets/images/snack-cireng.jpg',
    rating: 0,
    reviewsCount: 0
  }
];

const newProductPayload = {
  seller_id: 2,
  name: 'Kebab Turki Keju Mozzarella',
  category: 'Gurih',
  price: 18000,
  status: 'Mangkal',
  location: 'Jl. Kaliurang km 5.5',
  route: 'Standby 17.00 - 23.00 WIB',
  lat: -7.7655,
  lng: 110.379,
  whatsapp: '6281234567890',
  description: 'Kebab daging sapi panggang dengan keju mozzarella melimpah.',
  image: '/assets/images/kebab-cheese.jpg'
};

const updateProductPayload = {
  name: 'Pisang Cokelat Lumer Keju Extra',
  price: 14000,
  description: 'Varian ekstra keju cheddar dan cokelat Belgia.'
};

module.exports = {
  sampleProducts,
  newProductPayload,
  updateProductPayload
};
