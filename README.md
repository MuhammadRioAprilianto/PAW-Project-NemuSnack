# 🍢 NemuSnack

Platform direktori kuliner dan pemetaan pedagang kaki lima (PKL) secara real-time. Proyek **Pengembangan Aplikasi Web (PAW)** berbasis **Express.js**, **EJS**, **PostgreSQL**, dan arsitektur **MVC**.

---

## 📖 Deskripsi Project

**NemuSnack** membantu pembeli menemukan jajanan kaki lima di sekitar mereka berdasarkan harga, kategori, rasa, lokasi mangkal, dan status operasional lapak. Pedagang dapat mengelola profil lapak, titik lokasi/rute di peta, serta menu jajanan mereka secara mandiri, sementara admin memantau pengguna, katalog produk, dan seluruh log aktivitas HTTP yang tercatat oleh *middleware logger*.

Selain itu, NemuSnack dilengkapi **AI Assistant Chatbot** berbasis **Google Gemini** yang menjawab pertanyaan seputar produk dan lapak berdasarkan data langsung dari database PostgreSQL (*database context grounding*), serta integrasi **Telegram Bot** untuk notifikasi aktivitas dan perintah monitoring admin.

---

## ✨ Fitur Utama

### 1. Direktori Jajanan & Peta Interaktif
- Katalog menu jajanan lengkap dengan filter pencarian, kategori, harga, dan status lapak (*mangkal/keliling*).
- Direktori dan profil lapak PKL (`/lapak`, `/lapak/:id`).
- Peta interaktif berbasis **Leaflet.js & OpenStreetMap** yang menampilkan satu pin per lapak aktif dan menyembunyikan lapak yang sedang tutup/libur.
- Halaman detail produk (`/produk/:id`) lengkap dengan lokasi peta, tombol pesan langsung ke WhatsApp pedagang, rating bintang (1–5), dan ulasan pembeli.

### 2. Autentikasi & Hak Akses 3 Role
Autentikasi menggunakan session (`express-session`) dan hashing password (`bcryptjs`):
- **Admin (`/admin/dashboard`):** Ringkasan statistik sistem, manajemen pengguna & role, moderasi katalog produk, serta pemantauan seluruh riwayat request HTTP (`activity_logs`).
- **Penjual / Pedagang (`/penjual/dashboard`):** Pengaturan profil & status lapak, penentuan pin lokasi/rute berurutan di peta, CRUD menu jajanan, unggah foto produk (*drag-and-drop* & *preview* dengan **Multer**), serta pemantauan ulasan pembeli.
- **Pembeli / Pengguna Umum:** Menjelajahi menu & lapak, memantau peta aktif, memberikan rating/ulasan produk, dan berkonsultasi dengan Asisten AI.

### 3. AI Assistant Chatbot (Google Gemini)
- Tersedia di halaman Beranda (`/`), halaman khusus (`/chat`), dan tab pengujian pada *side drawer*.
- **Database Context Grounding:** `services/gemini.service.js` menyusun *system instruction* dinamis dari data produk terkini di PostgreSQL.
- **Guardrails & Validasi Berlapis:** Middleware `validateChatInput.js` memvalidasi tipe data, pesan kosong, dan batas 500 karakter; prompt sistem membatasi jawaban pada domain NemuSnack serta menolak topik di luar konteks maupun *prompt injection*.
- **Fallback Model:** Mendukung model cadangan apabila model utama mengalami kendala.

### 4. REST API CRUD & Middleware Logger
- Endpoint REST API lengkap untuk produk (`/api/produk`), peta lapak (`/api/lapak/peta`), ulasan (`/api/produk/:id/reviews`), log aktivitas (`/api/logs`), rekomendasi (`/api/rekomendasi`), dan AI chat (`/api/chat`).
- **Middleware Logger** mencatat setiap request (`METHOD`, `PATH`, `STATUS`, waktu respons, pengguna, IP) ke terminal dan tabel `activity_logs` di PostgreSQL.
- **Interactive Side Drawer** untuk menguji endpoint `GET`, `POST`, `PUT`, `DELETE`, `LOGS`, dan `AI CHAT` langsung dari antarmuka web.

### 5. Integrasi Bot Telegram
- Mengirim notifikasi otomatis ke admin untuk aktivitas bisnis (misalnya ulasan baru) apabila token bot dikonfigurasi.
- Mendukung mekanisme *long polling* untuk perintah interaktif admin melalui `services/telegram.service.js`.

---

## 🛠️ Teknologi yang Digunakan

| Kategori | Teknologi |
|---|---|
| **Runtime & Backend** | Node.js, Express.js (`express-session`, `express-ejs-layouts`) |
| **Database** | PostgreSQL (`pg`, `connect-pg-simple`) |
| **View & Styling** | EJS, Tailwind CSS (CDN), Google Fonts (*Plus Jakarta Sans*) |
| **Peta Interaktif** | Leaflet.js, OpenStreetMap |
| **AI & Bot** | Google Gemini API (`@google/generative-ai`), Telegram Bot API |
| **Upload & Keamanan** | Multer, Bcrypt.js (`bcryptjs`), Dotenv |
| **Testing & Dev Tools** | Vitest, Supertest, `@vitest/coverage-v8`, Nodemon |
| **Arsitektur** | Model-View-Controller (MVC) + Service Layer |

---

## 📁 Struktur Folder

```text
middleware-logger/
├── config/
│   ├── appConfig.js            # Konfigurasi aplikasi, port, & session
│   ├── db.js                   # Koneksi pool PostgreSQL
│   ├── gemini.js               # Konfigurasi Google Gemini API
│   └── telegram.js             # Konfigurasi Telegram Bot API
├── controllers/                # Logic MVC & REST API
├── middlewares/
│   ├── authMiddleware.js       # Autentikasi & otorisasi 3 role
│   ├── loggerMiddleware.js     # Logger request HTTP (console & DB)
│   ├── uploadMiddleware.js     # Upload foto produk (Multer)
│   └── validateChatInput.js    # Validasi input chatbot AI
├── migrations/
│   └── add_seller_columns.js   # Migrasi kolom profil lapak & rute
├── models/                     # Query PostgreSQL (user, product, review, log)
├── public/                     # Aset gambar, uploads, & JS client
├── routes/                     # Definisi route halaman & REST API
├── services/
│   ├── gemini.service.js       # Grounding DB, guardrails, & panggilan Gemini
│   └── telegram.service.js     # Notifikasi & long polling Telegram Bot
├── tests/
│   ├── unit/                   # Unit test (model, controller, service, utils)
│   └── integration/            # Integration test (auth, produk, chat, telegram, dll.)
├── utils/
│   ├── formatCurrency.js       # Pemformat Rupiah (IDR)
│   └── sellerStatus.js         # Helper status operasional lapak
├── views/
│   ├── layouts/main.ejs        # Layout utama
│   ├── pages/                  # Halaman frontend (home, menu, chat, dashboard, dll.)
│   ├── partials/               # Navbar, footer, image-upload, logger drawer
│   └── errors/404.ejs          # Halaman 404 / error
├── .env.example                # Template variabel lingkungan
├── seed.sql                    # Skema database & data awal
├── vitest.config.js            # Konfigurasi Vitest
├── app.js                      # Entry point Express.js
└── package.json                # Dependensi & npm scripts
```

---

## 📡 Ringkasan Endpoint Utama

| Method | Endpoint | Keterangan |
|---|---|---|
| `GET` | `/` `/menu` `/lapak` `/lapak/:id` `/produk/:id` `/chat` | Halaman publik & antarmuka chatbot |
| `GET`/`POST` | `/login` `/register` `/logout` | Autentikasi pengguna |
| `GET` | `/admin/dashboard` | Dashboard monitoring & kelola user Admin |
| `GET` | `/penjual/dashboard` | Dashboard pengelolaan lapak & menu Penjual |
| `GET` | `/api/status` | Status backend API & koneksi database |
| `GET` | `/api/lapak/peta` | Data pin lapak aktif untuk peta |
| `GET`/`POST`/`PUT`/`DELETE` | `/api/produk` & `/api/produk/:id` | Operasi CRUD produk jajanan |
| `POST` | `/api/produk/:id/reviews` | Tambah rating & ulasan produk |
| `GET` | `/api/rekomendasi?q=...` | Rekomendasi jajanan cepat |
| `POST` | `/api/chat` | Chat AI Assistant (Google Gemini) |
| `GET` | `/api/logs` & `/api/logs/latest` | Riwayat log HTTP dari middleware logger |

---

## 🚀 Cara Menjalankan Project

### Prasyarat
- **Node.js** (disarankan v18+) dan **npm**
- **PostgreSQL** yang sudah aktif
- *(Opsional)* **API Key Google Gemini** untuk fitur chatbot AI
- *(Opsional)* **Token & Chat ID Bot Telegram** untuk fitur notifikasi Telegram

### 1. Masuk ke Direktori Project
```bash
cd middleware-logger
```

### 2. Install Dependensi
```bash
npm install
```

### 3. Konfigurasi Environment Variable
Salin template `.env.example` menjadi `.env`:
```bash
cp .env.example .env
```
Lalu sesuaikan nilainya di file `.env`:
```env
# Server Configuration
PORT=3000
NODE_ENV=development
APP_NAME=NemuSnack
SESSION_SECRET=your_secret_session_key_here

# PostgreSQL Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USER=your_db_username
DB_PASSWORD=your_db_password
DB_NAME=nemusnack_db

# Google Gemini AI Configuration (opsional)
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-flash-lite-latest

# Telegram Bot Configuration (opsional)
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_CHAT_ID=your_chat_id
```

### 4. Siapkan Database PostgreSQL
Pastikan database `nemusnack_db` sudah dibuat, lalu jalankan skema dan data awal:
```bash
psql -d nemusnack_db -U <username_db> -f seed.sql
# atau gunakan script bawaan (sesuaikan user di package.json jika perlu):
npm run seed
```
Jika database sudah berisi data sebelumnya dan membutuhkan kolom profil lapak/rute terbaru:
```bash
node migrations/add_seller_columns.js
```

### 5. Jalankan Server
```bash
# Mode normal
npm start

# Mode development (auto-reload dengan nodemon)
npm run dev
```
Akses aplikasi melalui browser di **`http://localhost:3000`**.

### 6. Menjalankan Pengujian (Testing)
```bash
# Semua pengujian (Vitest)
npm test

# Hanya unit test atau integration test
npm run test:unit
npm run test:integration

# Dengan laporan coverage
npm run test:coverage
```

---

## 📋 Akun Demo (Seed Data)

Semua akun bawaan di bawah ini menggunakan password **`password123`**:

| Role | Email |
|---|---|
| **Admin** | `admin@nemusnack.id` |
| **Penjual** | `pakyono@nemusnack.id` |
| **Pembeli** | `budi@gmail.com` |

*(Di halaman `/login` tersedia tombol isi cepat untuk ketiga akun demo tersebut.)*

---

## 📸 Screenshot & Dokumentasi

### Tampilan Aplikasi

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

### Tugas Praktikum 12

1. Pengujian untuk membobol masuk ke sistem dengan menggunakan email dan password `'OR'1'='1` (Aman)

   <img width="1851" height="988" alt="Screenshot From 2026-12-08 19-32-21" src="https://github.com/user-attachments/assets/91bdceb4-9e91-4027-a565-fd06b87e2332" />

2. Memasukkan data harga dengan nilai yang sangat besar (Aman)

   <img width="1851" height="988" alt="Screenshot From 2026-12-08 19-32-21" src="https://github.com/user-attachments/assets/35863d97-451a-4dad-9075-a283a8481335" />

3. Mengosongkan salah satu input (Aman)

   <img width="1851" height="988" alt="Screenshot From 2026-12-08 19-32-21" src="https://github.com/user-attachments/assets/80f76b45-5538-4ae7-bc78-fc130870d369" />

4. Nomor whatsapp diisi huruf (Data tetap masuk)

   <img width="1851" height="988" alt="Screenshot From 2026-12-08 19-32-21" src="https://github.com/user-attachments/assets/46035ab0-6121-42fe-9b82-cbbfebcdef08" />

5. Spasi pada awal dan akhir input dihapus otomatis oleh sistem (Aman)

   <img width="1851" height="988" alt="Screenshot From 2026-12-08 19-32-21" src="https://github.com/user-attachments/assets/5a7d1fac-88e5-4464-8653-f8b2528c1aa7" />

6. Uji coba payload (Aman)

   <img width="1851" height="988" alt="Screenshot From 2026-12-08 19-32-21" src="https://github.com/user-attachments/assets/9c8aa17c-81b5-4463-8c26-52aed404a36e" />
   <img width="1851" height="988" alt="Screenshot From 2026-12-08 19-32-21" src="https://github.com/user-attachments/assets/1de87114-53eb-4d46-a1fb-ba9b7aa54209" />
   <img width="1851" height="988" alt="Screenshot From 2026-12-08 19-32-21" src="https://github.com/user-attachments/assets/7fbf4379-be12-4a04-8df4-b2e1740bdc77" />
   <img width="1851" height="988" alt="Screenshot From 2026-12-08 19-32-21" src="https://github.com/user-attachments/assets/c1fa6f34-e04e-49ec-9ecd-8cabf865bd69" />
   <img width="1851" height="988" alt="Screenshot From 2026-12-08 19-32-21" src="https://github.com/user-attachments/assets/02fcb627-e977-4b3e-b595-c8007377786e" />
