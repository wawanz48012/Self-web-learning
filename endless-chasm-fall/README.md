# Endless Chasm Fall

Preview visual dan kontrol untuk konsep game arcade endless fall. Folder ini berdiri sendiri di repo Self-web-learning dan belum tersambung ke route atau deployment Portal Belajar.

## Status

- `index.html`, `css/style.css`, dan `js/main.js` adalah snapshot preview Space. Aset gambar disimpan terpisah sebagai data URI di `js/assets/` agar folder ini tetap mandiri tanpa mengubah file Portal Belajar.
- Ini belum implementasi gameplay penuh: belum ada procedural obstacle berjalan, collision, skor berjalan, atau enhance yang benar-benar diperoleh.
- Arah visual: ilustrasi detail, Cyra kecil di jurang kristal ungu berbunga, obstacle kristal bening keunguan, HUD dark fantasy ornate satu baris.
- Pose Cyra yang sudah dipreview: berdiri, jatuh dengan rambut terangkat dan tangan menahan rok, jump dengan rambut dan rok kembali ke bawah, serta dash dengan rambut dan rok tertinggal ke belakang.

## Kontrol preview

- Floating analog di sisi kiri bawah: sentuhan pertama menjadi titik pusat analog; hanya komponen X yang dibaca sebagai kecepatan gerak.
- Posisi Cyra tidak terikat posisi knob. Saat analog dilepas, knob hilang dan Cyra berhenti di posisi terakhir.
- Floating Jump di sisi kanan: sentuhan memunculkan tombol Jump di titik sentuh; melepas jari menghilangkan tombolnya.
- Dash dan Fire berjejer di kanan bawah, Dash di kiri dan Fire di kanan.
- Dash bisa di-tap untuk melesat ke arah terakhir, atau ditahan lalu digeser kiri/kanan untuk memilih arah dash analog.
- Dash dan Fire punya state locked sebelum enhance dan unlocked sesudah enhance. Cooldown Dash ditampilkan sebagai ring loading di dalam tombol.

## Keputusan desain yang sudah dikunci

- Game endless tanpa garis finish.
- Skor bertambah satu untuk setiap baris obstacle yang dilewati.
- Difficulty naik dari enhance: Dash pertama dan Double Jump permanen; Shield dan projectile sementara selama aktif; Shrink dan Parachute tidak menambah difficulty.
- Enhance muncul kira-kira setiap 7 obstacle dengan pola temporary, temporary, permanent.
- Urutan permanent enhance: Dash, Dash, Double Jump, Dash.
- Pola obstacle mustahil hanya boleh muncul bila pemain punya Shield atau projectile.
- Jarak antarbaris obstacle kristal adalah 3x tinggi karakter.
- Lebar jurang berbanding lebar karakter adalah 9:1; celah aman sekitar 3:1 terhadap lebar karakter.
