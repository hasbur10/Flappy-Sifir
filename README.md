# Flappy Sifir - Kuiz Interaktif Matematik

Permainan kuiz matematik interaktif untuk membantu murid sekolah rendah menguasai sifir 1 hingga 12 secara menyeronokkan, lengkap dengan sokongan PWA, papan skor global, dan Portal Guru (PBD).

## Pembangunan Tempatan (Local Development)

```bash
npm install
npm run dev
```

## Bina untuk Produksi (Build)

```bash
npm run build
npm run preview
```

## Muat Naik ke GitHub & Deploy ke Vercel

1. Simpan (*push*) projek ini ke repositori GitHub anda.
2. Log masuk ke [Vercel](https://vercel.com), pilih **Add New Project**, dan import repositori GitHub ini.
3. Vercel akan mengesan konfigurasi **Vite** secara automatik melalui `vercel.json` (`npm run build`, folder output `dist`).
4. Klik **Deploy**.

### Tetapan Environment Variables (Pilihan)
Aplikasi ini sedia berfungsi terus menggunakan `firebase-applet-config.json`. Jika anda ingin menggunakan projek Firebase lain di Vercel, tetapkan pemboleh ubah berikut (rujuk `.env.example`):

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_DATABASE_ID`
