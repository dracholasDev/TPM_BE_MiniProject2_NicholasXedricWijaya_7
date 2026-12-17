# Tanamanku API - Mini Project 2 (Back End)

Lanjutan Mini Project 1. Aplikasi pencatat jadwal siram tanaman, sekarang dengan backend **Express.js**,
database **MySQL**, dan **Prisma ORM**. Data tersimpan permanen di database, dan frontend week 1
tersambung ke REST API lewat `fetch()`.

## Teknologi
Node.js (ES Modules), Express 4, Prisma 6, MySQL, CORS, dotenv.

## Cara menjalankan
Prasyarat: Node.js 20+ dan MySQL yang sudah berjalan.

1. Install dependency: `npm install`
2. Salin `.env.example` menjadi `.env`, lalu sesuaikan `DATABASE_URL` (user, password, nama database).
3. Buat tabel: `npx prisma migrate dev --name init` (database dibuat otomatis jika belum ada)
4. Isi data dummy (5 kategori, 24 tanaman): `npm run seed`
5. Jalankan server: `npm run dev` (server di `http://localhost:3000`)
6. Buka frontend, pilih salah satu:
   - **Live Server**: klik kanan `public/index.html`, *Open with Live Server* (origin berbeda, memakai CORS).
   - Atau langsung buka `http://localhost:3000` (frontend disajikan oleh Express).

Perintah tambahan: `npm run studio` membuka Prisma Studio untuk melihat isi database.

## Model database (relasi 1-to-Many)
```
Category (1) ──────< (N) Plant
 id, name(unique),        id, name(unique), location, wateringInterval,
 description, createdAt   lastWatered, notes, categoryId (FK), createdAt, updatedAt
```
Kategori yang masih punya tanaman tidak bisa dihapus (`onDelete: Restrict`, response 409).

## Endpoint
Format response: `{ "success": true/false, "message": "...", "data": ... }`

| Method | URL | Keterangan | Status |
|---|---|---|---|
| GET | `/api/plants` | Semua tanaman + kategori. Query: `?search=`, `?categoryId=` | 200 |
| GET | `/api/plants/:id` | Detail tanaman | 200, 404 |
| POST | `/api/plants` | Tambah tanaman | 201, 400, 409 |
| PUT | `/api/plants/:id` | Ubah semua field | 200, 400, 404, 409 |
| PATCH | `/api/plants/:id` | Ubah sebagian field (mis. `lastWatered`) | 200, 400, 404 |
| DELETE | `/api/plants/:id` | Hapus tanaman | 204, 404 |
| GET | `/api/categories` | Semua kategori + jumlah tanaman | 200 |
| GET | `/api/categories/:id` | Detail kategori + daftar tanamannya | 200, 404 |
| POST / PUT / PATCH | `/api/categories[/:id]` | Tambah / ubah kategori | 201 / 200, 400, 404, 409 |
| DELETE | `/api/categories/:id` | Hapus kategori (harus kosong) | 204, 404, 409 |

Contoh body `POST /api/plants`:
```json
{ "name": "Monstera Baru", "categoryId": 1, "location": "Balkon",
  "wateringInterval": 7, "lastWatered": "2026-12-01", "notes": "Opsional" }
```

## Struktur proyek
```
├── prisma/            schema.prisma, seed.js, migrations/ (dibuat otomatis)
├── src/
│   ├── config/        app.config.js (baca .env)
│   ├── controllers/   logika tiap endpoint (categoryController, plantController)
│   ├── routes/        pemetaan URL -> controller (express.Router)
│   ├── middlewares/   validator.js (validasi input), errorHandler.js (error global)
│   └── utils/         prismaClient.js, response.js, AppError.js
├── public/            frontend (HTML, CSS, JS dari week 1, kini memakai fetch)
├── app.js             merakit Express (middleware + route)
├── server.js          menyalakan server
└── postman_collection.json
```
Catatan: `itemController` / `itemRoutes` pada struktur rekomendasi dinamai `plantController` / `plantRoutes`
sesuai tema.

## Pengujian API
Import `postman_collection.json` ke Postman (atau Thunder Client). Jalankan folder **Categories** lalu
**Plants** lewat Runner. Berisi 26 request positif dan negatif (400, 404, 409) dengan test otomatis.
Database harus sudah di-seed.

## Pemenuhan syarat
| Syarat | Di mana |
|---|---|
| Tema week 1 | Tanamanku |
| MySQL + Prisma, 2 model 1:N, seeder >= 20 data | `prisma/schema.prisma`, `prisma/seed.js` (24 tanaman) |
| Router + controller | `src/routes`, `src/controllers` |
| CRUD lengkap + include/select | `plantController.js`, `categoryController.js` |
| Status code + error handling global | `src/middlewares/errorHandler.js`, try...catch di setiap controller |
| API testing collection | `postman_collection.json` |
| CORS | `app.js` (`cors` middleware) |
| fetch + async/await + loading/error | `public/src/utils/api.js`, `public/src/app.js` |

## Identitas
- Nama: NAMA
- Kelas: KELAS
