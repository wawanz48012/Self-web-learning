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
