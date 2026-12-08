# DocForge Front-End (`doforge-fe`)

Antarmuka **Front-End** minimalis, cepat, dan profesional menggunakan **Next.js (App Router)**, **TypeScript**, dan **Tailwind CSS** untuk aplikasi AI Document Generator.

---

## 1. Fitur Utama
- **Autentikasi Aman**: Login & Register dengan penyimpanan token JWT terpusat di `localStorage`.
- **Manajemen Template**: Upload template dokumen (`PDF`, `PPTX`, `XLSX`) dengan indikator format yang jelas.
- **Dua Tahap Generator AI**:
  - **Tahap 1 (Analisis)**: Kirim instruksi & data mentah (`CSV`/`XLSX`), lalu tampilkan usulan pemetaan AI serta pertanyaan klarifikasi.
  - **Tahap 2 (Render Final)**: Jawab pertanyaan klarifikasi, konfirmasi render, dan dapatkan status dokumen selesai.
- **Authenticated Blob Download**: Tombol unduh hasil render otomatis mengambil file dengan header otorisasi JWT di balik layar, langsung ter-download ke komputer Anda.
- **Ringan & Cepat**: Tanpa library UI berat (MUI/AntD), murni komponen modular Tailwind CSS yang bersih.

---

## 2. Struktur Direktori
```
doforge-fe/
├── src/
│   ├── app/
│   │   ├── globals.css      # Tailwind base styles
│   │   ├── layout.tsx       # Root layout & metadata
│   │   └── page.tsx         # Auth guard & main orchestrator page
│   ├── components/
│   │   ├── Navbar.tsx       # Header navigasi & informasi user
│   │   ├── AuthCard.tsx     # Form login & register
│   │   ├── Dashboard.tsx    # Upload template, analyze, clarification, & generate
│   │   └── DownloadCard.tsx # Secure blob download component
│   ├── lib/
│   │   └── api.ts           # Centralized fetch API client with Bearer token injector
│   └── types/
│       └── index.ts         # TypeScript interfaces (User, Template, Job, dll)
├── .env.example             # Contoh environment variables
├── package.json             # Scripts & dependencies (pnpm)
└── tailwind.config.ts       # Tailwind CSS configuration
```

---

## 3. Cara Menjalankan (Development)

### A. Prasyarat
Pastikan Back-End (`docforge-be`) sudah berjalan di port `8080`.

### B. Setup & Instalasi
```bash
cd doforge-fe

# Salin environment file
cp .env.example .env.local
```
Pastikan isi `.env.local` mengarah ke Back-End Anda:
```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
```

### C. Menjalankan Dev Server
Gunakan `pnpm` agar cepat dan hemat ruang:
```bash
pnpm install
pnpm dev
```
Buka browser di **`http://localhost:3001`**.

---

## 4. Perintah Build Produksi
```bash
pnpm build
pnpm start
```
