(function () {
  const TOTAL_DAYS = 30;
  const SECONDS_PER_DAY = 2.65; // ~80 seconds full dramatic 30-day run

  const HEADLINE_TEXTS = [
    'YIPRATMA MANŞETİ',
    'KISITLAMA KARARI',
    'YALNIZLAŞTIRMA',
    'MANİPÜLASYON',
    'BASKI DALGASI',
    'ASILSIZ İDDİA'
  ];

  const LETTER_MESSAGES = [
    'HALK SENİNLE!',
    'DESTEK MEKTUBU +MORAL',
    'AVUKAT GÖRÜŞÜ +DESTEK',
    'MİLYONLAR ARKANDA!',
    'DAYANIŞMA MESAJI!'
  ];

  const DEFLECT_WORDS = [
    'ASLA YILMAM!',
    'DİMDİK AYAKTA!',
    'İTİRAZ KABUL!',
    'MORAL TAM!',
    'HALK YANIMDA!'
  ];

  const PHASE_BANNERS = [
    { day: 1, eyebrow: '1. AŞAMA · GÜN 1-10', title: 'SİLİVRİ KOĞUŞU · DÜZEN KUR' },
    { day: 11, eyebrow: '2. AŞAMA · GÜN 11-20', title: 'BASKI ARTIYOR · DİRENCİ KORU' },
    { day: 21, eyebrow: '3. AŞAMA · GÜN 21-30', title: 'SON DİRENÇ · ŞAFAK YAKLAŞIYOR' }
  ];

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpColor(c1, c2, t) {
    const r = Math.round(lerp(c1[0], c2[0], t));
    const g = Math.round(lerp(c1[1], c2[1], t));
    const b = Math.round(lerp(c1[2], c2[2], t));
    return `rgb(${r},${g},${b})`;
  }

  class PrisonSurvivalGame {
    constructor(canvas, audio, hub, onExitToHub) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.audio = audio;
      this.hub = hub;
      this.onExitToHub = onExitToHub;

      this.active = false;
      this.rafId = null;
      this.lastTime = 0;
      this.bannerTimeout = null;
      this.victoryTimeout = null;

      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.ui = {
        hud: document.getElementById('m2Hud'),
        dayLabel: document.getElementById('m2DayLabel'),
        dayFill: document.getElementById('m2DayFill'),
        moralBar: document.getElementById('m2MoralBar'),
        moralVal: document.getElementById('m2MoralVal'),
        healthBar: document.getElementById('m2HealthBar'),
        healthVal: document.getElementById('m2HealthVal'),
        supportBar: document.getElementById('m2SupportBar'),
        supportVal: document.getElementById('m2SupportVal'),
        scoreVal: document.getElementById('m2ScoreVal'),
        comboBadge: document.getElementById('m2ComboBadge'),
        muteBtn: document.getElementById('m2MuteBtn'),
        pauseBtn: document.getElementById('m2PauseBtn'),
        controlsBar: document.getElementById('m2ControlsBar'),
        btnDesk: document.getElementById('m2BtnDesk'),
        btnMail: document.getElementById('m2BtnMail'),
        btnYard: document.getElementById('m2BtnYard'),
        btnDeflect: document.getElementById('m2BtnDeflect'),
        banner: document.getElementById('stageBanner'),
        bannerEyebrow: document.getElementById('bannerEyebrow'),
        bannerTitle: document.getElementById('bannerTitle'),
        startOverlay: document.getElementById('m2StartOverlay'),
        backToHubBtn: document.getElementById('m2BackToHubBtn'),
        startBtn: document.getElementById('m2StartBtn'),
        bestStrip: document.getElementById('m2BestStrip'),
        bestScoreVal: document.getElementById('m2BestScoreVal'),
        pauseOverlay: document.getElementById('m2PauseOverlay'),
        resumeBtn: document.getElementById('m2ResumeBtn'),
        restartPauseBtn: document.getElementById('m2RestartPauseBtn'),
        hubPauseBtn: document.getElementById('m2HubPauseBtn'),
        gameOverOverlay: document.getElementById('m2GameOverOverlay'),
        goReason: document.getElementById('m2GoReason'),
        goDays: document.getElementById('m2GoDays'),
        goScore: document.getElementById('m2GoScore'),
        goDeflected: document.getElementById('m2GoDeflected'),
        goLetters: document.getElementById('m2GoLetters'),
        retryBtn: document.getElementById('m2RetryBtn'),
        hubGoBtn: document.getElementById('m2HubGoBtn'),
        victoryOverlay: document.getElementById('m2VictoryOverlay'),
        vicScore: document.getElementById('m2VicScore'),
        vicDeflected: document.getElementById('m2VicDeflected'),
        vicLetters: document.getElementById('m2VicLetters'),
        vicRank: document.getElementById('m2VicRank'),
        nextUnlockBanner: document.getElementById('m2NextUnlockBanner'),
        nextUnlockTitle: document.getElementById('m2NextUnlockTitle'),
        hubVictoryBtn: document.getElementById('m2HubVictoryBtn'),
        playAgainBtn: document.getElementById('m2PlayAgainBtn')
      };

      this._onResize = this._onResize.bind(this);
      this._onKeyDown = this._onKeyDown.bind(this);
      this._onCanvasPointer = this._onCanvasPointer.bind(this);
      this._loop = this._loop.bind(this);

      this._initState('briefing');
      this._bindUI();
    }

    _bindUI() {
      if (this.ui.backToHubBtn) this.ui.backToHubBtn.addEventListener('click', () => this.exitToHub());
      if (this.ui.startBtn) this.ui.startBtn.addEventListener('click', () => this.startGame());
      if (this.ui.pauseBtn) {
        this.ui.pauseBtn.addEventListener('click', () => {
          if (this.state.phase === 'playing') this.pause();
          else if (this.state.phase === 'paused') this.resume();
        });
      }
      if (this.ui.muteBtn) {
        this.ui.muteBtn.addEventListener('click', () => {
          this.audio.init();
          const muted = this.audio.toggleMute();
          this.ui.muteBtn.textContent = muted ? '🔇' : '🔊';
          const m1Mute = document.getElementById('muteBtn');
          if (m1Mute) m1Mute.textContent = muted ? '🔇' : '🔊';
        });
      }
      if (this.ui.resumeBtn) this.ui.resumeBtn.addEventListener('click', () => this.resume());
      if (this.ui.restartPauseBtn) this.ui.restartPauseBtn.addEventListener('click', () => this.startGame());
      if (this.ui.hubPauseBtn) this.ui.hubPauseBtn.addEventListener('click', () => this.exitToHub());
      if (this.ui.retryBtn) this.ui.retryBtn.addEventListener('click', () => this.startGame());
      if (this.ui.hubGoBtn) this.ui.hubGoBtn.addEventListener('click', () => this.exitToHub());
      if (this.ui.hubVictoryBtn) this.ui.hubVictoryBtn.addEventListener('click', () => this.exitToHub());
      if (this.ui.playAgainBtn) this.ui.playAgainBtn.addEventListener('click', () => this.startGame());

      // Touch / quick action bar buttons
      const bindTap = (el, fn) => {
        if (!el) return;
        el.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (this.active && this.state.phase === 'playing') fn();
        });
      };
      bindTap(this.ui.btnDesk, () => this._triggerStation('desk'));
      bindTap(this.ui.btnMail, () => this._triggerStation('mail'));
      bindTap(this.ui.btnYard, () => this._triggerStation('yard'));
      bindTap(this.ui.btnDeflect, () => this._triggerDeflect());
    }

    openBriefing() {
      this.active = true;
      this._resizeCanvas();
      this._hideAllOverlays();
      this.ui.hud.classList.add('hidden');
      this.ui.controlsBar.classList.add('hidden');
      this._initState('briefing');
      this._refreshBestStrip();

      if (this.ui.muteBtn) {
        this.ui.muteBtn.textContent = this.audio.muted ? '🔇' : '🔊';
      }

      this.ui.startOverlay.classList.remove('hidden');
      window.addEventListener('resize', this._onResize);
      window.addEventListener('keydown', this._onKeyDown);
      this.canvas.addEventListener('pointerdown', this._onCanvasPointer);

      this.lastTime = performance.now();
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = requestAnimationFrame(this._loop);
    }

    unmount() {
      this.active = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.bannerTimeout) clearTimeout(this.bannerTimeout);
      if (this.victoryTimeout) clearTimeout(this.victoryTimeout);
      this._hideAllOverlays();
      this.ui.hud.classList.add('hidden');
      this.ui.controlsBar.classList.add('hidden');
      window.removeEventListener('resize', this._onResize);
      window.removeEventListener('keydown', this._onKeyDown);
      this.canvas.removeEventListener('pointerdown', this._onCanvasPointer);
    }

    exitToHub() {
      this.unmount();
      if (this.onExitToHub) this.onExitToHub();
    }

    _hideAllOverlays() {
      this.ui.startOverlay.classList.add('hidden');
      this.ui.pauseOverlay.classList.add('hidden');
      this.ui.gameOverOverlay.classList.add('hidden');
      this.ui.victoryOverlay.classList.add('hidden');
    }

    _refreshBestStrip() {
      if (!this.hub || !this.ui.bestStrip) return;
      const best = this.hub.store.getBestScore('hapishanede-ayakta-kal');
      if (best > 0) {
        this.ui.bestStrip.classList.remove('hidden');
        this.ui.bestScoreVal.textContent = best.toLocaleString('tr-TR');
      } else {
        this.ui.bestStrip.classList.add('hidden');
      }
    }

    _resizeCanvas() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this._computeLayout();
    }

    _onResize() {
      if (!this.active) return;
      this._resizeCanvas();
    }

    _computeLayout() {
      const W = this.width;
      const H = this.height;
      const floorY = Math.round(clamp(H * 0.78, 340, H - 105));
      const compact = W < 680;
      const padX = compact ? W * 0.14 : Math.max(120, W * 0.16);
      const span = W - padX * 2;

      this.layout = {
        floorY,
        stations: {
          desk: { id: 'desk', key: '1', label: 'KİTAPLIK & NOT', x: padX + span * 0.08, y: floorY, r: compact ? 52 : 68 },
          mail: { id: 'mail', key: '2', label: 'MEKTUP & AVUKAT', x: padX + span * 0.5, y: floorY - (compact ? 115 : 135), r: compact ? 50 : 64 },
          yard: { id: 'yard', key: '3', label: 'AVLU EGZERSİZİ', x: padX + span * 0.92, y: floorY, r: compact ? 52 : 68 }
        }
      };
    }

    _initState(phase) {
      this._computeLayout();
      const midX = this.width * 0.5;
      const floorY = this.layout.floorY;

      this.state = {
        phase, // 'briefing' | 'playing' | 'paused' | 'victory_anim' | 'victory' | 'gameover'
        time: 0,
        elapsed: 0,
        dayFloat: 1,
        day: 1,
        stageShown: 0,
        moral: 86,
        health: 86,
        support: 82,
        score: 0,
        combo: 0,
        maxCombo: 0,
        comboTimer: 0,
        deflectedCount: 0,
        lettersCollected: 0,
        notesWritten: 0,
        exercisesDone: 0,
        shakeTime: 0,
        shakeDuration: 0.2,
        shakeIntensity: 0,
        damageFlash: 0,
        hitstop: 0,
        // Character state inside cell/courtyard
        ekrem: {
          x: midX,
          targetX: midX,
          y: floorY,
          facing: 1,
          action: 'idle', // 'idle' | 'study' | 'mail' | 'exercise' | 'deflect'
          actionTimer: 0,
          walkPhase: 0
        },
        // Station interactive states
        deskCooldown: 0,
        yardCooldown: 0,
        mailReady: 1, // starts with 1 letter waiting!
        mailSpawnTimer: 4.5,
        // Active timing ring mini-challenge (optional bonus when pressing station again or automatic!)
        timingChallenge: null, // { station, cursor: 0..1, dir: 1, sweetStart, sweetEnd, duration, life }
        // Incoming crimson pressure headlines / restriction waves
        threats: [],
        threatTimer: 2.8,
        // Visual FX
        particles: [],
        popups: [],
        rainDrops: this._createRain()
      };

      this._updateHUD();
    }

    _createRain() {
      const arr = [];
      for (let i = 0; i < 36; i++) {
        arr.push({ x: Math.random(), y: Math.random(), speed: 0.6 + Math.random() * 0.8 });
      }
      return arr;
    }

    startGame() {
      if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
      this.audio.init();
      if (this.victoryTimeout) clearTimeout(this.victoryTimeout);
      this._hideAllOverlays();
      this._initState('playing');
      this.ui.hud.classList.remove('hidden');
      this.ui.controlsBar.classList.remove('hidden');
      this._showBanner(PHASE_BANNERS[0].eyebrow, PHASE_BANNERS[0].title);
      this.lastTime = performance.now();
    }

    pause() {
      if (this.state.phase !== 'playing') return;
      this.state.phase = 'paused';
      this.ui.pauseOverlay.classList.remove('hidden');
    }

    resume() {
      if (this.state.phase !== 'paused') return;
      this.state.phase = 'playing';
      this.ui.pauseOverlay.classList.add('hidden');
      this.lastTime = performance.now();
    }

    _showBanner(eyebrow, title) {
      if (this.bannerTimeout) clearTimeout(this.bannerTimeout);
      this.ui.bannerEyebrow.textContent = eyebrow;
      this.ui.bannerTitle.textContent = title;
      this.ui.banner.classList.remove('hidden');
      this.ui.banner.style.animation = 'none';
      void this.ui.banner.offsetWidth;
      this.ui.banner.style.animation = '';
      this.bannerTimeout = setTimeout(() => {
        this.ui.banner.classList.add('hidden');
      }, 2700);
    }

    _onKeyDown(e) {
      if (!this.active) return;

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (this.state.phase === 'playing') this.pause();
        else if (this.state.phase === 'paused') this.resume();
        return;
      }

      if (this.state.phase === 'briefing' && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        this.startGame();
        return;
      }

      if (this.state.phase === 'gameover' && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        this.startGame();
        return;
      }

      if (this.state.phase !== 'playing') return;

      if (['Space', 'Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
        e.preventDefault();
      }

      if (e.repeat) return;

      if (e.code === 'Digit1' || e.code === 'KeyA' || e.code === 'ArrowLeft') {
        this._triggerStation('desk');
      } else if (e.code === 'Digit2' || e.code === 'KeyW' || e.code === 'ArrowUp') {
        this._triggerStation('mail');
      } else if (e.code === 'Digit3' || e.code === 'KeyD' || e.code === 'ArrowRight') {
        this._triggerStation('yard');
      } else if (e.code === 'Digit4' || e.code === 'KeyF' || e.code === 'Space') {
        // If a timing challenge is open and there are no urgent threats right in face, Space locks the timing needle!
        if (e.code === 'Space' && this.state.timingChallenge) {
          this._resolveTimingChallenge();
        } else {
          this._triggerDeflect();
        }
      }
    }

    _onCanvasPointer(e) {
      if (!this.active || this.state.phase !== 'playing') return;
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // 1. Check direct tap on any incoming red pressure threat first!
      for (let i = this.state.threats.length - 1; i >= 0; i--) {
        const th = this.state.threats[i];
        if (th.deflected) continue;
        if (x >= th.x - th.w * 0.55 && x <= th.x + th.w * 0.55 && y >= th.y - th.h * 0.65 && y <= th.y + th.h * 0.65) {
          this._deflectThreat(th);
          return;
        }
      }

      // 2. Check if active timing ring is open and tapped
      if (this.state.timingChallenge) {
        this._resolveTimingChallenge();
        return;
      }

      // 3. Check stations
      const st = this.layout.stations;
      if (Math.hypot(x - st.desk.x, y - (st.desk.y - 52)) < 95) {
        this._triggerStation('desk');
        return;
      }
      if (Math.hypot(x - st.mail.x, y - st.mail.y) < 88) {
        this._triggerStation('mail');
        return;
      }
      if (Math.hypot(x - st.yard.x, y - (st.yard.y - 52)) < 95) {
        this._triggerStation('yard');
        return;
      }

      // 4. Fallback tap anywhere deflects nearest threat if one exists
      if (this.state.threats.some((t) => !t.deflected)) {
        this._triggerDeflect();
      }
    }

    _triggerStation(id) {
      const s = this.state;
      const st = this.layout.stations[id];

      // If timing challenge is already open for this same station, resolve it!
      if (s.timingChallenge && s.timingChallenge.station === id) {
        this._resolveTimingChallenge();
        return;
      }

      if (id === 'mail') {
        s.ekrem.targetX = st.x;
        s.ekrem.action = 'mail';
        s.ekrem.actionTimer = 0.55;
        if (s.mailReady > 0) {
          const count = s.mailReady;
          s.mailReady = 0;
          s.lettersCollected += count;
          this._incrementCombo();
          const mult = this._comboMult();
          const pts = 65 * count * mult;
          s.score += pts;
          s.moral = clamp(s.moral + 15 * count, 0, 100);
          s.support = clamp(s.support + 12 * count, 0, 100);
          this.audio.playCollect('midterm', s.combo);
          const msg = LETTER_MESSAGES[s.lettersCollected % LETTER_MESSAGES.length];
          this._addPopup(st.x, st.y - 34, `${msg} +${pts}`, '#ffe08a', true);
          this._spawnSparkles(st.x, st.y, 12, '#ffe08a');
          this._spawnPapers(st.x, st.y, 6, '#fff8dc');
        } else {
          this._addPopup(st.x, st.y - 26, 'YENİ MEKTUP BEKLENİYOR...', '#b6bfd1', false);
        }
        return;
      }

      if (id === 'desk') {
        if (s.deskCooldown > 0) return;
        s.ekrem.targetX = st.x + 22;
        s.ekrem.action = 'study';
        s.ekrem.actionTimer = 0.9;
        // Open crisp precision timing bar right above desk
        s.timingChallenge = {
          station: 'desk',
          x: st.x,
          y: st.y - 140,
          cursor: 0,
          speed: 1.55 + (s.day / TOTAL_DAYS) * 0.55,
          dir: 1,
          sweetStart: 0.34,
          sweetEnd: 0.66,
          life: 2.1
        };
        this.audio.playJump(false);
        return;
      }

      if (id === 'yard') {
        if (s.yardCooldown > 0) return;
        s.ekrem.targetX = st.x - 24;
        s.ekrem.action = 'exercise';
        s.ekrem.actionTimer = 0.9;
        s.timingChallenge = {
          station: 'yard',
          x: st.x,
          y: st.y - 140,
          cursor: 0,
          speed: 1.48 + (s.day / TOTAL_DAYS) * 0.52,
          dir: 1,
          sweetStart: 0.32,
          sweetEnd: 0.68,
          life: 2.1
        };
        this.audio.playJump(false);
      }
    }

    _resolveTimingChallenge() {
      const s = this.state;
      const tc = s.timingChallenge;
      if (!tc) return;

      const inSweet = tc.cursor >= tc.sweetStart && tc.cursor <= tc.sweetEnd;
      const perfect = tc.cursor >= 0.44 && tc.cursor <= 0.56;
      s.timingChallenge = null;

      if (tc.station === 'desk') {
        s.deskCooldown = 1.65;
        s.notesWritten += 1;
        if (inSweet) {
          this._incrementCombo();
          const pts = (perfect ? 110 : 75) * this._comboMult();
          s.score += pts;
          s.support = clamp(s.support + (perfect ? 22 : 16), 0, 100);
          s.moral = clamp(s.moral + (perfect ? 10 : 6), 0, 100);
          this.audio.playCollect(perfect ? 'transcript' : 'midterm', s.combo);
          this._addPopup(tc.x, tc.y - 10, perfect ? `KUSURSUZ STRATEJİ! +${pts}` : `NOT ALINDI! +${pts}`, '#ffe08a', true);
          this._spawnSparkles(tc.x, tc.y + 30, 14, '#ffe08a');
        } else {
          s.score += 25;
          s.support = clamp(s.support + 7, 0, 100);
          this.audio.playCollect('exam', 0);
          this._addPopup(tc.x, tc.y - 10, 'KISA NOT +25', '#cbd5e1', false);
        }
      } else if (tc.station === 'yard') {
        s.yardCooldown = 1.65;
        s.exercisesDone += 1;
        if (inSweet) {
          this._incrementCombo();
          const pts = (perfect ? 110 : 75) * this._comboMult();
          s.score += pts;
          s.health = clamp(s.health + (perfect ? 24 : 17), 0, 100);
          s.moral = clamp(s.moral + (perfect ? 10 : 6), 0, 100);
          this.audio.playCollect(perfect ? 'transcript' : 'midterm', s.combo);
          this._addPopup(tc.x, tc.y - 10, perfect ? `ZİNDE ADIM! +${pts}` : `AVLU YÜRÜYÜŞÜ! +${pts}`, '#4ade80', true);
          this._spawnSparkles(tc.x, tc.y + 30, 14, '#4ade80');
        } else {
          s.score += 25;
          s.health = clamp(s.health + 8, 0, 100);
          this.audio.playCollect('exam', 0);
          this._addPopup(tc.x, tc.y - 10, 'HAFİF NEFES +25', '#cbd5e1', false);
        }
      }
    }

    _triggerDeflect() {
      const s = this.state;
      // Find the most dangerous (closest/oldest) active threat
      let target = null;
      let bestUrgency = -Infinity;
      for (const th of s.threats) {
        if (th.deflected) continue;
        const urgency = th.age / th.maxAge;
        if (urgency > bestUrgency) {
          bestUrgency = urgency;
          target = th;
        }
      }

      if (target) {
        this._deflectThreat(target);
      } else {
        // Still play a confident stance swing
        s.ekrem.action = 'deflect';
        s.ekrem.actionTimer = 0.25;
        this.audio.playSlapSwing();
      }
    }

    _deflectThreat(th) {
      const s = this.state;
      th.deflected = true;
      th.vx = (th.x < this.width * 0.5 ? -1 : 1) * (360 + Math.random() * 140);
      th.vy = -360 - Math.random() * 110;
      th.spinSpeed = (Math.random() < 0.5 ? -1 : 1) * 11;

      s.ekrem.action = 'deflect';
      s.ekrem.actionTimer = 0.32;
      s.ekrem.facing = th.x >= s.ekrem.x ? 1 : -1;

      s.deflectedCount += 1;
      this._incrementCombo();
      const mult = this._comboMult();
      const pts = 85 * mult;
      s.score += pts;
      s.moral = clamp(s.moral + 6, 0, 100);

      const word = DEFLECT_WORDS[s.deflectedCount % DEFLECT_WORDS.length];
      this.audio.playSlapHit(s.combo);
      s.hitstop = 0.04;
      this._triggerShake(9, 0.2);

      this._addPopup(th.x, th.y - 16, `${word} +${pts}`, '#ffe08a', true);
      this._spawnRing(th.x, th.y, 16, 68, 'rgba(255, 224, 138, 0.92)');
      this._spawnPapers(th.x, th.y, 12, '#fecaca');
      this._spawnSparkles(th.x, th.y, 8, '#ffe08a');
    }

    _incrementCombo() {
      this.state.combo += 1;
      if (this.state.combo > this.state.maxCombo) this.state.maxCombo = this.state.combo;
      this.state.comboTimer = 4.2;
    }

    _comboMult() {
      if (this.state.combo >= 10) return 4;
      if (this.state.combo >= 5) return 3;
      if (this.state.combo >= 3) return 2;
      return 1;
    }

    _triggerShake(intensity, duration) {
      this.state.shakeIntensity = Math.max(this.state.shakeIntensity, intensity);
      this.state.shakeDuration = duration;
      this.state.shakeTime = duration;
    }

    _loop(now) {
      if (!this.active) return;
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      this._update(dt);
      this._render();

      this.rafId = requestAnimationFrame(this._loop);
    }

    _update(dt) {
      const s = this.state;
      s.time += dt;

      if (s.phase === 'paused' || s.phase === 'gameover' || s.phase === 'victory') {
        this._updateParticles(dt * 0.45);
        return;
      }

      if (s.phase === 'briefing') {
        // Calm living ambient scene behind briefing modal
        s.ekrem.walkPhase += dt * 2.2;
        return;
      }

      if (s.hitstop > 0) {
        s.hitstop -= dt;
        this._updateParticles(dt * 0.35);
        return;
      }

      if (s.shakeTime > 0) s.shakeTime = Math.max(0, s.shakeTime - dt);
      if (s.damageFlash > 0) s.damageFlash = Math.max(0, s.damageFlash - dt * 2.5);

      if (s.phase === 'victory_anim') {
        this._updateParticles(dt);
        this._updatePopups(dt);
        return;
      }

      // === PLAYING ===
      s.elapsed += dt;
      s.dayFloat = 1 + s.elapsed / SECONDS_PER_DAY;
      const newDay = Math.min(TOTAL_DAYS, Math.floor(s.dayFloat));

      if (newDay > s.day) {
        s.day = newDay;
        s.score += 35; // Survived another day!
        for (let i = PHASE_BANNERS.length - 1; i >= 0; i--) {
          if (s.day >= PHASE_BANNERS[i].day && s.stageShown < i) {
            s.stageShown = i;
            this.audio.playStageUp();
            this._showBanner(PHASE_BANNERS[i].eyebrow, PHASE_BANNERS[i].title);
            break;
          }
        }
      }

      const progress = clamp((s.dayFloat - 1) / TOTAL_DAYS, 0, 1);
      if (s.dayFloat >= TOTAL_DAYS + 1) {
        this._triggerVictory();
        return;
      }

      // Dynamic background music pulse
      this.audio.updateMusic(dt, 0.18 + progress * 0.72, true);

      // Cooldowns & combo decay
      if (s.deskCooldown > 0) s.deskCooldown = Math.max(0, s.deskCooldown - dt);
      if (s.yardCooldown > 0) s.yardCooldown = Math.max(0, s.yardCooldown - dt);
      if (s.combo > 0) {
        s.comboTimer -= dt;
        if (s.comboTimer <= 0) s.combo = 0;
      }

      // Passive drain scales smoothly across the 30 days
      const activeThreatCount = s.threats.filter((t) => !t.deflected).length;
      const drainScale = 1 + progress * 0.85;
      s.moral = clamp(s.moral - (2.35 * drainScale + activeThreatCount * 1.9) * dt, 0, 100);
      s.health = clamp(s.health - (2.1 * drainScale + activeThreatCount * 0.7) * dt, 0, 100);
      s.support = clamp(s.support - (2.2 * drainScale + activeThreatCount * 1.1) * dt, 0, 100);

      // Support mail arrival
      s.mailSpawnTimer -= dt;
      if (s.mailSpawnTimer <= 0) {
        if (s.mailReady < 3) {
          s.mailReady += 1;
          const mailSt = this.layout.stations.mail;
          this._spawnSparkles(mailSt.x, mailSt.y, 7, '#ffe08a');
        }
        s.mailSpawnTimer = Math.max(3.1, 5.4 - progress * 1.8);
      }

      // Update timing mini-challenge if active
      if (s.timingChallenge) {
        const tc = s.timingChallenge;
        tc.cursor += tc.dir * tc.speed * dt;
        if (tc.cursor >= 1) {
          tc.cursor = 1;
          tc.dir = -1;
        } else if (tc.cursor <= 0) {
          tc.cursor = 0;
          tc.dir = 1;
        }
        tc.life -= dt;
        if (tc.life <= 0) {
          this._resolveTimingChallenge();
        }
      }

      // Spawn crimson pressure headlines / restriction waves
      s.threatTimer -= dt;
      if (s.threatTimer <= 0 && activeThreatCount < 4) {
        this._spawnThreat(progress);
        const minGap = 1.25;
        const gap = Math.max(minGap, 3.6 - progress * 2.15) + (Math.random() - 0.3) * 0.6;
        s.threatTimer = gap;
      }

      // Update threats
      for (let i = s.threats.length - 1; i >= 0; i--) {
        const th = s.threats[i];
        if (th.deflected) {
          th.x += th.vx * dt;
          th.y += th.vy * dt;
          th.vy += 1100 * dt;
          th.rot += th.spinSpeed * dt;
          th.fade -= dt * 1.3;
          if (th.fade <= 0) s.threats.splice(i, 1);
          continue;
        }

        th.age += dt;
        // Gently drift toward target float position
        th.x += (th.targetX - th.x) * Math.min(1, dt * 3.8);
        th.y += (th.targetY - th.y) * Math.min(1, dt * 3.8);

        // If ignored until timer expires -> bursts and deals stat hit!
        if (th.age >= th.maxAge) {
          s.threats.splice(i, 1);
          s.moral = clamp(s.moral - 14, 0, 100);
          s.support = clamp(s.support - 8, 0, 100);
          s.combo = 0;
          s.damageFlash = 0.9;
          this._triggerShake(11, 0.28);
          this.audio.playHit();
          this._addPopup(th.x, th.y, 'BASKI ETKİLEDİ! -14 MORAL', '#ff6b6b', true);
          this._spawnPapers(th.x, th.y, 10, '#fca5a5');
        }
      }

      // Move Ekrem smoothly toward target station
      const ek = s.ekrem;
      const dx = ek.targetX - ek.x;
      if (Math.abs(dx) > 4) {
        ek.facing = dx > 0 ? 1 : -1;
        ek.x += Math.sign(dx) * Math.min(Math.abs(dx), 360 * dt);
        ek.walkPhase += dt * 13;
      } else if (ek.action === 'exercise') {
        ek.walkPhase += dt * 15;
      } else {
        ek.walkPhase += dt * 2.5;
      }
      if (ek.actionTimer > 0) {
        ek.actionTimer -= dt;
        if (ek.actionTimer <= 0) ek.action = 'idle';
      }

      // Update rain streaks during Days 11-24
      for (const r of s.rainDrops) {
        r.y += r.speed * dt;
        if (r.y > 1) {
          r.y = 0;
          r.x = Math.random();
        }
      }

      this._updateParticles(dt);
      this._updatePopups(dt);
      this._updateHUD();

      // Check loss condition
      if (s.moral <= 0 || s.health <= 0 || s.support <= 0) {
        let reason = 'Yoğun baskı altında moralin tükendi — tekrar toparlan ve devam et!';
        if (s.health <= 0) reason = 'Avlu yürüyüşünü ihmal ettin, sağlığın düştü!';
        else if (s.support <= 0) reason = 'Notlarını ve mektupları aksattın, dışarıyla bağ zayıfladı!';
        this._triggerGameOver(reason);
      }
    }

    _spawnThreat(progress) {
      const W = this.width;
      const H = this.height;
      const fromLeft = Math.random() < 0.5;
      const label = HEADLINE_TEXTS[Math.floor(Math.random() * HEADLINE_TEXTS.length)];
      const safeMinX = Math.max(105, W * 0.18);
      const safeMaxX = Math.min(W - 105, W * 0.82);
      const targetX = safeMinX + Math.random() * (safeMaxX - safeMinX);
      const targetY = clamp(H * 0.28 + Math.random() * (H * 0.24), 130, this.layout.floorY - 140);

      this.state.threats.push({
        label,
        x: fromLeft ? -110 : W + 110,
        y: targetY - 25,
        targetX,
        targetY,
        w: this.width < 600 ? 156 : 186,
        h: 54,
        age: 0,
        maxAge: Math.max(4.1, 6.8 - progress * 2.3),
        deflected: false,
        vx: 0,
        vy: 0,
        rot: (Math.random() - 0.5) * 0.08,
        spinSpeed: 0,
        fade: 1,
        phase: Math.random() * 6
      });
    }

    _triggerGameOver(reason) {
      const s = this.state;
      s.phase = 'gameover';
      this.audio.playGameOver();
      if (this.hub) {
        this.hub.store.recordScore('hapishanede-ayakta-kal', s.score);
      }

      this.ui.goReason.textContent = reason;
      this.ui.goDays.textContent = `${s.day} / ${TOTAL_DAYS}. Gün`;
      this.ui.goScore.textContent = Math.floor(s.score).toLocaleString('tr-TR');
      this.ui.goDeflected.textContent = s.deflectedCount;
      this.ui.goLetters.textContent = s.lettersCollected;

      const stamp = document.getElementById('m2FailStamp');
      if (stamp) {
        stamp.style.animation = 'none';
        void stamp.offsetWidth;
        stamp.style.animation = '';
      }
      this.ui.gameOverOverlay.classList.remove('hidden');
    }

    _triggerVictory() {
      const s = this.state;
      s.phase = 'victory_anim';
      s.day = TOTAL_DAYS;
      s.score += 650; // 30-day completion bonus!
      s.threats = [];
      s.timingChallenge = null;
      this._updateHUD();
      this.audio.playVictory();

      let unlockResult = null;
      if (this.hub) {
        unlockResult = this.hub.store.completeMission('hapishanede-ayakta-kal', s.score);
      }

      this._addPopup(this.width * 0.5, this.layout.floorY - 140, '30 GÜN DİMDİK AYAKTA! +650', '#ffe08a', true);
      this._spawnConfetti(this.width * 0.5, this.height * 0.42, 85);

      const avg = (s.moral + s.health + s.support) / 3;
      let rank = 'Sarsılmaz Direnç';
      if (avg >= 78) rank = 'Efsane İrade';
      else if (avg >= 58) rank = 'Dimdik Ayakta';

      this.ui.vicScore.textContent = Math.floor(s.score).toLocaleString('tr-TR');
      this.ui.vicDeflected.textContent = s.deflectedCount;
      this.ui.vicLetters.textContent = s.lettersCollected;
      this.ui.vicRank.textContent = rank;

      if (this.ui.nextUnlockBanner) {
        if (unlockResult && unlockResult.nextMission) {
          this.ui.nextUnlockTitle.textContent = `${unlockResult.nextMission.order}. Görev: ${unlockResult.nextMission.title}`;
          this.ui.nextUnlockBanner.classList.remove('hidden');
        } else {
          this.ui.nextUnlockBanner.classList.add('hidden');
        }
      }

      this.victoryTimeout = setTimeout(() => {
        s.phase = 'victory';
        const stamp = document.getElementById('m2ApprovedStamp');
        if (stamp) {
          stamp.style.animation = 'none';
          void stamp.offsetWidth;
          stamp.style.animation = '';
        }
        this.ui.victoryOverlay.classList.remove('hidden');
      }, 1150);
    }

    _updateHUD() {
      const s = this.state;
      const pct = clamp(((s.dayFloat - 1) / TOTAL_DAYS) * 100, 0, 100);
      this.ui.dayLabel.textContent = `${Math.min(TOTAL_DAYS, s.day)} / ${TOTAL_DAYS}. GÜN`;
      this.ui.dayFill.style.width = `${pct}%`;

      this.ui.moralBar.style.width = `${s.moral}%`;
      this.ui.moralVal.textContent = `${Math.round(s.moral)}%`;
      this.ui.moralBar.classList.toggle('low', s.moral < 30);

      this.ui.healthBar.style.width = `${s.health}%`;
      this.ui.healthVal.textContent = `${Math.round(s.health)}%`;
      this.ui.healthBar.classList.toggle('low', s.health < 30);

      this.ui.supportBar.style.width = `${s.support}%`;
      this.ui.supportVal.textContent = `${Math.round(s.support)}%`;
      this.ui.supportBar.classList.toggle('low', s.support < 30);

      this.ui.scoreVal.textContent = Math.floor(s.score).toLocaleString('tr-TR');

      const mult = this._comboMult();
      if (mult > 1) {
        this.ui.comboBadge.classList.remove('hidden');
        this.ui.comboBadge.textContent = `x${mult} (${s.combo})`;
      } else {
        this.ui.comboBadge.classList.add('hidden');
      }

      // Highlight urgent buttons
      if (this.ui.btnMail) {
        this.ui.btnMail.classList.toggle('btn-pulse', s.mailReady > 0);
        this.ui.btnMail.textContent = s.mailReady > 0 ? `✉ MEKTUP (${s.mailReady})` : '✉ MEKTUP';
      }
      if (this.ui.btnDeflect) {
        const hasThreats = s.threats.some((t) => !t.deflected);
        this.ui.btnDeflect.classList.toggle('btn-pulse', hasThreats);
      }
    }

    // ==================== RENDERING ====================
    _render() {
      const ctx = this.ctx;
      const W = this.width;
      const H = this.height;
      const s = this.state;
      const floorY = this.layout.floorY;

      ctx.save();
      if (s.shakeTime > 0) {
        const mag = s.shakeIntensity * (s.shakeTime / s.shakeDuration);
        ctx.translate((Math.random() * 2 - 1) * mag, (Math.random() * 2 - 1) * mag * 0.7);
      }

      const progress = clamp((s.dayFloat - 1) / TOTAL_DAYS, 0, 1);
      const dayCycle = (s.dayFloat % 1); // 0 -> 1 inside each day

      this._drawCellEnvironment(ctx, W, H, floorY, progress, dayCycle, s.time);
      this._drawStations(ctx, s);
      this._drawEkremInCell(ctx, s.ekrem, s.time);
      this._drawTimingChallenge(ctx, s.timingChallenge);
      this._drawThreats(ctx, s.threats, s.time);
      this._drawParticles(ctx, s.particles);
      this._drawPopups(ctx, s.popups);

      // Low-stat tension vignette
      const minStat = Math.min(s.moral, s.health, s.support);
      if (minStat < 32 && s.phase === 'playing') {
        const pulse = 0.55 + Math.sin(s.time * 7) * 0.35;
        const alpha = ((32 - minStat) / 32) * 0.35 * pulse;
        const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.2, W * 0.5, H * 0.5, W * 0.72);
        vig.addColorStop(0, 'rgba(217, 42, 46, 0)');
        vig.addColorStop(1, `rgba(217, 42, 46, ${alpha})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, W, H);
      }

      if (s.damageFlash > 0) {
        ctx.fillStyle = `rgba(217, 42, 46, ${s.damageFlash * 0.35})`;
        ctx.fillRect(-20, -20, W + 40, H + 40);
      }

      ctx.restore();
    }

    _drawCellEnvironment(ctx, W, H, floorY, progress, dayCycle, time) {
      // Back wall stone/concrete gradient (warm editorial moody palette)
      const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
      wallGrad.addColorStop(0, '#182032');
      wallGrad.addColorStop(0.55, '#252e42');
      wallGrad.addColorStop(1, '#1d2434');
      ctx.fillStyle = wallGrad;
      ctx.fillRect(0, 0, W, floorY);

      // Subtle architectural concrete block seams
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
      ctx.lineWidth = 1;
      for (let y = 70; y < floorY; y += 54) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      for (let x = 0; x < W; x += 110) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, floorY);
        ctx.stroke();
      }

      // High arched barred window (left-center) + Sunlit Courtyard Doorway (right)
      const winW = Math.min(200, W * 0.24);
      const winH = 116;
      const winX = W * 0.28 - winW * 0.5;
      const winY = Math.max(108, floorY * 0.23);

      // Sky outside window transitions cleanly to bright golden sunrise on final days!
      let skyTop, skyBot;
      if (progress > 0.82) {
        const t = (progress - 0.82) / 0.18;
        skyTop = lerpColor([42, 62, 108], [74, 122, 188], t);
        skyBot = lerpColor([236, 152, 92], [255, 224, 146], t);
      } else {
        const dusk = Math.sin(dayCycle * Math.PI);
        skyTop = lerpColor([24, 34, 62], [68, 108, 162], dusk);
        skyBot = lerpColor([58, 72, 102], [244, 188, 126], dusk);
      }

      const skyGrad = ctx.createLinearGradient(0, winY, 0, winY + winH);
      skyGrad.addColorStop(0, skyTop);
      skyGrad.addColorStop(1, skyBot);
      ctx.fillStyle = skyGrad;
      ctx.beginPath();
      ctx.roundRect(winX, winY, winW, winH, [18, 18, 4, 4]);
      ctx.fill();

      // Subtle rain streaks outside during middle phase (Days 11-23)
      if (this.state.day >= 11 && this.state.day <= 23) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(winX, winY, winW, winH, [18, 18, 4, 4]);
        ctx.clip();
        ctx.strokeStyle = 'rgba(210, 230, 255, 0.35)';
        ctx.lineWidth = 1.2;
        for (const r of this.state.rainDrops) {
          const rx = winX + r.x * winW;
          const ry = winY + r.y * winH;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 4, ry + 14);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Iron window bars
      ctx.fillStyle = '#121724';
      const barCount = 5;
      for (let i = 1; i < barCount; i++) {
        ctx.fillRect(winX + (winW / barCount) * i - 3, winY, 6, winH);
      }
      ctx.fillRect(winX, winY + winH * 0.52, winW, 5);
      ctx.strokeStyle = '#394359';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(winX, winY, winW, winH, [18, 18, 4, 4]);
      ctx.stroke();

      // Volumetric golden light beam pouring diagonally from window onto floor
      const beamAlpha = progress > 0.8 ? 0.18 : 0.09 + Math.sin(dayCycle * Math.PI) * 0.06;
      const beamGrad = ctx.createLinearGradient(winX + winW * 0.5, winY + winH, winX + winW * 1.4, floorY + 50);
      beamGrad.addColorStop(0, `rgba(255, 224, 146, ${beamAlpha})`);
      beamGrad.addColorStop(1, 'rgba(255, 224, 146, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(winX, winY + winH);
      ctx.lineTo(winX + winW, winY + winH);
      ctx.lineTo(winX + winW * 1.9, floorY + 40);
      ctx.lineTo(winX + winW * 0.35, floorY + 40);
      ctx.closePath();
      ctx.fill();

      // Floor surface with warm stone sheen
      const floorGrad = ctx.createLinearGradient(0, floorY, 0, H);
      floorGrad.addColorStop(0, '#363c4c');
      floorGrad.addColorStop(0.35, '#252a38');
      floorGrad.addColorStop(1, '#141824');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, floorY, W, H - floorY);

      // Baseboard trim
      ctx.fillStyle = '#141926';
      ctx.fillRect(0, floorY - 8, W, 10);

      // Subtle golden light patch on floor from window
      ctx.fillStyle = `rgba(255, 224, 150, ${beamAlpha * 0.6})`;
      ctx.beginPath();
      ctx.ellipse(winX + winW * 1.05, floorY + 24, winW * 0.65, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    _drawStations(ctx, s) {
      const st = this.layout.stations;

      // === 1. DESK / BOOKSHELF (Left) ===
      {
        const d = st.desk;
        const ready = s.deskCooldown <= 0;
        ctx.save();
        ctx.translate(d.x, d.y);

        // Wooden writing desk
        ctx.fillStyle = '#5c3c24';
        ctx.fillRect(-46, -48, 92, 10);
        ctx.fillStyle = '#472d1a';
        ctx.fillRect(-40, -38, 10, 38);
        ctx.fillRect(30, -38, 10, 38);

        // Stack of books & golden notebook
        ctx.fillStyle = '#1e3a5f';
        ctx.fillRect(-34, -58, 28, 10);
        ctx.fillStyle = '#8b2635';
        ctx.fillRect(-31, -67, 24, 9);
        ctx.fillStyle = '#f5e6c8';
        ctx.fillRect(4, -54, 28, 6);

        // Warm desk lamp
        ctx.strokeStyle = '#d49d32';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(32, -48);
        ctx.lineTo(36, -74);
        ctx.lineTo(20, -82);
        ctx.stroke();
        const lampGlow = ctx.createRadialGradient(18, -76, 3, 18, -76, 52);
        lampGlow.addColorStop(0, 'rgba(255, 226, 145, 0.5)');
        lampGlow.addColorStop(1, 'rgba(255, 226, 145, 0)');
        ctx.fillStyle = lampGlow;
        ctx.beginPath();
        ctx.arc(18, -76, 52, 0, Math.PI * 2);
        ctx.fill();

        this._drawStationBadge(ctx, 0, -104, '[1] KİTAPLIK & NOT', ready ? (s.support < 45 ? 'urgent' : 'ready') : 'cool', s.time);
        ctx.restore();
      }

      // === 2. MAIL & LAWYER VISITOR HATCH (Center Wall) ===
      {
        const m = st.mail;
        const hasMail = s.mailReady > 0;
        ctx.save();
        ctx.translate(m.x, m.y);

        // Steel framed visitor/mail hatch
        ctx.fillStyle = '#1a2234';
        ctx.strokeStyle = hasMail ? '#e7be62' : '#4a556e';
        ctx.lineWidth = hasMail ? 2.5 : 2;
        ctx.beginPath();
        ctx.roundRect(-48, -32, 96, 62, 10);
        ctx.fill();
        ctx.stroke();

        // Mail slot & glowing envelopes
        ctx.fillStyle = '#0e1320';
        ctx.fillRect(-34, -4, 68, 10);

        if (hasMail) {
          const bob = Math.sin(s.time * 6) * 3;
          const glow = ctx.createRadialGradient(0, bob, 4, 0, bob, 48);
          glow.addColorStop(0, 'rgba(255, 224, 138, 0.55)');
          glow.addColorStop(1, 'rgba(255, 224, 138, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(0, bob, 48, 0, Math.PI * 2);
          ctx.fill();

          for (let i = 0; i < Math.min(3, s.mailReady); i++) {
            const ox = (i - (Math.min(3, s.mailReady) - 1) * 0.5) * 16;
            ctx.fillStyle = '#fbf6e6';
            ctx.strokeStyle = '#c9983a';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.roundRect(ox - 16, -16 + bob, 32, 22, 3);
            ctx.fill();
            ctx.stroke();
            // Red/gold wax seal
            ctx.fillStyle = '#d9383a';
            ctx.beginPath();
            ctx.arc(ox, -5 + bob, 4, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        const label = hasMail ? `[2] MEKTUP (${s.mailReady})` : '[2] MEKTUP HATI';
        this._drawStationBadge(ctx, 0, -52, label, hasMail ? 'urgent' : 'cool', s.time);
        ctx.restore();
      }

      // === 3. SUNLIT COURTYARD EXERCISE ZONE (Right) ===
      {
        const yz = st.yard;
        const ready = s.yardCooldown <= 0;
        ctx.save();
        ctx.translate(yz.x, yz.y);

        // Arched courtyard doorway letting fresh air & sky in
        const doorW = 86;
        const doorH = 148;
        const skyG = ctx.createLinearGradient(0, -doorH, 0, 0);
        skyG.addColorStop(0, '#5f92c8');
        skyG.addColorStop(0.7, '#e8c48b');
        skyG.addColorStop(1, '#7a8a78');
        ctx.fillStyle = skyG;
        ctx.beginPath();
        ctx.roundRect(-doorW * 0.5, -doorH, doorW, doorH, [42, 42, 0, 0]);
        ctx.fill();

        ctx.strokeStyle = '#3b455c';
        ctx.lineWidth = 5;
        ctx.stroke();

        // Sunlit courtyard mat on floor
        ctx.fillStyle = 'rgba(52, 211, 153, 0.25)';
        ctx.strokeStyle = ready ? 'rgba(110, 231, 183, 0.7)' : 'rgba(255, 255, 255, 0.16)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 8, 44, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        this._drawStationBadge(ctx, 0, -166, '[3] AVLU EGZERSİZİ', ready ? (s.health < 45 ? 'urgent' : 'ready') : 'cool', s.time);
        ctx.restore();
      }
    }

    _drawStationBadge(ctx, x, y, text, mode, time) {
      ctx.save();
      const pulse = mode === 'urgent' ? 1 + Math.sin(time * 9) * 0.06 : 1;
      ctx.translate(x, y);
      ctx.scale(pulse, pulse);

      ctx.font = '800 10.5px Inter, sans-serif';
      const w = ctx.measureText(text).width + 20;
      const h = 23;

      ctx.fillStyle = mode === 'urgent'
        ? 'rgba(217, 159, 50, 0.92)'
        : mode === 'ready'
          ? 'rgba(15, 22, 40, 0.84)'
          : 'rgba(15, 22, 40, 0.52)';
      ctx.strokeStyle = mode === 'urgent'
        ? '#fff3c4'
        : mode === 'ready'
          ? 'rgba(231, 190, 98, 0.55)'
          : 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 1.4;

      ctx.beginPath();
      ctx.roundRect(-w * 0.5, -h * 0.5, w, h, 99);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = mode === 'urgent' ? '#171207' : mode === 'ready' ? '#ffe08a' : '#94a3b8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 0, 0.5);
      ctx.restore();
    }

    _drawEkremInCell(ctx, ek, time) {
      ctx.save();
      ctx.translate(ek.x, ek.y);

      // Ground contact shadow
      ctx.fillStyle = 'rgba(8, 10, 18, 0.44)';
      ctx.beginPath();
      ctx.ellipse(0, 6, 26, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.scale(ek.facing, 1);

      const moving = Math.abs(ek.targetX - ek.x) > 4 || ek.action === 'exercise';
      const cycle = ek.walkPhase;
      const bob = moving ? Math.abs(Math.sin(cycle)) * -5 : Math.sin(time * 2.4) * -1.5;
      ctx.translate(0, bob);

      // Legs (tailored navy trousers)
      const stride = moving ? Math.sin(cycle) * 14 : 0;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#182745';
      ctx.lineWidth = 9.5;
      ctx.beginPath();
      ctx.moveTo(-4, -38);
      ctx.lineTo(-4 - stride, -2);
      ctx.stroke();

      ctx.strokeStyle = '#22365e';
      ctx.beginPath();
      ctx.moveTo(4, -38);
      ctx.lineTo(4 + stride, -2);
      ctx.stroke();

      // Shoes
      ctx.fillStyle = '#141720';
      ctx.beginPath();
      ctx.ellipse(-2 - stride, 0, 8, 4, 0, 0, Math.PI * 2);
      ctx.ellipse(6 + stride, 0, 8, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Torso: Crisp white open-collar rolled-sleeve shirt (iconic determined look!)
      ctx.fillStyle = '#f3f5f9';
      ctx.beginPath();
      ctx.roundRect(-14, -78, 28, 43, [9, 9, 4, 4]);
      ctx.fill();
      ctx.strokeStyle = '#cfd6e4';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Rolled sleeve navy cuff accent + belt
      ctx.fillStyle = '#1c2436';
      ctx.fillRect(-14, -39, 28, 5);
      ctx.fillStyle = '#e7be62';
      ctx.fillRect(0, -39, 6, 5);

      // Head (same recognizable Ekrem design language)
      ctx.save();
      ctx.translate(1, -92);
      const skin = ctx.createRadialGradient(3, -3, 2, 0, 0, 15);
      skin.addColorStop(0, '#f3cba9');
      skin.addColorStop(1, '#d7a17d');
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12.5, 13.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Combed-back hair + silver temple
      ctx.fillStyle = '#2b2d38';
      ctx.beginPath();
      ctx.moveTo(-12, -1);
      ctx.quadraticCurveTo(-13, -17, 4, -16);
      ctx.quadraticCurveTo(13, -15, 11, -9);
      ctx.quadraticCurveTo(2, -10, -4, -6);
      ctx.quadraticCurveTo(-9, -4, -10, 3);
      ctx.closePath();
      ctx.fill();

      // Signature glasses
      ctx.strokeStyle = '#1f2430';
      ctx.lineWidth = 1.6;
      ctx.fillStyle = 'rgba(215, 240, 255, 0.35)';
      ctx.beginPath();
      ctx.roundRect(3, -5.5, 9, 6, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#141720';
      ctx.beginPath();
      ctx.arc(8, -2.5, 1.3, 0, Math.PI * 2);
      ctx.fill();

      // Calm determined smile
      ctx.strokeStyle = '#8b5139';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(5, 6);
      ctx.quadraticCurveTo(8.5, 7.6, 11, 5.4);
      ctx.stroke();
      ctx.restore();

      // Active arm pose
      ctx.strokeStyle = '#eef2f7';
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      if (ek.action === 'deflect') {
        ctx.moveTo(4, -68);
        ctx.lineTo(34, -74);
      } else if (ek.action === 'study' || ek.action === 'mail') {
        ctx.moveTo(4, -68);
        ctx.lineTo(22, -56);
      } else {
        const arm = moving ? Math.sin(cycle + Math.PI) * 12 : 2;
        ctx.moveTo(4, -68);
        ctx.lineTo(8 + arm, -48);
      }
      ctx.stroke();

      ctx.restore();
    }

    _drawTimingChallenge(ctx, tc) {
      if (!tc) return;
      ctx.save();
      const w = 148;
      const h = 18;
      const x = clamp(tc.x, w * 0.5 + 16, this.width - w * 0.5 - 16);
      const y = tc.y;

      // Backdrop pill
      ctx.fillStyle = 'rgba(11, 16, 29, 0.92)';
      ctx.strokeStyle = 'rgba(231, 190, 98, 0.7)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(x - w * 0.5 - 10, y - 34, w + 20, 62, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffe08a';
      ctx.font = '800 10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ALTIN BÖLGEDE BAS! (SPACE / DOKUN)', x, y - 16);

      // Track
      const left = x - w * 0.5;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.beginPath();
      ctx.roundRect(left, y, w, h, 99);
      ctx.fill();

      // Golden sweet spot
      const sweetX = left + tc.sweetStart * w;
      const sweetW = (tc.sweetEnd - tc.sweetStart) * w;
      ctx.fillStyle = 'rgba(231, 190, 98, 0.85)';
      ctx.beginPath();
      ctx.roundRect(sweetX, y, sweetW, h, 6);
      ctx.fill();

      // Perfect center notch
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(left + w * 0.46, y, w * 0.08, h);

      // Moving needle
      const nx = left + tc.cursor * w;
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#ffe08a';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.roundRect(nx - 3, y - 4, 6, h + 8, 3);
      ctx.fill();

      ctx.restore();
    }

    _drawThreats(ctx, threats, time) {
      for (const th of threats) {
        ctx.save();
        ctx.globalAlpha = clamp(th.fade, 0, 1);
        ctx.translate(th.x, th.y + Math.sin(time * 6 + th.phase) * 3);
        ctx.rotate(th.rot);

        const urgency = clamp(th.age / th.maxAge, 0, 1);
        const pulse = urgency > 0.65 ? 1 + Math.sin(time * 18) * 0.05 : 1;
        ctx.scale(pulse, pulse);

        const hw = th.w * 0.5;
        const hh = th.h * 0.5;

        // Newspaper/Headline Threat Card
        ctx.fillStyle = 'rgba(34, 14, 22, 0.94)';
        ctx.strokeStyle = urgency > 0.65 ? '#ff4d4f' : '#d9383a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(-hw, -hh, th.w, th.h, 11);
        ctx.fill();
        ctx.stroke();

        // Countdown danger bar at bottom of card
        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.fillRect(-hw + 8, hh - 9, th.w - 16, 4);
        ctx.fillStyle = '#ff4d4f';
        ctx.fillRect(-hw + 8, hh - 9, (th.w - 16) * (1 - urgency), 4);

        // Text
        ctx.fillStyle = '#ff8587';
        ctx.font = '800 9px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('TIKLA / [4] SAVUŞTUR', 0, -10);

        ctx.fillStyle = '#ffffff';
        ctx.font = '800 12px "Cinzel", Inter, sans-serif';
        ctx.fillText(th.label, 0, 7);

        ctx.restore();
      }
    }

    // ==================== PARTICLES & POPUPS ====================
    _spawnSparkles(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 60 + Math.random() * 170;
        this.state.particles.push({
          type: 'spark',
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 35,
          size: 2.5 + Math.random() * 3,
          color,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6
        });
      }
    }

    _spawnPapers(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        this.state.particles.push({
          type: 'paper',
          x,
          y,
          vx: (Math.random() - 0.5) * 320,
          vy: -130 - Math.random() * 210,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 14,
          size: 9 + Math.random() * 6,
          color: color || '#fff8e1',
          life: 0.75 + Math.random() * 0.45,
          maxLife: 1.2
        });
      }
    }

    _spawnRing(x, y, size, expand, color) {
      this.state.particles.push({
        type: 'ring',
        x,
        y,
        vx: 0,
        vy: 0,
        size,
        expand,
        color,
        life: 0.26,
        maxLife: 0.26
      });
    }

    _spawnConfetti(x, y, count) {
      const colors = ['#ffe08a', '#e7be62', '#d9383a', '#ffffff', '#34d399', '#60a5fa'];
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * 0.1 - Math.random() * Math.PI * 0.8;
        const spd = 150 + Math.random() * 420;
        this.state.particles.push({
          type: 'confetti',
          x: x + (Math.random() - 0.5) * 120,
          y: y + (Math.random() - 0.5) * 60,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 110,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 12,
          size: 7 + Math.random() * 6,
          color: colors[i % colors.length],
          life: 1.9 + Math.random() * 1.1,
          maxLife: 3.0
        });
      }
    }

    _addPopup(x, y, text, color, big) {
      this.state.popups.push({
        x: clamp(x, 110, this.width - 110),
        y,
        vy: big ? -76 : -54,
        text,
        color,
        big,
        life: big ? 1.0 : 0.75,
        maxLife: big ? 1.0 : 0.75
      });
    }

    _updateParticles(dt) {
      const list = this.state.particles;
      for (let i = list.length - 1; i >= 0; i--) {
        const pt = list[i];
        pt.life -= dt;
        if (pt.life <= 0) {
          list.splice(i, 1);
          continue;
        }
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.type === 'paper' || pt.type === 'confetti') {
          pt.vy += 390 * dt;
          pt.rot += pt.rotSpeed * dt;
        } else if (pt.type === 'spark') {
          pt.vy += 450 * dt;
        }
      }
    }

    _updatePopups(dt) {
      const list = this.state.popups;
      for (let i = list.length - 1; i >= 0; i--) {
        const pop = list[i];
        pop.life -= dt;
        pop.y += pop.vy * dt;
        pop.vy *= 0.94;
        if (pop.life <= 0) list.splice(i, 1);
      }
    }

    _drawParticles(ctx, particles) {
      for (const pt of particles) {
        const alpha = Math.max(0, pt.life / pt.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        if (pt.type === 'ring') {
          const r = pt.size + (1 - alpha) * pt.expand;
          ctx.strokeStyle = pt.color;
          ctx.lineWidth = 4 * alpha;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
          ctx.stroke();
        } else if (pt.type === 'paper' || pt.type === 'confetti') {
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot);
          ctx.fillStyle = pt.color;
          ctx.fillRect(-pt.size * 0.55, -pt.size * 0.3, pt.size * 1.1, pt.size * 0.6);
        } else {
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size * (0.45 + alpha * 0.55), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    _drawPopups(ctx, popups) {
      for (const pop of popups) {
        const alpha = pop.life < 0.25 ? pop.life / 0.25 : 1;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.translate(pop.x, pop.y);
        ctx.font = pop.big ? '800 18px "Cinzel", Inter, sans-serif' : '800 13.5px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(12, 16, 28, 0.88)';
        ctx.strokeText(pop.text, 0, 0);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, 0, 0);
        ctx.restore();
      }
    }
  }

  window.PrisonSurvivalGame = PrisonSurvivalGame;
})();
