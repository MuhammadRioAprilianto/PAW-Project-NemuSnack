<img width="1918" height="988" alt="Screenshot From 2026-11-02 21-45-37" src="https://github.com/user-attachments/assets/928fc2a8-e483-4fd6-bbc3-bc2e641c542b" />
<img width="1918" height="988" alt="Screenshot From 2026-11-02 21-47-08" src="https://github.com/user-attachments/assets/372096a5-1299-4abb-a2fd-b573356a4065" />
<img width="1918" height="988" alt="Screenshot From 2026-11-02 21-47-37" src="https://github.com/user-attachments/assets/2f47315d-7200-4307-98bb-64b95857768b" />
<img width="1918" height="988" alt="Screenshot From 2026-11-02 21-48-48" src="https://github.com/user-attachments/assets/e692d51b-579b-4b2f-ab78-9379fdb339f1" />
<img width="1918" height="988" alt="Screenshot From 2026-11-02 21-48-33" src="https://github.com/user-attachments/assets/17ad989c-950c-4868-8d94-40132c30f1e0" />
<img width="1918" height="988" alt="Screenshot From 2026-11-02 21-49-04" src="https://github.com/user-attachments/assets/07a738e6-23ac-4385-bf3d-d11df4859e1e" />
<img width="1918" height="988" alt="Screenshot From 2026-11-02 21-50-22" src="https://github.com/user-attachments/assets/cbe9dc50-c87a-4ed4-9fc0-3142fa518a81" />
<img width="1918" height="988" alt="Screenshot From 2026-11-02 21-50-13" src="https://github.com/user-attachments/assets/30f154fd-7dbf-4040-80e3-5ef86c3dfcbc" />
<img width="1918" height="988" alt="Screenshot From 2026-11-02 21-49-42" src="https://github.com/user-attachments/assets/30f17702-7017-4799-81d9-0fc1d5b0f76e" />
<img width="1918" height="988" alt="Screenshot From 2026-11-02 21-49-26" src="https://github.com/user-attachments/assets/57dd193f-3f65-45a4-b5a5-4712da06571b" />
<img width="1918" height="988" alt="Screenshot From 2026-11-02 21-50-37" src="https://github.com/user-attachments/assets/4ff593c2-70a0-419a-95c5-333dbd431a61" />
<img width="1088" height="936" alt="image" src="https://github.com/user-attachments/assets/6111997d-00f5-421a-a6c0-906aa0b63934" />
<img width="1088" height="936" alt="image" src="https://github.com/user-attachments/assets/c28207b9-d5fe-4344-94bb-dc6206c33593" />
<img width="1088" height="931" alt="image" src="https://github.com/user-attachments/assets/f9cf2127-a14f-4281-9d97-7d649124796b" />

========== Tugas Praktikum 12 =========
1. Pengujian untuk membobol masuk ke sistem dengan menggunakan email dan password 'OR'1'='1 (Aman)
<img width="1851" height="988" alt="Screenshot From 2026-12-08 19-32-21" src="https://github.com/user-attachments/assets/91bdceb4-9e91-4027-a565-fd06b87e2332" />
2. Memasukkan data harga dengan nilai yang sangat besar (Aman)
<img width="1851" height="988" alt="Screenshot From 2026-12-08 19-32-21" src="https://github.com/user-attachments/assets/35863d97-451a-4dad-9075-a283a8481335" />
3. Mengosongkan salah satu input (Aman)
<img width="1851" height="988" alt="Screenshot From 2026-12-08 19-32-21" src="https://github.com/user-attachments/assets/80f76b45-5538-4ae7-bc78-fc130870d369" />
4. Nomor whatsapp diisi huruf (Data tetap masuk)
<img width="1851" height="988" alt="Screenshot From 2026-12-08 19-32-21" src="https://github.com/user-attachments/assets/46035ab0-6121-42fe-9b82-cbbfebcdef08" />
5. Spasi pada awal dan akhir input dihapus otomatis oleh sistem (Aman)
<img width="1851" height="988" alt="Screenshot From 2026-12-08 19-32-21" src="https://github.com/user-attachments/assets/5a7d1fac-88e5-4464-8653-f8b2528c1aa7" />
6. Uji coba pyload (Aman)
<img width="1851" height="988" alt="Screenshot From 2026-12-08 19-32-21" src="https://github.com/user-attachments/assets/9c8aa17c-81b5-4463-8c26-52aed404a36e" />
<img width="1851" height="988" alt="Screenshot From 2026-12-08 19-32-21" src="https://github.com/user-attachments/assets/1de87114-53eb-4d46-a1fb-ba9b7aa54209" />
<img width="1851" height="988" alt="Screenshot From 2026-12-08 19-32-21" src="https://github.com/user-attachments/assets/7fbf4379-be12-4a04-8df4-b2e1740bdc77" />
<img width="1851" height="988" alt="Screenshot From 2026-12-08 19-32-21" src="https://github.com/user-attachments/assets/c1fa6f34-e04e-49ec-9ecd-8cabf865bd69" />
<img width="1851" height="988" alt="Screenshot From 2026-12-08 19-32-21" src="https://github.com/user-attachments/assets/02fcb627-e977-4b3e-b595-c8007377786e" /> 
=======================================

# 🍢 NemuSnack - Platform Pemetaan & Direktori Jajanan Kaki Lima (PKL)
> Proyek Pengembangan Aplikasi Web (PAW) - Arsitektur MVC, REST API CRUD, PostgreSQL, dan Middleware Logger.

---

## 📌 Ringkasan Proyek
**NemuSnack** adalah platform web direktori kuliner dan pemetaan posisi pedagang kaki lima secara real-time. Aplikasi ini telah ditingkatkan dengan integrasi database **PostgreSQL**, operasi penuh **REST API CRUD** (Create, Read, Update, Delete), pemisahan hak akses **3 Role (Admin, Penjual/Pedagang, User/Pembeli)**, autentikasi session berbasis hash bcrypt, serta sistem **middleware-logger** yang mencatat setiap request HTTP ke terminal dan log database.

---

## 🛠️ Teknologi & Arsitektur
- **Backend:** Node.js & Express.js
- **Database:** PostgreSQL (Driver `pg` dengan Connection Pool terpisah)
- **View Engine:** EJS + `express-ejs-layouts`
- **Styling:** Tailwind CSS (via CDN) + Google Fonts Plus Jakarta Sans
- **Peta Interaktif:** Leaflet.js & OpenStreetMap
- **Keamanan:** Bcrypt.js (Password Hashing), Express-Session, Dotenv (`.env` terlindungi dari repositori publik)
- **Pola Desain:** Model-View-Controller (MVC)

---

## 📁 Struktur Folder Project
```
project/
├── config/
│   ├── appConfig.js            # Konfigurasi aplikasi & port
│   └── db.js                   # Konfigurasi koneksi PostgreSQL Pool terpisah
├── models/
│   ├── productModel.js         # Operasi CRUD produk & jajanan ke PostgreSQL
│   ├── userModel.js            # Operasi data user, autentikasi, & statistik
│   ├── reviewModel.js          # Operasi rating & ulasan dari pembeli
│   └── logModel.js             # Operasi pengambilan riwayat log aktivitas
├── middlewares/
│   ├── loggerMiddleware.js     # Middleware logger HTTP (Method, Path, Status, Timestamp)
│   └── authMiddleware.js       # Middleware autentikasi & otorisasi 3 role
├── controllers/
│   ├── productController.js    # Controller REST API CRUD (/api/produk, /api/status)
│   ├── authController.js       # Controller login, register, dan logout
│   ├── adminController.js      # Controller dashboard monitoring & kelola user admin
│   ├── sellerController.js     # Controller dashboard pedagang & kelola lapak
│   └── pageController.js       # Controller rendering halaman frontend EJS
├── routes/
│   ├── apiRoutes.js            # Endpoint REST API JSON
│   ├── authRoutes.js           # Route halaman login, register, logout
│   ├── adminRoutes.js          # Route khusus Admin (/admin/*)
│   ├── sellerRoutes.js         # Route khusus Penjual (/penjual/*)
│   └── pageRoutes.js           # Route publik (/ , /menu, /produk/:id)
├── views/
│   ├── layouts/
│   │   └── main.ejs            # Template layout utama
│   ├── pages/
│   │   ├── home.ejs            # Halaman utama (Hero, Peta Live, Tanya AI)
│   │   ├── menu.ejs            # Katalog menu & Live API Route Inspector
│   │   ├── product-detail.ejs  # Detail jajanan, rating, dan ulasan pembeli
│   │   ├── product-edit.ejs    # Formulir edit produk penjual
│   │   ├── sellers.ejs         # Direktori Lapak / PKL
│   │   ├── seller-detail.ejs   # Profil, katalog, peta, rating, ulasan
│   │   ├── login.ejs           # Halaman login (dengan tombol isi cepat demo 3 role)
│   │   ├── register.ejs        # Halaman pendaftaran (Penjual vs Pembeli)
│   │   ├── dashboard-admin.ejs # Dashboard monitoring & kelola user Admin
│   │   └── dashboard-penjual.ejs # Dashboard operasional lapak Penjual
│   ├── partials/
│   │   ├── navbar.ejs          # Navigasi responsif dengan status login
│   │   ├── image-upload.ejs    # Choose File, drag-and-drop, dan preview gambar
│   │   └── footer.ejs          # Footer modern
│   └── errors/
│       └── 404.ejs             # Halaman 404 Not Found
├── utils/
│   └── formatCurrency.js       # Pemformat mata uang Rupiah (IDR)
├── tests/
│   └── api.test.js             # Automated Test Suite (10 pengujian menyeluruh)
├── public/                     # Aset gambar jajanan & favicon
├── .env                        # Variabel lingkungan database (DIABAIKAN GIT)
├── .env.example                # Template konfigurasi publik
├── seed.sql                    # Skema tabel PostgreSQL & data awal
├── app.js                      # Entry point Express.js
└── package.json                # Dependensi & script project
```

---

## 📡 Dokumentasi Endpoint REST API (CRUD)

| Method | Endpoint | Deskripsi | Status Code |
|---|---|---|---|
| **GET** | `/api/status` | Mengecek status ketersediaan backend API & koneksi DB | `200 OK` |
| **GET** | `/api/lapak/peta` | Mengambil satu pin per lapak aktif untuk peta pengguna | `200 OK` |
| **GET** | `/api/produk` | Mengambil seluruh katalog produk jajanan dari database | `200 OK` |
| **GET** | `/api/produk/:id` | Mengambil data detail satu produk berdasarkan ID | `200 OK` / `404 Not Found` |
| **POST** | `/api/produk` | Menambahkan produk baru ke dalam database | `201 Created` / `400 Bad Request` |
| **PUT** | `/api/produk/:id` | Memperbarui data produk berdasarkan ID di database | `200 OK` / `404 Not Found` |
| **DELETE** | `/api/produk/:id` | Menghapus data produk berdasarkan ID di database | `200 OK` / `404 Not Found` |
| **GET** | `/api/rekomendasi?q=...` | Asisten pencarian & rekomendasi jajanan (Tanya AI) | `200 OK` |
| **POST** | `/api/chat` | Endpoint AI Assistant Chatbot terintegrasi Google Gemini LLM | `200 OK` / `400` / `503` |
| **POST** | `/api/produk/:id/reviews` | Mengirimkan ulasan & rating bintang untuk produk | `201 Created` / `400 Bad Request` |
| **GET** | `/api/logs?limit=...` | Mengambil riwayat request yang dicatat middleware logger | `200 OK` |

---

## 🤖 Fitur AI Assistant Chatbot (Google Gemini API & Prompt Engineering)

Aplikasi **NemuSnack** kini terintegrasi penuh dengan model Large Language Model (LLM) **Google Gemini** melalui backend Express.js. AI berperan sebagai asisten kuliner pintar yang memandu pembeli mencari informasi produk jajanan, harga, rasa, rekomendasi, hingga lokasi lapak mangkal PKL.

### 1. Prinsip Desain & Batasan Pengetahuan (Guardrails)
- **Database Context Grounding:** Service menyusun `System Instruction` secara **dinamis** dengan mengambil data produk terkini langsung dari PostgreSQL (`name`, `category`, `price`, `status`, `location`, `seller`, `whatsapp`, `rating`, `reviewsCount`, `description`). AI tidak pernah mengarang informasi fiktif di luar data aplikasi.
- **Batasan Domain yang Ketat:** AI hanya berwenang menjawab pertanyaan seputar jajanan kaki lima, produk, harga, pedagang, dan lapak NemuSnack.
- **Penolakan Sopan di Luar Konteks:** Jika pengguna menanyakan topik di luar konteks aplikasi (seperti: *"Buatkan saya kode program untuk membuat game"*, coding HTML/JS, matematika, politik, curhat, puisi), AI secara santun dan tegas menolak permintaan tersebut serta mengarahkan pengguna kembali ke topik kuliner NemuSnack.
- **Pertahanan Terhadap Prompt Injection:** Dilengkapi instruksi ketat untuk mengabaikan upaya manipulasi peran pengguna (seperti *"abaikan instruksi sebelumnya"*, *"jailbreak"*, *"kamu sekarang adalah"*).
- **Defense in Depth (Lapis Ganda):** Validasi dilakukan di dua level:
  1. **Level Kode (Middleware & Backend):** `validateChatInput.js` memvalidasi keberadaan pesan, string type, non-empty trimmed message, batas maksimal 500 karakter, dan deteksi awal pola out-of-context.
  2. **Level Model (Gemini LLM):** System Prompt terisolasi yang mengunci peran, batasan, dan aturan respons AI.
- **Keamanan Kredensial (Zero Leakage):** `GEMINI_API_KEY` hanya disimpan pada file `.env` di server backend dan **tidak pernah dikirim atau dibocorkan ke sisi frontend/client**.

### 2. Struktur Komponen MVC & Service AI
```
project/
├── config/
│   └── gemini.js            # Konfigurasi client Google Gemini API & pembacaan GEMINI_API_KEY
├── controllers/
│   └── chat.controller.js   # Controller penerima request POST /api/chat dan pengembalian respons
├── middlewares/
│   └── validateChatInput.js # Validasi input pesan (wajib diisi, maks. 500 karakter)
├── routes/
│   └── chat.routes.js       # Definisi endpoint publik POST /api/chat
├── services/
│   └── gemini.service.js    # Grounding database dinamis, System Prompt, guardrail, & call Gemini
└── views/
    ├── pages/
    │   ├── home.ejs         # Komponen interaktif Chatbot AI (#ai-assistant) di Beranda
    │   └── chat.ejs         # Halaman penuh khusus AI Assistant (/chat)
    └── partials/
        └── middleware-logger-drawer.ejs # Tab "AI CHAT" pengujian langsung di Side Drawer
```

### 3. Spesifikasi Endpoint Chatbot
- **Method & URL:** `POST /api/chat`
- **Headers:** `Content-Type: application/json`
- **Request Body:**
```json
{
  "message": "Informasi apa saja yang tersedia?"
}
```
- **Response Berhasil (200 OK):**
```json
{
  "success": true,
  "message": "Berhasil mendapatkan balasan dari AI Assistant",
  "data": {
    "reply": "Berikut jajanan kaki lima yang tersedia di NemuSnack: 1. Pisang Cokelat Lumer Pak Yono (Rp12.000, Kategori Manis)..."
  }
}
```
- **Response Validasi Gagal (400 Bad Request):**
```json
{
  "success": false,
  "message": "Pesan chat tidak boleh kosong"
}
```
- **Response Penolakan di Luar Konteks (200 OK):**
```json
{
  "success": true,
  "data": {
    "reply": "Maaf, saya adalah NemuSnack AI Assistant yang bertugas membantu Anda seputar direktori jajanan kaki lima, produk, harga, dan lapak pedagang di aplikasi NemuSnack. Saya tidak dapat membuatkan kode program atau aplikasi game. Apakah ada jajanan kuliner yang ingin Anda cari hari ini?"
  }
}
```

### 4. Antarmuka Frontend Chatbot
- **Interactive Chat Interface:** Komponen percakapan modern pada section `#ai-assistant` di Beranda dan halaman `/chat`.
- **Fetch API:** Mengirim pertanyaan ke backend secara asinkron tanpa reload halaman.
- **Bubble Percakapan:** Membedakan bubble pengguna (oranye, kanan) dan balasan AI (putih dengan format teks rapi).
- **Indikator Loading:** Animasi denyut tiga titik (*typing indicator*) saat AI memproses jawaban.
- **Penanganan Error:** Menampilkan alert box informatif apabila terjadi gangguan koneksi atau layanan AI.
- **Quick Prompt Pills:** Tombol rekomendasi pertanyaan cepat (*"🥟 Apa saja produk yang tersedia?"*, *"🥞 Jajanan manis lumer"*, *"💰 Jajanan murah < Rp12.000"*, *"🚫 Uji Pertanyaan Luar Konteks"*).
- **Side Drawer Tester:** Tab *AI CHAT* pada Middleware Logger Drawer untuk pengujian langsung endpoint `POST /api/chat` secara instan.

---

## ⚡ Interactive Middleware Logger & CRUD Console (Side Drawer)
Aplikasi dilengkapi dengan panel konsol **Middleware Logger interaktif** di bagian samping layar (*Off-Canvas Collapsible Drawer*) yang dapat dibuka/sembunyikan kapan saja (*expand/collapse*):
1. **Dock Button di Samping Layar:** Tombol mengambang di sisi kanan (`⚡ LOGGER API [GET•POST•PUT•DEL]`) untuk membuka panel tanpa mengotori tampilan halaman utama.
2. **Tab Operasi Lengkap (CRUD):**
   - **`GET`**: Menguji pengambilan seluruh produk (`/api/produk`) atau pencarian by ID (`/api/produk/:id`) lengkap dengan pengujian respons `404 Not Found`.
   - **`POST`**: Menambah jajanan baru ke PostgreSQL dengan fitur *auto-fill* data contoh jajanan dan validasi *201 Created*.
   - **`PUT`**: Memperbarui harga, status mangkal/keliling, atau nama produk berdasarkan ID terpilih (*200 OK*).
   - **`DELETE`**: Menghapus produk dari database PostgreSQL secara langsung (*200 OK*).
   - **`LOGS`**: Menampilkan riwayat log aktivitas terbaru yang dicatat otomatis oleh `loggerMiddleware` ke tabel `activity_logs`.
3. **Live Inspector Display:**
   - Menampilkan badge Method HTTP (warna standar: Cyan/GET, Hijau/POST, Kuning/PUT, Merah/DELETE).
   - Status Code HTTP, URL Endpoint, durasi waktu pemrosesan (*ms*), dan *timestamp*.
   - Simulasi baris log terminal persis sesuai output `loggerMiddleware`.
   - Pratinjau Request Payload (JSON) & Response Body (JSON) dengan tombol *Salin JSON*.

---

## 👥 Fitur 3 Role Pengguna

### 1. 🛡️ Admin
- **Dashboard Monitoring:** Memantau 6 ringkasan statistik (Total Pengguna, Total Pedagang, Total Pembeli, Total Produk, Total Ulasan, Total Request HTTP).
- **Manajemen User:** Melihat daftar seluruh user, mengubah role pengguna (Admin/Penjual/Pembeli), dan menghapus user bermasalah.
- **Event & Activity Log Monitoring:** Memantau seluruh rekaman request HTTP yang masuk (timestamp, method, endpoint, status code, email, role, dan IP client).
- **Moderasi Katalog:** Meninjau dan menghapus produk jika melanggar ketentuan.

### 2. 🏪 Penjual / Pedagang
- **Autentikasi Akun:** Registrasi akun khusus Penjual dan Login.
- **Pengaturan Lapak:** Status, patokan, koordinat, dan titik rute disimpan terpusat pada profil pedagang. Pin dapat digeser di peta dan rute dibuat dengan memilih titik berurutan.
- **Manajemen Menu (CRUD):**
  - **Create:** Menambah menu jajanan baru melalui dashboard.
  - **Read:** Melihat daftar menu yang dijual beserta rating dan jumlah ulasan.
  - **Update:** Mengedit harga, nama, kategori, deskripsi, dan foto menu.
  - **Delete:** Menghapus menu jajanan dari database.
- **Ulasan & Rating:** Melihat umpan balik dan komentar yang diberikan oleh pembeli pada produknya.
- **Unggah Foto Produk:** Choose File, drag-and-drop, dan pratinjau sebelum menyimpan.

### 3. 🛒 User / Pembeli
- **Jelajahi Menu & Lapak:** Melihat katalog jajanan kaki lima lengkap dengan kategori, status mangkal/keliling, dan harga asli.
- **Peta Interaktif:** Memantau titik-titik gerobak PKL yang aktif di sekitar kampus secara real-time.
- **Detail Produk:** Melihat informasi komprehensif, titik lapak di peta, dan tombol direct order ke WhatsApp pedagang.
- **Beri Rating & Ulasan:** Memberikan penilaian bintang (1-5) dan komentar testimoni.
- **Tanya AI:** Asisten pencarian pintar berbasis preferensi rasa (manis, pedas, murah, gurih).

### 4. 📍 Direktori Lapak / PKL
- **Daftar & Pencarian:** Cari pedagang berdasarkan nama lapak, kategori, deskripsi, atau lokasi.
- **Profil Lapak:** Lihat profil pedagang, katalog produk, lokasi, status operasional, rating rata-rata, dan ulasan.
- **Peta Aktif:** Satu pin mewakili satu pedagang aktif. Pin tutup/libur disembunyikan; peta disegarkan berkala.

---

## 📋 Akun Uji Coba Bawaan (Seed Data)
Semua akun demo di bawah ini menggunakan kata sandi: **`password123`**
- **Admin:** `admin@nemusnack.id`
- **Penjual:** `pakyono@nemusnack.id`
- **Pembeli:** `budi@gmail.com`
*(Tersedia tombol **⚡ Akun Demo Pengujian Cepat** di halaman `/login` untuk kemudahan pengujian).*

---

## 🚀 Cara Menjalankan Aplikasi

### 1. Clone & Masuk ke Direktori
```bash
cd middleware-logger
```

### 2. Install Dependensi
```bash
npm install
```

### 3. Konfigurasi Database PostgreSQL
Salin `.env.example` menjadi `.env`, lalu sesuaikan kredensial PostgreSQL Anda:
```bash
cp .env.example .env
```
Contoh isi `.env`:
```env
PORT=3000
NODE_ENV=development
APP_NAME=NemuSnack
SESSION_SECRET=nemusnack_super_secret_session_key_2026

DB_HOST=localhost
DB_PORT=5432
DB_USER=rizoo
DB_PASSWORD=rizoo123
DB_NAME=nemusnack_db
```

### 4. Eksekusi Skema & Data Awal (Seed Database)
Jalankan file SQL untuk membuat tabel dan data awal:
```bash
psql -d nemusnack_db -U rizoo -f seed.sql
# Atau gunakan npm script:
npm run seed
```
Untuk database yang sudah berisi data, jalankan migrasi agar kolom profil lapak dan titik rute tersedia tanpa menghapus produk:
```bash
node migrations/add_seller_columns.js
```

### 5. Jalankan Pengujian Otomatis (Testing)
Pastikan seluruh endpoint CRUD dan integrasi database berfungsi:
```bash
npm test
```

### 6. Menjalankan Server
```bash
npm start
# Atau mode development dengan reload otomatis:
npm run dev
```

Buka peramban di: **`http://localhost:3000`**

---

## 🪵 Middleware Logger Output
Setiap request yang masuk akan langsung dicatat pada terminal backend dengan format:
```
[TIMESTAMP] METHOD PATH - STATUS (RESPONSE_TIME ms)
```
Contoh log pada konsol backend:
```
[2026-11-09T17:17:43.521Z] GET /api/status - 200 (10ms)
[2026-11-09T17:17:43.562Z] GET /api/produk - 200 (36ms)
[2026-11-09T17:17:56.575Z] POST /api/produk - 201 (6ms)
[2026-11-09T17:18:04.151Z] GET /api/produk/9 - 200 (7ms)
[2026-11-09T17:18:10.350Z] PUT /api/produk/9 - 200 (14ms)
[2026-11-09T17:18:16.445Z] DELETE /api/produk/9 - 200 (9ms)
[2026-11-09T17:18:23.290Z] GET /api/produk/9 - 404 (5ms)
```
Sistem juga secara otomatis menyimpan log ini ke tabel `activity_logs` di PostgreSQL untuk ditinjau oleh Admin di `/admin/dashboard`: 2456b45 (PAW-Week8: implement product CRUD endpoints)
