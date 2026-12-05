# Self-web-learning

Proyek belajar membangun portal portofolio pribadi dengan **Vite + React**.
Portal ini direncanakan menampung tiga sub-web — NanaNovel (web novel),
Bakul Peti (katalog produk UMKM), dan Profil Admin (CV publik) — yang semuanya
diatur dari satu Dashboard Admin.

> Status: masih dalam pengembangan. Ini repo belajar — komponen dibangun dan
> diuji bertahap, belum ada aplikasi final yang di-deploy dari repo ini.

## Struktur

Kode disusun dengan pola Atomic Design:

| Folder | Isi |
|---|---|
| `src/atom/` | Komponen terkecil: Button, Input, Text, Badge, Divider, PhotoPlace, Slider, Toggle, Radio |
| `src/molecule/` | Gabungan atom: SearchBar, FormField, NovelPreview, ProductBar |
| `src/organism/` | Gabungan yang lebih besar: Header, Footer, NovelGrid, ProductList, CommentSection, WebBuilder |
| `src/template/` | Kerangka halaman: DashboardTemplate |
| `src/registry/` | Metadata komponen (props desain + batas slider) dan daftar fungsi yang bisa ditempel ke komponen |

## Konvensi

- CSS dipisah dari JSX (tanpa Tailwind, tanpa inline style acak).
- Warna dan ukuran komponen diatur lewat props, bukan di-hardcode di pemakaian.
- Angka selalu dibatasi (slider dengan min/max), warna dipilih dari palet klik.

## Sudah dikerjakan

- 9 atom, 4 molekul, 6 organisme, 1 template.
- Web Builder di Dashboard Admin: susun halaman dengan klik, atur props desain,
  tempel fungsi dari Feature Registry, preview, dan tema warna per web.
- Component Registry dan Feature Registry sebagai sumber metadata.

## Berikutnya

- Backend (Express) + database (PostgreSQL) supaya tombol Simpan, Apply Tema,
  dan perilaku fungsi benar-benar tersimpan.
- Merakit halaman publik portal dan sub-web-nya.
- Deploy: frontend di Vercel, backend di Render, database di Supabase.

## Deploy (persiapan)

- Frontend: Vercel, build dari root repo (`npm run build`), env `VITE_API_URL` = URL backend Render.
- Backend: Render, root `backend/`, Node >= 20.9 (sharp), env `DATABASE_URL` (Supabase), `COOKIE_SAMESITE=none`, secret session via env.
- `index.html` memasang preconnect ke Render (`%VITE_API_URL%`) dan Supabase storage, plus wake-ping `GET /api/health` di `<head>` supaya backend Render yang tidur mulai bangun sebelum pengunjung masuk sub-web.
- Dashboard/Web Builder di-lazy-load (React.lazy) — pengunjung publik tidak mengunduh chunk admin.
- Cache: aset `/assets/*` immutable 1 tahun, dokumen HTML `max-age=0, must-revalidate` (lihat `vercel.json`). Halaman publik tidak pakai no-store. Halaman admin/auth adalah rute hash di SPA yang sama, jadi header no-store per-rute tidak bisa dibedakan server; sebagai gantinya rute dashboard/auth memasang meta `robots: noindex, nofollow` saat aktif, dan semua data admin tetap di balik cookie session + validasi backend.
