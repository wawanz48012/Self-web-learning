/* Bibilabu Marubulu — portal lima game.
   Beranda + Endless Chasm Fall (dimuat malas dari js/main.js) + empat game
   angka melawan bot optimal. Routing URL bersih tanpa tanda pagar. */
(function () {
  "use strict";

  /* ================= solver bot (optimal, bukan curang) =================
     Setiap solver menjawab: apakah pemain yang akan bergerak berada di
     posisi menang (N-position) bila kedua pihak bermain optimal?
     Bot selalu memilih gerakan menuju posisi kalah bagi lawan bila ada;
     bila tidak ada (bot sedang di posisi kalah), bot bergerak biasa,
     sehingga pemain yang mengambil golden move dan mempertahankannya
     pasti menang. */

  var reachMemo = {};
  function reachWin(n) {
    if (n >= 20) return false; // angka 20 sudah dicapai pemain sebelumnya
    if (n in reachMemo) return reachMemo[n];
    var win = [1, 2].some(function (m) { return n + m <= 20 && !reachWin(n + m); });
    reachMemo[n] = win;
    return win;
  }
  function reachBotMove(n) {
    var moves = [1, 2].filter(function (m) { return n + m <= 20; });
    for (var i = 0; i < moves.length; i++) {
      if (!reachWin(n + moves[i])) return moves[i];
    }
    return moves[0];
  }

  var breadMemo = {};
  function breadWin(r) {
    // Sisa 0 berarti pemain sebelumnya mengambil roti terakhir dan kalah,
    // jadi pemain yang akan bergerak sudah menang.
    if (r === 0) return true;
    if (r in breadMemo) return breadMemo[r];
    var win = false;
    for (var m = 1; m <= Math.min(3, r); m++) {
      if (!breadWin(r - m)) { win = true; break; }
    }
    breadMemo[r] = win;
    return win;
  }
  function breadBotMove(r) {
    for (var m = 1; m <= Math.min(3, r); m++) {
      if (!breadWin(r - m)) return m;
    }
    return 1;
  }

  var coinMemo = {};
  function coinMoves(a, b) {
    var out = [];
    for (var k = 1; k <= 3; k++) {
      if (a >= k) out.push({ mode: "left", k: k, na: a - k, nb: b });
      if (b >= k) out.push({ mode: "right", k: k, na: a, nb: b - k });
      if (a >= k && b >= k) out.push({ mode: "both", k: k, na: a - k, nb: b - k });
    }
    return out;
  }
  function coinWin(a, b) {
    if (a === 0 && b === 0) return false; // koin terakhir sudah diambil lawan
    var key = a + "," + b;
    if (key in coinMemo) return coinMemo[key];
    var win = coinMoves(a, b).some(function (mv) { return !coinWin(mv.na, mv.nb); });
    coinMemo[key] = win;
    return win;
  }
  function coinBotMove(a, b) {
    var moves = coinMoves(a, b);
    for (var i = 0; i < moves.length; i++) {
      if (!coinWin(moves[i].na, moves[i].nb)) return moves[i];
    }
    return moves[0];
  }

  var thousandMemo = {};
  function thousandWin(v) {
    if (v >= 1000) return false; // target sudah dicapai pemain sebelumnya
    if (v in thousandMemo) return thousandMemo[v];
    var win = false;
    for (var m = 2; m <= 9; m++) {
      if (v * m >= 1000 || !thousandWin(v * m)) { win = true; break; }
    }
    thousandMemo[v] = win;
    return win;
  }
  function thousandBotMove(v) {
    for (var m = 2; m <= 9; m++) {
      if (v * m >= 1000 || !thousandWin(v * m)) return m;
    }
    return 2;
  }

  /* ================= rules: sekali tampil per game ================= */
  function rulesKey(slug) { return "bibilabu_rules_seen_" + slug; }
  function rulesSeen(storage, slug) {
    try { return !!storage && storage.getItem(rulesKey(slug)) === "1"; }
    catch (e) { return false; }
  }
  function markRulesSeen(storage, slug) {
    try { if (storage) storage.setItem(rulesKey(slug), "1"); } catch (e) {}
  }

  var api = {
    reachWin: reachWin, reachBotMove: reachBotMove,
    breadWin: breadWin, breadBotMove: breadBotMove,
    coinWin: coinWin, coinMoves: coinMoves, coinBotMove: coinBotMove,
    thousandWin: thousandWin, thousandBotMove: thousandBotMove,
    rulesKey: rulesKey, rulesSeen: rulesSeen, markRulesSeen: markRulesSeen
  };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  if (typeof document === "undefined") return;

  /* ================= isi pop-up rules (Bahasa Indonesia baku) ================= */
  var RULES = {
    "chasm-fall": {
      title: "Endless Chasm Fall — Aturan Bermain",
      html:
        "<h3>Tujuan</h3><p>Anda mengendalikan Naria yang jatuh tanpa henti ke dalam jurang kristal. Tujuan permainan adalah bertahan selama mungkin, melewati sebanyak mungkin rintangan kristal, dan memperoleh skor setinggi-tingginya. Permainan berakhir apabila Naria menabrak kristal.</p>" +
        "<h3>Cara Bermain</h3><p>Setelah menekan tombol NEW GAME atau START, permainan diawali animasi pembuka dan hitung mundur tiga detik. Selama hitung mundur, Naria sudah dapat digerakkan ke kiri dan ke kanan untuk menyiapkan posisi, tetapi rintangan pertama baru muncul setelah hitung mundur selesai. Setiap baris rintangan memiliki satu celah; arahkan Naria melewati celah tersebut.</p>" +
        "<h3>Kontrol</h3><ul>" +
        "<li><b>Analog gerak:</b> sentuh dan geser area kiri bawah layar untuk menggerakkan Naria ke kiri atau ke kanan. Semakin jauh geseran, semakin cepat gerakannya.</li>" +
        "<li><b>Jump:</b> sentuh area kanan layar di atas tombol Dash dan Fire untuk melompat ke atas sesaat. Jump berguna untuk menunda penurunan dan mengatur waktu melewati celah. Pada desktop, gunakan tombol Space.</li>" +
        "<li><b>Dash:</b> ketuk tombol Dash untuk melesat cepat ke samping; tombol dapat ditahan lalu digeser ke kiri atau kanan sebelum dilepas untuk memilih arah. Dash terbuka setelah Anda memperoleh enhance Dash. Pada desktop, gunakan klik kiri.</li>" +
        "<li><b>Fire:</b> ketuk tombol Fire untuk menembak proyektil ke bawah yang menghancurkan kristal di sekitar titik ledakan. Fire terbuka setelah Anda memperoleh enhance Projectile dan jumlah tembakan terbatas. Pada desktop, gunakan klik kanan.</li>" +
        "<li><b>Pause:</b> ketuk tombol menu di pojok kanan atas untuk menghentikan permainan sementara, melanjutkan, mengulang, atau kembali ke menu utama. Pada desktop, gunakan tombol Esc.</li>" +
        "<li><b>Desktop:</b> tombol A dan D untuk bergerak, Space untuk Jump, klik kiri untuk Dash, klik kanan untuk Fire, dan Esc untuk pause.</li></ul>" +
        "<h3>Enhance</h3><p>Selama jatuh, Anda dapat mengambil enhance yang melayang di jalur permainan. Enhance yang tersedia antara lain Dash, Double Jump (lompat dua kali), Shield (perisai yang menahan satu tabrakan), Parachute (memperlambat jatuh selama beberapa detik), Projectile (amunisi Fire), dan Shrink (tubuh Naria mengecil menjadi 60% selama delapan detik sehingga lebih mudah melewati celah, lalu kembali ke ukuran normal). Enhance aktif ditampilkan pada baris ikon di bawah HUD beserta sisa waktunya.</p>" +
        "<h3>Skor dan Akhir Permainan</h3><p>Skor bertambah seiring jarak jatuh dan jumlah rintangan yang berhasil dilewati. Kecepatan jatuh dan tingkat kesulitan meningkat secara bertahap. Apabila Naria menabrak kristal tanpa perisai, permainan berakhir dan layar Game Over menampilkan skor akhir, skor terbaik, jumlah rintangan yang dilewati, serta tingkat kesulitan. Skor terbaik dan riwayat permainan tersimpan di peramban Anda.</p>" +
        "<h3>Contoh Alur Permainan</h3><p>Anda menekan START, lalu selama hitung mundur menggeser analog ke kiri karena celah pertama berada di sisi kiri. Setelah melewati beberapa baris, Anda mengambil enhance Dash. Ketika celah berikutnya berada jauh di kanan, Anda mengetuk Dash untuk melesat ke kanan, kemudian menekan Jump sekali untuk menunda penurunan agar tidak menabrak ujung kristal. Permainan berlanjut semakin cepat sampai akhirnya Naria menabrak kristal dan layar Game Over muncul.</p>"
    },
    "reach-20": {
      title: "Reach 20 — Aturan Bermain",
      html:
        "<h3>Tujuan</h3><p>Reach 20 adalah permainan angka dua pemain melawan bot. Sebuah angka bersama dimulai dari 0. Tujuan Anda adalah menjadi pemain yang tepat mencapai angka 20.</p>" +
        "<h3>Cara Bermain</h3><p>Anda selalu bergerak terlebih dahulu, kemudian bot bergerak, dan begitu seterusnya secara bergantian. Pada setiap giliran, pemain memilih untuk menambah angka sebesar 1 atau sebesar 2 dengan menekan tombol +1 atau +2. Angka tidak boleh melewati 20, sehingga pada angka 19 hanya tombol +1 yang dapat dipilih. Selama bot bergerak, tombol Anda terkunci sebentar. Lingkaran angka yang menyala biru sian menunjukkan langkah Anda, sedangkan lingkaran merah muda menunjukkan langkah bot.</p>" +
        "<h3>Menang dan Kalah</h3><p>Pemain yang membuat angka tepat menjadi 20 dinyatakan menang, dan pemain lainnya kalah. Bot bermain dengan strategi terbaik, tetapi bot tidak curang: apabila Anda menemukan langkah pembuka yang tepat dan mempertahankannya pada setiap giliran, bot tidak akan dapat menghindarkan kekalahan.</p>" +
        "<h3>Contoh Permainan</h3><p>Angka dimulai dari 0. Anda menekan +2 sehingga angka menjadi 2. Bot menekan +1 sehingga angka menjadi 3. Anda menekan +2 sehingga angka menjadi 5. Bot menekan +2 sehingga angka menjadi 7. Anda menekan +1 sehingga angka menjadi 8. Permainan berlanjut dengan cara yang sama sampai salah satu pemain mencapai tepat 20 dan dinyatakan menang.</p>"
    },
    "last-bread-loser": {
      title: "Last Bread Loser — Aturan Bermain",
      html:
        "<h3>Tujuan</h3><p>Last Bread Loser adalah permainan mengambil roti melawan bot. Di dalam keranjang terdapat 30 roti Prancis. Tujuan Anda adalah memaksa bot mengambil roti yang terakhir, karena pemain yang mengambil roti terakhir dinyatakan kalah.</p>" +
        "<h3>Cara Bermain</h3><p>Anda selalu bergerak terlebih dahulu, kemudian bot bergerak, dan begitu seterusnya secara bergantian. Pada setiap giliran, pemain mengambil 1, 2, atau 3 roti dari keranjang dengan menekan tombol Ambil 1, Ambil 2, atau Ambil 3. Jumlah roti yang tersisa selalu ditampilkan di layar. Roti yang Anda ambil bercahaya biru sian, sedangkan roti yang diambil bot bercahaya merah muda. Selama bot bergerak, tombol Anda terkunci sebentar.</p>" +
        "<h3>Menang dan Kalah</h3><p>Pemain yang mengambil roti terakhir dari keranjang dinyatakan kalah, dan pemain lainnya menang. Perhatikan akhir permainan: apabila tersisa tepat 1 roti pada giliran Anda, Anda terpaksa mengambilnya dan kalah. Bot bermain dengan strategi terbaik, tetapi bot tidak curang: apabila Anda menemukan langkah pembuka yang tepat dan mempertahankannya pada setiap giliran, bot yang akan terpaksa mengambil roti terakhir.</p>" +
        "<h3>Contoh Permainan</h3><p>Keranjang berisi 30 roti. Anda mengambil 2 roti sehingga tersisa 28. Bot mengambil 3 roti sehingga tersisa 25. Anda mengambil 1 roti sehingga tersisa 24. Permainan berlanjut sampai keranjang hampir kosong. Misalnya tersisa 2 roti pada giliran Anda: Anda dapat mengambil 1 roti dan menyisakan 1 roti untuk bot, sehingga bot terpaksa mengambil roti terakhir dan Anda menang.</p>"
    },
    "last-coin-is-mine": {
      title: "Last Coin Is Mine — Aturan Bermain",
      html:
        "<h3>Tujuan</h3><p>Last Coin Is Mine adalah permainan mengambil koin melawan bot. Terdapat dua tumpukan koin emas: tumpukan kiri berisi 18 koin dan tumpukan kanan berisi 22 koin. Tujuan Anda adalah menjadi pemain yang mengambil koin terakhir.</p>" +
        "<h3>Cara Bermain</h3><p>Anda selalu bergerak terlebih dahulu, kemudian bot bergerak, dan begitu seterusnya secara bergantian. Pada setiap giliran, Anda terlebih dahulu memilih sumber pengambilan dengan tombol Kiri, Keduanya, atau Kanan, kemudian memilih jumlahnya dengan tombol Ambil 1, Ambil 2, atau Ambil 3. Aturannya: Anda boleh mengambil 1 sampai 3 koin dari satu tumpukan saja, atau mengambil jumlah yang sama, yaitu 1 sampai 3 koin, dari kedua tumpukan sekaligus. Anda tidak boleh mengambil jumlah yang berbeda dari kedua tumpukan dalam satu giliran, dan Anda tidak boleh mengambil melebihi jumlah koin yang tersedia. Koin yang Anda ambil bercahaya biru sian, sedangkan koin yang diambil bot bercahaya merah muda. Selama bot bergerak, tombol Anda terkunci sebentar.</p>" +
        "<h3>Menang dan Kalah</h3><p>Pemain yang mengambil koin terakhir dari kedua tumpukan dinyatakan menang, dan pemain lainnya kalah. Bot bermain dengan strategi terbaik, tetapi bot tidak curang: apabila Anda menemukan langkah pembuka yang tepat dan mempertahankannya pada setiap giliran, bot tidak akan dapat menghindarkan kekalahan.</p>" +
        "<h3>Contoh Permainan</h3><p>Tumpukan berisi 18 dan 22 koin. Anda memilih Keduanya lalu Ambil 2, sehingga tumpukan menjadi 16 dan 20. Bot memilih Kanan lalu Ambil 3, sehingga tumpukan menjadi 16 dan 17. Anda memilih Kiri lalu Ambil 1, sehingga tumpukan menjadi 15 dan 17. Permainan berlanjut sampai kedua tumpukan kosong; pemain yang mengambil koin terakhir menang.</p>"
    },
    "give-me-thousand": {
      title: "Give Me Thousand — Aturan Bermain",
      html:
        "<h3>Tujuan</h3><p>Give Me Thousand adalah permainan perkalian melawan bot. Sebuah angka bersama dimulai dari 1. Tujuan Anda adalah menjadi pemain yang pertama membuat angka mencapai atau melewati 1.000.</p>" +
        "<h3>Cara Bermain</h3><p>Anda selalu bergerak terlebih dahulu, kemudian bot bergerak, dan begitu seterusnya secara bergantian. Pada setiap giliran, pemain mengalikan angka yang sedang tampil dengan salah satu bilangan bulat dari 2 sampai 9 dengan menekan tombol ×2 sampai ×9. Riwayat perkalian ditampilkan di layar: langkah Anda berwarna biru sian dan langkah bot berwarna merah muda. Selama bot bergerak, tombol Anda terkunci sebentar.</p>" +
        "<h3>Menang dan Kalah</h3><p>Pemain yang hasil perkaliannya mencapai atau melewati 1.000 dinyatakan menang, dan pemain lainnya kalah. Angka tidak harus tepat 1.000; hasil di atas 1.000 juga menang. Bot bermain dengan strategi terbaik, tetapi bot tidak curang: apabila Anda menemukan langkah pembuka yang tepat dan mempertahankannya, bot tidak akan dapat menghindarkan kekalahan. Berhati-hatilah, mengalikan dengan bilangan terbesar pada setiap giliran belum tentu merupakan strategi yang benar.</p>" +
        "<h3>Contoh Permainan</h3><p>Angka dimulai dari 1. Anda menekan ×6 sehingga angka menjadi 6. Bot menekan ×9 sehingga angka menjadi 54. Anda menekan ×2 sehingga angka menjadi 108. Bot menekan ×9 sehingga angka menjadi 972. Anda menekan ×2 sehingga angka menjadi 1.944, melewati 1.000, dan Anda dinyatakan menang.</p>"
    }
  };

  var GAMES = {
    "chasm-fall": { title: "Endless Chasm Fall" },
    "reach-20": { title: "Reach 20" },
    "last-bread-loser": { title: "Last Bread Loser" },
    "last-coin-is-mine": { title: "Last Coin Is Mine" },
    "give-me-thousand": { title: "Give Me Thousand" }
  };

  function $(id) { return document.getElementById(id); }
  var storage = null;
  try { storage = window.localStorage; } catch (e) { storage = null; }

  /* ================= pop-up rules ================= */
  var rulesModal = $("rulesModal"), rulesTitle = $("rulesTitle"),
      rulesBody = $("rulesBody"), rulesStart = $("rulesStart");
  var rulesOnClose = null;

  function openRules(slug, onClose) {
    var r = RULES[slug];
    if (!r) { if (onClose) onClose(); return; }
    rulesTitle.textContent = r.title;
    rulesBody.innerHTML = r.html;
    rulesBody.scrollTop = 0;
    rulesOnClose = onClose || null;
    rulesModal.classList.remove("hidden");
    document.body.classList.add("rules-open");
    syncChasmActive();
    rulesStart.focus();
  }
  function closeRules() {
    rulesModal.classList.add("hidden");
    document.body.classList.remove("rules-open");
    syncChasmActive();
    var cb = rulesOnClose; rulesOnClose = null;
    if (cb) cb();
  }
  rulesStart.addEventListener("click", closeRules);

  /* Tampilkan rules sekali saja per game; sesudah itu langsung mulai. */
  function gateRules(slug, start) {
    if (rulesSeen(storage, slug)) { start(); return; }
    openRules(slug, function () {
      markRulesSeen(storage, slug);
      start();
    });
  }

  /* ================= Chasm Fall: muat malas =================
     js/main.js baru dimuat setelah rules ditutup, sehingga permainan
     tidak berjalan di belakang pop-up. Gameplay tidak diubah sama sekali. */
  var chasmLoaded = false, chasmLoading = false;
  var CHASM_SCRIPTS = [
    "/js/assets/obstacle.js", "/js/assets/anomaly.js", "/js/assets/field.js",
    "/js/assets/background.js", "/js/assets/character.js", "/js/assets/gameover.js",
    "/js/assets/sprite.js", "/js/assets/fall.js", "/js/assets/ledge.js",
    "/js/assets/shield.js", "/js/main.js"
  ];
  function loadChasm() {
    if (chasmLoaded || chasmLoading) return;
    chasmLoading = true;
    if (!document.querySelector('link[href="/css/style.css"]')) {
      var css = document.createElement("link");
      css.rel = "stylesheet"; css.href = "/css/style.css";
      document.head.appendChild(css);
    }
    var i = 0;
    (function next() {
      if (i >= CHASM_SCRIPTS.length) { chasmLoaded = true; chasmLoading = false; syncChasmActive(); return; }
      var s = document.createElement("script");
      s.src = CHASM_SCRIPTS[i++];
      s.onload = next;
      s.onerror = next;
      document.body.appendChild(s);
    })();
  }
  function syncChasmActive() {
    if (window.EndlessChasmFall && window.EndlessChasmFall.setActive) {
      window.EndlessChasmFall.setActive(currentRoute === "chasm-fall" && rulesModal.classList.contains("hidden"));
    }
  }
  function pauseChasmIfRunning() {
    if (window.EndlessChasmFall) {
      var st = window.EndlessChasmFall.getState();
      if (st === "playing" || st === "countdown") $("pauseBtn").click();
    }
  }
  $("chasmHelpBtn").addEventListener("click", function () {
    pauseChasmIfRunning();
    openRules("chasm-fall", null);
  });

  /* ================= kerangka game angka ================= */
  var gameRoot = $("gameRoot"), gameTitle = $("gameTitle");
  var currentSlug = null, botTimer = null, animTimers = [];

  function later(fn, ms) {
    var t = setTimeout(fn, ms);
    animTimers.push(t);
    return t;
  }
  function clearTimers() {
    if (botTimer) { clearTimeout(botTimer); botTimer = null; }
    animTimers.forEach(clearTimeout);
    animTimers = [];
  }

  function shellHTML(inner) {
    return '<div class="game-stage" id="gameStage">' +
      '<p class="game-status" id="gameStatus" role="status" aria-live="polite"></p>' +
      inner +
      '<div class="result-pop hidden" id="resultPop">' +
        '<div class="result-card">' +
          '<div class="result-title" id="resultTitle">You Win</div>' +
          '<p class="result-sub" id="resultSub"></p>' +
          '<div class="result-actions">' +
            '<button class="portal-btn primary" id="againBtn" type="button">Main Lagi</button>' +
            '<a class="portal-btn" href="/" data-route>Beranda</a>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }
  function setStatus(text) { var el = $("gameStatus"); if (el) el.textContent = text; }
  function showResult(win, sub) {
    var pop = $("resultPop");
    $("resultTitle").textContent = win ? "You Win" : "You Lose";
    $("resultTitle").className = "result-title " + (win ? "win" : "lose");
    $("resultSub").textContent = sub || "";
    pop.classList.remove("hidden");
    setStatus(win ? "Permainan selesai. Anda menang!" : "Permainan selesai. Bot menang.");
    $("againBtn").addEventListener("click", function () { startNumberGame(currentSlug); });
  }
  function botTurn(fn) {
    setStatus("Bot sedang berpikir…");
    botTimer = setTimeout(function () { botTimer = null; fn(); }, 1000);
  }

  /* ================= Reach 20 ================= */
  function startReach() {
    var n = 0, owner = { 0: "start" }, over = false, locked = false;
    var circles = "";
    for (var i = 0; i <= 20; i++) {
      circles += '<span class="reach-dot" data-n="' + i + '">' + i + "</span>";
    }
    gameRoot.innerHTML = shellHTML(
      '<div class="reach-board">' +
        '<div class="reach-dots">' + circles + "</div>" +
        '<div class="reach-mobile">' +
          '<div class="reach-big" id="reachBig">0</div>' +
          '<div class="progress-track"><div class="progress-fill" id="reachFill"></div></div>' +
          '<div class="progress-labels"><span>0</span><span id="reachNow">Sekarang: 0</span><span>20</span></div>' +
        "</div>" +
      "</div>" +
      '<div class="game-controls">' +
        '<button class="portal-btn move" id="reachPlus1" type="button">+1</button>' +
        '<button class="portal-btn move" id="reachPlus2" type="button">+2</button>' +
      "</div>"
    );
    var b1 = $("reachPlus1"), b2 = $("reachPlus2");
    function render() {
      document.querySelectorAll(".reach-dot").forEach(function (d) {
        var v = Number(d.dataset.n);
        d.className = "reach-dot" +
          (owner[v] ? " lit " + owner[v] : "") +
          (v === n ? " current" : "");
      });
      var big = $("reachBig");
      big.textContent = n;
      big.className = "reach-big" + (owner[n] ? " " + owner[n] : "");
      $("reachFill").style.width = (n / 20 * 100) + "%";
      $("reachNow").textContent = "Sekarang: " + n;
      b1.disabled = locked || over || n + 1 > 20;
      b2.disabled = locked || over || n + 2 > 20;
    }
    function move(m, who) {
      for (var s = 1; s <= m; s++) owner[n + s] = who;
      n += m;
      render();
      if (n === 20) {
        over = true; render();
        later(function () {
          showResult(who === "you",
            who === "you" ? "Anda mencapai angka 20 terlebih dahulu."
                          : "Bot mencapai angka 20 terlebih dahulu.");
        }, 450);
        return true;
      }
      return false;
    }
    function playerMove(m) {
      if (locked || over) return;
      locked = true; render();
      if (move(m, "you")) return;
      botTurn(function () {
        if (move(reachBotMove(n), "bot")) return;
        locked = false; render();
        setStatus("Giliran Anda. Angka sekarang " + n + ".");
      });
    }
    b1.addEventListener("click", function () { playerMove(1); });
    b2.addEventListener("click", function () { playerMove(2); });
    render();
    setStatus("Giliran Anda. Angka dimulai dari 0; capai tepat 20 untuk menang.");
  }

  /* ================= Last Bread Loser ================= */
  var BREAD_POS = [];
  (function () {
    var seed = 42;
    function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    for (var i = 0; i < 30; i++) {
      var t = i / 29;
      BREAD_POS.push({
        x: 92 + t * 116 + (rnd() - 0.5) * 14,
        y: 205 + (rnd() - 0.5) * 46,
        r: -17 + t * 34 + (rnd() - 0.5) * 7,
        s: 0.92 + rnd() * 0.16
      });
    }
  })();

  function baguetteSVG() {
    var slashes = "";
    [-105, -62, -19, 24, 67].forEach(function (y) {
      slashes += '<ellipse cx="0" cy="' + y + '" rx="8.5" ry="3.4" transform="rotate(-24 0 ' + y + ')" fill="#ffe9bd" opacity="0.9"/>';
    });
    return '<g class="bread-inner">' +
      '<path d="M0,-158 Q15,-154 14,-118 L12,128 Q11,156 0,158 Q-11,156 -12,128 L-14,-118 Q-15,-154 0,-158 Z" ' +
      'fill="url(#breadGrad)" stroke="#9a5a16" stroke-width="2"/>' +
      '<path d="M-6,-140 Q-9,0 -6,140" fill="none" stroke="#fff3d6" stroke-width="4" stroke-linecap="round" opacity="0.55"/>' +
      slashes + "</g>";
  }
  function basketSVG(remaining) {
    var breads = "";
    for (var i = 0; i < remaining; i++) {
      var p = BREAD_POS[i];
      breads += '<g class="bread" data-i="' + i + '" transform="translate(' + p.x.toFixed(1) + "," + p.y.toFixed(1) +
        ") rotate(" + p.r.toFixed(1) + ") scale(" + p.s.toFixed(2) + ')">' + baguetteSVG() + "</g>";
    }
    var weave = "";
    for (var y = 196; y < 510; y += 26) {
      weave += '<rect x="40" y="' + y + '" width="220" height="13" fill="rgba(0,0,0,0.22)"/>';
    }
    for (var x = 78; x < 235; x += 22) {
      weave += '<rect x="' + x + '" y="168" width="7" height="344" fill="rgba(255,214,150,0.13)"/>';
    }
    return '<svg class="bread-svg" viewBox="0 0 300 540" role="img" aria-label="Keranjang berisi ' + remaining + ' roti Prancis">' +
      "<defs>" +
        '<linearGradient id="breadGrad" x1="0" y1="0" x2="1" y2="0">' +
          '<stop offset="0" stop-color="#b96f1e"/><stop offset="0.35" stop-color="#f2b64f"/>' +
          '<stop offset="0.55" stop-color="#ffd97a"/><stop offset="1" stop-color="#c47a24"/>' +
        "</linearGradient>" +
        '<linearGradient id="basketGrad" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#6e4420"/><stop offset="0.5" stop-color="#54300f"/>' +
          '<stop offset="1" stop-color="#3a1f08"/>' +
        "</linearGradient>" +
        '<clipPath id="basketClip"><path d="M65,168 L235,168 L216,512 L84,512 Z"/></clipPath>' +
      "</defs>" +
      '<ellipse cx="150" cy="522" rx="86" ry="12" fill="rgba(0,0,0,0.5)"/>' +
      /* bibir belakang basket, di belakang roti */
      '<ellipse cx="150" cy="168" rx="86" ry="17" fill="#2e1a07"/>' +
      '<ellipse cx="150" cy="165" rx="86" ry="17" fill="none" stroke="#8a5a28" stroke-width="7"/>' +
      '<g id="breadLayer">' + breads + "</g>" +
      /* sisi depan basket menutup bagian bawah roti */
      '<g clip-path="url(#basketClip)">' +
        '<path d="M65,168 L235,168 L216,512 L84,512 Z" fill="url(#basketGrad)"/>' + weave +
        '<rect x="40" y="168" width="220" height="344" fill="none"/>' +
      "</g>" +
      '<path d="M65,168 L235,168 L216,512 L84,512 Z" fill="none" stroke="#241203" stroke-width="3"/>' +
      '<path d="M63,168 Q150,196 237,168 L237,186 Q150,214 63,186 Z" fill="#7c4c1e" stroke="#2e1a07" stroke-width="2.5"/>' +
      '<g id="breadFx"></g>' +
    "</svg>";
  }

  function startBread() {
    var remaining = 30, over = false, locked = false;
    gameRoot.innerHTML = shellHTML(
      '<div class="bread-wrap" id="breadWrap">' + basketSVG(remaining) + "</div>" +
      '<p class="game-count" id="breadCount">Sisa roti: <b>30</b></p>' +
      '<div class="game-controls">' +
        '<button class="portal-btn move bread-btn" data-take="1" type="button">Ambil 1</button>' +
        '<button class="portal-btn move bread-btn" data-take="2" type="button">Ambil 2</button>' +
        '<button class="portal-btn move bread-btn" data-take="3" type="button">Ambil 3</button>' +
      "</div>"
    );
    var buttons = Array.prototype.slice.call(document.querySelectorAll(".bread-btn"));
    function renderButtons() {
      buttons.forEach(function (b) {
        b.disabled = locked || over || Number(b.dataset.take) > remaining;
      });
    }
    function renderCount() {
      $("breadCount").innerHTML = "Sisa roti: <b>" + remaining + "</b>";
    }
    /* Roti yang diambil naik keluar keranjang lalu membesar mendekati
       kamera (skala naik, bayangan menguat) sebelum memudar. */
    function animateTake(count, who, done) {
      var layer = $("breadLayer"), fx = $("breadFx");
      var nodes = layer.querySelectorAll(".bread");
      var taken = [];
      for (var i = 0; i < count; i++) taken.push(nodes[nodes.length - 1 - i]);
      var glow = who === "you" ? "rgba(34,211,238,0.95)" : "rgba(244,114,182,0.95)";
      taken.forEach(function (node, idx) {
        later(function () {
          var clone = node.cloneNode(true);
          clone.removeAttribute("data-i");
          fx.appendChild(clone);
          node.style.visibility = "hidden";
          var inner = clone.querySelector(".bread-inner");
          inner.style.willChange = "transform, opacity";
          inner.animate([
            { transform: "translateY(0) scale(1)", opacity: 1, filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.35)) drop-shadow(0 0 6px " + glow + ")" },
            { transform: "translateY(-56px) scale(1.45)", opacity: 1, offset: 0.45, filter: "drop-shadow(0 18px 18px rgba(0,0,0,0.55)) drop-shadow(0 0 16px " + glow + ")" },
            { transform: "translateY(-96px) scale(2.05)", opacity: 0, filter: "drop-shadow(0 34px 30px rgba(0,0,0,0.7)) drop-shadow(0 0 22px " + glow + ")" }
          ], { duration: 720, easing: "cubic-bezier(.22,.8,.36,1)", fill: "forwards" });
        }, idx * 120);
      });
      later(function () {
        $("breadWrap").innerHTML = basketSVG(remaining);
        renderCount();
        done();
      }, count * 120 + 760);
    }
    function take(count, who, after) {
      remaining -= count;
      renderButtons();
      animateTake(count, who, function () {
        if (remaining === 0) {
          over = true; renderButtons();
          showResult(who === "bot",
            who === "bot" ? "Bot mengambil roti terakhir, jadi bot kalah."
                          : "Anda mengambil roti terakhir, jadi Anda kalah.");
          return;
        }
        after();
      });
    }
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        if (locked || over) return;
        locked = true; renderButtons();
        setStatus("Anda mengambil " + b.dataset.take + " roti.");
        take(Number(b.dataset.take), "you", function () {
          botTurn(function () {
            var m = breadBotMove(remaining);
            setStatus("Bot mengambil " + m + " roti.");
            take(m, "bot", function () {
              locked = false; renderButtons();
              setStatus("Giliran Anda. Sisa roti " + remaining + "; jangan sampai mengambil yang terakhir.");
            });
          });
        });
      });
    });
    renderButtons();
    setStatus("Giliran Anda. Ada 30 roti; pemain yang mengambil roti terakhir kalah.");
  }

  /* ================= Last Coin Is Mine ================= */
  function coinStackSVG(a, b, selected) {
    function stack(cx, count, side) {
      var baseY = 392, out = "";
      out += '<ellipse cx="' + cx + '" cy="' + (baseY + 16) + '" rx="74" ry="13" fill="rgba(0,0,0,0.5)"/>';
      if (selected === side || selected === "both") {
        out += '<ellipse class="stack-glow" cx="' + cx + '" cy="' + (baseY + 14) + '" rx="78" ry="15" fill="none" stroke="#22d3ee" stroke-width="3" opacity="0.9"/>';
      }
      for (var i = 0; i < count; i++) {
        var y = baseY - i * 13;
        var top = i === count - 1;
        out += '<g class="coin" data-side="' + side + '" data-i="' + i + '" transform="translate(' + cx + "," + y + ')"><g class="coin-inner">' +
          '<path d="M-60,-13 L-60,0 A60,14 0 0 0 60,0 L60,-13 A60,14 0 0 1 -60,-13 Z" fill="url(#coinRidge)" stroke="#8a5a00" stroke-width="1.4"/>' +
          (top
            ? '<ellipse cx="0" cy="-13" rx="60" ry="14" fill="url(#coinTop)" stroke="#a86e00" stroke-width="1.6"/>' +
              '<ellipse cx="0" cy="-13" rx="45" ry="9.5" fill="none" stroke="#b97e06" stroke-width="2" opacity="0.75"/>' +
              '<text x="0" y="-8.5" text-anchor="middle" font-size="13" fill="#9a6400" font-weight="bold">★</text>'
            : '<path d="M-60,-13 A60,14 0 0 0 60,-13" fill="none" stroke="rgba(255,236,170,0.65)" stroke-width="1.6"/>') +
          "</g></g>";
      }
      if (count === 0) {
        out += '<text x="' + cx + '" y="' + (baseY - 6) + '" text-anchor="middle" class="coin-empty">habis</text>';
      }
      return out;
    }
    return '<svg class="coin-svg" viewBox="0 0 360 430" role="img" aria-label="Dua tumpukan koin emas, kiri ' + a + ' dan kanan ' + b + '">' +
      "<defs>" +
        '<linearGradient id="coinSide" x1="0" y1="0" x2="1" y2="0">' +
          '<stop offset="0" stop-color="#a86e00"/><stop offset="0.25" stop-color="#f6c945"/>' +
          '<stop offset="0.5" stop-color="#ffe27a"/><stop offset="0.78" stop-color="#e8a91c"/>' +
          '<stop offset="1" stop-color="#96600a"/>' +
        "</linearGradient>" +
        '<pattern id="coinRidge" width="6" height="27" patternUnits="userSpaceOnUse">' +
          '<rect width="6" height="27" fill="url(#coinSide)"/>' +
          '<line x1="0.5" y1="0" x2="0.5" y2="27" stroke="rgba(110,66,0,0.5)" stroke-width="1.4"/>' +
        "</pattern>" +
        '<radialGradient id="coinTop" cx="0.38" cy="0.35" r="0.85">' +
          '<stop offset="0" stop-color="#fff3b0"/><stop offset="0.55" stop-color="#ffd94d"/>' +
          '<stop offset="1" stop-color="#d9930d"/>' +
        "</radialGradient>" +
      "</defs>" +
      '<rect x="18" y="392" width="324" height="28" rx="12" fill="#14532d" stroke="#22c55e" stroke-width="3"/>' +
      '<g id="coinLayer">' + stack(92, a, "left") + stack(268, b, "right") + "</g>" +
      '<g id="coinFx"></g>' +
    "</svg>";
  }

  function startCoin() {
    var a = 18, b = 22, mode = "both", over = false, locked = false;
    gameRoot.innerHTML = shellHTML(
      '<div class="coin-wrap" id="coinWrap">' + coinStackSVG(a, b, mode) + "</div>" +
      '<div class="coin-labels"><span>Kiri: <b id="coinA">18</b></span><span>Kanan: <b id="coinB">22</b></span></div>' +
      '<div class="game-controls mode-controls" role="group" aria-label="Pilih tumpukan">' +
        '<button class="portal-btn mode-btn" data-mode="left" type="button">Kiri</button>' +
        '<button class="portal-btn mode-btn" data-mode="both" type="button">Keduanya</button>' +
        '<button class="portal-btn mode-btn" data-mode="right" type="button">Kanan</button>' +
      "</div>" +
      '<div class="game-controls">' +
        '<button class="portal-btn move coin-btn" data-take="1" type="button">Ambil 1</button>' +
        '<button class="portal-btn move coin-btn" data-take="2" type="button">Ambil 2</button>' +
        '<button class="portal-btn move coin-btn" data-take="3" type="button">Ambil 3</button>' +
      "</div>"
    );
    var modeBtns = Array.prototype.slice.call(document.querySelectorAll(".mode-btn"));
    var takeBtns = Array.prototype.slice.call(document.querySelectorAll(".coin-btn"));
    function legal(modeWanted, k) {
      if (modeWanted === "left") return a >= k;
      if (modeWanted === "right") return b >= k;
      return a >= k && b >= k;
    }
    function render() {
      $("coinWrap").innerHTML = coinStackSVG(a, b, locked || over ? null : mode);
      $("coinA").textContent = a;
      $("coinB").textContent = b;
      modeBtns.forEach(function (btn) {
        btn.classList.toggle("active", btn.dataset.mode === mode);
        btn.disabled = locked || over || !legal(btn.dataset.mode, 1);
      });
      takeBtns.forEach(function (btn) {
        btn.disabled = locked || over || !legal(mode, Number(btn.dataset.take));
      });
    }
    /* Koin teratas yang diambil naik dan membesar mendekati kamera. */
    function animateTake(mv, who, done) {
      var fx = $("coinFx");
      var glow = who === "you" ? "rgba(34,211,238,0.95)" : "rgba(244,114,182,0.95)";
      var sides = mv.mode === "both" ? ["left", "right"] : [mv.mode];
      var jobs = [];
      sides.forEach(function (side) {
        var nodes = document.querySelectorAll('.coin[data-side="' + side + '"]');
        for (var i = 0; i < mv.k; i++) jobs.push(nodes[nodes.length - 1 - i]);
      });
      jobs.forEach(function (node, idx) {
        if (!node) return;
        later(function () {
          var clone = node.cloneNode(true);
          fx.appendChild(clone);
          node.style.visibility = "hidden";
          var inner = clone.querySelector(".coin-inner");
          inner.animate([
            { transform: "translateY(0) scale(1)", opacity: 1, filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.35)) drop-shadow(0 0 6px " + glow + ")" },
            { transform: "translateY(-64px) scale(1.55)", opacity: 1, offset: 0.45, filter: "drop-shadow(0 20px 18px rgba(0,0,0,0.55)) drop-shadow(0 0 16px " + glow + ")" },
            { transform: "translateY(-110px) scale(2.2)", opacity: 0, filter: "drop-shadow(0 36px 30px rgba(0,0,0,0.7)) drop-shadow(0 0 22px " + glow + ")" }
          ], { duration: 720, easing: "cubic-bezier(.22,.8,.36,1)", fill: "forwards" });
        }, idx * 110);
      });
      later(function () { render(); done(); }, jobs.length * 110 + 760);
    }
    function describe(mv, who) {
      var name = who === "you" ? "Anda" : "Bot";
      var where = mv.mode === "both" ? "dari kedua tumpukan"
        : mv.mode === "left" ? "dari tumpukan kiri" : "dari tumpukan kanan";
      return name + " mengambil " + mv.k + " koin " + where + ".";
    }
    function applyMove(mv, who, after) {
      a = mv.na; b = mv.nb;
      animateTake(mv, who, function () {
        if (a === 0 && b === 0) {
          over = true; render();
          showResult(who === "you",
            who === "you" ? "Anda mengambil koin terakhir."
                          : "Bot mengambil koin terakhir.");
          return;
        }
        after();
      });
    }
    modeBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (locked || over) return;
        mode = btn.dataset.mode;
        render();
      });
    });
    takeBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var k = Number(btn.dataset.take);
        if (locked || over || !legal(mode, k)) return;
        locked = true;
        var mv = { mode: mode, k: k,
          na: mode === "right" ? a : a - k,
          nb: mode === "left" ? b : b - k };
        setStatus(describe(mv, "you"));
        render();
        /* render() menggambar ulang tumpukan dengan jumlah lama sebelum
           animasi: kembalikan jumlah lama sesaat untuk animasi. */
        applyMove(mv, "you", function () {
          botTurn(function () {
            var bm = coinBotMove(a, b);
            setStatus(describe(bm, "bot"));
            applyMove(bm, "bot", function () {
              if (!legal(mode, 1)) mode = legal("both", 1) ? "both" : (a > 0 ? "left" : "right");
              locked = false; render();
              setStatus("Giliran Anda. Tumpukan kiri " + a + ", kanan " + b + ".");
            });
          });
        });
      });
    });
    render();
    setStatus("Giliran Anda. Pilih Kiri, Keduanya, atau Kanan, lalu jumlah koin yang diambil.");
  }

  /* ================= Give Me Thousand ================= */
  function startThousand() {
    var v = 1, over = false, locked = false;
    var btns = "";
    for (var m = 2; m <= 9; m++) {
      btns += '<button class="portal-btn move thousand-btn" data-m="' + m + '" type="button">×' + m + "</button>";
    }
    gameRoot.innerHTML = shellHTML(
      '<div class="thousand-board">' +
        '<div class="thousand-number" id="thousandNumber">1</div>' +
        '<div class="progress-track"><div class="progress-fill thousand-fill" id="thousandFill"></div></div>' +
        '<div class="progress-labels"><span>1</span><span>target 1.000</span><span>1.000</span></div>' +
        '<div class="thousand-history" id="thousandHistory" aria-label="Riwayat perkalian"></div>' +
      "</div>" +
      '<div class="game-controls thousand-controls">' + btns + "</div>"
    );
    var buttons = Array.prototype.slice.call(document.querySelectorAll(".thousand-btn"));
    function fmt(x) { return x.toLocaleString("id-ID"); }
    function render() {
      $("thousandNumber").textContent = fmt(v);
      var pct = Math.min(100, Math.log10(Math.max(1, v)) / 3 * 100);
      $("thousandFill").style.width = pct + "%";
      buttons.forEach(function (b) { b.disabled = locked || over; });
    }
    function multiply(m, who, after) {
      var before = v;
      v = v * m;
      var num = $("thousandNumber");
      num.className = "thousand-number " + who;
      render();
      num.animate([
        { transform: "scale(1)" },
        { transform: "scale(1.38)", offset: 0.4 },
        { transform: "scale(1)" }
      ], { duration: 520, easing: "cubic-bezier(.22,.8,.36,1)" });
      var chip = document.createElement("span");
      chip.className = "history-chip " + who;
      chip.textContent = fmt(before) + " ×" + m + " = " + fmt(v) + (who === "you" ? " (Anda)" : " (Bot)");
      $("thousandHistory").appendChild(chip);
      later(function () {
        if (v >= 1000) {
          over = true; render();
          showResult(who === "you",
            who === "you" ? "Anda mencapai " + fmt(v) + ", melewati 1.000."
                          : "Bot mencapai " + fmt(v) + ", melewati 1.000.");
          return;
        }
        after();
      }, 560);
    }
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        if (locked || over) return;
        locked = true; render();
        setStatus("Anda mengalikan dengan " + b.dataset.m + ".");
        multiply(Number(b.dataset.m), "you", function () {
          botTurn(function () {
            var m = thousandBotMove(v);
            setStatus("Bot mengalikan dengan " + m + ".");
            multiply(m, "bot", function () {
              locked = false; render();
              setStatus("Giliran Anda. Angka sekarang " + fmt(v) + ".");
            });
          });
        });
      });
    });
    render();
    setStatus("Giliran Anda. Angka dimulai dari 1; capai atau lewati 1.000 untuk menang.");
  }

  var STARTERS = {
    "reach-20": startReach,
    "last-bread-loser": startBread,
    "last-coin-is-mine": startCoin,
    "give-me-thousand": startThousand
  };
  function startNumberGame(slug) {
    clearTimers();
    currentSlug = slug;
    document.body.dataset.theme = slug;
    gameTitle.textContent = GAMES[slug].title;
    STARTERS[slug]();
  }
  $("gameHelpBtn").addEventListener("click", function () {
    if (currentSlug) openRules(currentSlug, null);
  });

  /* ================= router URL bersih ================= */
  var views = { home: $("view-home"), chasm: $("view-chasm"), game: $("view-game") };
  var currentRoute = null;

  function showView(name) {
    Object.keys(views).forEach(function (k) {
      views[k].classList.toggle("hidden", k !== name);
    });
    document.body.classList.toggle("portal-mode", name !== "chasm");
    document.body.classList.toggle("chasm-mode", name === "chasm");
    if (name === "home") document.body.dataset.theme = "home";
    if (name === "chasm") document.body.dataset.theme = "chasm-fall";
  }

  function route() {
    var path = window.location.pathname.replace(/\/+$/, "") || "/";
    var slug = path.slice(1);
    if (currentRoute === "chasm-fall" && slug !== "chasm-fall") pauseChasmIfRunning();
    setTimeout(syncChasmActive, 0);
    if (slug !== currentSlug) clearTimers();
    currentRoute = slug || "home";

    if (path === "/") {
      document.title = "Bibilabu Marubulu — Portal Game";
      currentSlug = null;
      showView("home");
      window.scrollTo(0, 0);
      return;
    }
    if (slug === "chasm-fall") {
      document.title = "Endless Chasm Fall — Bibilabu Marubulu";
      currentSlug = null;
      showView("chasm");
      gateRules("chasm-fall", loadChasm);
      return;
    }
    if (STARTERS[slug]) {
      document.title = GAMES[slug].title + " — Bibilabu Marubulu";
      showView("game");
      window.scrollTo(0, 0);
      gateRules(slug, function () { startNumberGame(slug); });
      /* Board tetap terlihat di belakang pop-up rules pada kunjungan
         pertama, tetapi permainan baru dimulai setelah Mulai Bermain. */
      if (!rulesSeen(storage, slug) && currentSlug !== slug) {
        currentSlug = slug;
        document.body.dataset.theme = slug;
        gameTitle.textContent = GAMES[slug].title;
        STARTERS[slug]();
        document.querySelectorAll("#gameRoot button").forEach(function (b) { b.disabled = true; });
      }
      return;
    }
    /* Route tidak dikenal: kembali ke beranda. */
    history.replaceState(null, "", "/");
    currentRoute = "home";
    document.title = "Bibilabu Marubulu — Portal Game";
    showView("home");
  }

  document.addEventListener("click", function (e) {
    var link = e.target.closest ? e.target.closest("a[data-route]") : null;
    if (!link) return;
    var href = link.getAttribute("href");
    if (!href || href.charAt(0) !== "/") return;
    e.preventDefault();
    if (window.location.pathname !== href) history.pushState(null, "", href);
    route();
  });
  window.addEventListener("popstate", route);
  route();
})();
