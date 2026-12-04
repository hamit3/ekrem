(function () {
  const TARGET_SERVED = 35;
  const TOTAL_TIME = 85;

  const PACKAGES = [
    { id: 'market', key: '1', icon: '🛒', label: 'PAZAR', full: 'Pazar Çantası', color: '#4ade80' },
    { id: 'bill', key: '2', icon: '💡', label: 'FATURA', full: 'Fatura Desteği', color: '#60a5fa' },
    { id: 'meal', key: '3', icon: '🍲', label: 'YEMEK', full: 'Kent Lokantası', color: '#f59e0b' },
    { id: 'bonus', key: '4', icon: '💳', label: 'İKRAMİYE', full: 'Bayram İkramiyesi', color: '#f43f5e' }
  ];

  const THANKS_WORDS = [
    'ALLAH RAZI OLSUN!',
    'NEFES ALDIK EVLADIM!',
    'ÇOK TEŞEKKÜR EDERİZ!',
    'EMEKLİNİN DOSTU!',
    'YÜZÜMÜZ GÜLDÜ!',
    'SAĞ OLUN VAR OLUN!'
  ];

  const RETIREE_LOOKS = [
    { name: 'Hasan Amca', coat: '#3b4a5e', hat: 'cap', hair: '#d8dee9' },
    { name: 'Ayşe Teyze', coat: '#6b3e52', hat: 'scarf', hair: '#e5e7eb' },
    { name: 'Mehmet Bey', coat: '#4a453c', hat: 'none', hair: '#cbd5e1' },
    { name: 'Fatma Hanım', coat: '#2f5452', hat: 'scarf', hair: '#e2e8f0' },
    { name: 'İbrahim Amca', coat: '#3b3f54', hat: 'cap', hair: '#dbe2f0' }
  ];

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  class RetireesAidGame {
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
        hud: document.getElementById('m6Hud'),
        satBar: document.getElementById('m6SatBar'),
        satVal: document.getElementById('m6SatVal'),
        volBar: document.getElementById('m6VolBar'),
        volVal: document.getElementById('m6VolVal'),
        phaseLabel: document.getElementById('m6PhaseLabel'),
        servedLabel: document.getElementById('m6ServedLabel'),
        progressFill: document.getElementById('m6ProgressFill'),
        scoreVal: document.getElementById('m6ScoreVal'),
        comboBadge: document.getElementById('m6ComboBadge'),
        muteBtn: document.getElementById('m6MuteBtn'),
        pauseBtn: document.getElementById('m6PauseBtn'),
        controlsBar: document.getElementById('m6ControlsBar'),
        btn0: document.getElementById('m6Btn0'),
        btn1: document.getElementById('m6Btn1'),
        btn2: document.getElementById('m6Btn2'),
        btn3: document.getElementById('m6Btn3'),
        banner: document.getElementById('stageBanner'),
        bannerEyebrow: document.getElementById('bannerEyebrow'),
        bannerTitle: document.getElementById('bannerTitle'),
        startOverlay: document.getElementById('m6StartOverlay'),
        backToHubBtn: document.getElementById('m6BackToHubBtn'),
        startBtn: document.getElementById('m6StartBtn'),
        bestStrip: document.getElementById('m6BestStrip'),
        bestScoreVal: document.getElementById('m6BestScoreVal'),
        pauseOverlay: document.getElementById('m6PauseOverlay'),
        resumeBtn: document.getElementById('m6ResumeBtn'),
        restartPauseBtn: document.getElementById('m6RestartPauseBtn'),
        hubPauseBtn: document.getElementById('m6HubPauseBtn'),
        gameOverOverlay: document.getElementById('m6GameOverOverlay'),
        goReason: document.getElementById('m6GoReason'),
        goServed: document.getElementById('m6GoServed'),
        goScore: document.getElementById('m6GoScore'),
        goSat: document.getElementById('m6GoSat'),
        goCombo: document.getElementById('m6GoCombo'),
        retryBtn: document.getElementById('m6RetryBtn'),
        hubGoBtn: document.getElementById('m6HubGoBtn'),
        victoryOverlay: document.getElementById('m6VictoryOverlay'),
        vicScore: document.getElementById('m6VicScore'),
        vicServed: document.getElementById('m6VicServed'),
        vicSat: document.getElementById('m6VicSat'),
        vicRank: document.getElementById('m6VicRank'),
        nextUnlockBanner: document.getElementById('m6NextUnlockBanner'),
        nextUnlockTitle: document.getElementById('m6NextUnlockTitle'),
        hubVictoryBtn: document.getElementById('m6HubVictoryBtn'),
        playAgainBtn: document.getElementById('m6PlayAgainBtn')
      };

      this._onResize = this._onResize.bind(this);
      this._onKeyDown = this._onKeyDown.bind(this);
      this._onCanvasPointer = this._onCanvasPointer.bind(this);
      this._loop = this._loop.bind(this);

      this._computeLayout();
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

      const btns = [this.ui.btn0, this.ui.btn1, this.ui.btn2, this.ui.btn3];
      btns.forEach((btn, idx) => {
        if (!btn) return;
        btn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (this.active && this.state.phase === 'playing') {
            this._deliverPackage(PACKAGES[idx].id);
          }
        });
      });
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
      const best = this.hub.store.getBestScore('emeklilere-yardim');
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
      const counterY = Math.round(clamp(H * 0.72, 320, H - 125));
      const padX = Math.max(58, W * 0.12);
      const span = W - padX * 2;
      const slots = [0, 1, 2, 3].map((i) => ({
        index: i,
        x: Math.round(padX + (span / 3) * i),
        y: counterY
      }));

      this.layout = { W, H, counterY, slots };
    }

    _initState(phase) {
      this._computeLayout();
      this.state = {
        phase, // 'briefing' | 'playing' | 'paused' | 'victory_anim' | 'victory' | 'gameover'
        time: 0,
        timeLeft: TOTAL_TIME,
        served: 0,
        satisfaction: 85, // 0..100
        volunteerCharge: 0, // 0..100 -> auto refreshes everyone's patience!
        score: 0,
        combo: 0,
        maxCombo: 0,
        rushStage: 0,
        ekrem: {
          x: this.width * 0.5,
          targetX: this.width * 0.5,
          facing: 1,
          handTimer: 0,
          handIcon: '',
          walkPhase: 0
        },
        slots: [null, null, null, null], // active retiree in each of 4 plaza slots
        spawnCooldown: 0.6,
        shakeTime: 0,
        shakeDuration: 0.2,
        shakeIntensity: 0,
        damageFlash: 0,
        particles: [],
        popups: []
      };

      this._updateHUD();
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
      this._showBanner('6. GÖREV · HALK PAZARI', 'KENT LOKANTASI & EMEKLİ DAYANIŞMASI');
      // Spawn 2 initial retirees right away for immediate fun
      this._spawnRetiree(1);
      this._spawnRetiree(2);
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

      if ((this.state.phase === 'briefing' || this.state.phase === 'gameover') && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        this.startGame();
        return;
      }

      if (this.state.phase !== 'playing') return;
      if (e.repeat) return;

      if (e.code === 'Digit1' || e.code === 'KeyA' || e.code === 'KeyQ') {
        this._deliverPackage('market');
      } else if (e.code === 'Digit2' || e.code === 'KeyS' || e.code === 'KeyW') {
        this._deliverPackage('bill');
      } else if (e.code === 'Digit3' || e.code === 'KeyD' || e.code === 'KeyE') {
        this._deliverPackage('meal');
      } else if (e.code === 'Digit4' || e.code === 'KeyF' || e.code === 'KeyR') {
        this._deliverPackage('bonus');
      }
    }

    _onCanvasPointer(e) {
      if (!this.active || this.state.phase !== 'playing') return;
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Direct tap on any waiting retiree delivers their first needed package!
      for (let i = 0; i < 4; i++) {
        const ret = this.state.slots[i];
        if (!ret || ret.leaving) continue;
        const pos = this.layout.slots[i];
        if (Math.abs(x - pos.x) < 62 && y > pos.y - 195 && y < pos.y + 30) {
          if (ret.needs.length > 0) {
            this._deliverToSlot(i, ret.needs[0]);
          }
          return;
        }
      }
    }

    _deliverPackage(pkgId) {
      const s = this.state;
      // Pick the most urgent (lowest remaining patience ratio) retiree who needs pkgId!
      let bestSlot = -1;
      let lowestPatience = Infinity;

      for (let i = 0; i < 4; i++) {
        const ret = s.slots[i];
        if (!ret || ret.leaving) continue;
        if (ret.needs.includes(pkgId)) {
          const ratio = ret.patience / ret.maxPatience;
          if (ratio < lowestPatience) {
            lowestPatience = ratio;
            bestSlot = i;
          }
        }
      }

      if (bestSlot >= 0) {
        this._deliverToSlot(bestSlot, pkgId);
      } else {
        // Wrong package selected
        s.combo = 0;
        s.satisfaction = clamp(s.satisfaction - 3, 0, 100);
        this.audio.playHit();
        this._addPopup(s.ekrem.x, this.layout.counterY - 95, 'BU İHTİYAÇ ŞU AN YOK!', '#fca5a5', false);
      }
    }

    _deliverToSlot(slotIdx, pkgId) {
      const s = this.state;
      const ret = s.slots[slotIdx];
      if (!ret || ret.leaving) return;

      const idx = ret.needs.indexOf(pkgId);
      if (idx === -1) return;

      ret.needs.splice(idx, 1);
      const pos = this.layout.slots[slotIdx];
      const pkg = PACKAGES.find((p) => p.id === pkgId);

      // Move Ekrem briskly to this counter
      s.ekrem.targetX = pos.x;
      s.ekrem.handTimer = 0.42;
      s.ekrem.handIcon = pkg.icon;

      // Refresh retiree patience slightly on partial delivery
      ret.patience = Math.min(ret.maxPatience, ret.patience + 2.5);

      s.combo += 1;
      if (s.combo > s.maxCombo) s.maxCombo = s.combo;
      const mult = this._comboMult();

      if (ret.needs.length === 0) {
        // Retiree fully helped!
        ret.leaving = true;
        ret.happy = true;
        ret.leaveTimer = 0.65;
        s.served += 1;

        const pts = (ret.isDouble ? 135 : 85) * mult;
        s.score += pts;
        s.satisfaction = clamp(s.satisfaction + 4.5, 0, 100);
        s.volunteerCharge = clamp(s.volunteerCharge + 14, 0, 100);

        this.audio.playCollect(ret.isDouble ? 'transcript' : 'midterm', s.combo);
        const msg = THANKS_WORDS[s.served % THANKS_WORDS.length];
        this._addPopup(pos.x, pos.y - 165, `${msg} +${pts}`, '#ffe08a', true);
        this._spawnSparkles(pos.x, pos.y - 105, 14, pkg.color);
        this._spawnRing(pos.x, pos.y - 105, 16, 56, pkg.color);

        // Trigger Volunteer Support Wave when charge hits 100%!
        if (s.volunteerCharge >= 100) {
          s.volunteerCharge = 0;
          s.satisfaction = clamp(s.satisfaction + 10, 0, 100);
          for (const other of s.slots) {
            if (other && !other.leaving) {
              other.patience = other.maxPatience;
            }
          }
          this.audio.playStageUp();
          this._addPopup(this.width * 0.5, this.layout.counterY - 195, 'GÖNÜLLÜ DESTEĞİ! TÜM SABIRLAR DOLDU!', '#4ade80', true);
          this._spawnConfetti(this.width * 0.5, this.layout.counterY - 130, 42);
        }

        if (s.served >= TARGET_SERVED) {
          this._triggerVictory();
        }
      } else {
        // First of 2 needs fulfilled!
        const pts = 45 * mult;
        s.score += pts;
        this.audio.playCollect('exam', s.combo);
        this._addPopup(pos.x, pos.y - 155, `${pkg.icon} VERİLDİ! +${pts}`, pkg.color, false);
        this._spawnSparkles(pos.x, pos.y - 105, 7, pkg.color);
      }
    }

    _spawnRetiree(forcedSlot) {
      const s = this.state;
      const openSlots = [];
      for (let i = 0; i < 4; i++) {
        if (!s.slots[i]) openSlots.push(i);
      }
      if (openSlots.length === 0) return;

      const slotIdx = (forcedSlot != null && !s.slots[forcedSlot])
        ? forcedSlot
        : openSlots[Math.floor(Math.random() * openSlots.length)];

      const progress = clamp(s.served / TARGET_SERVED, 0, 1);
      const isDouble = progress > 0.28 && Math.random() < (0.22 + progress * 0.42);
      const needs = [];
      const firstIdx = Math.floor(Math.random() * PACKAGES.length);
      needs.push(PACKAGES[firstIdx].id);
      if (isDouble) {
        const secondIdx = (firstIdx + 1 + Math.floor(Math.random() * (PACKAGES.length - 1))) % PACKAGES.length;
        needs.push(PACKAGES[secondIdx].id);
      }

      const look = RETIREE_LOOKS[Math.floor(Math.random() * RETIREE_LOOKS.length)];
      const maxPatience = Math.max(7.2, (isDouble ? 13.5 : 11.2) - progress * 3.2);

      s.slots[slotIdx] = {
        look,
        needs,
        isDouble,
        patience: maxPatience,
        maxPatience,
        leaving: false,
        happy: false,
        leaveTimer: 0,
        enterAnim: 0,
        phase: Math.random() * 6
      };
    }

    _comboMult() {
      if (this.state.combo >= 12) return 4;
      if (this.state.combo >= 6) return 3;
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
        s.ekrem.walkPhase += dt * 2.5;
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
      s.timeLeft = Math.max(0, s.timeLeft - dt);
      const progress = clamp(s.served / TARGET_SERVED, 0, 1);

      // Escalation banners ("Zam Dalgası")
      if (s.served >= 12 && s.rushStage < 1) {
        s.rushStage = 1;
        this.audio.playStageUp();
        this._showBanner('KALABALIK ARTTI!', 'ZAM DALGASI · ÇİFT İHTİYAÇLI EMEKLİLER');
      } else if (s.served >= 24 && s.rushStage < 2) {
        s.rushStage = 2;
        this.audio.playStageUp();
        this._showBanner('SON HAMLE!', 'DAYANIŞMA ZİNCİRİ · HIZLAN!');
      }

      // Dynamic music
      this.audio.updateMusic(dt, 0.2 + progress * 0.65, true);

      // Spawn retirees cleanly into open slots
      const activeCount = s.slots.filter((r) => r && !r.leaving).length;
      s.spawnCooldown -= dt;
      const maxSimultaneous = progress > 0.45 ? 4 : progress > 0.15 ? 3 : 2;
      if ((s.spawnCooldown <= 0 && activeCount < maxSimultaneous) || activeCount === 0) {
        this._spawnRetiree();
        s.spawnCooldown = Math.max(0.85, 2.1 - progress * 1.05);
      }

      // Update retirees in slots
      for (let i = 0; i < 4; i++) {
        const ret = s.slots[i];
        if (!ret) continue;

        ret.enterAnim = Math.min(1, ret.enterAnim + dt * 4.5);

        if (ret.leaving) {
          ret.leaveTimer -= dt;
          if (ret.leaveTimer <= 0) {
            s.slots[i] = null;
          }
          continue;
        }

        const drain = 1.0 + progress * 0.35;
        ret.patience -= drain * dt;

        if (ret.patience <= 0) {
          // Retiree waited too long!
          ret.leaving = true;
          ret.happy = false;
          ret.leaveTimer = 0.5;
          s.combo = 0;
          s.satisfaction = clamp(s.satisfaction - 15, 0, 100);
          s.damageFlash = 0.75;
          this._triggerShake(9, 0.24);
          this.audio.playHit();
          const pos = this.layout.slots[i];
          this._addPopup(pos.x, pos.y - 150, 'SABIR TÜKENDİ! -15', '#ff6b6b', true);
        }
      }

      // Move Ekrem smoothly behind counter
      const ek = s.ekrem;
      const dx = ek.targetX - ek.x;
      if (Math.abs(dx) > 4) {
        ek.facing = dx > 0 ? 1 : -1;
        ek.x += Math.sign(dx) * Math.min(Math.abs(dx), 620 * dt);
        ek.walkPhase += dt * 16;
      } else {
        ek.walkPhase += dt * 2.5;
      }
      if (ek.handTimer > 0) ek.handTimer = Math.max(0, ek.handTimer - dt);

      this._updateParticles(dt);
      this._updatePopups(dt);
      this._updateHUD();

      // Check win/loss conditions
      if (s.satisfaction <= 0) {
        this._triggerGameOver('Meydandaki emeklilerin sabrı tükendi — 1-4 tuşları veya doğrudan dokunarak daha hızlı yetiş!');
        return;
      }

      if (s.timeLeft <= 0) {
        if (s.served >= 30) {
          this._triggerVictory();
        } else {
          this._triggerGameOver(`Süre doldu! ${s.served} emekliye ulaştın (En az 30 gerekli).`);
        }
      }
    }

    _triggerGameOver(reason) {
      const s = this.state;
      s.phase = 'gameover';
      this.audio.playGameOver();
      if (this.hub) {
        this.hub.store.recordScore('emeklilere-yardim', s.score);
      }

      this.ui.goReason.textContent = reason;
      this.ui.goServed.textContent = `${s.served} / ${TARGET_SERVED}`;
      this.ui.goScore.textContent = Math.floor(s.score).toLocaleString('tr-TR');
      this.ui.goSat.textContent = `%${Math.round(s.satisfaction)}`;
      this.ui.goCombo.textContent = `x${s.maxCombo}`;

      const stamp = document.getElementById('m6FailStamp');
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
      const timeBonus = Math.round(s.timeLeft * 12);
      s.score += 650 + timeBonus;
      this._updateHUD();
      this.audio.playVictory();

      let unlockResult = null;
      if (this.hub) {
        unlockResult = this.hub.store.completeMission('emeklilere-yardim', s.score);
      }

      this._addPopup(this.width * 0.5, this.layout.counterY - 170, `DAYANIŞMA ZAFERİ! +${650 + timeBonus}`, '#ffe08a', true);
      this._spawnConfetti(this.width * 0.5, this.layout.counterY - 120, 90);

      let rank = 'Emeklinin Dostu';
      if (s.satisfaction >= 85 && s.served >= TARGET_SERVED) rank = 'Altın Dayanışma Lideri';
      else if (s.satisfaction >= 70) rank = 'Gönüllerin Başkanı';

      this.ui.vicScore.textContent = Math.floor(s.score).toLocaleString('tr-TR');
      this.ui.vicServed.textContent = `${s.served} Emekli`;
      this.ui.vicSat.textContent = `%${Math.round(s.satisfaction)}`;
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
        const stamp = document.getElementById('m6ApprovedStamp');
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
      const pct = clamp((s.served / TARGET_SERVED) * 100, 0, 100);
      this.ui.phaseLabel.textContent = `KALAN SÜRE · ${Math.ceil(s.timeLeft)} sn`;
      this.ui.servedLabel.textContent = `${s.served} / ${TARGET_SERVED} EMEKLİ`;
      this.ui.progressFill.style.width = `${pct}%`;

      this.ui.satBar.style.width = `${s.satisfaction}%`;
      this.ui.satVal.textContent = `%${Math.round(s.satisfaction)}`;
      this.ui.satBar.classList.toggle('low', s.satisfaction < 35);

      this.ui.volBar.style.width = `${s.volunteerCharge}%`;
      this.ui.volVal.textContent = `%${Math.round(s.volunteerCharge)}`;

      this.ui.scoreVal.textContent = Math.floor(s.score).toLocaleString('tr-TR');

      if (s.combo >= 3) {
        this.ui.comboBadge.classList.remove('hidden');
        this.ui.comboBadge.textContent = `x${this._comboMult()} (${s.combo})`;
      } else {
        this.ui.comboBadge.classList.add('hidden');
      }

      // Highlight package buttons that are currently needed by waiting retirees!
      const neededSet = new Set();
      for (const ret of s.slots) {
        if (ret && !ret.leaving) {
          for (const n of ret.needs) neededSet.add(n);
        }
      }
      const btnMap = [
        [this.ui.btn0, 'market'],
        [this.ui.btn1, 'bill'],
        [this.ui.btn2, 'meal'],
        [this.ui.btn3, 'bonus']
      ];
      for (const [btn, id] of btnMap) {
        if (btn) btn.classList.toggle('btn-pulse', neededSet.has(id));
      }
    }

    // ==================== RENDERING ====================
    _render() {
      const ctx = this.ctx;
      const s = this.state;
      const W = this.width;
      const H = this.height;
      const cY = this.layout.counterY;

      ctx.save();
      if (s.shakeTime > 0) {
        const mag = s.shakeIntensity * (s.shakeTime / s.shakeDuration);
        ctx.translate((Math.random() * 2 - 1) * mag, (Math.random() * 2 - 1) * mag * 0.6);
      }

      this._drawPlazaBackground(ctx, W, H, cY, s.time);
      this._drawRetirees(ctx, s);
      this._drawServiceCounter(ctx, W, H, cY, s);
      this._drawEkremAtCounter(ctx, s.ekrem, cY, s.time);
      this._drawParticles(ctx, s.particles);
      this._drawPopups(ctx, s.popups);

      if (s.damageFlash > 0) {
        ctx.fillStyle = `rgba(217, 42, 46, ${s.damageFlash * 0.28})`;
        ctx.fillRect(-20, -20, W + 40, H + 40);
      }

      ctx.restore();
    }

    _drawPlazaBackground(ctx, W, H, cY, time) {
      // Warm Istanbul late-afternoon plaza sky
      const sky = ctx.createLinearGradient(0, 0, 0, cY);
      sky.addColorStop(0, '#1a2b4c');
      sky.addColorStop(0.55, '#3b4c6e');
      sky.addColorStop(1, '#d9a46c');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, cY);

      // Kent Lokantası & Halk Pazarı architectural facade
      const bTop = Math.max(84, cY - 255);
      ctx.fillStyle = '#252d40';
      ctx.fillRect(0, bTop, W, cY - bTop);

      // Warm lit restaurant/market windows
      const winCount = Math.max(4, Math.floor(W / 150));
      const winSpan = W / winCount;
      for (let i = 0; i < winCount; i++) {
        const wx = i * winSpan + winSpan * 0.18;
        const ww = winSpan * 0.64;
        const glow = ctx.createLinearGradient(0, bTop + 42, 0, cY - 40);
        glow.addColorStop(0, 'rgba(255, 224, 150, 0.24)');
        glow.addColorStop(1, 'rgba(255, 190, 100, 0.08)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.roundRect(wx, bTop + 44, ww, cY - bTop - 88, [14, 14, 2, 2]);
        ctx.fill();
        ctx.strokeStyle = 'rgba(231, 190, 98, 0.28)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Striped golden-navy market awning
      const stripeW = 36;
      for (let x = 0; x < W; x += stripeW) {
        ctx.fillStyle = (Math.floor(x / stripeW) % 2 === 0) ? '#1b2c4e' : '#b8832c';
        ctx.fillRect(x, bTop + 26, stripeW, 22);
      }

      // Prestigious Kent Lokantası & Emekli Dayanışma sign board
      const signW = Math.min(420, W - 36);
      const signX = (W - signW) * 0.5;
      ctx.fillStyle = '#131d33';
      ctx.strokeStyle = '#e7be62';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(signX, bTop - 2, signW, 34, 9);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffe08a';
      ctx.font = '800 12px "Cinzel", Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('KENT LOKANTASI · EMEKLİ DAYANIŞMA MEYDANI', W * 0.5, bTop + 15);

      // Ground plaza tiles below counter
      const floor = ctx.createLinearGradient(0, cY, 0, H);
      floor.addColorStop(0, '#363c4c');
      floor.addColorStop(1, '#141824');
      ctx.fillStyle = floor;
      ctx.fillRect(0, cY, W, H - cY);
    }

    _drawRetirees(ctx, s) {
      for (let i = 0; i < 4; i++) {
        const ret = s.slots[i];
        if (!ret) continue;
        const pos = this.layout.slots[i];

        ctx.save();
        const slideOffset = (1 - ret.enterAnim) * 28;
        const leaveAlpha = ret.leaving ? clamp(ret.leaveTimer / 0.6, 0, 1) : 1;
        const happyBounce = ret.happy ? Math.abs(Math.sin(s.time * 18)) * -10 : Math.sin(s.time * 3 + ret.phase) * -2;
        ctx.globalAlpha = leaveAlpha;
        ctx.translate(pos.x, pos.y - 24 + slideOffset + happyBounce);

        // Retiree Torso
        ctx.fillStyle = ret.look.coat;
        ctx.beginPath();
        ctx.roundRect(-20, -64, 40, 62, [14, 14, 4, 4]);
        ctx.fill();

        // Cardigan collar / scarf detail
        ctx.fillStyle = '#f3f4f6';
        ctx.beginPath();
        ctx.moveTo(-7, -63);
        ctx.lineTo(0, -45);
        ctx.lineTo(7, -63);
        ctx.closePath();
        ctx.fill();

        // Warm Head
        ctx.fillStyle = '#ecc09e';
        ctx.beginPath();
        ctx.arc(0, -78, 15, 0, Math.PI * 2);
        ctx.fill();

        // Silver hair / flat cap / headscarf
        if (ret.look.hat === 'scarf') {
          ctx.fillStyle = '#b95367';
          ctx.beginPath();
          ctx.arc(0, -80, 16.5, Math.PI * 0.9, Math.PI * 2.1);
          ctx.fill();
          ctx.fillRect(-16, -80, 5, 18);
          ctx.fillRect(11, -80, 5, 18);
        } else if (ret.look.hat === 'cap') {
          ctx.fillStyle = '#363b48';
          ctx.beginPath();
          ctx.ellipse(0, -90, 17, 6.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillRect(-15, -90, 30, 5);
        } else {
          ctx.fillStyle = ret.look.hair;
          ctx.beginPath();
          ctx.arc(0, -82, 15.2, Math.PI * 0.98, Math.PI * 2.02);
          ctx.fill();
        }

        // Expressive eyes & mouth (happy smile or waiting)
        ctx.fillStyle = '#1f2430';
        ctx.beginPath();
        ctx.arc(-5, -79, 1.8, 0, Math.PI * 2);
        ctx.arc(5, -79, 1.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#7c4832';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        const pRatio = ret.patience / ret.maxPatience;
        if (ret.happy || pRatio > 0.45) {
          ctx.arc(0, -74, 4.2, 0.15, Math.PI - 0.15);
        } else {
          ctx.moveTo(-4, -71);
          ctx.lineTo(4, -71);
        }
        ctx.stroke();

        // Need Speech Bubble above retiree!
        if (!ret.leaving && ret.needs.length > 0) {
          const bw = ret.needs.length === 2 ? 96 : 62;
          const bh = 42;
          const by = -146;
          const urgent = pRatio < 0.35;
          const bScale = urgent ? 1 + Math.sin(s.time * 16) * 0.05 : 1;

          ctx.save();
          ctx.translate(0, by);
          ctx.scale(bScale, bScale);

          ctx.fillStyle = 'rgba(14, 20, 36, 0.94)';
          ctx.strokeStyle = urgent ? '#ff5c5f' : '#e7be62';
          ctx.lineWidth = urgent ? 2.6 : 2;
          ctx.beginPath();
          ctx.roundRect(-bw * 0.5, -bh * 0.5, bw, bh, 12);
          ctx.fill();
          ctx.stroke();

          // Speech bubble tail
          ctx.fillStyle = 'rgba(14, 20, 36, 0.94)';
          ctx.beginPath();
          ctx.moveTo(-6, bh * 0.5);
          ctx.lineTo(6, bh * 0.5);
          ctx.lineTo(0, bh * 0.5 + 8);
          ctx.closePath();
          ctx.fill();

          ret.needs.forEach((needId, nIdx) => {
            const pkg = PACKAGES.find((p) => p.id === needId);
            const nx = ret.needs.length === 2 ? (nIdx === 0 ? -21 : 21) : 0;
            ctx.font = '20px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(pkg.icon, nx, -3);
            ctx.fillStyle = pkg.color;
            ctx.font = '800 8.5px Inter, sans-serif';
            ctx.fillText(`[${pkg.key}]`, nx, 13);
          });

          // Patience bar directly under bubble
          const pw = bw - 8;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
          ctx.fillRect(-pw * 0.5, bh * 0.5 + 11, pw, 5);
          ctx.fillStyle = pRatio > 0.5 ? '#4ade80' : pRatio > 0.28 ? '#f59e0b' : '#ff4d4f';
          ctx.fillRect(-pw * 0.5, bh * 0.5 + 11, pw * clamp(pRatio, 0, 1), 5);

          ctx.restore();
        }

        ctx.restore();
      }
    }

    _drawServiceCounter(ctx, W, H, cY, s) {
      // Elegant wooden & brushed-gold solidarity service counter spanning plaza
      const topGrad = ctx.createLinearGradient(0, cY - 22, 0, cY + 12);
      topGrad.addColorStop(0, '#805734');
      topGrad.addColorStop(0.5, '#664325');
      topGrad.addColorStop(1, '#4a2f19');
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, cY - 22, W, 32);

      // Gold trim molding
      ctx.fillStyle = '#e7be62';
      ctx.fillRect(0, cY - 22, W, 3);
      ctx.fillStyle = 'rgba(231, 190, 98, 0.38)';
      ctx.fillRect(0, cY + 8, W, 2);

      // Subtle icons of the 4 stations along the counter front
      for (let i = 0; i < 4; i++) {
        const pos = this.layout.slots[i];
        const pkg = PACKAGES[i];
        ctx.fillStyle = 'rgba(12, 18, 33, 0.65)';
        ctx.strokeStyle = 'rgba(231, 190, 98, 0.35)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(pos.x - 32, cY - 14, 64, 20, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffe08a';
        ctx.font = '800 9.5px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${pkg.icon} ${pkg.label}`, pos.x, cY - 4);
      }
    }

    _drawEkremAtCounter(ctx, ek, cY, time) {
      ctx.save();
      ctx.translate(ek.x, cY + 62);

      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.beginPath();
      ctx.ellipse(0, 6, 26, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      const bob = Math.abs(Math.sin(ek.walkPhase)) * -4;
      ctx.translate(0, bob);

      // Navy suit trousers & crisp white rolled-sleeve shirt
      ctx.fillStyle = '#182745';
      ctx.fillRect(-11, -36, 9, 36);
      ctx.fillRect(2, -36, 9, 36);

      ctx.fillStyle = '#f3f5f9';
      ctx.beginPath();
      ctx.roundRect(-16, -78, 32, 44, [10, 10, 4, 4]);
      ctx.fill();
      ctx.fillStyle = '#c82333';
      ctx.fillRect(-1.5, -76, 3, 18);

      // Head
      ctx.fillStyle = '#f2c7a4';
      ctx.beginPath();
      ctx.arc(0, -92, 12.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2b2d38';
      ctx.beginPath();
      ctx.arc(0, -95, 12.8, Math.PI * 1.02, Math.PI * 1.98);
      ctx.fill();

      // Signature glasses
      ctx.strokeStyle = '#1f2430';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-8, -95, 7, 5);
      ctx.strokeRect(1, -95, 7, 5);

      // Floating handed package animation!
      if (ek.handTimer > 0 && ek.handIcon) {
        const rise = (1 - ek.handTimer / 0.42) * 44;
        ctx.font = '24px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(ek.handIcon, 0, -112 - rise);
      }

      ctx.restore();
    }

    // ==================== PARTICLES & POPUPS ====================
    _spawnSparkles(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 55 + Math.random() * 165;
        this.state.particles.push({
          type: 'spark',
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 30,
          size: 2.5 + Math.random() * 3,
          color,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6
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
        life: 0.28,
        maxLife: 0.28
      });
    }

    _spawnConfetti(x, y, count) {
      const colors = ['#ffe08a', '#e7be62', '#34d399', '#60a5fa', '#f43f5e', '#ffffff'];
      for (let i = 0; i < count; i++) {
        const a = -Math.PI * 0.1 - Math.random() * Math.PI * 0.8;
        const spd = 140 + Math.random() * 380;
        this.state.particles.push({
          type: 'confetti',
          x: x + (Math.random() - 0.5) * 160,
          y: y + (Math.random() - 0.5) * 40,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 100,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 12,
          size: 7 + Math.random() * 5,
          color: colors[i % colors.length],
          life: 1.8 + Math.random() * 1.0,
          maxLife: 2.8
        });
      }
    }

    _addPopup(x, y, text, color, big) {
      this.state.popups.push({
        x: clamp(x, 115, this.width - 115),
        y,
        vy: big ? -70 : -50,
        text,
        color,
        big,
        life: big ? 0.98 : 0.72,
        maxLife: big ? 0.98 : 0.72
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
        if (pt.type === 'confetti') {
          pt.vy += 340 * dt;
          pt.rot += pt.rotSpeed * dt;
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
        } else if (pt.type === 'confetti') {
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot);
          ctx.fillStyle = pt.color;
          ctx.fillRect(-pt.size * 0.5, -pt.size * 0.28, pt.size, pt.size * 0.56);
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
        ctx.font = pop.big ? '800 17px "Cinzel", Inter, sans-serif' : '800 13px Inter, sans-serif';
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

  window.RetireesAidGame = RetireesAidGame;
})();
