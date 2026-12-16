  document.querySelectorAll('[data-asset]').forEach(function (el) { el.src = window.ECF_ASSETS[el.dataset.asset]; });
  var ambientEl = document.querySelector('.ambient');
  if (ambientEl) ambientEl.style.backgroundImage = 'url("' + window.ECF_ASSETS.background + '")';

(function () {
  "use strict";
  /* ================= constants (master bible) ================= */
  var W = 576, H = 1024;
  var CHAR_W = 64, CHAR_H = 114, GAP_W = 192, ROW_GAP = 342, ROW_H = 57;
  var ANCHOR_Y = H * 0.30;                 // Naria normal position: 30% from top
  var INITIAL_SPEED = 228, MAX_SPEED = 684, GRAVITY = 76;
  var PARACHUTE_SPEED = 114, PARACHUTE_TIME = 5;
  var H_SPEED = 384, DEADZONE = 0.10;
  var JUMP_RISE = 114, JUMP_TIME = 0.5, JUMP_COOLDOWN = 1;
  var DOUBLE_MIN = 0.25, DOUBLE_MAX = 1;
  var DASH_DIST = 128, DASH_TIME = 0.25, DASH_COOLDOWN = 7, DASH_MAX = 3;
  var PROJ_SPEED = 1800, PROJ_AOE = 192;
  var IMMUNITY_TIME = 0.5, REACTION = 0.35;
  var DIFF_SHIFT = [0, 128, 192, 256, 320, 384];
  var DIFF_MULT = [0, 1.0, 1.2, 1.4, 1.6, 1.8];
  var PERM_QUEUE = ["dash", "dash", "double", "dash"];
  var ENHANCE_LABEL = {
    dash: "Dash", double: "Double Jump", shield: "Shield",
    parachute: "Parachute", projectile: "Projectile", shrink: "Shrink"
  };
  var ENHANCE_ICON = { dash: "➤", double: "⇈", shield: "🛡", parachute: "☂", projectile: "✦", shrink: "⇲" };

  /* ================= DOM ================= */
  function $(id) { return document.getElementById(id); }
  var frame = $("frame"), canvas = $("game"), ctx = canvas.getContext("2d");
  ctx.setTransform(2, 0, 0, 2, 0, 0); // canvas backing store is 1152x2048
  var hud = $("hud"), hudDiff = $("hudDiff"), hudScore = $("hudScore"), buffRow = $("buffRow");
  var controlsEl = $("controls"), dashBtn = $("dashBtn"), fireBtn = $("fireBtn");
  var dashGlyph = $("dashGlyph"), dashKnob = $("dashKnob"), dashBadge = $("dashBadge"), fireBadge = $("fireBadge");
  var cdProg = $("cdProg"), cdCount = $("cdCount");
  var analogEl = $("analog"), analogTrack = $("analogTrack"), analogKnob = $("analogKnob"), analogValueEl = $("analogValue");
  var analogHint = $("analogHint"), floatingJump = $("floatingJump"), jumpHint = $("jumpHint");
  var toastEl = $("toast"), countdownEl = $("countdown"), countdownNum = $("countdownNum"), countdownSub = $("countdownSub");
  var CD_CIRC = 2 * Math.PI * 46;
  cdProg.style.strokeDasharray = CD_CIRC; cdProg.style.strokeDashoffset = CD_CIRC;

  var imgBg = new Image(); imgBg.src = window.ECF_ASSETS.background;
  /* Naria sprite sheet 6x4, uniform cells 272x464, chroma-green removed.
     Row 0: walk 4 poses | Row 2: jump 6 | Row 3: dash 2 + hurt 4.
     (Row 1 was the old fall loop, superseded by the fall sheet below.)
     Walk/hurt feet share one baseline; jump/dash share one mass centre. */
  var imgSprite = new Image(); imgSprite.src = window.ECF_ASSETS.sprite;
  var FRAME_W = 272, FRAME_H = 464;
  var PLAYER_DRAW_W = 83, PLAYER_DRAW_H = PLAYER_DRAW_W * FRAME_H / FRAME_W; // visible body ~= 64x114
  var animTime = 0; // advances except while paused / resume-countdown / game over
  function drawFrame(row, col, x, y, w, h, mirror, alpha) {
    if (!imgSprite.complete || !imgSprite.naturalWidth) return;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    if (mirror) ctx.scale(-1, 1);
    ctx.drawImage(imgSprite, col * FRAME_W, row * FRAME_H, FRAME_W, FRAME_H, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
  /* Fall sheet: 7 poses in uniform 440x540 cells, chroma-green removed with
     despill, every frame scaled/anchored on the waist (210,270 in-cell) so
     the body never jumps size or position between poses.
     Poses 1-3: fall transition (hair/skirt lift), played once at 6 fps.
     Poses 4-7: fall loop, hair/skirt sway left-centre-right-centre,
     8 slots at 16 fps (each pose held 2 slots). */
  var imgFall = new Image(); imgFall.src = window.ECF_ASSETS.fall;
  var FALL_FRAME_W = 440, FALL_FRAME_H = 540;
  var FALL_ANCHOR_X = 210, FALL_ANCHOR_Y = 270; // waist anchor inside a cell
  var FALL_DRAW_W = 110, FALL_DRAW_H = 135;     // visible body ~= 64x114; row gap 342 = 3x body height
  function drawFallFrame(index, x, y, scale, alpha) {
    if (!imgFall.complete || !imgFall.naturalWidth) return;
    var w = FALL_DRAW_W * scale, h = FALL_DRAW_H * scale;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = alpha;
    ctx.drawImage(imgFall, index * FALL_FRAME_W, 0, FALL_FRAME_W, FALL_FRAME_H,
      x - FALL_ANCHOR_X / FALL_FRAME_W * w, y - FALL_ANCHOR_Y / FALL_FRAME_H * h, w, h);
    ctx.restore();
  }
  // fall animation state: "transition" (poses 1-3 once) then "loop" (4-7)
  var fallPhase = "loop", fallTime = 0;
  function startFallTransition() { fallPhase = "transition"; fallTime = 0; }
  function startFallLoop() { fallPhase = "loop"; fallTime = 0; }
  function advanceFallAnimation(dt) {
    fallTime += dt;
    if (fallPhase === "transition" && fallTime >= 0.5) {
      fallPhase = "loop"; fallTime -= 0.5; // 3 poses at 6 fps = 0.5s, then loop
    }
  }
  function fallPoseIndex() {
    if (fallPhase === "transition") return Math.min(2, Math.floor(fallTime * 6));
    return 3 + (Math.floor(fallTime * 8) % 4); // 8 slots, 16 fps, 0.5s cycle
  }
  // pose selectors honouring the locked slot timings
  function walkPose(t) { return Math.floor(t * 4) % 4; }        // 4 poses, 8 slots, 8 fps, 1s cycle
  function jumpPose(phase) { return Math.min(5, Math.floor(phase / 0.5 * 6)); } // 6 poses, 6 slots, 0.5s
  function dashPose(elapsed) { return Math.min(1, Math.floor(elapsed * 8)); }   // 2 poses, 4 slots, 0.25s
  function hurtPose(t) { return Math.min(3, Math.floor(t * 4)); }               // 4 poses, 4 slots, 1s
  var imgLedge = new Image(); imgLedge.src = window.ECF_ASSETS.ledge;
  var imgShield = new Image(); imgShield.src = window.ECF_ASSETS.shield;
  /* Remaining sprites (mid-purple family, chroma-green removed):
     - crystal-obstacle: long left spike, black-rock base at the wall,
       tip pointing right; right segments mirror it, short segments crop
       the base off at the wall so the tip always ends at the gap edge.
       Spike axis sits at 0.496 of the trimmed sprite height.
     - anomaly-crystal: stalagmite pair rotated tip-toward-player.
     - field-stages: intro ground, 5 uniform 470x640 cells (intact,
       small crack, spreading crack, split, broken with falling debris);
       flat grass surface at y=58 in-cell, thick sides, concave underside
       very thin in the middle. */
  var imgObstacle = new Image(); imgObstacle.src = window.ECF_ASSETS.obstacle;
  var OBSTACLE_AXIS = 0.496;
  var imgAnomaly = new Image(); imgAnomaly.src = window.ECF_ASSETS.anomaly;
  var imgField = new Image(); imgField.src = window.ECF_ASSETS.field;
  var FIELD_CELL_W = 470, FIELD_CELL_H = 640, FIELD_SURFACE_Y = 58;

  /* ================= storage ================= */
  var store = {
    get: function (key, fallback) {
      try { var v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
      catch (e) { return fallback; }
    },
    set: function (key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} },
    remove: function (key) { try { localStorage.removeItem(key); } catch (e) {} }
  };
  var history = store.get("ecf_history_v1", []);
  if (!Array.isArray(history)) history = [];
  var bestScore = Math.max(store.get("ecf_best_v1", 0) || 0,
    history.reduce(function (m, r) { return Math.max(m, r.score || 0); }, 0));
  var seenIntro = !!store.get("ecf_seen_intro_v1", false);
  var hintsOn = store.get("ecf_hints_v1", true) !== false;

  /* ================= state ================= */
  var state = "title"; // title | intro | countdown | playing | paused | resume | hit | gameover
  var stateBeforePause = "playing";
  var countdownLeft = 0, resumeLeft = 0, introTime = 0, hitTime = 0;
  var lastDirection = 1;
  var keys = {};
  var toastTimer = null;
  var run = null;

  function freshStats() {
    return {
      duration: 0, maxDifficulty: 1, shieldUsed: 0, shots: 0, crystalsDestroyed: 0,
      jumps: 0, doubleJumps: 0, dashes: 0,
      gained: { dash: 0, double: 0, shield: 0, parachute: 0, projectile: 0, shrink: 0 }
    };
  }
  function resetRun() {
    run = {
      x: W / 2, y: ANCHOR_Y, vy: 0, airborne: false, jumpPhase: 0,
      fallSpeed: INITIAL_SPEED, distance: 0, time: 0,
      score: 0, obstacles: 0, difficulty: 1,
      rows: [], enhances: [], projectiles: [], debris: [], particles: [], floaters: [],
      nextRowIndex: 1, lastGapCenter: W / 2,
      shield: 0, ammo: 0, fireUnlocked: false,
      dashMax: 0, dashCharges: 0, dashRecharge: 0, // seconds left, 0 = not recharging
      doubleUnlocked: false, permIndex: 0,
      parachuteLeft: 0, shrinkLeft: 0, shrinkScale: 1, wallInset: 0, cameraZoom: 1, zoomFlash: 0,
      immunity: 0, atWall: 0,
      jumpCooldownEnd: 0, firstJumpAt: -99, doubleUsed: true,
      dashing: 0, dashDir: 1, dashTrail: [], trailTimer: 0,
      saved: false, isNewRecord: false, cause: "",
      stats: freshStats()
    };
    startFallLoop(); // title/idle fall; start paths trigger the transition
    // no obstacles during the falling countdown: the first row only
    // appears once the countdown finishes (see update countdown branch)
    for (var i = 0; i < 26; i++) run.particles.push(newParticle(true));
    updateHUD(true); updateButtons(); updateBuffs();
  }
  function newParticle(anywhere) {
    return {
      x: Math.random() * W, y: anywhere ? Math.random() * H : H + 12,
      r: 2 + Math.random() * 4, petal: Math.random() < 0.45,
      drift: (Math.random() - 0.5) * 26, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 2.4
    };
  }

  /* ================= difficulty / score ================= */
  function calcDifficulty() {
    var d = 1;
    if (run.dashMax > 0) d += 1;
    if (run.doubleUnlocked) d += 1;
    if (run.shield > 0) d += 1;
    if (run.ammo > 0) d += 1;
    return Math.min(5, d);
  }
  function rowPoints() {
    var raw = 100 * DIFF_MULT[run.difficulty] * (run.fallSpeed / INITIAL_SPEED);
    return Math.round(raw / 10) * 10;
  }

  /* ================= procedural rows ================= */
  function reachableShift() {
    var t = ROW_GAP / Math.max(run.fallSpeed, 1) - REACTION;
    return Math.max(0, H_SPEED * t);
  }
  function spawnRow(y) {
    var idx = run.nextRowIndex++;
    var diff = calcDifficulty();
    var prev = run.lastGapCenter;
    var minC = GAP_W / 2, maxC = W - GAP_W / 2;
    var center;
    if (idx === 1) {
      center = minC + Math.random() * (maxC - minC); // first gap fully random
    } else {
      var reach = reachableShift();
      var impossible = (run.shield > 0 || run.ammo > 0) && Math.random() < 0.20 && reach + 40 <= (maxC - minC);
      var cap = DIFF_SHIFT[diff];
      if (diff <= 3 && !impossible) cap = Math.min(cap, reach); // normal rows must be humanly passable
      var dir = Math.random() < 0.5 ? -1 : 1;
      var room = dir < 0 ? prev - minC : maxC - prev;
      if (room < 30) { dir = -dir; room = dir < 0 ? prev - minC : maxC - prev; }
      var shift;
      if (impossible) {
        shift = Math.min(room, reach + 70 + Math.random() * 110);
        if (shift <= reach) { // cannot actually be impossible from here; fall back to normal
          shift = Math.min(room, Math.random() * Math.min(cap, room));
        }
      } else {
        shift = Math.min(room, Math.random() * Math.min(cap, room));
      }
      center = Math.max(minC, Math.min(maxC, prev + dir * shift));
    }
    run.lastGapCenter = center;
    var gapX = center - GAP_W / 2, gapR = center + GAP_W / 2;
    var row = {
      index: idx, y: y, gapX: gapX, gapR: gapR, scored: false,
      segments: [], anomalies: []
    };
    if (gapX > 2) row.segments.push({ x1: 0, x2: gapX, side: "left" });
    if (gapR < W - 2) row.segments.push({ x1: gapR, x2: W, side: "right" });
    // Anomaly Crystal: separate 35% roll per stack type at >= 2
    var rolls = 0;
    if (run.ammo >= 2 && Math.random() < 0.35) rolls++;
    if (run.shield >= 2 && Math.random() < 0.35) rolls++;
    // enhance between previous row and this one must not be covered
    var nearEnhance = null;
    for (var e = 0; e < run.enhances.length; e++) {
      if (Math.abs(run.enhances[e].y - (y - ROW_GAP / 2)) < 4) nearEnhance = run.enhances[e];
    }
    for (var a = 0; a < rolls; a++) {
      var ax = gapX + Math.random() * (GAP_W - CHAR_W);
      if (nearEnhance && Math.abs(ax + CHAR_W / 2 - nearEnhance.x) < 86) {
        ax = nearEnhance.x < center ? gapR - CHAR_W : gapX; // shift away from enhance
      }
      row.anomalies.push({ x1: ax, x2: ax + CHAR_W });
    }
    mergeAnomalies(row);
    run.rows.push(row);
    // enhance slot every 7 obstacles: temp, temp, perm, repeat
    if (idx % 7 === 0) {
      var slot = (idx / 7) % 3;
      var kind = slot === 0 ? "perm" : "temp";
      var ex = gapX + 44 + Math.random() * (GAP_W - 88);
      run.enhances.push({ x: ex, y: y + ROW_GAP / 2, kind: kind, type: null, rowIndex: idx, bob: Math.random() * 6.28 });
    }
    return row;
  }
  function mergeAnomalies(row) {
    row.anomalies.sort(function (a, b) { return a.x1 - b.x1; });
    var merged = [];
    row.anomalies.forEach(function (an) {
      var last = merged[merged.length - 1];
      if (last && an.x1 <= last.x2) last.x2 = Math.max(last.x2, an.x2);
      else merged.push({ x1: an.x1, x2: an.x2 });
    });
    row.anomalies = merged;
  }
  function chooseEnhanceType(enh) {
    if (enh.kind === "perm" && run.permIndex < PERM_QUEUE.length) return PERM_QUEUE[run.permIndex];
    var pool = ["shield", "projectile"];
    if (run.parachuteLeft <= 0) pool.push("parachute");
    if (run.shrinkLeft <= 0) pool.push("shrink");
    // equal 25% each before exclusions; excluded actives leave the pool
    return pool[Math.floor(Math.random() * pool.length)];
  }
  /* ================= player geometry ================= */
  function hitHalfW() { return CHAR_W * 0.85 * run.shrinkScale / 2; }
  function hitHalfH() { return CHAR_H * 0.85 * run.shrinkScale / 2; }

  /* ================= toast / HUD ================= */
  function toast(text, ms) {
    toastEl.textContent = text;
    toastEl.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, ms || 1500);
  }
  var lastHudDiff = -1, lastHudScore = -1;
  function updateHUD(force) {
    if (force || run.difficulty !== lastHudDiff) {
      hudDiff.textContent = "Lv. " + run.difficulty; lastHudDiff = run.difficulty;
    }
    if (force || run.score !== lastHudScore) {
      hudScore.textContent = run.score.toLocaleString("id-ID"); lastHudScore = run.score;
    }
  }
  function updateBuffs() {
    var html = "";
    if (run.shield > 0) html += '<span class="buff" title="Shield"><img src=" + window.ECF_ASSETS.shield + " alt=""><span class="buff-count">' + run.shield + "</span></span>";
    if (run.ammo > 0) html += '<span class="buff" title="Projectile" style="color:#f0abfc">✦<span class="buff-count">' + run.ammo + "</span></span>";
    if (run.parachuteLeft > 0) html += '<span class="buff" title="Parachute" style="color:#bae6fd">☂<span class="buff-count">' + Math.ceil(run.parachuteLeft) + "</span></span>";
    if (run.shrinkLeft > 0) html += '<span class="buff" title="Shrink" style="color:#a7f3d0">⇲<span class="buff-count">' + Math.ceil(run.shrinkLeft) + "</span></span>";
    if (run.doubleUnlocked) html += '<span class="buff" title="Double Jump" style="color:#fde68a">⇈</span>';
    buffRow.innerHTML = html;
  }
  function updateButtons() {
    var dashLocked = run.dashMax === 0;
    dashBtn.classList.toggle("locked", dashLocked);
    dashBtn.setAttribute("aria-label", dashLocked ? "Dash terkunci, belum dapat enhance"
      : "Dash: tap untuk dash ke arah terakhir, tahan dan geser kiri atau kanan lalu lepas");
    dashBadge.textContent = run.dashCharges;
    dashBadge.classList.toggle("hidden", dashLocked);
    var fireLocked = !run.fireUnlocked;
    fireBtn.classList.toggle("locked", fireLocked);
    fireBtn.setAttribute("aria-label", fireLocked ? "Fire terkunci, belum dapat enhance" : "Fire, ammo " + run.ammo);
    fireBadge.textContent = run.ammo;
    fireBadge.classList.toggle("hidden", fireLocked);
    // dash cooldown ring: recharge progress of the next charge
    if (!dashLocked && run.dashRecharge > 0) {
      dashBtn.classList.add("cooling");
      var progress = 1 - run.dashRecharge / DASH_COOLDOWN;
      cdProg.style.strokeDashoffset = String(CD_CIRC * (1 - progress));
      cdCount.textContent = run.dashCharges > 0 ? "" : run.dashRecharge.toFixed(1);
    } else {
      dashBtn.classList.remove("cooling");
      cdProg.style.strokeDashoffset = "0";
    }
  }
  function refreshBestLine() {
    $("bestLine").textContent = "BEST SCORE: " + bestScore.toLocaleString("id-ID");
  }

  /* ================= actions ================= */
  function cancelParachute() {
    if (run.parachuteLeft > 0) { run.parachuteLeft = 0; updateBuffs(); }
  }
  function doJump() {
    if (state !== "playing") return false;
    var now = run.time;
    var isDouble = false;
    if (run.airborne || now < run.jumpCooldownEnd) {
      // possible Double Jump window: 0.25–1s after the first Jump
      var since = now - run.firstJumpAt;
      if (run.doubleUnlocked && !run.doubleUsed && since >= DOUBLE_MIN && since <= DOUBLE_MAX) {
        isDouble = true;
      } else return false;
    }
    cancelParachute();
    run.vy = -2 * JUMP_RISE / JUMP_TIME; // rises 114px in 0.5s under gravity below
    run.airborne = true; run.jumpPhase = 0;
    run.fallSpeed = INITIAL_SPEED;
    if (isDouble) {
      run.doubleUsed = true; run.stats.doubleJumps++;
      run.jumpCooldownEnd = now + JUMP_COOLDOWN;
      toast("Double Jump ⇈", 800);
    } else {
      run.firstJumpAt = now; run.doubleUsed = false; run.stats.jumps++;
      run.jumpCooldownEnd = now + JUMP_COOLDOWN;
    }
    return true;
  }
  function doDash(dir) {
    if (state !== "playing") return false;
    if (run.dashMax === 0) { toast("Dash terkunci — belum dapat enhance"); return false; }
    if (run.dashCharges <= 0) { toast("Dash recharge… " + run.dashRecharge.toFixed(1) + " dtk"); return false; }
    dir = dir < 0 ? -1 : 1;
    lastDirection = dir;
    cancelParachute();
    run.dashCharges--; run.stats.dashes++;
    run.dashing = DASH_TIME; run.dashDir = dir;
    run.fallSpeed = INITIAL_SPEED;
    if (run.dashCharges < run.dashMax && run.dashRecharge <= 0) run.dashRecharge = DASH_COOLDOWN;
    dashGlyph.style.transform = dir < 0 ? "scaleX(-1)" : "";
    updateButtons();
    return true;
  }
  function doFire() {
    if (state !== "playing") return false;
    if (!run.fireUnlocked) { toast("Fire terkunci — belum dapat enhance"); return false; }
    if (run.ammo <= 0) { toast("Projectile habis — ambil enhance ✦"); return false; }
    cancelParachute();
    run.ammo--; run.stats.shots++;
    run.fallSpeed = INITIAL_SPEED;
    run.projectiles.push({ x: run.x, y: run.y + 58, prevY: run.y + 58 });
    updateButtons(); updateBuffs();
    return true;
  }
  function applyEnhance(type) {
    run.stats.gained[type]++;
    if (type === "dash") {
      run.dashMax = Math.min(DASH_MAX, run.dashMax + 1);
      run.dashCharges = Math.min(run.dashMax, run.dashCharges + 1);
      run.permIndex++;
      toast("Enhance: Dash ➤  (" + run.dashMax + "/" + DASH_MAX + ")", 1900);
    } else if (type === "double") {
      run.doubleUnlocked = true; run.permIndex++;
      toast("Enhance: Double Jump ⇈", 1900);
    } else if (type === "shield") {
      run.shield++; toast("Enhance: Shield 🛡 x" + run.shield, 1700);
    } else if (type === "projectile") {
      run.ammo++; run.fireUnlocked = true;
      toast("Enhance: Projectile ✦ x" + run.ammo, 1700);
    } else if (type === "parachute") {
      run.parachuteLeft = PARACHUTE_TIME; run.fallSpeed = PARACHUTE_SPEED;
      toast("Enhance: Parachute ☂ 5 dtk", 1700);
    } else if (type === "shrink") {
      run.shrinkLeft = 10; // 8s small + 2s infinite-zoom camera dive
      toast("Enhance: Shrink ⇲", 1700);
    }
    updateButtons(); updateBuffs();
  }

  /* ================= collision ================= */
  function destroySegment(row, seg) {
    var i = row.segments.indexOf(seg);
    if (i >= 0) row.segments.splice(i, 1);
    run.debris.push({ x1: seg.x1, x2: seg.x2, y: row.y, vy: 60, side: seg.side, rot: 0 });
    run.stats.crystalsDestroyed++;
  }
  function destroyAnomaly(row, an) {
    var i = row.anomalies.indexOf(an);
    if (i >= 0) row.anomalies.splice(i, 1);
    run.debris.push({ x1: an.x1, x2: an.x2, y: row.y, vy: 60, side: "anomaly", rot: 0 });
    run.stats.crystalsDestroyed++;
  }
  function shieldBreak(what) {
    // returns true if the hit was absorbed
    if (run.immunity > 0) return true;
    if (run.shield > 0) {
      run.shield--; run.stats.shieldUsed++;
      run.immunity = IMMUNITY_TIME;
      run.fallSpeed = INITIAL_SPEED;
      toast("Shield break! 🛡 sisa " + run.shield, 1300);
      updateBuffs();
      return true;
    }
    gameOver(what);
    return false;
  }
  function checkCollisions() {
    if (state !== "playing") return;
    var hw = hitHalfW(), hh = hitHalfH();
    var left = run.x - hw, right = run.x + hw, top = run.y - hh, bottom = run.y + hh;
    // walls
    var wallL = run.wallInset, wallR = W - run.wallInset;
    run.atWall = 0;
    if (left <= wallL) run.atWall = -1;
    else if (right >= wallR) run.atWall = 1;
    if (run.atWall !== 0) {
      run.x = run.atWall < 0 ? wallL + hw : wallR - hw;
      if (run.immunity <= 0) {
        if (!shieldBreak("Menabrak dinding jurang")) return;
      }
    }
    // crystal rows
    for (var r = 0; r < run.rows.length; r++) {
      var row = run.rows[r];
      if (bottom < row.y - ROW_H / 2 || top > row.y + ROW_H / 2) continue;
      var s, seg;
      for (s = row.segments.length - 1; s >= 0; s--) {
        seg = row.segments[s];
        if (right > seg.x1 && left < seg.x2) {
          var wasImmune = run.immunity > 0;
          if (!shieldBreak("Menabrak kristal")) return;
          destroySegment(row, seg);
          if (!wasImmune) { /* fall speed already reset by shield break */ }
        }
      }
      for (s = row.anomalies.length - 1; s >= 0; s--) {
        var an = row.anomalies[s];
        if (right > an.x1 && left < an.x2) {
          if (!shieldBreak("Menabrak Anomaly Crystal")) return;
          destroyAnomaly(row, an);
        }
      }
    }
  }
  function checkEnhancePickup() {
    var hw = hitHalfW() + 34, hh = hitHalfH() + 34;
    for (var i = run.enhances.length - 1; i >= 0; i--) {
      var enh = run.enhances[i];
      if (!enh.type) continue;
      if (Math.abs(enh.x - run.x) < hw && Math.abs(enh.y - run.y) < hh) {
        run.enhances.splice(i, 1);
        applyEnhance(enh.type);
      }
    }
  }
  function updateProjectiles(dt, envSpeed) {
    for (var i = run.projectiles.length - 1; i >= 0; i--) {
      var p = run.projectiles[i];
      p.prevY = p.y;
      p.y += PROJ_SPEED * dt;
      var consumed = false;
      for (var r = 0; r < run.rows.length && !consumed; r++) {
        var row = run.rows[r];
        if (p.prevY < row.y - ROW_H / 2 && p.y >= row.y - ROW_H / 2) {
          var aoe1 = p.x - PROJ_AOE / 2, aoe2 = p.x + PROJ_AOE / 2;
          var hit = false, s;
          for (s = 0; s < row.segments.length; s++) {
            if (p.x > row.segments[s].x1 && p.x < row.segments[s].x2) hit = true;
          }
          for (s = 0; s < row.anomalies.length; s++) {
            if (p.x > row.anomalies[s].x1 && p.x < row.anomalies[s].x2) hit = true;
          }
          if (hit) {
            consumed = true;
            carveRow(row, aoe1, aoe2);
            burst(p.x, row.y, "#e879f9", 22);
          }
        }
      }
      if (consumed || p.y > H + 70) run.projectiles.splice(i, 1);
    }
  }
  function carveRow(row, aoe1, aoe2) {
    var destroyed = false;
    var nextSegs = [];
    row.segments.forEach(function (seg) {
      if (aoe2 <= seg.x1 || aoe1 >= seg.x2) { nextSegs.push(seg); return; }
      destroyed = true;
      var leftPart = { x1: seg.x1, x2: Math.min(seg.x2, aoe1), side: seg.side };
      var rightPart = { x1: Math.max(seg.x1, aoe2), x2: seg.x2, side: seg.side };
      // only the part still connected to its wall stays dangerous;
      // the disconnected tip falls away as harmless debris
      if (seg.side === "left") {
        if (leftPart.x2 - leftPart.x1 > 4) nextSegs.push(leftPart);
        if (rightPart.x2 - rightPart.x1 > 4)
          run.debris.push({ x1: rightPart.x1, x2: rightPart.x2, y: row.y, vy: 40, side: "left", rot: 0 });
      } else {
        if (rightPart.x2 - rightPart.x1 > 4) nextSegs.push(rightPart);
        if (leftPart.x2 - leftPart.x1 > 4)
          run.debris.push({ x1: leftPart.x1, x2: leftPart.x2, y: row.y, vy: 40, side: "right", rot: 0 });
      }
    });
    row.segments = nextSegs;
    var nextAn = [];
    row.anomalies.forEach(function (an) {
      if (aoe2 <= an.x1 || aoe1 >= an.x2) { nextAn.push(an); return; }
      destroyed = true;
      if (aoe1 - an.x1 > 4) nextAn.push({ x1: an.x1, x2: aoe1 });
      if (an.x2 - aoe2 > 4) nextAn.push({ x1: aoe2, x2: an.x2 });
    });
    row.anomalies = nextAn;
    if (destroyed) run.stats.crystalsDestroyed++;
  }
  function burst(x, y, color, n) {
    for (var i = 0; i < n; i++) {
      run.particles.push({
        x: x, y: y, r: 2 + Math.random() * 3.5, petal: false, burst: true, color: color,
        vx: (Math.random() - 0.5) * 340, vy: (Math.random() - 0.5) * 340,
        life: 0.45 + Math.random() * 0.35, rot: 0, vr: 0, drift: 0
      });
    }
  }

  /* ================= update ================= */
  function horizontalVelocity() {
    var v = analogVelocity;
    if (keys["a"] || keys["arrowleft"]) v = -H_SPEED;
    if (keys["d"] || keys["arrowright"]) v = H_SPEED;
    if (v !== 0) lastDirection = v < 0 ? -1 : 1;
    return v;
  }
  function update(dt) {
    if (state === "countdown") {
      // Naria keeps falling through the whole countdown: background and
      // chasm walls scroll, speed stays at initial (gravity starts after),
      // she can move left/right but cannot Jump yet, and no obstacle exists.
      countdownLeft -= dt;
      advanceFallAnimation(dt); // transition plays out, then the loop
      run.fallSpeed = INITIAL_SPEED;
      run.x += horizontalVelocity() * dt;
      clampToWallsSoft();
      run.distance += INITIAL_SPEED * dt;
      countdownNum.textContent = String(Math.max(1, Math.ceil(countdownLeft)));
      if (countdownLeft <= 0) {
        state = "playing";
        countdownEl.classList.add("hidden");
        spawnRow(840); spawnRow(840 + ROW_GAP); spawnRow(840 + ROW_GAP * 2);
        run.rows.forEach(function (row) { row.fade = 0; }); // crystals surface from the depth
        toast("JATUH! ✦", 900);
      }
      updateParticles(dt, INITIAL_SPEED);
      return;
    }
    if (state !== "playing") {
      if (state === "title") { run.distance += 40 * dt; advanceFallAnimation(dt); }
      updateParticles(dt, state === "title" ? 46 : 0);
      return;
    }

    run.time += dt; run.stats.duration += dt;
    run.difficulty = calcDifficulty();
    run.stats.maxDifficulty = Math.max(run.stats.maxDifficulty, run.difficulty);

    // timers
    if (run.immunity > 0) {
      run.immunity -= dt;
      if (run.immunity <= 0) {
        run.immunity = 0;
        // still pressed against the wall when immunity ends: next wall hit lands
        if (run.atWall !== 0) { if (!shieldBreak("Menabrak dinding jurang")) return; }
      }
    }
    if (run.dashRecharge > 0) {
      run.dashRecharge -= dt;
      if (run.dashRecharge <= 0) {
        run.dashCharges = Math.min(run.dashMax, run.dashCharges + 1);
        run.dashRecharge = run.dashCharges < run.dashMax ? DASH_COOLDOWN : 0; // one by one
        if (run.dashCharges === 1) toast("Dash siap ➤", 900);
      }
      updateButtons();
    }
    if (run.parachuteLeft > 0) {
      run.parachuteLeft -= dt;
      if (run.parachuteLeft <= 0) { run.parachuteLeft = 0; run.fallSpeed = PARACHUTE_SPEED; }
      updateBuffs();
    }
    if (run.zoomFlash > 0) run.zoomFlash = Math.max(0, run.zoomFlash - dt);
    if (run.shrinkLeft > 0) {
      run.shrinkLeft -= dt;
      if (run.shrinkLeft > 2) {
        run.shrinkScale = 0.6; run.wallInset = 0; run.cameraZoom = 1;
      } else if (run.shrinkLeft > 0) {
        // Infinite-zoom transition: the camera dives in following Naria.
        // She stays at 60% in world space, so zooming to 1/0.6 brings her
        // back to normal screen size while the chasm opens up around her.
        var zp = 1 - run.shrinkLeft / 2;
        var ze = zp * zp * (3 - 2 * zp);
        run.shrinkScale = 0.6; run.wallInset = 0;
        run.cameraZoom = 1 + (1 / 0.6 - 1) * ze;
      } else {
        // Entered the smaller layer: renormalize world coordinates around
        // Naria by 0.6 and reset the camera. Screen positions stay put;
        // gameplay ratios are normal again in the new layer.
        var cx = run.x, cy = run.y, k = 0.6;
        run.rows.forEach(function (row) {
          row.y = cy + (row.y - cy) * k;
          row.gapX = cx + (row.gapX - cx) * k;
          row.gapR = cx + (row.gapR - cx) * k;
          row.segments.forEach(function (seg) {
            seg.x1 = cx + (seg.x1 - cx) * k;
            seg.x2 = cx + (seg.x2 - cx) * k;
          });
          row.anomalies.forEach(function (an) {
            an.x1 = cx + (an.x1 - cx) * k;
            an.x2 = cx + (an.x2 - cx) * k;
          });
        });
        run.enhances.forEach(function (enh) {
          enh.x = cx + (enh.x - cx) * k;
          enh.y = cy + (enh.y - cy) * k;
        });
        run.projectiles.forEach(function (pr) {
          pr.x = cx + (pr.x - cx) * k;
          pr.y = cy + (pr.y - cy) * k;
        });
        run.debris.forEach(function (d) {
          d.x1 = cx + (d.x1 - cx) * k;
          d.x2 = cx + (d.x2 - cx) * k;
          d.y = cy + (d.y - cy) * k;
        });
        run.floaters.forEach(function (f) {
          f.x = cx + (f.x - cx) * k;
          f.y = cy + (f.y - cy) * k;
        });
        run.shrinkLeft = 0; run.shrinkScale = 1; run.wallInset = 0;
        run.cameraZoom = 1; run.zoomFlash = 0.18;
      }
      updateBuffs();
    }

    // vertical physics
    var envSpeed;
    if (run.dashing > 0) {
      var dashDt = Math.min(dt, run.dashing); // exactly 128px, no frame overshoot
      run.dashing -= dt;
      if (run.dashing <= 0) { run.dashing = 0; startFallLoop(); } // Dash -> straight to fall loop
      envSpeed = 0; // falling stops during Dash
      run.x += run.dashDir * (DASH_DIST / DASH_TIME) * dashDt;
      run.trailTimer -= dt;
      if (run.trailTimer <= 0) {
        run.trailTimer = 0.028;
        run.dashTrail.push({ x: run.x, y: run.y, dir: run.dashDir,
          pose: dashPose(DASH_TIME - Math.max(0, run.dashing)), life: 0.26, max: 0.26 });
      }
    } else {
      run.x += horizontalVelocity() * dt;
      if (run.parachuteLeft > 0) run.fallSpeed = PARACHUTE_SPEED;
      else if (!run.airborne || run.vy >= 0)
        run.fallSpeed = Math.min(MAX_SPEED, run.fallSpeed + GRAVITY * dt);
      if (run.airborne) {
        var prevJumpPhase = run.jumpPhase;
        run.jumpPhase += dt;
        // Jump poses end at 0.5s and she starts falling again:
        // replay the fall transition before the loop
        if (prevJumpPhase < JUMP_TIME && run.jumpPhase >= JUMP_TIME) startFallTransition();
        run.vy += (2 * JUMP_RISE / (JUMP_TIME * JUMP_TIME)) * dt;
        run.y += run.vy * dt;
        if (run.y >= ANCHOR_Y && run.vy > 0) { run.y = ANCHOR_Y; run.vy = 0; run.airborne = false; }
        // environment pauses, then drifts down while she rises
        envSpeed = run.vy < 0 ? (run.jumpPhase < JUMP_TIME / 2 ? 0 : -114) : run.fallSpeed;
      } else {
        run.y = ANCHOR_Y;
        envSpeed = run.fallSpeed;
      }
    }
    run.distance += envSpeed * dt;
    // fall clock runs only while she is actually falling (not Jump/Dash poses)
    if (run.dashing <= 0 && !(run.airborne && run.jumpPhase < JUMP_TIME))
      advanceFallAnimation(dt);

    // move world up past Naria
    var i;
    for (i = run.rows.length - 1; i >= 0; i--) {
      var row = run.rows[i];
      if (row.fade !== undefined && row.fade < 1) row.fade = Math.min(1, row.fade + dt / 0.35);
      row.y -= envSpeed * dt;
      if (!row.scored && row.y + ROW_H / 2 < run.y - hitHalfH()) {
        row.scored = true; run.obstacles++;
        var pts = rowPoints(); run.score += pts;
        run.floaters.push({ x: run.x, y: run.y - 86, text: "+" + pts, life: 0.9 });
        updateHUD();
      }
      if (row.y < -110) run.rows.splice(i, 1);
    }
    while (run.rows.length < 3) {
      var lastY = run.rows.length ? run.rows[run.rows.length - 1].y : 840;
      spawnRow(lastY + ROW_GAP);
    }
    for (i = run.enhances.length - 1; i >= 0; i--) {
      var enh = run.enhances[i];
      enh.y -= envSpeed * dt;
      if (!enh.type && enh.y < H + 130) enh.type = chooseEnhanceType(enh);
      if (enh.y < -70) run.enhances.splice(i, 1); // missed: temp lost, perm queue does not advance
    }
    for (i = run.debris.length - 1; i >= 0; i--) {
      var d = run.debris[i];
      d.vy += 520 * dt; d.y += (d.vy - envSpeed) * dt; d.rot += dt * 0.7;
      if (d.y > H + 140 || d.y < -220) run.debris.splice(i, 1);
    }
    for (i = run.floaters.length - 1; i >= 0; i--) {
      run.floaters[i].y -= 54 * dt; run.floaters[i].life -= dt;
      if (run.floaters[i].life <= 0) run.floaters.splice(i, 1);
    }
    updateProjectiles(dt, envSpeed);
    updateParticles(dt, envSpeed);
    checkEnhancePickup();
    checkCollisions();
    updateHUD();
  }
  function clampToWallsSoft() {
    var hw = hitHalfW();
    run.x = Math.max(run.wallInset + hw, Math.min(W - run.wallInset - hw, run.x));
  }
  function updateParticles(dt, envSpeed) {
    if (!run) return;
    for (var i = run.particles.length - 1; i >= 0; i--) {
      var p = run.particles[i];
      if (p.burst) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; p.life -= dt;
        if (p.life <= 0) run.particles.splice(i, 1);
      } else {
        p.y -= (envSpeed * 0.82 + 18) * dt;
        p.x += p.drift * dt; p.rot += p.vr * dt;
        if (p.y < -16) { run.particles[i] = newParticle(false); }
        if (p.x < -16) p.x = W + 12; if (p.x > W + 16) p.x = -12;
      }
    }
  }
  /* ================= drawing ================= */
  function drawBackground() {
    var bw = W, bh = H, bx = 0;
    var off = run ? ((run.distance * 0.32) % bh) : 0;
    ctx.fillStyle = "#0b0718"; ctx.fillRect(0, 0, W, H);
    if (imgBg.complete && imgBg.naturalWidth) {
      ctx.save();
      ctx.filter = "brightness(.68) saturate(.95)";
      ctx.drawImage(imgBg, bx, off - bh, bw, bh);
      ctx.drawImage(imgBg, bx, off, bw, bh);
      ctx.restore();
    }
    var shade = ctx.createLinearGradient(0, 0, 0, H);
    shade.addColorStop(0, "rgba(5,2,16,.55)");
    shade.addColorStop(0.2, "rgba(5,2,16,0)");
    shade.addColorStop(0.62, "rgba(5,2,16,0)");
    shade.addColorStop(1, "rgba(5,2,16,.72)");
    ctx.fillStyle = shade; ctx.fillRect(0, 0, W, H);
    // No side wall lines: Shrink ends with an infinite-zoom camera dive
    // following Naria, not walls pressing in from the sides.
  }
  function drawSegment(seg, y, alpha) {
    var w = seg.x2 - seg.x1;
    if (w <= 2) return;
    ctx.save();
    ctx.globalAlpha = alpha === undefined ? 0.98 : alpha;
    ctx.shadowColor = "rgba(216,180,254,.55)"; ctx.shadowBlur = 14;
    if (imgObstacle.complete && imgObstacle.naturalWidth) {
      // Fixed sprite scale: the spike keeps its thickness and its tip
      // always ends at the gap edge; a shorter segment simply crops
      // more of the base off at the wall. Right side mirrors the left.
      var dh = 140, scale = dh / imgObstacle.naturalHeight; // main spike ~= 57px thick
      var fullW = imgObstacle.naturalWidth * scale;
      var vis = Math.min(fullW, w + 18); // tip reaches 10px past the hitbox edge
      var sx = imgObstacle.naturalWidth - vis / scale, sw = vis / scale;
      var dy = y - OBSTACLE_AXIS * dh;
      if (seg.side === "right") {
        ctx.translate(seg.x1 - 10 + vis, 0); ctx.scale(-1, 1);
        ctx.drawImage(imgObstacle, sx, 0, sw, imgObstacle.naturalHeight, 0, dy, vis, dh);
      } else {
        ctx.drawImage(imgObstacle, sx, 0, sw, imgObstacle.naturalHeight, seg.x2 + 10 - vis, dy, vis, dh);
      }
    } else if (imgLedge.complete && imgLedge.naturalWidth) {
      var h = 118;
      if (seg.side === "right") {
        ctx.translate(seg.x2 + 8, 0); ctx.scale(-1, 1);
        ctx.drawImage(imgLedge, 0, y - h / 2, w + 16, h);
      } else {
        ctx.drawImage(imgLedge, seg.x1 - 8, y - h / 2, w + 16, h);
      }
    } else {
      ctx.fillStyle = "#c4b5fd"; ctx.fillRect(seg.x1, y - ROW_H / 2, w, ROW_H);
    }
    ctx.restore();
  }
  function drawAnomaly(an, y, alpha) {
    var cx = (an.x1 + an.x2) / 2, w = an.x2 - an.x1;
    ctx.save();
    if (alpha !== undefined) ctx.globalAlpha = alpha;
    if (imgAnomaly.complete && imgAnomaly.naturalWidth) {
      // stalagmite pair jutting out of the depth toward the player;
      // drawn wider than its 64px hitbox so the threat reads at speed
      var dw = Math.max(124, w * 2.0);
      var dh = dw * imgAnomaly.naturalHeight / imgAnomaly.naturalWidth;
      ctx.shadowColor = "rgba(232,121,249,.75)"; ctx.shadowBlur = 16;
      ctx.drawImage(imgAnomaly, cx - dw / 2, y - dh / 2 + 4, dw, dh);
      ctx.restore();
      return;
    }
    // dark rocky base in the depth, crystal impaling out of the screen (axis Z)
    var base = ctx.createRadialGradient(cx, y, 4, cx, y, w * 0.72);
    base.addColorStop(0, "rgba(30,18,54,.96)");
    base.addColorStop(0.7, "rgba(12,6,28,.92)");
    base.addColorStop(1, "rgba(12,6,28,0)");
    ctx.fillStyle = base;
    ctx.beginPath(); ctx.ellipse(cx, y, w * 0.72, 44, 0, 0, 6.29); ctx.fill();
    ctx.shadowColor = "rgba(232,121,249,.9)"; ctx.shadowBlur = 18;
    var spikes = [[0, -46, 15], [-w * 0.34, -24, 9], [w * 0.34, -24, 9], [-w * 0.2, 26, 8], [w * 0.2, 26, 8]];
    spikes.forEach(function (sp) {
      var sx = cx + sp[0], sy = y + sp[1] * 0.55, r = sp[2] + w * 0.10;
      var grad = ctx.createLinearGradient(sx, sy - r, sx, sy + r);
      grad.addColorStop(0, "#fdf4ff"); grad.addColorStop(0.45, "#e879f9"); grad.addColorStop(1, "#701a75");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(sx, sy - r); ctx.lineTo(sx + r * 0.62, sy); ctx.lineTo(sx, sy + r); ctx.lineTo(sx - r * 0.62, sy);
      ctx.closePath(); ctx.fill();
    });
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(cx, y - 8, 4.5, 0, 6.29); ctx.fill();
    ctx.restore();
  }
  function drawEnhance(enh, now) {
    if (!enh.type) return;
    var bob = Math.sin(now / 380 + enh.bob) * 7;
    var y = enh.y + bob, r = 40; // 80px = 1.25x character width
    ctx.save();
    var glow = ctx.createRadialGradient(enh.x, y, 4, enh.x, y, r + 16);
    glow.addColorStop(0, "rgba(240,171,252,.55)");
    glow.addColorStop(1, "rgba(147,51,234,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(enh.x, y, r + 16, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(enh.x, y, r, 0, 6.29);
    ctx.fillStyle = "rgba(30,14,64,.88)"; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = enh.kind === "perm" ? "#fde68a" : "rgba(240,171,252,.95)"; ctx.stroke();
    ctx.beginPath(); ctx.arc(enh.x, y, r - 6, 0, 6.29);
    ctx.lineWidth = 1; ctx.strokeStyle = "rgba(233,213,255,.5)"; ctx.stroke();
    if (enh.type === "shield" && imgShield.complete && imgShield.naturalWidth) {
      ctx.drawImage(imgShield, enh.x - 27, y - 31, 54, 62);
    } else {
      ctx.font = "700 38px 'Alegreya Sans', sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(232,121,249,.95)"; ctx.shadowBlur = 12;
      ctx.fillStyle = enh.type === "parachute" ? "#bae6fd" : enh.type === "shrink" ? "#a7f3d0" : "#fdf4ff";
      ctx.fillText(ENHANCE_ICON[enh.type], enh.x, y + 1);
    }
    ctx.shadowBlur = 6; ctx.shadowColor = "#000";
    ctx.font = "700 15px Cinzel, serif"; ctx.fillStyle = "#f5efff";
    ctx.fillText(ENHANCE_LABEL[enh.type].toUpperCase(), enh.x, y + r + 16);
    ctx.restore();
  }
  function drawProjectile(p) {
    ctx.save();
    var trail = ctx.createLinearGradient(p.x, p.y - 92, p.x, p.y + 22);
    trail.addColorStop(0, "rgba(88,28,135,0)");
    trail.addColorStop(0.65, "rgba(147,51,234,.75)");
    trail.addColorStop(1, "rgba(217,70,239,.95)");
    ctx.fillStyle = trail;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 92);
    ctx.quadraticCurveTo(p.x + 17, p.y - 30, p.x + 13, p.y + 8);
    ctx.quadraticCurveTo(p.x, p.y + 30, p.x - 13, p.y + 8);
    ctx.quadraticCurveTo(p.x - 17, p.y - 30, p.x, p.y - 92);
    ctx.fill();
    ctx.shadowColor = "rgba(232,121,249,.95)"; ctx.shadowBlur = 20;
    var core = ctx.createRadialGradient(p.x, p.y + 8, 1, p.x, p.y + 8, 15);
    core.addColorStop(0, "#ffffff"); core.addColorStop(0.4, "#f0abfc"); core.addColorStop(1, "rgba(112,26,117,0)");
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 6, 11, 17, 0, 0, 6.29); ctx.fill();
    ctx.restore();
  }
  function currentPose() {
    if (state === "hit" || state === "gameover") return { row: 3, col: 2 + hurtPose(hitTime), name: "hurt" };
    if (run.dashing > 0) return { row: 3, col: dashPose(DASH_TIME - run.dashing), name: "dash" };
    if (run.airborne && run.jumpPhase < 0.5) return { row: 2, col: jumpPose(run.jumpPhase), name: "jump" };
    return { name: "fall", fallIndex: fallPoseIndex(), phase: fallPhase };
  }
  function drawPlayer(now) {
    var scale = run.shrinkScale;
    var bob = state === "title" ? Math.sin(now / 520) * 4 : 0;
    var x = run.x, y = run.y + bob;
    var w = PLAYER_DRAW_W * scale, h = PLAYER_DRAW_H * scale;
    // dash afterimages (hair/skirt trail) behind her
    run.dashTrail.forEach(function (t) {
      drawFrame(3, t.pose, t.x, t.y, w, h, t.dir < 0, Math.max(0, t.life / t.max) * 0.42);
    });
    ctx.save();
    if (state === "hit" && hitTime < 0.25) {
      var shake = Math.sin(now / 28) * 4 * (1 - hitTime / 0.25);
      ctx.translate(x + shake, y); ctx.translate(-x, -y);
    }
    // parachute canopy
    if (run.parachuteLeft > 0) {
      ctx.strokeStyle = "rgba(233,213,255,.85)"; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 32 * scale, y - 62 * scale); ctx.lineTo(x - 9 * scale, y - 22 * scale);
      ctx.moveTo(x + 32 * scale, y - 62 * scale); ctx.lineTo(x + 9 * scale, y - 22 * scale);
      ctx.stroke();
      var canopy = ctx.createLinearGradient(x, y - 84 * scale, x, y - 56 * scale);
      canopy.addColorStop(0, "#f0abfc"); canopy.addColorStop(1, "#7c3aed");
      ctx.fillStyle = canopy;
      ctx.shadowColor = "rgba(217,70,239,.8)"; ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.ellipse(x, y - 62 * scale, 36 * scale, 22 * scale, 0, Math.PI, 0);
      ctx.quadraticCurveTo(x, y - 50 * scale, x - 36 * scale, y - 62 * scale);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    // shield bubble / immunity flash
    if (run.shield > 0 || run.immunity > 0) {
      var pulse = 1 + Math.sin(now / 240) * 0.03;
      ctx.beginPath();
      ctx.ellipse(x, y, 40 * scale * pulse, 62 * scale * pulse, 0, 0, 6.29);
      ctx.fillStyle = run.immunity > 0 ? "rgba(125,211,252,.20)" : "rgba(125,211,252,.10)";
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = run.immunity > 0 ? "rgba(186,230,253,.95)" : "rgba(125,211,252,.65)";
      ctx.shadowColor = "rgba(56,189,248,.9)"; ctx.shadowBlur = 14;
      ctx.stroke(); ctx.shadowBlur = 0;
    }
    // wind streaks while falling (including the falling countdown)
    if ((state === "playing" || state === "countdown") && run.dashing <= 0) {
      ctx.strokeStyle = "rgba(233,213,255,.55)"; ctx.lineWidth = 2; ctx.lineCap = "round";
      var sp = Math.min(1, run.fallSpeed / MAX_SPEED);
      [-34, 36, -46, 48].forEach(function (dx, i) {
        var len = (34 + sp * 66) * (i % 2 ? 0.75 : 1);
        var sy = y - 40 + ((now / (5 - sp * 2.6) + i * 67) % 120);
        ctx.beginPath(); ctx.moveTo(x + dx * scale, sy); ctx.lineTo(x + dx * scale, sy - len); ctx.stroke();
      });
    }
    ctx.shadowColor = "rgba(192,132,252,.65)"; ctx.shadowBlur = 10;
    var pose = currentPose();
    if (pose.name === "fall") {
      drawFallFrame(pose.fallIndex, x, y, scale);
    } else {
      var mirror = pose.name === "dash" && run.dashDir < 0; // dash poses face right; mirror for left
      drawFrame(pose.row, pose.col, x, y, w, h, mirror);
    }
    ctx.restore();
  }
  function drawParticles() {
    run.particles.forEach(function (p) {
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.rot || 0);
      if (p.burst) {
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2));
        ctx.fillStyle = p.color || "#e879f9";
        ctx.shadowColor = p.color || "#e879f9"; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(0, 0, p.r, 0, 6.29); ctx.fill();
      } else if (p.petal) {
        ctx.fillStyle = "rgba(240,171,252,.85)";
        ctx.shadowColor = "rgba(232,121,249,.8)"; ctx.shadowBlur = 7;
        ctx.beginPath(); ctx.ellipse(0, 0, p.r * 1.25, p.r * 0.62, 0, 0, 6.29); ctx.fill();
      } else {
        ctx.fillStyle = "rgba(233,213,255,.9)";
        ctx.shadowColor = "rgba(192,132,252,.9)"; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(0, 0, p.r * 0.55, 0, 6.29); ctx.fill();
      }
      ctx.restore();
    });
  }
  var INTRO_CLOUDS = [
    [70, 150, 1.0], [300, 96, 0.72], [486, 196, 0.9],
    [150, 300, 0.62], [430, 352, 0.55], [40, 440, 0.5], [520, 470, 0.66]
  ];
  function drawIntroSky(t, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#5aa9ec");
    sky.addColorStop(0.45, "#8ec9f5");
    sky.addColorStop(0.78, "#c4e6fb");
    sky.addColorStop(1, "#e3f3fd");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    // sun glow, upper right
    var sun = ctx.createRadialGradient(W - 84, 108, 6, W - 84, 108, 190);
    sun.addColorStop(0, "rgba(255,252,220,.95)");
    sun.addColorStop(0.22, "rgba(255,244,190,.55)");
    sun.addColorStop(1, "rgba(255,244,190,0)");
    ctx.fillStyle = sun; ctx.fillRect(0, 0, W, 420);
    // clouds drift slowly; once she falls they rush up slower than the
    // ground (parallax) while the sky crossfades into the chasm
    var rush = t > 3.35 ? (t - 3.35) * 340 : 0;
    ctx.fillStyle = "rgba(255,255,255,.88)";
    INTRO_CLOUDS.forEach(function (c, i) {
      var cx = ((c[0] + t * (5 + i * 1.6)) % (W + 220)) - 110;
      var cy = c[1] - rush, sc = c[2];
      if (cy < -70) return;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 62 * sc, 20 * sc, 0, 0, 6.29);
      ctx.ellipse(cx - 34 * sc, cy + 7 * sc, 40 * sc, 15 * sc, 0, 0, 6.29);
      ctx.ellipse(cx + 36 * sc, cy + 6 * sc, 44 * sc, 16 * sc, 0, 0, 6.29);
      ctx.ellipse(cx + 4 * sc, cy - 13 * sc, 38 * sc, 17 * sc, 0, 0, 6.29);
      ctx.fill();
    });
    ctx.restore();
  }
  function drawIntro(now) {
    drawBackground(); // chasm waits underneath; the sky crossfades into it
    var t = introTime;
    var groundY = 692;
    var skyAlpha = t < 3.35 ? 1 : Math.max(0, 1 - (t - 3.35) / 1.25);
    if (skyAlpha > 0) drawIntroSky(t, skyAlpha);
    // field stages: intact -> small crack -> spreading crack -> split ->
    // broken apart with debris, timed to her walk and the ground giving way
    var stage = t < 1.7 ? 0 : t < 2.55 ? 1 : t < 3.35 ? 2 : t < 3.95 ? 3 : 4;
    var shake = (t >= 2.55 && t < 3.35) ? Math.sin(t * 42) * 1.6 : 0;
    var rush = t > 3.35 ? (t - 3.35) * 620 : 0; // ground rushes up as she falls
    if (imgField.complete && imgField.naturalWidth) {
      var fieldW = W + 12, fScale = fieldW / FIELD_CELL_W;
      ctx.drawImage(imgField, stage * FIELD_CELL_W, 0, FIELD_CELL_W, FIELD_CELL_H,
        (W - fieldW) / 2 + shake, groundY - FIELD_SURFACE_Y * fScale - rush + shake * 0.5,
        fieldW, FIELD_CELL_H * fScale);
    } else {
      ctx.fillStyle = "#5b8c3e";
      ctx.fillRect(0, groundY - rush, W, 14);
      ctx.fillStyle = "#6b4a2f";
      ctx.fillRect(0, groundY + 14 - rush, W, 200);
    }
    var walkX = 74 + Math.min(1, t / 3.1) * 252;
    var w = PLAYER_DRAW_W, h = PLAYER_DRAW_H;
    // walk cells share a feet baseline at 456/464 of the cell height
    var walkY = groundY - h / 2 + (464 - 456) / 464 * h;
    ctx.save();
    ctx.shadowColor = "rgba(192,132,252,.7)"; ctx.shadowBlur = 10;
    if (t < 3.35) {
      drawFrame(0, walkPose(t), walkX, walkY, w, h, false);
    } else {
      // ground gives way: fall transition (poses 1-3) plays, then the loop
      // carries straight into the falling countdown (no reset, no cut)
      var fp = Math.min(1, (t - 3.35) / 1.65);
      var px = walkX + (W / 2 - walkX) * fp;
      var py = (walkY + 12) + (ANCHOR_Y - (walkY + 12)) * (fp * fp * (3 - 2 * fp));
      drawFallFrame(fallPoseIndex(), px, py, 1);
    }
    ctx.restore();
    drawParticles();
  }
  function draw(now) {
    if (state === "intro") { drawIntro(now); return; }
    ctx.fillStyle = "#0b0718"; ctx.fillRect(0, 0, W, H);
    var zooming = run && run.cameraZoom > 1.001;
    if (zooming) {
      ctx.save();
      ctx.translate(run.x, run.y);
      ctx.scale(run.cameraZoom, run.cameraZoom);
      ctx.translate(-run.x, -run.y);
    }
    drawBackground();
    run.debris.forEach(function (d) {
      ctx.save();
      ctx.translate((d.x1 + d.x2) / 2, d.y); ctx.rotate(d.rot * (d.side === "left" ? -1 : 1));
      ctx.translate(-(d.x1 + d.x2) / 2, -d.y);
      if (d.side === "anomaly") drawAnomaly(d, d.y);
      else drawSegment(d, d.y, 0.75);
      ctx.restore();
    });
    run.rows.forEach(function (row) {
      var alpha = row.fade === undefined ? 0.98 : 0.98 * row.fade;
      row.segments.forEach(function (seg) { drawSegment(seg, row.y, alpha); });
      row.anomalies.forEach(function (an) { drawAnomaly(an, row.y, alpha); });
    });
    run.enhances.forEach(function (enh) { drawEnhance(enh, now); });
    run.projectiles.forEach(drawProjectile);
    drawParticles();
    drawPlayer(now);
    run.floaters.forEach(function (f) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life * 1.6));
      ctx.font = "900 27px Cinzel, serif"; ctx.textAlign = "center";
      ctx.shadowColor = "rgba(217,70,239,.95)"; ctx.shadowBlur = 12;
      ctx.fillStyle = "#fdf4ff";
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    });
    if (zooming) ctx.restore();
    if (run.zoomFlash > 0) {
      ctx.fillStyle = "rgba(240,171,252," + (0.28 * run.zoomFlash / 0.18).toFixed(3) + ")";
      ctx.fillRect(0, 0, W, H);
    }
    if (run.immunity > 0 && state === "playing") {
      ctx.fillStyle = "rgba(125,211,252,.10)"; ctx.fillRect(0, 0, W, H);
    }
  }

  /* ================= flow ================= */
  var overlays = {
    title: $("titleOverlay"), character: $("characterOverlay"), history: $("historyOverlay"),
    historyDetail: $("historyDetailOverlay"), setting: $("settingOverlay"),
    pause: $("pauseOverlay"), gameOver: $("gameOverOverlay"), desktop: $("desktopOverlay")
  };
  function showOnly(name) {
    Object.keys(overlays).forEach(function (k) {
      overlays[k].classList.toggle("hidden", k !== name);
    });
  }
  function setRunChrome(visible) {
    hud.classList.toggle("hidden", !visible);
    buffRow.classList.toggle("hidden", !visible);
    controlsEl.classList.toggle("hidden", !visible);
    var showHints = visible && hintsOn;
    analogHint.classList.toggle("hidden", !showHints);
    jumpHint.classList.toggle("hidden", !showHints);
    if (!visible) { hideAnalog(); hideJump(); countdownEl.classList.add("hidden"); }
  }
  function startRun(withIntro) {
    resetRun();
    showOnly(null);
    if (withIntro) {
      state = "intro"; introTime = 0;
      setRunChrome(false);
      $("skipIntroBtn").classList.toggle("hidden", !seenIntro);
      if (seenIntro) toast("Animasi pembuka — SKIP tersedia", 1600);
    } else {
      beginCountdown(true); // Start: fall transition, then loop
    }
  }
  function beginCountdown(withFallTransition) {
    if (withFallTransition) startFallTransition();
    state = "countdown"; countdownLeft = 3;
    run.fallSpeed = INITIAL_SPEED; run.rows = []; run.enhances = [];
    setRunChrome(true);
    countdownSub.textContent = "SIAPKAN POSISI — GESER ANALOG";
    countdownNum.textContent = "3";
    countdownEl.classList.remove("hidden");
    updateHUD(true); updateButtons(); updateBuffs();
  }
  function finishIntro() {
    seenIntro = true; store.set("ecf_seen_intro_v1", true);
    $("skipIntroBtn").classList.add("hidden");
    // same run, same fall: she is already at the anchor, background keeps
    // scrolling, and the countdown runs on top of the falling scene.
    // If the intro was skipped before the transition finished, play it
    // during the countdown instead; otherwise keep looping uninterrupted.
    run.x = W / 2; run.y = ANCHOR_Y; run.fallSpeed = INITIAL_SPEED;
    beginCountdown(introTime < 3.85);
  }
  function pauseGame() {
    if (state !== "playing" && state !== "countdown" && state !== "resume") return;
    stateBeforePause = state === "resume" ? "playing" : state;
    state = "paused";
    countdownEl.classList.add("hidden");
    hideAnalog(); hideJump();
    $("pauseStats").textContent = "Score " + run.score.toLocaleString("id-ID") +
      " · Obstacle " + run.obstacles + " · Difficulty Lv. " + run.difficulty;
    showOnly("pause");
  }
  function resumeGame() {
    showOnly(null);
    state = "resume"; resumeLeft = 1;
    countdownSub.textContent = "BERSIAP…";
    countdownNum.textContent = "1";
    countdownEl.classList.remove("hidden");
  }
  function saveRun(result) {
    if (!run || run.saved) return;
    run.saved = true;
    var prevBest = bestScore;
    run.isNewRecord = run.score > prevBest && run.score > 0;
    if (run.score > bestScore) { bestScore = run.score; store.set("ecf_best_v1", bestScore); }
    var record = {
      date: new Date().toISOString(), result: result, cause: run.cause || "",
      score: run.score, obstacles: run.obstacles,
      duration: Math.round(run.stats.duration * 10) / 10,
      maxDifficulty: run.stats.maxDifficulty,
      gained: run.stats.gained, shieldUsed: run.stats.shieldUsed,
      shots: run.stats.shots, crystalsDestroyed: run.stats.crystalsDestroyed,
      jumps: run.stats.jumps, doubleJumps: run.stats.doubleJumps, dashes: run.stats.dashes,
      permanent: permanentList()
    };
    history.unshift(record);
    store.set("ecf_history_v1", history);
    refreshBestLine();
  }
  function permanentList() {
    var list = [];
    if (run.dashMax > 0) list.push("Dash x" + run.dashMax);
    if (run.doubleUnlocked) list.push("Double Jump");
    return list.length ? list.join(", ") : "Belum ada";
  }
  function gameOver(cause) {
    if (state !== "playing") return;
    run.cause = cause;
    state = "hit"; hitTime = 0;
    hideAnalog(); hideJump();
    burst(run.x, run.y, "#fda4af", 18);
    saveRun("Game Over");
  }
  function showGameOver() {
    state = "gameover";
    setRunChrome(false);
    $("finalScore").textContent = run.score.toLocaleString("id-ID");
    $("finalBest").textContent = bestScore.toLocaleString("id-ID");
    $("finalObstacles").textContent = run.obstacles;
    $("finalDifficulty").textContent = "Lv. " + run.stats.maxDifficulty;
    $("newRecordBadge").classList.toggle("hidden", !run.isNewRecord);
    $("runDetail").open = false;
    $("runDetailGrid").innerHTML = detailRows({
      duration: run.stats.duration, maxDifficulty: run.stats.maxDifficulty,
      gained: run.stats.gained, shieldUsed: run.stats.shieldUsed, shots: run.stats.shots,
      crystalsDestroyed: run.stats.crystalsDestroyed, jumps: run.stats.jumps,
      doubleJumps: run.stats.doubleJumps, dashes: run.stats.dashes,
      permanent: permanentList(), cause: run.cause
    });
    showOnly("gameOver");
  }
  function detailRows(r) {
    var gained = Object.keys(ENHANCE_LABEL).map(function (k) {
      return ENHANCE_LABEL[k] + " x" + ((r.gained && r.gained[k]) || 0);
    }).join(", ");
    var rows = [
      ["Waktu bertahan", formatDuration(r.duration)],
      ["Difficulty tertinggi", "Lv. " + r.maxDifficulty],
      ["Enhance didapat", gained],
      ["Shield terpakai", r.shieldUsed],
      ["Projectile ditembakkan", r.shots],
      ["Kristal dihancurkan", r.crystalsDestroyed],
      ["Jump dipakai", r.jumps],
      ["Double Jump dipakai", r.doubleJumps],
      ["Dash dipakai", r.dashes],
      ["Permanent enhance", r.permanent]
    ];
    if (r.cause) rows.push(["Penyebab", r.cause]);
    return rows.map(function (row) {
      return "<dt>" + row[0] + "</dt><dd>" + row[1] + "</dd>";
    }).join("");
  }
  function formatDuration(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
  }
  function goTitle() {
    state = "title";
    resetRun();
    setRunChrome(false);
    refreshBestLine();
    showOnly("title");
  }
  /* ================= floating analog + jump input ================= */
  var analogVelocity = 0, analogRawX = 0, analogRawY = 0;
  var analogPointerId = null, jumpPointerId = null;
  var analogOrigin = { x: 0, y: 0 };
  function framePoint(event) {
    var rect = frame.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top, rect: rect };
  }
  function showAnalogAt(x, y) {
    var rect = frame.getBoundingClientRect();
    var half = analogTrack.offsetWidth / 2;
    analogOrigin.x = x; analogOrigin.y = y;
    var cx = Math.max(half + 6, Math.min(rect.width - half - 6, x));
    var cy = Math.max(half + 24, Math.min(rect.height - half - 18, y));
    analogEl.style.left = (cx - half) + "px";
    analogEl.style.top = (cy - half - 18) + "px";
    analogEl.classList.add("active");
    analogHint.classList.add("off");
  }
  function hideAnalog() {
    analogEl.classList.remove("active");
    analogHint.classList.remove("off");
    analogPointerId = null;
    renderAnalog(0, 0);
  }
  function showJumpAt(x, y) {
    var rect = frame.getBoundingClientRect();
    var half = floatingJump.offsetWidth / 2;
    var cx = Math.max(half + 6, Math.min(rect.width - half - 6, x));
    var cy = Math.max(half + 6, Math.min(rect.height - half - 6, y));
    floatingJump.style.left = cx + "px";
    floatingJump.style.top = cy + "px";
    floatingJump.classList.add("active");
    jumpHint.classList.add("off");
  }
  function hideJump() {
    floatingJump.classList.remove("active");
    jumpHint.classList.remove("off");
    jumpPointerId = null;
  }
  function analogTravel() {
    return Math.max(24, analogTrack.offsetWidth / 2 - analogKnob.offsetWidth / 2 - 3);
  }
  function renderAnalog(x, y) {
    var mag = Math.hypot(x, y);
    if (mag > 1) { x /= mag; y /= mag; }
    analogRawX = x; analogRawY = y;
    var travel = analogTravel();
    analogKnob.style.transform = "translate(-50%,-50%) translate(" + (x * travel) + "px," + (y * travel) + "px) rotate(" + (x * 4) + "deg)";
    var eff = Math.abs(x) < DEADZONE ? 0 : Math.sign(x) * (Math.abs(x) - DEADZONE) / (1 - DEADZONE);
    analogVelocity = Math.sign(eff) * H_SPEED * Math.pow(Math.abs(eff), 1.25); // light ease-in
    if (eff !== 0) lastDirection = eff < 0 ? -1 : 1;
    var pct = Math.round(eff * 100);
    var arrows = eff === 0 ? "✦" : (eff < 0 ? "◀" : "▶").repeat(Math.abs(eff) > 0.66 ? 3 : Math.abs(eff) > 0.33 ? 2 : 1);
    analogValueEl.textContent = arrows + " " + (pct > 0 ? "+" : "") + pct + "%";
  }
  frame.addEventListener("pointerdown", function (event) {
    if (event.target.closest("button, a, .overlay, .hud")) return;
    if (state !== "playing" && state !== "countdown") return;
    var p = framePoint(event);
    if (event.pointerType === "mouse") {
      if (event.button === 0) doDash(keys["a"] ? -1 : keys["d"] ? 1 : lastDirection);
      else if (event.button === 2) doFire();
      event.preventDefault();
      return;
    }
    if (p.y <= p.rect.height * 0.38) return; // upper area is not a control zone
    if (p.x < p.rect.width / 2) {
      if (analogPointerId !== null) return;
      analogPointerId = event.pointerId;
      showAnalogAt(p.x, p.y);
      renderAnalog(0, 0);
    } else {
      if (state !== "playing") return; // countdown: geser boleh, Jump belum
      if (jumpPointerId !== null) return;
      var controlsTop = controlsEl.getBoundingClientRect().top - p.rect.top;
      if (p.y >= controlsTop) return; // bottom row belongs to Dash/Fire
      jumpPointerId = event.pointerId;
      showJumpAt(p.x, p.y);
      doJump();
    }
    try { frame.setPointerCapture(event.pointerId); } catch (e) {}
    event.preventDefault();
  });
  frame.addEventListener("pointermove", function (event) {
    if (event.pointerId !== analogPointerId) return;
    var p = framePoint(event), travel = analogTravel();
    renderAnalog((p.x - analogOrigin.x) / travel, (p.y - analogOrigin.y) / travel);
    event.preventDefault();
  });
  function releasePointer(event) {
    if (event.pointerId === analogPointerId) hideAnalog();
    if (event.pointerId === jumpPointerId) hideJump();
  }
  frame.addEventListener("pointerup", releasePointer);
  frame.addEventListener("pointercancel", releasePointer);
  frame.addEventListener("contextmenu", function (event) { event.preventDefault(); });

  /* Dash button: tap = last direction; hold + drag = choose, release = dash */
  var dashPointerId = null, dashStartX = 0, dashStartAt = 0, dashAimDir = 0;
  dashBtn.addEventListener("pointerdown", function (event) {
    event.stopPropagation();
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (state !== "playing") return;
    if (run.dashMax === 0) { toast("Dash terkunci — belum dapat enhance"); return; }
    if (run.dashCharges <= 0) { toast("Dash recharge… " + run.dashRecharge.toFixed(1) + " dtk"); return; }
    dashPointerId = event.pointerId;
    dashStartX = event.clientX; dashStartAt = performance.now(); dashAimDir = 0;
    dashBtn.classList.add("aiming");
    renderDashAim(0);
    try { dashBtn.setPointerCapture(event.pointerId); } catch (e) {}
    event.preventDefault();
  });
  function renderDashAim(dx) {
    var clamped = Math.max(-20, Math.min(20, dx));
    dashKnob.style.transform = "translate(calc(-50% + " + clamped + "px),-50%) scale(1)";
    dashAimDir = dx <= -14 ? -1 : dx >= 14 ? 1 : 0;
    dashKnob.textContent = dashAimDir < 0 ? "◀" : dashAimDir > 0 ? "▶" : "✦";
  }
  dashBtn.addEventListener("pointermove", function (event) {
    if (event.pointerId !== dashPointerId) return;
    renderDashAim(event.clientX - dashStartX);
    event.preventDefault();
  });
  function endDashAim() {
    dashBtn.classList.remove("aiming");
    dashKnob.style.transform = ""; dashKnob.textContent = "✦";
  }
  dashBtn.addEventListener("pointerup", function (event) {
    if (event.pointerId !== dashPointerId) return;
    dashPointerId = null;
    var held = performance.now() - dashStartAt, dir = dashAimDir;
    endDashAim();
    if (dir !== 0) doDash(dir);
    else if (held <= 300) doDash(lastDirection);
    else toast("Tidak dash — geser ◀ ▶ dulu, atau tap cepat");
    event.preventDefault();
  });
  dashBtn.addEventListener("pointercancel", function () { dashPointerId = null; endDashAim(); });
  fireBtn.addEventListener("pointerdown", function (event) {
    event.stopPropagation();
    if (event.pointerType === "mouse" && event.button !== 0) return;
    doFire();
    event.preventDefault();
  });

  /* keyboard (desktop trial) */
  window.addEventListener("keydown", function (event) {
    var key = event.key.toLowerCase();
    if (key === " " || key === "spacebar") {
      if (!event.repeat) doJump();
      event.preventDefault();
      return;
    }
    if (key === "escape") {
      if (state === "playing" || state === "countdown") pauseGame();
      else if (state === "paused") resumeGame();
      return;
    }
    keys[key] = true;
    if (key === "a" || key === "arrowleft") lastDirection = -1;
    if (key === "d" || key === "arrowright") lastDirection = 1;
  });
  window.addEventListener("keyup", function (event) { keys[event.key.toLowerCase()] = false; });
  window.addEventListener("blur", function () { keys = {}; });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && (state === "playing" || state === "countdown" || state === "resume")) pauseGame();
  });

  /* ================= menus ================= */
  $("newGameBtn").addEventListener("click", function () { startRun(true); });
  $("startBtn").addEventListener("click", function () { startRun(false); });
  $("skipIntroBtn").addEventListener("click", function () { if (state === "intro" && seenIntro) finishIntro(); });
  $("characterBtn").addEventListener("click", function () { showOnly("character"); });
  $("settingBtn").addEventListener("click", function () { syncHintsButton(); showOnly("setting"); });
  $("historyBtn").addEventListener("click", function () { renderHistory(); showOnly("history"); });
  document.querySelectorAll("[data-close-panel]").forEach(function (btn) {
    btn.addEventListener("click", function () { showOnly("title"); });
  });
  $("historyDetailBack").addEventListener("click", function () { renderHistory(); showOnly("history"); });
  $("pauseBtn").addEventListener("click", function () {
    if (state === "playing" || state === "countdown") pauseGame();
  });
  $("resumeBtn").addEventListener("click", resumeGame);
  $("pauseRestartBtn").addEventListener("click", function () {
    saveRun("Surrender"); // restart before game over counts as surrender
    resetRun(); showOnly(null); beginCountdown(true); // Restart: fall transition, then loop
  });
  $("pauseTitleBtn").addEventListener("click", function () {
    saveRun("Surrender");
    goTitle();
  });
  $("restartBtn").addEventListener("click", function () {
    resetRun(); showOnly(null); beginCountdown(true); // Restart: fall transition, then loop
  });
  $("backBtn").addEventListener("click", goTitle);
  function syncHintsButton() {
    $("hintsToggleBtn").textContent = "PETUNJUK KONTROL: " + (hintsOn ? "ON" : "OFF");
  }
  $("hintsToggleBtn").addEventListener("click", function () {
    hintsOn = !hintsOn; store.set("ecf_hints_v1", hintsOn); syncHintsButton();
  });
  $("clearHistoryBtn").addEventListener("click", function () {
    history = []; bestScore = 0;
    store.remove("ecf_history_v1"); store.remove("ecf_best_v1");
    refreshBestLine();
    toast("Score History dihapus");
  });
  function renderHistory() {
    var list = $("historyList");
    if (!history.length) {
      list.innerHTML = '<div class="empty">Belum ada run tercatat.<br>Main dulu, skornya muncul di sini.</div>';
      return;
    }
    list.innerHTML = "";
    history.forEach(function (r, i) {
      var btn = document.createElement("button");
      btn.type = "button"; btn.className = "history-item";
      var date = new Date(r.date);
      var when = isNaN(date) ? "" : date.toLocaleDateString("id-ID", { day: "numeric", month: "short" }) +
        " " + date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
      btn.innerHTML = "<b>" + (r.result || "Run") + "</b><span class='hist-score'>" +
        (r.score || 0).toLocaleString("id-ID") + "</span><span>" + when + "</span><span>Obstacle " +
        (r.obstacles || 0) + " · " + formatDuration(r.duration) + "</span>";
      btn.addEventListener("click", function () {
        $("historyDetailGrid").innerHTML =
          "<dt>Score</dt><dd>" + (r.score || 0).toLocaleString("id-ID") + "</dd>" +
          "<dt>Obstacle Passed</dt><dd>" + (r.obstacles || 0) + "</dd>" +
          detailRows(r);
        showOnly("historyDetail");
      });
      list.appendChild(btn);
    });
  }
  $("desktopTryBtn").addEventListener("click", function () { showOnly("title"); });

  /* ================= main loop ================= */
  var lastNow = null;
  function loop(now) {
    if (lastNow === null) lastNow = now;
    var dt = Math.min(now - lastNow, 50) / 1000;
    lastNow = now;
    if (state !== "paused" && state !== "resume" && state !== "gameover") animTime += dt;
    if (run && state !== "paused" && state !== "resume") {
      for (var ti = run.dashTrail.length - 1; ti >= 0; ti--) {
        run.dashTrail[ti].life -= dt;
        if (run.dashTrail[ti].life <= 0) run.dashTrail.splice(ti, 1);
      }
    }
    if (state === "intro") {
      var prevIntroTime = introTime;
      introTime += dt;
      if (prevIntroTime < 3.35 && introTime >= 3.35) startFallTransition(); // ground gives way
      if (introTime > 3.35) {
        run.distance += INITIAL_SPEED * dt;
        advanceFallAnimation(Math.min(dt, introTime - 3.35));
      }
      updateParticles(dt, introTime > 3.35 ? INITIAL_SPEED : 30);
      if (introTime >= 5) finishIntro();
    } else if (state === "resume") {
      resumeLeft -= dt;
      countdownNum.textContent = "1";
      if (resumeLeft <= 0) {
        countdownEl.classList.add("hidden");
        state = stateBeforePause === "countdown" ? "countdown" : "playing";
        if (state === "countdown") {
          countdownSub.textContent = "SIAPKAN POSISI — GESER ANALOG";
          countdownEl.classList.remove("hidden");
        }
      }
    } else if (state === "hit") {
      hitTime += dt;
      updateParticles(dt, 0);
      if (hitTime >= 1) showGameOver();
    } else if (state !== "paused" && state !== "gameover") {
      update(dt);
    }
    draw(now);
    requestAnimationFrame(loop);
  }

  /* ================= init ================= */
  resetRun();
  goTitle();
  var isDesktop = window.matchMedia("(pointer: fine)").matches && window.innerWidth >= 760;
  if (isDesktop) showOnly("desktop");
  requestAnimationFrame(loop);

  /* small handle for manual verification in devtools */
  window.EndlessChasmFall = {
    getState: function () { return state; },
    getRun: function () { return run; },
    start: function () { startRun(false); },
    jump: doJump, dash: doDash, fire: doFire,
    grant: applyEnhance,
    pose: function () {
      return state === "intro"
        ? (introTime < 3.35 ? { name: "walk" }
          : { name: "fall", fallIndex: fallPoseIndex(), phase: fallPhase })
        : currentPose();
    },
    spriteReady: function () {
      return !!(imgSprite.complete && imgSprite.naturalWidth &&
        imgFall.complete && imgFall.naturalWidth &&
        imgObstacle.complete && imgObstacle.naturalWidth &&
        imgAnomaly.complete && imgAnomaly.naturalWidth &&
        imgField.complete && imgField.naturalWidth);
    }
  };
})();
