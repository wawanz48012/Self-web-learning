# Bibilabu Marubulu — Portal Game

Portal lima game di https://bibilabu-marubulu.vercel.app/ (noindex):

- `/` — beranda portal, lima card permainan.
- `/chasm-fall` — Endless Chasm Fall, playable prototype (Canvas 576x1024,
  analog/Jump/Dash/Fire/enhance/pause, skor tersimpan di `localStorage`).
  Aset gambar dimuat dari Supabase Storage lewat `js/assets/*.js`.
- `/reach-20`, `/last-bread-loser`, `/last-coin-is-mine`,
  `/give-me-thousand` — empat game angka melawan bot optimal
  (solver DP di `js/portal.js`); pemain jalan pertama dan selalu bisa
  menang dengan langkah pembuka yang tepat.

Routing URL bersih tanpa tanda pagar; `vercel.json` me-rewrite setiap
route game ke `index.html` (SPA) dan memasang header
`X-Robots-Tag: noindex, nofollow`.

Buka lewat server statis lokal dari folder ini, misalnya
`python3 -m http.server`. Lihat `MASTER-BIBLE.md` untuk dokumen desain
Endless Chasm Fall.
