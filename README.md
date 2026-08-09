# Shookie — Backend API

Backend REST API untuk **Shookie**, platform e-commerce cookies dengan alur pembayaran QRIS manual (tanpa payment gateway pihak ketiga). Pembeli checkout, menerima instruksi pembayaran QRIS, lalu admin memverifikasi pembayaran secara manual melalui dashboard sebelum status pesanan diperbarui.

🔗 **Live API:** `https://GANTI-DENGAN-URL-VERCEL-KAMU.vercel.app/api`
🔗 **Frontend:** [shookie-frontend](https://github.com/firza16/shookie-frontend)
📄 **Dokumentasi lengkap** (ERD, arsitektur, sequence diagram, API reference, system design document): [shookie-docs](https://github.com/firza16/shookie-docs)

## Tech Stack

- **Express.js** — REST API
- **Prisma** — ORM ke PostgreSQL
- **PostgreSQL** ([Neon](https://neon.tech)) — database
- **JWT** — autentikasi stateless (Bearer token)
- **AdminJS** — dashboard admin (dijalankan sebagai proses terpisah, lihat bagian [Admin Panel](#admin-panel))
- **Supabase Storage** — penyimpanan gambar (S3-compatible)
- **Vercel** — hosting API (serverless)

## Setup Lokal

### 1. Install dependency
```bash
npm install
```

### 2. Environment variable
```bash
cp .env.example .env
```
Isi `.env` dengan kredensial database (Neon), storage (Supabase), dan secret JWT. Lihat komentar di `.env.example` untuk detail tiap variable.

### 3. Migrate & seed database
```bash
npx prisma generate
npx prisma migrate dev --name init
node prisma/seed.js
```

### 4. Jalankan
```bash
node src/app.js
```
- API: `http://localhost:8000/api`
- Admin panel: `http://localhost:8000/admin`

## Admin Panel

Dashboard admin (AdminJS) sengaja **tidak** ikut di-deploy ke Vercel — proses bundling UI-nya tidak kompatibel dengan lingkungan serverless. Dashboard dijalankan sebagai proses Node.js biasa, baik secara lokal maupun di server terpisah, dan tetap terhubung ke database production yang sama.

## Deployment

API di-deploy ke [Vercel](https://vercel.com) menggunakan entry point `api/index.js`. Lihat konfigurasi lengkap di `vercel.json`.

## API Reference

Dokumentasi lengkap seluruh endpoint (request/response, format error, autentikasi) tersedia di [shookie-docs/06-API-Documentation.md](https://github.com/firza16/shookie-docs/blob/main/06-API-Documentation.md).
