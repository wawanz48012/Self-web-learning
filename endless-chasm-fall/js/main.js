document.documentElement.style.setProperty('--ecf-background', 'url("' + window.ECF_ASSETS.background + '")');
document.querySelectorAll('[data-asset]').forEach(function (img) { img.src = window.ECF_ASSETS[img.dataset.asset]; });
(function () {
    var poses = {
      stand: {
        src: window.ECF_ASSETS.stand,
        alt: "Cyra berdiri normal: rambut silver dan rok jatuh ke bawah",
        caption: "Berdiri — rambut dan rok ke bawah"
      },
      fall: {
        src: window.ECF_ASSETS.fall,
        alt: "Cyra jatuh: rambut silver terangkat ke atas, kedua tangan menahan rok agar tidak terbuka",
        caption: "Jatuh — rambut terangkat ke atas, tangan menahan rok"
      },
      jump: {
        src: window.ECF_ASSETS.jump,
        alt: "Cyra jump ke atas: rambut silver dan rok kembali mengalir ke bawah",
        caption: "Jump — rambut dan rok kembali ke bawah"
      },
      dash: {
        src: window.ECF_ASSETS.dash,
        alt: "Cyra dash melesat ke kanan: badan condong ke kanan, rambut silver dan rok tertinggal mengalir ke kiri",
        caption: "Dash — melesat ke kanan, rambut dan rok tertinggal ke kiri"
      }
    };
    var wrap = document.getElementById("cyraWrap");
    var img = document.getElementById("cyraImg");
    var caption = document.getElementById("poseCaption");
    var buttons = document.querySelectorAll("[data-pose-btn]");
    /* Cyra's position is her own state, independent of the stick: the analog
       only sets horizontal velocity. While it is held tilted, she keeps
       moving at a speed proportional to the X strength after deadzone
       (full tilt = maximum speed, not maximum position); when the finger
       lifts the analog disappears, velocity drops to zero, and she stays
       wherever she is. She can reach the actual chasm walls and stops
       there while the stick is still held. The wall clamp is pose-aware
       because the Dash sprite is wider (54) than the others (32). */
    var POSE_WIDTH = { stand: 32, fall: 32, jump: 32, dash: 54 };
    var currentPose = "fall";
    var analogValue = 0;   // effective X after deadzone, -1..1 = velocity input
    var cyraX = 50;        // Cyra center, % of frame width; persists on release
    var MAX_SPEED = 65;    // % of frame width per second at full tilt
    var dashBurstDir = 0;  // active dash burst direction, 0 = none
    var dashBurstLeft = 0; // seconds of burst remaining
    function positionCyra() {
      var halfSpritePct = (POSE_WIDTH[currentPose] / 288) * 50;
      var wallMarginPct = 1.2; // sprite edge ~3.5 logical units from the wall
      var minX = halfSpritePct + wallMarginPct;
      cyraX = Math.max(minX, Math.min(100 - minX, cyraX));
      wrap.style.left = cyraX + "%";
    }
    var lastFrameTime = null;
    function moveCyra(now) {
      if (lastFrameTime === null) lastFrameTime = now;
      var dt = Math.min(now - lastFrameTime, 50) / 1000; // cap tab-switch jumps
      lastFrameTime = now;
      if (analogValue !== 0) {
        cyraX += analogValue * MAX_SPEED * dt;
        positionCyra(); // clamps at the chasm walls
      }
      if (dashBurstLeft > 0) {
        dashBurstLeft -= dt;
        cyraX += dashBurstDir * 85 * dt; // fast burst, still wall-clamped
        positionCyra();
        if (dashBurstLeft <= 0) dashBurstDir = 0;
      }
      updateDashCooldown(now);
      requestAnimationFrame(moveCyra);
    }
    requestAnimationFrame(moveCyra);
    function setPose(name) {
      var pose = poses[name];
      if (!pose) return;
      currentPose = name;
      wrap.setAttribute("data-pose", name);
      img.src = pose.src;
      img.alt = pose.alt;
      img.style.transform = "";
      caption.textContent = pose.caption;
      buttons.forEach(function (btn) {
        btn.classList.toggle("active", btn.getAttribute("data-pose-btn") === name);
      });
      // wider/narrower sprite: re-clamp so her edge stays inside the walls,
      // without otherwise moving her
      positionCyra();
    }
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var name = btn.getAttribute("data-pose-btn");
        if (name === "dash") { attemptDash(lastDirection, "tap"); return; }
        setPose(name);
      });
    });
    /* ---- floating controls, split by the guide zones: left-bottom is the
       floating analog, the right gameplay area above the Dash/Fire row is
       the floating Jump button. Both are hidden until touched, appear at
       the touch point, and vanish when that finger lifts; each tracks its
       own pointer, so they work together in multitouch.
       Analog: the first left-bottom touch becomes the base center and drag
       origin. The stick drags freely in any direction, but movement reads
       only the X component: pushed up-left still moves left, pushed
       straight up/down does not move Cyra.
       Jump: the first right-side touch above Dash/Fire spawns the big Jump
       button centered there and activates the Jump pose immediately. ---- */
    var frame = document.querySelector(".frame");
    var analog = document.getElementById("analog");
    var hint = document.getElementById("analogHint");
    var track = document.getElementById("analogTrack");
    var knob = document.getElementById("analogKnob");
    var valueLabel = document.getElementById("analogValue");
    var floatingJump = document.getElementById("floatingJump");
    var jumpHint = document.getElementById("jumpHint");
    var controlsEl = document.querySelector(".controls");
    var DEADZONE = 0.12;
    var rawX = 0, rawY = 0;   // stick position, each -1..1, radial-clamped
    var lastDirection = 1;    // Dash follows the last X direction
    var analogPointerId = null; // pointer that owns the analog; others are free
    var jumpPointerId = null;   // pointer that owns the floating Jump button
    var analogOrigin = { x: 0, y: 0 }; // first-touch point, frame coords
    var keyboardActive = false;

    function showAnalogAt(frameX, frameY) {
      var rect = frame.getBoundingClientRect();
      var half = track.offsetWidth / 2;
      analogOrigin.x = frameX;
      analogOrigin.y = frameY;
      // visual base clamped inside the frame; drag still measures from the
      // real touch point, so a touch at the very edge does not jump
      var centerX = Math.max(half + 6, Math.min(rect.width - half - 6, frameX));
      var centerY = Math.max(half + 22, Math.min(rect.height - half - 20, frameY));
      analog.style.left = (centerX - half) + "px";
      analog.style.top = (centerY - half - 20) + "px";
      analog.classList.add("active");
      hint.classList.add("hidden");
    }
    function hideAnalog() {
      analog.classList.remove("active");
      hint.classList.remove("hidden");
      renderAnalog(0, 0); // velocity zero; Cyra stays at her last position
    }
    function showJumpAt(frameX, frameY) {
      var rect = frame.getBoundingClientRect();
      var half = floatingJump.offsetWidth / 2;
      // centered on the touch point, clamped so the whole button stays
      // inside the frame even for a touch at the very edge
      var centerX = Math.max(half + 6, Math.min(rect.width - half - 6, frameX));
      var centerY = Math.max(half + 6, Math.min(rect.height - half - 6, frameY));
      floatingJump.style.left = centerX + "px";
      floatingJump.style.top = centerY + "px";
      floatingJump.classList.add("active");
      jumpHint.classList.add("hidden");
    }
    function hideJump() {
      floatingJump.classList.remove("active");
      jumpHint.classList.remove("hidden");
    }

    function maxTravel() {
      return track.offsetWidth / 2 - knob.offsetWidth / 2 - 3;
    }
    function renderAnalog(x, y) {
      var magnitude = Math.hypot(x, y);
      if (magnitude > 1) { x /= magnitude; y /= magnitude; }
      rawX = x; rawY = y;
      var travel = maxTravel();
      knob.style.transform = "translate(-50%, -50%)"
        + " translate(" + (x * travel) + "px, " + (y * travel) + "px)"
        + " rotate(" + (x * 4) + "deg)";
      // deadzone on the X component only: pure up/down reads as zero
      analogValue = Math.abs(x) < DEADZONE
        ? 0
        : Math.sign(x) * (Math.abs(x) - DEADZONE) / (1 - DEADZONE);
      if (analogValue !== 0) lastDirection = Math.sign(analogValue);
      var pct = Math.round(analogValue * 100);
      var arrows = analogValue === 0 ? "✦"
        : (analogValue < 0 ? "◀" : "▶").repeat(Math.abs(analogValue) > 0.66 ? 3 : Math.abs(analogValue) > 0.33 ? 2 : 1);
      valueLabel.textContent = arrows + " " + (pct > 0 ? "+" : "") + pct + "%";
      hint.setAttribute("aria-valuenow", String(pct));
      hint.setAttribute("aria-valuetext", pct + " persen");
      // no position change here: analogValue is velocity, integrated
      // frame by frame in moveCyra; centering the stick just stops her
    }
    function rawFromPointer(event) {
      var rect = frame.getBoundingClientRect();
      var travel = maxTravel();
      return {
        x: (event.clientX - rect.left - analogOrigin.x) / travel,
        y: (event.clientY - rect.top - analogOrigin.y) / travel
      };
    }
    /* Zone split: a first touch in the left-bottom gameplay area spawns the
       analog there; a first touch on the right gameplay area above the
       Dash/Fire row spawns the floating Jump button there and jumps at
       once. Touches on the HUD, pose switcher, or the fixed Dash/Fire
       buttons never spawn either one — Dash/Fire just run as buttons.
       Analog and Jump each own one pointer, so a left thumb on the analog
       and a right thumb jumping work together (multitouch). Mouse behaves
       the same. */
    frame.addEventListener("pointerdown", function (event) {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (event.target.closest("button, .hud, .pose-bar, .buff-row, .preview-tag")) return;
      var rect = frame.getBoundingClientRect();
      var x = event.clientX - rect.left;
      var y = event.clientY - rect.top;
      if (y <= rect.height * 0.4) return; // upper area is not a control zone
      if (x < rect.width / 2) {
        if (analogPointerId !== null) return; // first left touch owns it
        analogPointerId = event.pointerId;
        showAnalogAt(x, y);
        renderAnalog(0, 0);
      } else {
        if (jumpPointerId !== null) return; // first right touch owns it
        var controlsTop = controlsEl.getBoundingClientRect().top - rect.top;
        if (y >= controlsTop) return; // bottom row belongs to Dash/Fire
        jumpPointerId = event.pointerId;
        showJumpAt(x, y);
        setPose("jump"); // touching the zone is the Jump press itself
      }
      try { frame.setPointerCapture(event.pointerId); } catch (err) {}
      event.preventDefault();
    });
    frame.addEventListener("pointermove", function (event) {
      if (event.pointerId !== analogPointerId) return;
      var pos = rawFromPointer(event);
      renderAnalog(pos.x, pos.y);
      event.preventDefault();
    });
    function releasePointer(event) {
      if (event.pointerId === analogPointerId) {
        analogPointerId = null;
        hideAnalog(); // analog disappears; Cyra stays at her last position
      }
      if (event.pointerId === jumpPointerId) {
        jumpPointerId = null;
        hideJump(); // Jump button disappears until the next right touch
      }
    }
    frame.addEventListener("pointerup", releasePointer);
    frame.addEventListener("pointercancel", releasePointer);
    frame.addEventListener("contextmenu", function (event) { event.preventDefault(); });
    /* Keyboard fallback on the hint: arrows show the analog at a default
       left-bottom spot while held; releasing hides it again. */
    hint.addEventListener("keydown", function (event) {
      var step = event.shiftKey ? 0.25 : 0.1;
      var handled = true;
      if (event.key.indexOf("Arrow") === 0 && !keyboardActive) {
        keyboardActive = true;
        var rect = frame.getBoundingClientRect();
        showAnalogAt(rect.width * 0.22, rect.height * 0.82);
      }
      if (event.key === "ArrowLeft") renderAnalog(rawX - step, rawY);
      else if (event.key === "ArrowRight") renderAnalog(rawX + step, rawY);
      else if (event.key === "ArrowUp") renderAnalog(rawX, rawY - step);
      else if (event.key === "ArrowDown") renderAnalog(rawX, rawY + step);
      else if (event.key === "Home" || event.key === "0") {
        keyboardActive = false;
        hideAnalog(); // analog disappears, Cyra stays where she is
      } else handled = false;
      if (handled) event.preventDefault();
    });
    hint.addEventListener("keyup", function (event) {
      if (event.key.indexOf("Arrow") !== 0) return;
      keyboardActive = false;
      hideAnalog(); // analog disappears, Cyra stops at her current spot
    });
    hint.addEventListener("blur", function () {
      if (!keyboardActive) return;
      keyboardActive = false;
      hideAnalog();
    });
    renderAnalog(0, 0);
    positionCyra();

    /* ---- Dash & Fire: locked before enhance, unlocked after ----
       Preview toggle compares both states; default is unlocked.
       Dash has two inputs on the same button:
       - tap (quick press): dash toward the last analog direction.
       - dash analog (hold + drag left/right): a mini knob and chevrons
         follow the drag and show the chosen direction; releasing dashes
         that way. Holding with no clear direction and releasing does NOT
         dash — a small hint explains instead.
       After a dash, a circular loading ring inside the button fills up
       over the cooldown (3s for this preview) with a countdown number;
       dashing is blocked until it is full. */
    var dashBtn = document.getElementById("dashBtn");
    var fireBtn = document.getElementById("fireBtn");
    var dashGlyph = document.getElementById("dashGlyph");
    var dashKnob = document.getElementById("dashKnob");
    var dashHint = document.getElementById("dashHint");
    var cdProg = document.getElementById("cdProg");
    var cdCount = document.getElementById("cdCount");
    var CD_CIRC = 2 * Math.PI * 46;
    cdProg.style.strokeDasharray = CD_CIRC;
    cdProg.style.strokeDashoffset = CD_CIRC;
    var enhanceUnlocked = true;
    var DASH_COOLDOWN_MS = 3000; // preview cooldown, not a final game number
    var dashCooldownEnd = 0;
    var dashWasCooling = false;
    var hintTimer = null;
    function showDashHint(text, sticky) {
      dashHint.textContent = text;
      dashHint.classList.add("show");
      if (hintTimer) { clearTimeout(hintTimer); hintTimer = null; }
      if (!sticky) {
        hintTimer = setTimeout(function () { dashHint.classList.remove("show"); }, 1600);
      }
    }
    function hideDashHint() {
      dashHint.classList.remove("show");
      if (hintTimer) { clearTimeout(hintTimer); hintTimer = null; }
    }
    function dashCooldownLeft(now) {
      return Math.max(0, dashCooldownEnd - (now || performance.now()));
    }
    function updateDashCooldown(now) {
      var left = dashCooldownLeft(now);
      if (left > 0) {
        dashWasCooling = true;
        dashBtn.classList.add("cooling");
        var progress = 1 - left / DASH_COOLDOWN_MS; // ring fills as it recharges
        cdProg.style.strokeDashoffset = String(CD_CIRC * (1 - progress));
        cdCount.textContent = (left / 1000).toFixed(1);
      } else if (dashWasCooling) {
        dashWasCooling = false;
        dashBtn.classList.remove("cooling");
        cdProg.style.strokeDashoffset = "0";
        dashBtn.classList.remove("ready-flash");
        void dashBtn.offsetWidth; // restart the ready pulse
        dashBtn.classList.add("ready-flash");
        if (enhanceUnlocked) showDashHint("Dash siap ✦");
      }
    }
    function attemptDash(dir, mode) {
      if (!enhanceUnlocked) {
        showDashHint("Dash terkunci — belum dapat enhance");
        return false;
      }
      if (dashCooldownLeft() > 0) {
        showDashHint("Dash cooldown… " + (dashCooldownLeft() / 1000).toFixed(1) + " dtk");
        return false;
      }
      dir = dir < 0 ? -1 : 1;
      lastDirection = dir;
      setPose("dash");
      dashGlyph.style.transform = dir < 0 ? "scaleX(-1)" : "";
      var modeLabel = mode === "analog" ? "Dash analog" : "Dash tap";
      if (dir < 0) {
        img.style.transform = "scaleX(-1)";
        img.alt = "Cyra dash melesat ke kiri: badan condong ke kiri, rambut silver dan rok tertinggal mengalir ke kanan";
        caption.textContent = modeLabel + " — melesat ke kiri, rambut dan rok tertinggal ke kanan";
      } else {
        caption.textContent = modeLabel + " — melesat ke kanan, rambut dan rok tertinggal ke kiri";
      }
      dashBurstDir = dir;
      dashBurstLeft = 0.22;
      dashCooldownEnd = performance.now() + DASH_COOLDOWN_MS;
      updateDashCooldown(performance.now());
      return true;
    }

    /* Dash pointer handling: tap vs hold-and-drag (dash analog) */
    var dashPointerId = null;
    var dashStartX = 0, dashStartTime = 0, dashAimDir = 0;
    var suppressDashClick = false;
    var TAP_MAX_MS = 300;     // quicker than this with no drag = tap
    var AIM_MIN_PX = 14;      // drag past this to pick a direction
    function renderDashAim(dx) {
      var clamped = Math.max(-20, Math.min(20, dx));
      dashKnob.style.transform = "translate(calc(-50% + " + clamped + "px), -50%) scale(1)";
      dashAimDir = dx <= -AIM_MIN_PX ? -1 : dx >= AIM_MIN_PX ? 1 : 0;
      dashBtn.setAttribute("data-dir", String(dashAimDir));
      dashKnob.textContent = dashAimDir < 0 ? "◀" : dashAimDir > 0 ? "▶" : "✦";
      if (dashAimDir !== 0) {
        showDashHint("Lepas untuk dash ke " + (dashAimDir < 0 ? "kiri ◀" : "kanan ▶"), true);
      } else if (performance.now() - dashStartTime > 200) {
        // only nag once it is clearly a hold, not during a quick tap
        showDashHint("Geser ◀ / ▶ lalu lepas", true);
      }
    }
    function endDashAim() {
      dashBtn.classList.remove("aiming");
      dashBtn.removeAttribute("data-dir");
      dashKnob.style.transform = "";
      dashKnob.textContent = "✦";
    }
    dashBtn.addEventListener("pointerdown", function (event) {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      suppressDashClick = true; // pointer path decides; ignore the click after
      if (!enhanceUnlocked) { showDashHint("Dash terkunci — belum dapat enhance"); return; }
      if (dashCooldownLeft() > 0) {
        showDashHint("Dash cooldown… " + (dashCooldownLeft() / 1000).toFixed(1) + " dtk");
        return;
      }
      dashPointerId = event.pointerId;
      dashStartX = event.clientX;
      dashStartTime = performance.now();
      dashAimDir = 0;
      dashBtn.classList.add("aiming");
      renderDashAim(0);
      setTimeout(function () {
        if (dashPointerId !== null && dashAimDir === 0) {
          showDashHint("Geser ◀ / ▶ lalu lepas", true);
        }
      }, 220);
      try { dashBtn.setPointerCapture(event.pointerId); } catch (err) {}
      event.preventDefault();
    });
    dashBtn.addEventListener("pointermove", function (event) {
      if (event.pointerId !== dashPointerId) return;
      renderDashAim(event.clientX - dashStartX);
      event.preventDefault();
    });
    function releaseDash(event) {
      if (event.pointerId !== dashPointerId) return;
      dashPointerId = null;
      var heldMs = performance.now() - dashStartTime;
      var dir = dashAimDir;
      endDashAim();
      if (dir !== 0) {
        hideDashHint();
        attemptDash(dir, "analog"); // hold + drag, release = dash that way
      } else if (heldMs <= TAP_MAX_MS) {
        hideDashHint();
        attemptDash(lastDirection, "tap"); // quick tap = last analog direction
      } else {
        // held with no clear direction: no dash, explain instead
        showDashHint("Tidak dash — geser ◀ / ▶ dulu, atau tap cepat");
      }
    }
    dashBtn.addEventListener("pointerup", releaseDash);
    dashBtn.addEventListener("pointercancel", function (event) {
      if (event.pointerId !== dashPointerId) return;
      dashPointerId = null;
      endDashAim();
      hideDashHint();
    });
    dashBtn.addEventListener("click", function () {
      if (suppressDashClick) { suppressDashClick = false; return; }
      attemptDash(lastDirection, "tap"); // keyboard Enter/Space
    });

    fireBtn.addEventListener("click", function () {
      if (!enhanceUnlocked) {
        showDashHint("Fire terkunci — belum dapat enhance");
        return;
      }
      showDashHint("Fire ✦");
    });

    /* Enhance preview toggle: one switch drives both Dash and Fire */
    var enhanceButtons = document.querySelectorAll("[data-enhance]");
    function setEnhance(unlocked) {
      enhanceUnlocked = unlocked;
      [dashBtn, fireBtn].forEach(function (btn) {
        btn.classList.toggle("locked", !unlocked);
        btn.setAttribute("aria-disabled", String(!unlocked));
      });
      dashBtn.setAttribute("aria-label", unlocked
        ? "Dash: tap untuk dash ke arah terakhir, tahan dan geser kiri atau kanan lalu lepas untuk dash analog"
        : "Dash terkunci, belum dapat enhance");
      fireBtn.setAttribute("aria-label", unlocked ? "Fire" : "Fire terkunci, belum dapat enhance");
      enhanceButtons.forEach(function (btn) {
        var isActive = (btn.getAttribute("data-enhance") === "unlocked") === unlocked;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      });
      if (!unlocked && dashPointerId !== null) {
        dashPointerId = null;
        endDashAim();
      }
      showDashHint(unlocked ? "Enhance didapat — Dash & Fire terbuka ✦"
                            : "Belum dapat enhance — Dash & Fire terkunci");
    }
    enhanceButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        setEnhance(btn.getAttribute("data-enhance") === "unlocked");
      });
    });
    // preload the other poses so switching is instant
    Object.keys(poses).forEach(function (name) {
      var pre = new Image();
      pre.src = poses[name].src;
    });
  })();
