# Master Bible: Endless Chasm Fall

Terakhir diperbarui: 16 Desember 2026

Dokumen ini adalah versi terbaru dari master bible awal. Bila ada perbedaan, keputusan dalam dokumen ini yang berlaku.

## 1. Konsep inti

- **Genre:** arcade, endless fall, dodging, action-survival.
- **Konsep dasar:** Flappy Bird vertikal. Karakter jatuh ke endless pit/chasm, gravitasi mempercepat jatuhnya, Jump menahan ke atas, dan pemain melewati celah kristal kiri-kanan.
- Bedanya dari Flappy Bird, posisi horizontal karakter tidak tetap. Pemain mengatur kiri-kanan dengan analog.
- Game bersifat **endless**. Tidak ada garis finish atau level terakhir.
- Pemain bertahan selama mungkin, melewati obstacle, mengambil enhance, dan mencetak score.
- Game dirancang untuk manusia dewasa biasa, bukan proplayer dan bukan AI. Kecepatan, jarak, dan waktu reaksi harus manusiawi.
- Waktu reaksi manusia yang dipakai dalam perhitungan pola adalah **0,35 detik**.

## 2. Teknologi dan penyimpanan

- **Frontend-only:** HTML5 Canvas, CSS3, Vanilla JavaScript ES6+.
- UI HTML/CSS berada di atas Canvas untuk HUD, menu, tombol virtual, floating analog, dan floating Jump.
- Tidak memakai backend, akun, database, atau leaderboard online.
- High score, Score History, dan status sudah melihat animasi pembuka disimpan lokal di browser melalui `localStorage`.
- Deployment statis, misalnya Vercel, Netlify, atau GitHub Pages.
- Game dapat disambungkan dari Portal Belajar. Tombol Exit kembali ke Portal Belajar.
- Canvas vanilla dipilih karena kebutuhan game relatif kecil: gravitasi, gerak horizontal, Jump, Dash, projectile, procedural obstacle, collision AABB, dan score.
- Multi-touch harus melacak tiap jari secara terpisah melalui Pointer Events dan `pointerId`.
- Glow tidak dihitung ulang setiap frame dengan `shadowBlur`; glow dibuat sekali di offscreen canvas lalu digambar ulang.

## 3. Canvas, skala, dan ukuran dasar

- Semua koordinat logis memakai **576 x 1024 px**.
- Lebar jurang: **576 px**.
- Lebar karakter: **64 px**, tepat 1/9 lebar jurang.
- Tinggi karakter: sekitar **114 px**.
- Lebar celah aman: **192 px**, tepat 3x lebar karakter.
- Jarak vertikal antarbaris obstacle: **342 px**, tepat 3x tinggi karakter.
- Tinggi/ketebalan baris kristal: **57 px**, atau 0,5x tinggi karakter.
- Posisi vertikal normal Naria: **30% dari atas layar**, sekitar 307 px pada Canvas 1024 px.
- Engine hanya me-render maksimal **3 baris kristal**.
- Canvas diperbesar mengikuti layar HP. Bila rasio layar berbeda, sisa ruang diisi background jurang dan area gameplay tidak berubah.
- Desktop belum didukung resmi. Di desktop muncul peringatan dan pilihan **“Apakah Anda masih mau mencoba?”**. Bila pemain memilih iya, game tampil portrait di tengah layar.

## 4. Karakter

- Karakter yang dapat dipilih pada versi awal adalah **Naria**.
- Desain visual Naria berasal dari desain **Cyrana Lunaria**. Nama yang ditampilkan di dalam game tetap Naria.
- Menu Character mempunyai 3 slot:
  - Slot pertama: Naria.
  - Dua slot lain: siluet karakter terkunci untuk update nanti.
- Dua karakter terkunci belum dapat di-unlock pada versi awal.
- Hitbox Naria adalah **85% ukuran gambar karakternya**. Rambut dan tepi rok yang menyentuh kristal tidak langsung dihitung tabrakan.
- Hitbox kristal sama persis dengan gambar kristalnya.

## 5. Animasi pembuka

- Sebelum gameplay ada animasi Naria berjalan, lalu tanah retak dan Naria jatuh ke endless pit.
- Animasi dibuat di dalam game, bukan video terpisah, agar transisi ke gameplay menyambung.
- Naria berjalan dari samping, dari kiri ke kanan.
- Walk cycle memakai **8 frame di 8 fps**.
- Retakan muncul tepat di bawah kaki Naria.
- Naria tetap berjalan dan tidak sadar tanahnya retak.
- Setelah dua langkah lagi, tanah runtuh dan Naria jatuh.
- Kamera mengikuti jatuhnya sampai tanah hilang dari layar, lalu langsung menyambung ke gameplay.
- Durasi total animasi pembuka: **5 detik**.
- Animasi otomatis hanya muncul pertama kali main dan pertama kali itu tidak bisa di-skip.
- Animasi dapat diputar ulang dari menu dan saat diputar ulang bisa di-skip.
- Status sudah pernah melihat animasi disimpan lokal.

## 6. Menu, pause, history, dan setting

### Menu judul

Tombol menu judul:

- **New Game**
- **Start**
- **Character**
- **Score History**
- **Setting**
- **Exit**

Perbedaan New Game dan Start:

- Keduanya memulai run.
- **New Game** memutar animasi pembuka.
- **Start** langsung masuk gameplay.
- New Game tidak menghapus Score History.

### Score History

- Score History menyimpan semua run.
- Daftar dapat di-scroll.
- Run terbaru selalu di atas.
- Baris history ringkas.
- Run dapat diklik untuk melihat detail lengkap.
- Detail UI kecil Score History diserahkan kepada keputusan implementasi, selama score, obstacle, dan statistik run dapat dibaca jelas.

### Setting

- Tombol Setting ada di menu judul.
- Isi Setting versi awal belum ditentukan.
- Tidak ada tutorial.
- Versi awal tanpa audio: belum ada BGM dan SFX.

### Pause

- Pause dibuka dari ikon garis tiga saat gameplay atau tombol Esc di desktop.
- Isi menu pause:
  - **Resume**
  - **Restart**
  - **Title**
- Resume memakai countdown **1 detik** sebelum gameplay berjalan lagi.
- Restart atau Title sebelum game over dianggap run selesai karena surrender.
- Run surrender tetap masuk Score History.
- Bila tab atau aplikasi disembunyikan saat gameplay, game otomatis pause.

## 7. Awal run

- Sebelum run dimulai ada countdown **3 detik**.
- Selama countdown, pemain dapat menggerakkan Naria kiri-kanan untuk mengambil posisi.
- Selama countdown, pemain belum dapat Jump.
- Celah obstacle pertama posisinya acak dan sudah terlihat selama countdown.

## 8. Fisika jatuh

Semua angka berikut memakai skala Canvas 576 x 1024.

- Initial fall speed: **228 px/detik**.
- Parachute speed: **114 px/detik**, atau 50% initial fall speed.
- Max fall speed: **684 px/detik**, atau 300% initial fall speed.
- Gravitasi menambah speed sebesar **76 px/detik tiap detik**.
- Dari initial speed ke max speed membutuhkan **6 detik** tanpa Jump.
- Dengan jarak antarbaris 342 px:
  - Initial speed memberi waktu sekitar **1,5 detik per baris**.
  - Max speed memberi waktu sekitar **0,5 detik per baris**.
- Jump, Dash, dan Fire mereset kecepatan jatuh ke initial fall speed.
- Shield break karena tabrakan pertama juga mereset kecepatan jatuh ke initial fall speed.
- Kesulitan jangka panjang tidak berasal dari akselerasi yang makin curam, melainkan dari pola kristal dan difficulty enhance.

## 9. Kontrol HP

Orientasi layar adalah portrait.

### Floating analog

- Analog berada di sisi kiri area gameplay.
- Saat tidak disentuh, analog hilang.
- Sentuhan pertama di sisi kiri bawah menjadi titik pusat base analog.
- Knob dapat digeser bebas ke segala arah di dalam base lingkaran, seperti analog PlayStation.
- Tidak ada rel atau garis sumbu yang terlihat.
- Game hanya membaca komponen X.
- Geser diagonal ke atas tetapi condong kiri tetap bergerak ke kiri.
- Geser murni atas/bawah tanpa condong X tidak menggerakkan Naria.
- Analog mengatur kecepatan dan arah, bukan posisi Naria.
- Saat analog dilepas, knob kembali ke tengah, analog hilang, dan Naria tetap di posisi terakhir.
- Kecepatan horizontal maksimum: **384 px/detik**.
- Kurva analog memakai ease-in ringan.
- Deadzone analog: **10%**.

### Floating Jump

- Floating Jump berada di sisi kanan area gameplay, di atas baris Dash/Fire.
- Sentuhan pertama di area itu memunculkan tombol Jump besar di titik sentuhan dan langsung mengaktifkan Jump.
- Saat jari dilepas, tombol Jump hilang.
- Sentuhan berikutnya dapat memunculkan Jump di titik kanan lain.
- Floating analog dan floating Jump dapat dipakai bersamaan.

### Dash dan Fire

- Tombol tetap di kanan bawah.
- **Dash di kiri, Fire di kanan.**
- Dash dan Fire mempunyai state locked sebelum enhance dan unlocked sesudah enhance.
- Saat locked, tombol redup dengan ikon gembok dan tidak dapat dipakai.
- Cooldown Dash ditampilkan sebagai ring loading di tepi dalam tombol.
- Dash mempunyai dua cara pakai pada tombol yang sama:
  - Tap cepat: Dash ke arah analog terakhir.
  - Tahan lalu geser kiri/kanan: memilih arah Dash, lalu lepas untuk Dash.
- Ditahan tanpa arah jelas lalu dilepas tidak menghasilkan Dash.

## 10. Kontrol desktop

Desktop belum didukung resmi, tetapi pemain dapat memilih tetap mencoba. Game tampil portrait di tengah layar.

- **A/D:** bergerak kiri/kanan.
- A/D langsung bergerak pada kecepatan maksimum **384 px/detik**.
- **Space:** Jump.
- **Klik kiri:** Dash ke arah A/D yang sedang ditekan, atau arah terakhir bila tidak ada tombol arah yang ditekan.
- **Klik kanan:** Fire.
- **Esc:** pause/menu.
- Context menu klik kanan dicegah khusus di area game.
- Event repeat dari Space yang ditahan harus diabaikan agar Jump tidak terpanggil berkali-kali.

## 11. Jump dan Double Jump

### Jump biasa

- Jump benar-benar menaikkan posisi Naria di layar, bukan hanya memperlambat scroll.
- Naria naik **114 px**, atau 1x tinggi karakter.
- Kenaikan selesai dalam **0,5 detik**.
- Selama fase naik, environment berhenti lalu bergerak turun sedikit sehingga kristal menjauh dari Naria.
- Setelah puncak, Naria mulai jatuh lagi dari initial fall speed.
- Cooldown Jump biasa adalah **1 detik sejak tombol Jump ditekan**.
- Jump membatalkan Parachute.

### Double Jump

- Double Jump adalah permanent enhance.
- Jump kedua baru dapat dipakai setelah delay **0,25 detik** dari Jump pertama.
- Window Jump kedua berakhir **1 detik** setelah Jump pertama.
- Bila lewat 1 detik dan Jump kedua tidak dipakai, kesempatan Double Jump hangus dan Jump masuk cooldown.
- Bila Jump kedua dipakai, cooldown berikutnya adalah **1 detik sejak Jump kedua ditekan**.

## 12. Dash

- Dash adalah permanent enhance, maksimal 3 stack/charge.
- Jarak satu Dash: **128 px**, atau 2x lebar karakter.
- Dash selesai dalam **0,25 detik**.
- Dash terlihat melesat, bukan teleport.
- Selama Dash, falling berhenti.
- Setelah Dash, kecepatan jatuh reset ke initial fall speed.
- Dash membatalkan Parachute.
- Tabrakan tetap berlaku selama Dash.
- Dash tidak memberi invincibility dan tidak dapat menembus kristal.
- Cooldown tiap charge: **7 detik**.
- Charge recharge **satu per satu**, bukan bersamaan.
- Arah Dash mengikuti tombol/analog yang sedang diarahkan. Bila tidak ada arah aktif, Dash mengikuti arah terakhir Naria.

## 13. Obstacle kristal

- Obstacle berbentuk kristal bening keunguan agar tidak menyatu dengan background gelap.
- Kristal normal tumbuh pada axis X, dari dinding kiri dan kanan menuju celah aman.
- Kristal selalu muncul dari dua sisi sejak awal.
- Bila celah aman menempel di dinding, sisi yang menempel itu panjang kristalnya nol secara alami.
- Lebar celah aman tetap **192 px** di semua difficulty.
- Posisi celah dapat bergeser kiri-kanan dan tidak selalu di tengah.
- Pola dibuat acak prosedural.
- Perubahan difficulty hanya memengaruhi baris berikutnya yang baru muncul. Baris yang sudah tampil tidak berubah bentuk atau celahnya.
- Obstacle baru dihitung berhasil dilewati dan score baru diberikan setelah seluruh baris kristal lewat dari Naria.
- Skor baris tetap diberikan walaupun kristalnya sudah dilubangi projectile.

### Pergeseran celah berdasarkan difficulty

Pergeseran maksimum posisi celah antarbaris:

| Difficulty | Pergeseran maksimum |
| --- | ---: |
| Lv.1 | 2x lebar karakter = 128 px |
| Lv.2 | 3x lebar karakter = 192 px |
| Lv.3 | 4x lebar karakter = 256 px |
| Lv.4 | 5x lebar karakter = 320 px |
| Lv.5 | 6x lebar karakter = 384 px |

### Pola normal dan pola impossible

- Pola impossible adalah pola yang sengaja dibuat tidak sempat dilewati dengan gerakan normal, sehingga pemain dipaksa memakai Shield atau projectile.
- Peluang pola impossible: **20% per baris**.
- Pola impossible hanya boleh muncul bila pemain mempunyai Shield atau projectile.
- Pola impossible tidak boleh muncul bila pemain tidak mempunyai keduanya.
- Pola impossible dihitung dari speed jatuh saat baris itu dibuat.
- Perhitungan memakai waktu reaksi manusia **0,35 detik**.
- Di difficulty Lv.1 sampai Lv.3, pola normal harus bisa dilewati manusia dengan waktu reaksi tersebut.
- Di difficulty Lv.4 dan Lv.5, pola normal boleh menjadi mustahil.
- Contoh akibat waktu reaksi 0,35 detik:
  - Initial speed: waktu antarbaris 1,5 detik, tersisa 1,15 detik untuk bergerak.
  - Speed 200%: waktu antarbaris 0,75 detik, pemain dapat bergeser sekitar 154 px setelah bereaksi.
  - Max speed: waktu antarbaris 0,5 detik, pemain hanya dapat bergeser sekitar 58 px setelah bereaksi.

## 14. Difficulty dari enhance

Difficulty dasar adalah Lv.1. Maksimum difficulty adalah Lv.5.

Sumber tambahan difficulty:

- **Dash pertama:** +1 difficulty permanen.
- **Double Jump:** +1 difficulty permanen.
- **Shield aktif:** +1 difficulty selama masih mempunyai Shield.
- **Projectile tersedia:** +1 difficulty selama masih mempunyai ammo.
- Stack Dash kedua dan ketiga tidak menambah difficulty lagi.
- Tambahan difficulty projectile hanya satu, berapa pun jumlah ammonya. Difficulty turun setelah ammo terakhir habis.
- **Shrink tidak menambah difficulty.**
- **Parachute tidak menambah difficulty.**

Enhance sering berada di jalur aman, sehingga pemain tidak selalu dapat menghindarinya tanpa mengambil posisi lebih berisiko.

## 15. Jadwal spawn enhance

- Enhance muncul kira-kira setiap **7 obstacle**.
- Pola slotnya berulang:
  - Obstacle ke-7: temporary
  - Obstacle ke-14: temporary
  - Obstacle ke-21: permanent
  - Lalu temp, temp, perm berulang.
- Permanent enhance muncul setiap 21 obstacle.
- Bila semua permanent enhance sudah diambil, slot permanent berikutnya diganti temporary.
- Enhance tetap muncul tiap 7 obstacle.
- Posisi horizontal enhance acak di dalam celah aman.
- Posisi vertikal enhance berada di tengah antara dua baris kristal.
- Ukuran enhance: **1,25x lebar karakter**, sekitar 80 px.
- Enhance diambil saat Naria bersentuhan dengannya. Tidak ada magnet.
- Temporary enhance yang terlewat hilang.
- Permanent enhance yang terlewat muncul lagi di slot permanent berikutnya. Urutan permanent tidak maju sebelum enhance itu diambil.

## 16. Permanent enhance

Permanent enhance hanya:

- Dash sampai 3 stack.
- Double Jump 1 kali.

Total permanent gain ada 4. Urutannya tetap:

**Dash → Dash → Double Jump → Dash**

Bila semua slot diambil, Double Jump muncul di slot permanent ketiga, kira-kira pada obstacle ke-63.

## 17. Temporary enhance

Temporary enhance adalah:

- Shield
- Parachute
- Break Stone/projectile
- Shrink

Aturan spawn:

- Temporary enhance dipilih acak.
- Masing-masing mempunyai peluang **25%**.
- Parachute atau Shrink yang sedang aktif dikeluarkan dari pool acak sampai efeknya selesai.
- Yang dapat stack hanya Shield dan projectile.
- Parachute dan Shrink tidak stack.

## 18. Shield

- Sekali mengambil Shield memberi 1 stack.
- Shield dapat stack tanpa batas.
- Shield aktif menambah difficulty selama stack masih ada.
- Shield menahan tabrakan kristal normal, Anomaly Crystal, dan dinding jurang.
- Saat Shield break:
  - Satu Shield habis.
  - Kristal yang ditabrak hancur.
  - Kecepatan jatuh reset ke initial fall speed pada tabrakan pertama.
  - Naria mendapat immunity selama **0,5 detik**.
- Selama immunity:
  - Tabrakan berikutnya tidak menghabiskan Shield lagi.
  - Tabrakan berikutnya tidak menyebabkan game over.
  - Kristal berikutnya yang ditabrak ikut hancur.
  - Speed hanya reset pada tabrakan pertama yang memecahkan Shield.
- Bila Shield break terjadi di dinding, Naria tetap menempel di dinding selama immunity. Pemain harus menjauh sebelum immunity habis, kalau tidak tabrakan dinding berikutnya menghabiskan Shield lain atau menyebabkan game over.
- Tanpa Shield, menabrak kristal, Anomaly Crystal, atau dinding berarti game over.

## 19. Parachute

- Parachute adalah temporary enhance berdurasi **5 detik**.
- Selama aktif, kecepatan jatuh dikunci di **114 px/detik**, atau 50% initial fall speed.
- Parachute hilang setelah 5 detik.
- Jump membatalkan Parachute.
- Dash membatalkan Parachute.
- Fire membatalkan Parachute.
- Setelah Parachute habis, kecepatan jatuh mulai naik lagi dari 50% initial speed, bukan langsung kembali ke speed sebelum Parachute diambil.
- Parachute tidak menambah difficulty.
- Parachute tidak stack dan tidak diacak lagi selama masih aktif.

## 20. Shrink

- Shrink masuk slot temporary, walaupun perubahan skalanya permanen.
- Saat diambil, Naria mengecil menjadi **60% ukuran normal**.
- Rasio celah:karakter berubah dari 3:1 menjadi 5:1.
- Keuntungan gameplay terutama terasa selama 8 detik pertama.
- Setelah **8 detik**, dinding jurang menyempit selama **2 detik**.
- Kamera zoom masuk secara halus bersamaan dengan penyempitan jurang sampai skala tampilan kembali normal.
- Setelah jurang menyempit, rasio celah:karakter kembali 3:1.
- Mengambil Shrink berkali-kali tidak membuat karakter dan layar terlihat mengecil terus karena kamera ikut zoom.
- Shrink tidak menambah difficulty.
- Shrink tidak stack dan tidak diacak lagi selama fase aktifnya belum selesai.

## 21. Projectile / Break Stone

- Projectile berbentuk **dark purple fire**.
- Ditembakkan otomatis lurus ke bawah dari posisi Naria saat Fire ditekan.
- Pemain tidak membidik. Posisi horizontal Naria menentukan jalur tembak.
- Sekali mengambil enhance projectile memberi **1 ammo**.
- Ammo dapat stack tanpa batas.
- Tombol Fire harus di-tap untuk tiap tembakan. Menahan tombol tidak menghasilkan auto-fire.
- Kecepatan projectile: **1800 px/detik**.
- Recoil Fire mereset kecepatan jatuh ke initial fall speed.
- Fire membatalkan Parachute.
- Projectile melewati celah aman dan terus turun sampai mengenai kristal.
- Engine hanya me-render maksimal 3 baris kristal. Projectile memeriksa jalur tembaknya pada tiga baris itu.
- Bila tiga baris tersebut tidak mempunyai kristal yang sejajar, projectile hilang dan ammo tetap terpakai.
- Projectile mempunyai AoE horizontal selebar **3x lebar karakter**, atau 192 px.
- AoE hanya bekerja di baris obstacle yang kena.
- Hanya area AoE yang berlubang.
- Kristal biasa dan Anomaly Crystal hanya hilang pada bagian yang masuk AoE.
- Sisa kristal di luar AoE tetap ada dan tetap berbahaya.
- Kristal obstacle normal terhubung ke dinding tepi layar.
- Bila AoE memutus batangnya, ujung yang sudah tidak terhubung ke dinding ikut jatuh.
- Ujung yang jatuh hanya visual dan tidak berbahaya.
- Bagian kristal yang masih terhubung ke dinding tetap berbahaya.
- Sisa Anomaly Crystal yang tidak masuk AoE tetap melayang di barisnya dan tetap berbahaya.
- Selama pemain masih mempunyai ammo, difficulty bertambah satu. Tambahan itu hilang setelah ammo terakhir habis.

## 22. Anomaly Crystal

Anomaly Crystal memberi tekanan agar pemain tidak menimbun projectile dan Shield terus.

Aturan spawn:

- Anomaly Crystal berpeluang muncul bila pemain memegang:
  - 2 projectile atau lebih, atau
  - 2 Shield atau lebih.
- Selama stack masih 2 atau lebih, Anomaly terus berpeluang muncul.
- Tiap baris obstacle, masing-masing jenis stack yang memenuhi syarat melakukan roll **35%**.
- Bila projectile dan Shield dua-duanya memenuhi syarat, roll dilakukan terpisah. Satu baris dapat mempunyai dua Anomaly Crystal.
- Anomaly terus berpeluang muncul sampai stack turun ke bawah 2.
- Posisi Anomaly acak penuh di dalam celah aman.
- Posisi Anomaly digeser agar tidak menutupi enhance.
- Lebar tiap Anomaly: **1x lebar karakter**, atau 64 px.
- Celah aman lebarnya 3x karakter:
  - Anomaly 1x di tengah menyisakan 1x di kiri dan 1x di kanan.
  - Anomaly 1x di tepi dapat menyisakan jalur 2x di sisi lain.
- Bila dua Anomaly tumpang tindih, mereka bergabung menjadi satu dengan lebar gabungan posisi keduanya.
- Satu projectile dapat menghancurkan gabungan itu bila area AoE-nya mencakup gabungan tersebut.
- Aturan AoE tetap berlaku: hanya bagian Anomaly yang masuk AoE yang hilang.
- Shield menahan tabrakan Anomaly Crystal. Satu Shield habis dan Anomaly yang ditabrak hancur.
- Tanpa Shield, menabrak Anomaly berarti game over.

Visual Anomaly Crystal:

- Kristal normal tumbuh pada axis X, dari dinding kiri/kanan menuju celah.
- Anomaly Crystal tumbuh pada axis Z, dari kedalaman jurang menuju pemain.
- Ujung kristal menghadap pemain, seperti impale yang menusuk keluar layar.
- Pangkalnya berupa batu hitam kasar di kedalaman, dengan kristal kecil menyebar dari pangkal yang sama.
- Hitbox gameplay tetap selebar 1x karakter.

## 23. Score

Score dipengaruhi difficulty, speed saat melewati obstacle, dan jumlah obstacle yang dilewati.

Rumus poin tiap obstacle:

`poin = 100 x multiplier difficulty x multiplier speed`

Multiplier difficulty:

| Difficulty | Multiplier |
| --- | ---: |
| Lv.1 | 1,0x |
| Lv.2 | 1,2x |
| Lv.3 | 1,4x |
| Lv.4 | 1,6x |
| Lv.5 | 1,8x |

Multiplier speed mengikuti kecepatan jatuh saat melewati obstacle dibanding initial fall speed:

- Parachute 50% = 0,5x poin.
- Initial speed 100% = 1,0x poin.
- Speed 200% = 2,0x poin.
- Max speed 300% = 3,0x poin.

Contoh:

- Difficulty Lv.1, speed 100%: **100 poin**.
- Difficulty Lv.3, speed 250%: **350 poin**.
- Difficulty Lv.5, max speed 300%: **540 poin**.

Aturan tambahan:

- Poin tiap obstacle dibulatkan ke **kelipatan 10 terdekat**.
- Score total adalah jumlah poin semua obstacle yang dilewati.
- **Obstacle Passed** ditampilkan terpisah dari Score.
- Score baru diberikan setelah seluruh baris obstacle lewat dari Naria.
- High score disimpan lokal.
- Tidak ada leaderboard online. Bila score tinggi, pemain dapat screenshot sendiri.

## 24. Game over

- Menabrak kristal, Anomaly Crystal, atau dinding tanpa Shield menyebabkan game over.
- Saat game over, Naria memainkan animasi kena batu **4 frame selama 1 detik**.
- Setelah animasi selesai, box game over muncul.
- Gambar Naria terluka ringan setelah jatuh ditaruh di bagian atas box.
- Luka pada gambar bersifat non-graphic: tanpa darah, gore, patah tulang, luka terbuka, atau kematian.
- Versi gambar yang dipakai adalah revisi dengan dua tangan: satu menopang badan di tanah, satu memegang sisi tubuh.

Di luar dropdown box game over:

- Gambar Naria terluka.
- **GAME OVER**
- **Score**
- **Best**
- Badge **NEW RECORD** bila rekor lama terlampaui.
- **Obstacle Passed**
- Dropdown **Show Detail**
- Tombol **Restart**
- Tombol **Back** untuk kembali ke screen utama.

Dropdown Show Detail berisi semua statistik run:

- Waktu bertahan.
- Difficulty tertinggi.
- Enhance yang didapat dan jumlah tiap jenisnya.
- Shield terpakai.
- Projectile ditembakkan.
- Kristal dihancurkan.
- Jump, Double Jump, dan Dash dipakai.
- Permanent enhance yang sudah dimiliki.

Box game over dibuat enak untuk screenshot.

## 25. HUD

HUD atas hanya satu baris:

- **Difficulty**
- **Score**
- Ikon garis tiga untuk pause/menu.

Shield dan projectile ditampilkan sebagai ikon buff lingkaran kecil ala Honkai: Star Rail di bawah HUD sebelah kiri, lengkap dengan angka stack.

HUD memakai gaya dark fantasy ornate dengan trim silver dan bunga, tetapi tetap ramping dan tidak menutupi gameplay.

## 26. Arah visual

- Environment memakai ilustrasi detail, bukan pixel art sederhana.
- Tema jurang adalah kristal ungu dan bunga.
- Obstacle berupa kristal bening keunguan dengan facet terang, highlight putih-ungu, dan glow lembut.
- Background jurang gelap agar obstacle terbaca.
- Bunga berfungsi sebagai dekorasi environment, bukan obstacle utama.
- Ikon enhance memakai ilustrasi detail.
- Projectile dark purple fire mempunyai kepala api di bawah, ekor api di atas, dan inti magenta-putih.
- Anomaly Crystal versi impale axis Z sudah disetujui secara konsep visual.
- Pose jatuh Naria:
  - Rambut terangkat ke atas karena tubuh jatuh lebih cepat.
  - Tangan menahan rok agar tidak terbuka.
- Pose berdiri dan Jump:
  - Rambut dan rok kembali ke bawah.
- Pose Dash:
  - Badan condong melesat ke arah Dash.
  - Rambut dan rok tertinggal mengalir ke arah berlawanan.
  - Kaki trailing.
  - Siluet tetap terbaca saat sprite kecil.

## 27. Animasi karakter

- Loop jatuh: **6 frame di 16 fps**. Satu putaran selesai dalam 0,375 detik.
- Jump: **6 frame dalam 0,5 detik**.
- Dash: **4 frame dalam 0,25 detik**.
- Kena batu: **4 frame selama 1 detik**, lalu box game over muncul.
- Walk cycle pembuka: **8 frame di 8 fps**.
- Pose khusus di luar loop jatuh meliputi Jump, Dash, kena batu, dan game over.

## 28. Status preview dan repo

- Preview visual Space bernama **Endless Chasm Fall Preview** sudah dibuat.
- Preview itu menunjukkan frame portrait, jurang kristal ungu berbunga, obstacle bening keunguan, HUD satu baris, buff Shield/projectile, floating analog, floating Jump, Dash di kiri, Fire di kanan, state locked/unlocked, Dash tap/analog, dan ring cooldown Dash.
- Cooldown 3 detik pada preview hanya demonstrasi. Cooldown final Dash adalah 7 detik per charge.
- Snapshot preview disimpan di repo `wawanz48012/Self-web-learning`, branch `endless-chasm-fall-preview`, folder `endless-chasm-fall/`.
- Branch belum digabung ke `main`.
- Folder game belum tersambung ke route atau deployment Portal Belajar.
- Preview masih berupa preview visual dan kontrol, bukan gameplay penuh.
- Screenshot aset Dark Purple Fire Shot sudah dibuat dan diterima.
- Screenshot Anomaly Crystal v3 impale axis Z sudah dibuat dan disetujui.
- Aset Dark Purple Fire Shot dan Anomaly Crystal masih preview lokal dan belum dimasukkan ke Space atau repo.
- Gambar game over Naria revisi dua tangan sudah disetujui untuk ditaruh di atas box game over.
- Keputusan desain terbaru dalam dokumen ini belum semuanya dimasukkan ke Space, README repo, atau implementasi game.

## 29. Peluang pengembangan tema dan karakter

- Template aset penting agar karakter dan tema baru konsisten.
- Satu theme pack kelak dapat berisi background, obstacle, ikon enhance, palet HUD/tombol, partikel, dan pose karakter.
- Contoh tema yang pernah disebut:
  - Natal/salju.
  - Gunung berapi.
  - Jatuh dari langit dengan obstacle awan.
- Karakter kelak dapat diganti, misalnya Nana atau karakter original.
- Pilihan karakter dan tema arena dapat dipisah.
- Roster awal tetap Naria dan dua siluet terkunci untuk update nanti.
- Sistem tema dan karakter alternatif masih peluang pengembangan, belum dirancang rinci.

## 30. Hal yang belum diputuskan

- Isi final Setting.
- Detail persis baris ringkas Score History.
- Cara final memotong/membuat aset karakter transparan dan menjaga konsistensi frame animasi.
- Variasi tekstur/bentuk kristal normal, Anomaly Crystal, dan dekorasi bunga agar pola prosedural tetap terbaca.
- Sistem tema dan karakter alternatif secara rinci.
- Apakah folder game nantinya tetap snapshot mandiri, dirapikan menjadi aset gambar biner terpisah, atau dibangun ulang sebagai frontend game sebenarnya.
- Persetujuan untuk mulai implementasi gameplay penuh.
- Persetujuan untuk menggabung branch `endless-chasm-fall-preview` ke `main`.
