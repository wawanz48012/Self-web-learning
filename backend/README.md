# Backend Portal Developer

Backend Express + PostgreSQL untuk portal. Jalankan lokal:

```sh
npm install
npm run migrate
npm run seed
COOKIE_SAMESITE=none npm start
```

Catatan deploy Render: pakai Node 20.9 atau lebih baru. Library `sharp`
(untuk konversi upload PNG/JPG ke WebP + varian kecil lebar 400) butuh
Node >= 20.9; field `engines` di package.json sudah mengunci itu.
SVG tidak dikonversi dan tetap disimpan apa adanya setelah sanitasi teks.
