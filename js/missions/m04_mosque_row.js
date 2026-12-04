(function () {
  const ACTIONS = {
    kiyam: { id: 'kiyam', keyLabel: '1 / ↑', title: 'KIYAM', icon: '🧍', color: '#ffe08a' },
    ruku: { id: 'ruku', keyLabel: '2 / →', title: 'RÜKU', icon: '🙇', color: '#60a5fa' },
    secde: { id: 'secde', keyLabel: '3 / ↓', title: 'SECDE', icon: '🕌', color: '#4ade80' },
    oturus: { id: 'oturus', keyLabel: '4 / SPACE', title: 'OTURUŞ / SELAM', icon: '🤝', color: '#f59e0b' }
  };

  // Structured 22-step ceremonial sequence across 3 authentic phases
  const SEQUENCE = [
    // Phase 1: 1. Rekât (Calm, dignified pace)
    { phase: 1, action: 'kiyam', label: 'NİYET & KIYAM', duration: 2.35 },
    { phase: 1, action: 'ruku', label: 'RÜKUYA EĞİL', duration: 2.25 },
    { phase: 1, action: 'kiyam', label: 'DOĞRUL (KIYAM)', duration: 2.15 },
    { phase: 1, action: 'secde', label: '1. SECDE', duration: 2.2 },
    { phase: 1, action: 'oturus', label: 'KISA OTURUŞ', duration: 2.05 },
    { phase: 1, action: 'secde', label: '2. SECDE', duration: 2.1 },
    { phase: 1, action: 'kiyam', label: '2. REKÂT · KIYAM', duration: 2.0 },
    // Phase 2: 2. Rekât (Deeper focus & slightly brisker rhythm)
    { phase: 2, action: 'ruku', label: 'RÜKU UYUMU', duration: 1.9 },
    { phase: 2, action: 'kiyam', label: 'DOĞRUL (KIYAM)', duration: 1.85 },
    { phase: 2, action: 'secde', label: '1. SECDE', duration: 1.82 },
    { phase: 2, action: 'oturus', label: 'OTURUŞ HİZASI', duration: 1.78 },
    { phase: 2, action: 'secde', label: '2. SECDE', duration: 1.78 },
    { phase: 2, action: 'oturus', label: 'TAHİYYAT OTURUŞU', duration: 1.82 },
    { phase: 2, action: 'oturus', label: 'SAĞA & SOLA SELAM', duration: 1.8 },
    // Phase 3: Selatin Camii Avlusu Selamlaşması
    { phase: 3, action: 'oturus', label: 'HAYIRLI CUMALAR!', duration: 1.75, greetName: 'Hacı Amca' },
    { phase: 3, action: 'kiyam', label: 'ESNAFLA SELAMLAŞ', duration: 1.7, greetName: 'Mahalle Esnafı' },
    { phase: 3, action: 'oturus', label: 'LOKUM İKRAMI', duration: 1.68, greetName: 'Gençler' },
    { phase: 3, action: 'ruku', label: 'BÜYÜKLERE HÜRMET', duration: 1.65, greetName: 'Emekli Teyze' },
    { phase: 3, action: 'oturus', label: 'ÇAY SOHBETİ', duration: 1.62, greetName: 'Cami Cemaati' },
    { phase: 3, action: 'kiyam', label: 'AVLUDA BİRLİK', duration: 1.6, greetName: 'Öğrenciler' },
    { phase: 3, action: 'oturus', label: 'HALKLA KUCAKLAŞMA', duration: 1.58, greetName: 'İstanbul Halkı' }
  ];

  const GREET_POPUPS = [
    'HAYIRLI CUMALAR!',
    'ALLAH KABUL ETSİN!',
    'GÖNÜLDEN SELAM!',
    'BİRLİKTE GÜÇLÜYÜZ!',
    'HOŞ GELDİNİZ!'
  ];

  const PHASE_BANNERS = {
    1: { eyebrow: '1. AŞAMA · 1. REKÂT', title: 'SELATİN CAMİİ · SAF DÜZENİ' },
    2: { eyebrow: '2. AŞAMA · 2. REKÂT', title: 'OMUZ OMUZA KUSURSUZ UYUM' },
    3: { eyebrow: '3. AŞAMA · CAMİ AVLUSU', title: 'VATANDAŞLA SELAMLAŞMA' }
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  class MosqueRowGame {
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
        hud: document.getElementById('m4Hud'),
        harmonyBar: document.getElementById('m4HarmonyBar'),
        harmonyVal: document.getElementById('m4HarmonyVal'),
        alignBar: document.getElementById('m4AlignBar'),
        alignVal: document.getElementById('m4AlignVal'),
        phaseLabel: document.getElementById('m4PhaseLabel'),
        stepLabel: document.getElementById('m4StepLabel'),
        progressFill: document.getElementById('m4ProgressFill'),
        scoreVal: document.getElementById('m4ScoreVal'),
        comboBadge: document.getElementById('m4ComboBadge'),
        muteBtn: document.getElementById('m4MuteBtn'),
        pauseBtn: document.getElementById('m4PauseBtn'),
        controlsBar: document.getElementById('m4ControlsBar'),
        btnKiyam: document.getElementById('m4BtnKiyam'),
        btnRuku: document.getElementById('m4BtnRuku'),
        btnSecde: document.getElementById('m4BtnSecde'),
        btnOturus: document.getElementById('m4BtnOturus'),
        banner: document.getElementById('stageBanner'),
        bannerEyebrow: document.getElementById('bannerEyebrow'),
        bannerTitle: document.getElementById('bannerTitle'),
        startOverlay: document.getElementById('m4StartOverlay'),
        backToHubBtn: document.getElementById('m4BackToHubBtn'),
        startBtn: document.getElementById('m4StartBtn'),
        bestStrip: document.getElementById('m4BestStrip'),
        bestScoreVal: document.getElementById('m4BestScoreVal'),
        pauseOverlay: document.getElementById('m4PauseOverlay'),
        resumeBtn: document.getElementById('m4ResumeBtn'),
        restartPauseBtn: document.getElementById('m4RestartPauseBtn'),
        hubPauseBtn: document.getElementById('m4HubPauseBtn'),
        gameOverOverlay: document.getElementById('m4GameOverOverlay'),
        goReason: document.getElementById('m4GoReason'),
        goHarmony: document.getElementById('m4GoHarmony'),
        goScore: document.getElementById('m4GoScore'),
        goPerfect: document.getElementById('m4GoPerfect'),
        goStep: document.getElementById('m4GoStep'),
        retryBtn: document.getElementById('m4RetryBtn'),
        hubGoBtn: document.getElementById('m4HubGoBtn'),
        victoryOverlay: document.getElementById('m4VictoryOverlay'),
        vicScore: document.getElementById('m4VicScore'),
        vicHarmony: document.getElementById('m4VicHarmony'),
        vicPerfect: document.getElementById('m4VicPerfect'),
        vicRank: document.getElementById('m4VicRank'),
        nextUnlockBanner: document.getElementById('m4NextUnlockBanner'),
        nextUnlockTitle: document.getElementById('m4NextUnlockTitle'),
        hubVictoryBtn: document.getElementById('m4HubVictoryBtn'),
        playAgainBtn: document.getElementById('m4PlayAgainBtn')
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

      const bindTap = (el, actionId) => {
        if (!el) return;
        el.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (this.active && this.state.phase === 'playing') {
            this._handleActionInput(actionId);
          }
        });
      };
      bindTap(this.ui.btnKiyam, 'kiyam');
      bindTap(this.ui.btnRuku, 'ruku');
      bindTap(this.ui.btnSecde, 'secde');
      bindTap(this.ui.btnOturus, 'oturus');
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
      const best = this.hub.store.getBestScore('camide-saf-tut');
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
    }

    _onResize() {
      if (!this.active) return;
      this._resizeCanvas();
    }

    _initState(phase) {
      this.state = {
        phase, // 'briefing' | 'playing' | 'paused' | 'victory_anim' | 'victory' | 'gameover'
        time: 0,
        stepIndex: 0,
        stagePhase: 1, // 1 = 1. Rekât, 2 = 2. Rekât, 3 = Avlu Selamlaşma
        currentCue: null, // { action, label, progress: 0..1.25, duration, resolved, greetName }
        cueDelay: 0.9,
        posture: 'kiyam', // congregation & Ekrem synchronized posture
        ekremPosture: 'kiyam',
        alignOffset: 0, // -1..1 shoulder alignment drift on the saf line
        alignDriftDir: 1,
        harmony: 92, // 0..100, need >= 75 at finish!
        score: 0,
        combo: 0,
        maxCombo: 0,
        perfectHits: 0,
        goodHits: 0,
        missedHits: 0,
        damageFlash: 0,
        shakeTime: 0,
        shakeDuration: 0.2,
        shakeIntensity: 0,
        courtyardGuestX: 1.2, // normalized position for Phase 3 guest walking up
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
      this._showBanner(PHASE_BANNERS[1].eyebrow, PHASE_BANNERS[1].title);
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

      if (['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.repeat) return;

      if (e.code === 'Digit1' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        this._handleActionInput('kiyam');
      } else if (e.code === 'Digit2' || e.code === 'ArrowRight' || e.code === 'KeyD') {
        this._handleActionInput('ruku');
      } else if (e.code === 'Digit3' || e.code === 'ArrowDown' || e.code === 'KeyS') {
        this._handleActionInput('secde');
      } else if (e.code === 'Digit4' || e.code === 'Space' || e.code === 'KeyF') {
        this._handleActionInput('oturus');
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        this._recenterAlignment();
      }
    }

    _onCanvasPointer(e) {
      if (!this.active || this.state.phase !== 'playing') return;
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Tapping directly on the golden ring triggers the active cue's action if near the center!
      const ringX = this.width * 0.5;
      const ringY = this.height * 0.34;
      if (this.state.currentCue && !this.state.currentCue.resolved && Math.hypot(x - ringX, y - ringY) < 92) {
        this._handleActionInput(this.state.currentCue.action);
        return;
      }

      // Tapping Ekrem's feet area snaps Saf Alignment back to center
      const feetY = this._floorY();
      if (Math.abs(x - this.width * 0.5) < 110 && Math.abs(y - feetY) < 85) {
        this._recenterAlignment();
      }
    }

    _recenterAlignment() {
      const s = this.state;
      if (Math.abs(s.alignOffset) > 0.14) {
        s.alignOffset = 0;
        s.score += 20;
        this.audio.playCollect('exam', s.combo);
        this._addPopup(this.width * 0.5, this._floorY() - 120, 'SAF HİZALANDI +20', '#ffe08a', false);
        this._spawnSparkles(this.width * 0.5, this._floorY(), 8, '#ffe08a');
      }
    }

    _handleActionInput(actionId) {
      const s = this.state;
      const cue = s.currentCue;

      // Snap shoulder alignment smoothly whenever performing a posture cleanly!
      s.alignOffset *= 0.25;
      s.ekremPosture = actionId;

      if (!cue || cue.resolved) {
        return;
      }

      const targetCenter = 0.84; // Optimal ring match point (ring hits gold target at 0.84)
      const delta = Math.abs(cue.progress - targetCenter);
      const ringX = this.width * 0.5;
      const ringY = this.height * 0.34;

      if (actionId !== cue.action) {
        // Wrong posture/gesture
        cue.resolved = true;
        s.missedHits += 1;
        s.combo = 0;
        s.harmony = clamp(s.harmony - 10, 0, 100);
        s.damageFlash = 0.6;
        this._triggerShake(7, 0.2);
        this.audio.playHit();
        this._addPopup(ringX, ringY - 22, `YANLIŞ HAREKET! (${ACTIONS[cue.action].title})`, '#ff6b6b', true);
        this._advanceStepAfterResolve();
        return;
      }

      // Correct posture key pressed — grade timing!
      cue.resolved = true;
      s.posture = cue.action;

      if (delta <= 0.14) {
        // PERFECT!
        s.perfectHits += 1;
        s.combo += 1;
        if (s.combo > s.maxCombo) s.maxCombo = s.combo;
        const mult = this._comboMult();
        const pts = 120 * mult;
        s.score += pts;
        s.harmony = clamp(s.harmony + 4, 0, 100);
        this.audio.playCollect('transcript', s.combo);
        const label = s.stagePhase === 3
          ? `${GREET_POPUPS[s.perfectHits % GREET_POPUPS.length]} +${pts}`
          : `KUSURSUZ UYUM! +${pts}`;
        this._addPopup(ringX, ringY - 24, label, '#ffe08a', true);
        this._spawnRing(ringX, ringY, 34, 72, 'rgba(255, 224, 138, 0.95)');
        this._spawnSparkles(ringX, ringY, 14, '#ffe08a');
      } else if (delta <= 0.32) {
        // GOOD!
        s.goodHits += 1;
        s.combo += 1;
        if (s.combo > s.maxCombo) s.maxCombo = s.combo;
        const mult = this._comboMult();
        const pts = 75 * mult;
        s.score += pts;
        s.harmony = clamp(s.harmony + 1.5, 0, 100);
        this.audio.playCollect('midterm', s.combo);
        this._addPopup(ringX, ringY - 20, `GÜZEL UYUM +${pts}`, '#6ee7b7', false);
        this._spawnRing(ringX, ringY, 32, 48, 'rgba(110, 231, 183, 0.85)');
        this._spawnSparkles(ringX, ringY, 8, '#6ee7b7');
      } else {
        // Too early!
        s.missedHits += 1;
        s.combo = 0;
        s.harmony = clamp(s.harmony - 7, 0, 100);
        this.audio.playHit();
        this._addPopup(ringX, ringY - 18, 'ÇOK ERKEN! HALKAYI BEKLE', '#fca5a5', false);
      }

      this._advanceStepAfterResolve();
    }

    _advanceStepAfterResolve() {
      const s = this.state;
      s.stepIndex += 1;
      s.cueDelay = s.stagePhase === 3 ? 0.52 : 0.65;
      s.courtyardGuestX = 1.15;

      if (s.harmony <= 0) {
        this._triggerGameOver('Saf uyumu bozuldu — altın halka hedefe değdiğinde doğru harekete bas!');
        return;
      }

      if (s.stepIndex >= SEQUENCE.length) {
        if (s.harmony >= 75) {
          this._triggerVictory();
        } else {
          this._triggerGameOver(`Tören tamamlandı ancak Uyum Oranı %${Math.round(s.harmony)} kaldı (En az %75 gerekli).`);
        }
      }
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

    _floorY() {
      return Math.round(clamp(this.height * 0.77, 330, this.height - 115));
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
        return;
      }

      if (s.shakeTime > 0) s.shakeTime = Math.max(0, s.shakeTime - dt);
      if (s.damageFlash > 0) s.damageFlash = Math.max(0, s.damageFlash - dt * 2.4);

      if (s.phase === 'victory_anim') {
        this._updateParticles(dt);
        this._updatePopups(dt);
        return;
      }

      // === PLAYING ===
      // Gentle shoulder alignment sway during mosque prayer phases (1 & 2)
      if (s.stagePhase < 3) {
        s.alignOffset += s.alignDriftDir * (0.11 + s.stagePhase * 0.04) * dt;
        if (Math.abs(s.alignOffset) > 0.75) {
          s.alignDriftDir *= -1;
        }
        if (Math.abs(s.alignOffset) > 0.58) {
          s.harmony = clamp(s.harmony - 2.2 * dt, 0, 100);
        }
      } else {
        s.alignOffset *= Math.pow(0.08, dt);
        s.courtyardGuestX += (0.58 - s.courtyardGuestX) * Math.min(1, dt * 3.2);
      }

      // Spawn next rhythm cue
      if (!s.currentCue || s.currentCue.resolved) {
        s.cueDelay -= dt;
        if (s.cueDelay <= 0 && s.stepIndex < SEQUENCE.length) {
          const item = SEQUENCE[s.stepIndex];
          if (item.phase !== s.stagePhase) {
            s.stagePhase = item.phase;
            this.audio.playStageUp();
            this._showBanner(PHASE_BANNERS[item.phase].eyebrow, PHASE_BANNERS[item.phase].title);
          }
          s.currentCue = {
            action: item.action,
            label: item.label,
            greetName: item.greetName || null,
            duration: item.duration,
            progress: 0,
            resolved: false
          };
          this.audio.playFootstep(0.15);
        }
      } else {
        // Advance contracting golden ring
        const cue = s.currentCue;
        cue.progress += dt / cue.duration;
        if (cue.progress >= 1.12 && !cue.resolved) {
          // Missed the timing window!
          cue.resolved = true;
          s.posture = cue.action;
          s.missedHits += 1;
          s.combo = 0;
          s.harmony = clamp(s.harmony - 11, 0, 100);
          s.damageFlash = 0.65;
          this._triggerShake(8, 0.22);
          this.audio.playHit();
          this._addPopup(this.width * 0.5, this.height * 0.34 - 20, 'GEÇ KALINDI!', '#ff6b6b', true);
          this._advanceStepAfterResolve();
        }
      }

      this._updateParticles(dt);
      this._updatePopups(dt);
      this._updateHUD();
    }

    _triggerGameOver(reason) {
      const s = this.state;
      s.phase = 'gameover';
      this.audio.playGameOver();
      if (this.hub) {
        this.hub.store.recordScore('camide-saf-tut', s.score);
      }

      this.ui.goReason.textContent = reason;
      this.ui.goHarmony.textContent = `%${Math.round(s.harmony)}`;
      this.ui.goScore.textContent = Math.floor(s.score).toLocaleString('tr-TR');
      this.ui.goPerfect.textContent = s.perfectHits;
      this.ui.goStep.textContent = `${Math.min(SEQUENCE.length, s.stepIndex)} / ${SEQUENCE.length}`;

      const stamp = document.getElementById('m4FailStamp');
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
      s.score += 600;
      this._updateHUD();
      this.audio.playVictory();

      let unlockResult = null;
      if (this.hub) {
        unlockResult = this.hub.store.completeMission('camide-saf-tut', s.score);
      }

      this._addPopup(this.width * 0.5, this.height * 0.36, 'BİRLİK VE UYUM TAMAMLANDI! +600', '#ffe08a', true);
      this._spawnConfetti(this.width * 0.5, this.height * 0.38, 85);

      let rank = 'Gönül Birliği';
      if (s.harmony >= 94 && s.perfectHits >= 12) rank = 'Kusursuz Uyum';
      else if (s.harmony >= 85) rank = 'Örnek Saf Düzeni';

      this.ui.vicScore.textContent = Math.floor(s.score).toLocaleString('tr-TR');
      this.ui.vicHarmony.textContent = `%${Math.round(s.harmony)}`;
      this.ui.vicPerfect.textContent = s.perfectHits;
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
        const stamp = document.getElementById('m4ApprovedStamp');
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
      const pct = clamp((s.stepIndex / SEQUENCE.length) * 100, 0, 100);
      const phaseNames = {
        1: '1. AŞAMA · 1. REKÂT',
        2: '2. AŞAMA · 2. REKÂT',
        3: '3. AŞAMA · CAMİ AVLUSU'
      };
      this.ui.phaseLabel.textContent = phaseNames[s.stagePhase];
      this.ui.stepLabel.textContent = `${Math.min(SEQUENCE.length, s.stepIndex)} / ${SEQUENCE.length}`;
      this.ui.progressFill.style.width = `${pct}%`;

      this.ui.harmonyBar.style.width = `${s.harmony}%`;
      this.ui.harmonyVal.textContent = `%${Math.round(s.harmony)}`;
      this.ui.harmonyBar.classList.toggle('low', s.harmony < 75);

      const alignScore = Math.round((1 - Math.abs(s.alignOffset)) * 100);
      this.ui.alignBar.style.width = `${alignScore}%`;
      this.ui.alignVal.textContent = `%${alignScore}`;

      this.ui.scoreVal.textContent = Math.floor(s.score).toLocaleString('tr-TR');

      const mult = this._comboMult();
      if (mult > 1) {
        this.ui.comboBadge.classList.remove('hidden');
        this.ui.comboBadge.textContent = `x${mult} (${s.combo})`;
      } else {
        this.ui.comboBadge.classList.add('hidden');
      }

      // Highlight the currently expected action button with a crisp golden pulse!
      const activeAction = s.currentCue && !s.currentCue.resolved ? s.currentCue.action : null;
      const map = {
        kiyam: this.ui.btnKiyam,
        ruku: this.ui.btnRuku,
        secde: this.ui.btnSecde,
        oturus: this.ui.btnOturus
      };
      for (const k of Object.keys(map)) {
        if (map[k]) map[k].classList.toggle('btn-pulse', activeAction === k);
      }
    }

    // ==================== RENDERING ====================
    _render() {
      const ctx = this.ctx;
      const s = this.state;
      const W = this.width;
      const H = this.height;
      const floorY = this._floorY();

      ctx.save();
      if (s.shakeTime > 0) {
        const mag = s.shakeIntensity * (s.shakeTime / s.shakeDuration);
        ctx.translate((Math.random() * 2 - 1) * mag, (Math.random() * 2 - 1) * mag * 0.6);
      }

      if (s.stagePhase === 3) {
        this._drawCourtyardScene(ctx, W, H, floorY, s);
      } else {
        this._drawMosqueInterior(ctx, W, H, floorY, s);
      }

      // Golden Timing Ring Cue (center-upper screen)
      if (s.phase === 'playing' && s.currentCue && !s.currentCue.resolved) {
        this._drawTimingRing(ctx, W * 0.5, H * 0.34, s.currentCue, s.time);
      }

      this._drawParticles(ctx, s.particles);
      this._drawPopups(ctx, s.popups);

      if (s.damageFlash > 0) {
        ctx.fillStyle = `rgba(217, 42, 46, ${s.damageFlash * 0.28})`;
        ctx.fillRect(-20, -20, W + 40, H + 40);
      }

      ctx.restore();
    }

    _drawMosqueInterior(ctx, W, H, floorY, s) {
      // Warm Ottoman Selatin Mosque stone interior
      const bg = ctx.createLinearGradient(0, 0, 0, floorY);
      bg.addColorStop(0, '#141b2d');
      bg.addColorStop(0.5, '#26293a');
      bg.addColorStop(1, '#3a322d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, floorY);

      // Grand pointed stone arches in background
      const archCount = 5;
      const archW = W / archCount;
      for (let i = 0; i < archCount; i++) {
        const ax = i * archW + archW * 0.5;
        ctx.strokeStyle = 'rgba(231, 190, 98, 0.22)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ax - archW * 0.42, floorY);
        ctx.lineTo(ax - archW * 0.42, floorY * 0.38);
        ctx.quadraticCurveTo(ax, floorY * 0.08, ax + archW * 0.42, floorY * 0.38);
        ctx.lineTo(ax + archW * 0.42, floorY);
        ctx.stroke();

        // Clerestory stained-glass glowing window inside each arch
        const winGrad = ctx.createRadialGradient(ax, floorY * 0.36, 4, ax, floorY * 0.36, 48);
        winGrad.addColorStop(0, 'rgba(255, 232, 165, 0.55)');
        winGrad.addColorStop(0.6, 'rgba(110, 178, 230, 0.24)');
        winGrad.addColorStop(1, 'rgba(255, 224, 146, 0)');
        ctx.fillStyle = winGrad;
        ctx.beginPath();
        ctx.arc(ax, floorY * 0.36, 48, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ornate calligraphic gold medallions flanking the mihrab
      for (const mx of [W * 0.22, W * 0.78]) {
        const my = floorY * 0.32;
        ctx.fillStyle = '#152720';
        ctx.strokeStyle = '#e7be62';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(mx, my, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 224, 138, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(mx, my, 25, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Diagonal golden sunbeams streaming through high dome windows
      for (let i = 0; i < 3; i++) {
        const bx = W * (0.28 + i * 0.22) + Math.sin(s.time * 0.35 + i) * 14;
        const beam = ctx.createLinearGradient(bx + 70, 0, bx - 90, floorY);
        beam.addColorStop(0, 'rgba(255, 226, 152, 0.12)');
        beam.addColorStop(1, 'rgba(255, 226, 152, 0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(bx + 40, 0);
        ctx.lineTo(bx + 120, 0);
        ctx.lineTo(bx - 30, floorY + 20);
        ctx.lineTo(bx - 130, floorY + 20);
        ctx.closePath();
        ctx.fill();
      }

      // Rich emerald-crimson woven Ottoman mosque carpet
      const rugGrad = ctx.createLinearGradient(0, floorY - 14, 0, H);
      rugGrad.addColorStop(0, '#5a1e25');
      rugGrad.addColorStop(0.45, '#47171d');
      rugGrad.addColorStop(1, '#260d11');
      ctx.fillStyle = rugGrad;
      ctx.fillRect(0, floorY - 14, W, H - floorY + 14);

      // Crisp golden Saf alignment lines on the carpet
      ctx.fillStyle = 'rgba(231, 190, 98, 0.62)';
      ctx.fillRect(0, floorY + 2, W, 3.5);
      ctx.fillStyle = 'rgba(231, 190, 98, 0.25)';
      ctx.fillRect(0, floorY - 14, W, 2);
      ctx.fillRect(0, floorY + 52, W, 2);

      // Shoulder Alignment Target Marker under Ekrem
      const cx = W * 0.5;
      const offsetPx = s.alignOffset * 46;
      const aligned = Math.abs(s.alignOffset) < 0.35;
      ctx.strokeStyle = aligned ? 'rgba(110, 231, 183, 0.75)' : 'rgba(255, 190, 90, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, floorY + 5, 36, 9, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Congregation row standing shoulder-to-shoulder (3 left, Ekrem center, 3 right)
      const spacing = Math.min(82, W / 8);
      for (let i = -3; i <= 3; i++) {
        if (i === 0) continue;
        const wx = cx + i * spacing;
        const coatColors = ['#2b3448', '#333b4d', '#24303f', '#3c3a46'];
        this._drawWorshipper(ctx, wx, floorY + 2, s.posture, coatColors[Math.abs(i) % coatColors.length], false, s.time);
      }

      // Ekrem right in the center of the saf!
      this._drawWorshipper(ctx, cx + offsetPx, floorY + 2, s.ekremPosture, '#1c3056', true, s.time);
    }

    _drawCourtyardScene(ctx, W, H, floorY, s) {
      // Bright golden sunlit Selatin Mosque marble courtyard!
      const sky = ctx.createLinearGradient(0, 0, 0, floorY);
      sky.addColorStop(0, '#2a4d84');
      sky.addColorStop(0.6, '#87b0d6');
      sky.addColorStop(1, '#f4cf96');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, floorY);

      // Courtyard limestone colonnade & domes
      ctx.fillStyle = '#d9ccb2';
      ctx.fillRect(0, floorY - 120, W, 120);
      const count = 6;
      const span = W / count;
      for (let i = 0; i < count; i++) {
        const ax = i * span + span * 0.5;
        ctx.fillStyle = 'rgba(42, 48, 66, 0.32)';
        ctx.beginPath();
        ctx.roundRect(ax - span * 0.32, floorY - 88, span * 0.64, 88, [26, 26, 0, 0]);
        ctx.fill();
        ctx.fillStyle = '#c5b495';
        ctx.beginPath();
        ctx.arc(ax, floorY - 120, span * 0.34, Math.PI, 0);
        ctx.fill();
      }

      // Warm marble courtyard tiles
      const marble = ctx.createLinearGradient(0, floorY, 0, H);
      marble.addColorStop(0, '#ddd5c5');
      marble.addColorStop(0.5, '#c2b8a3');
      marble.addColorStop(1, '#8c8372');
      ctx.fillStyle = marble;
      ctx.fillRect(0, floorY, W, H - floorY);

      // Ekrem standing warmly on left-center greeting approaching citizen
      const ex = W * 0.42;
      this._drawWorshipper(ctx, ex, floorY + 4, 'kiyam', '#1c3056', true, s.time);

      // Approaching citizen in courtyard
      const gx = W * s.courtyardGuestX;
      this._drawWorshipper(ctx, gx, floorY + 4, 'kiyam', '#3b4a5e', false, s.time);

      if (s.currentCue && s.currentCue.greetName) {
        ctx.fillStyle = '#18243d';
        ctx.strokeStyle = '#e7be62';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(gx - 58, floorY - 128, 116, 24, 99);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffe08a';
        ctx.font = '800 10.5px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(s.currentCue.greetName, gx, floorY - 112);
      }
    }

    _drawWorshipper(ctx, x, footY, posture, suitColor, isEkrem, time) {
      ctx.save();
      ctx.translate(x, footY);

      // Contact shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      ctx.beginPath();
      ctx.ellipse(0, 4, posture === 'secde' ? 28 : 20, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      const breathe = Math.sin(time * 2.5 + x * 0.02) * 1.2;

      if (posture === 'secde') {
        // Respectful prostration silhouette
        ctx.fillStyle = suitColor;
        ctx.beginPath();
        ctx.ellipse(-6, -15, 22, 13, 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isEkrem ? '#ecc09c' : '#dfb696';
        ctx.beginPath();
        ctx.arc(15, -9, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#252732';
        ctx.beginPath();
        ctx.arc(14, -12, 9.5, Math.PI * 0.95, Math.PI * 2.05);
        ctx.fill();
      } else if (posture === 'oturus') {
        // Calm seated prayer posture
        ctx.fillStyle = '#182032';
        ctx.beginPath();
        ctx.roundRect(-18, -20, 36, 18, 7);
        ctx.fill();
        ctx.fillStyle = suitColor;
        ctx.beginPath();
        ctx.roundRect(-15, -56 + breathe, 30, 38, [9, 9, 4, 4]);
        ctx.fill();
        if (isEkrem) {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(-6, -55 + breathe);
          ctx.lineTo(0, -40 + breathe);
          ctx.lineTo(6, -55 + breathe);
          ctx.closePath();
          ctx.fill();
        }
        this._drawHead(ctx, 0, -68 + breathe, isEkrem);
      } else if (posture === 'ruku') {
        // Bowing posture
        ctx.fillStyle = '#182032';
        ctx.fillRect(-10, -42, 8, 42);
        ctx.fillRect(2, -42, 8, 42);
        ctx.fillStyle = suitColor;
        ctx.beginPath();
        ctx.roundRect(-16, -60, 34, 24, 9);
        ctx.fill();
        this._drawHead(ctx, 18, -50, isEkrem);
      } else {
        // Kıyam (upright standing posture)
        ctx.fillStyle = '#182032';
        ctx.fillRect(-10, -44, 8.5, 44);
        ctx.fillRect(1.5, -44, 8.5, 44);
        ctx.fillStyle = suitColor;
        ctx.beginPath();
        ctx.roundRect(-16, -84 + breathe, 32, 44, [10, 10, 4, 4]);
        ctx.fill();
        if (isEkrem) {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(-6, -83 + breathe);
          ctx.lineTo(0, -66 + breathe);
          ctx.lineTo(6, -83 + breathe);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#c82333';
          ctx.fillRect(-1.5, -80 + breathe, 3, 18);
        }
        this._drawHead(ctx, 0, -98 + breathe, isEkrem);
      }

      if (isEkrem) {
        // Subtle golden halo indicator above Ekrem so player always spots him cleanly
        ctx.fillStyle = '#ffe08a';
        ctx.beginPath();
        ctx.moveTo(0, -118);
        ctx.lineTo(-5, -126);
        ctx.lineTo(5, -126);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    }

    _drawHead(ctx, x, y, isEkrem) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = isEkrem ? '#f0c5a2' : '#dfb696';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isEkrem ? '#2b2d38' : '#353744';
      ctx.beginPath();
      ctx.arc(0, -3, 12.2, Math.PI * 1.02, Math.PI * 1.98);
      ctx.fill();

      if (isEkrem) {
        ctx.strokeStyle = '#1f2430';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-8, -3, 7, 5);
        ctx.strokeRect(1, -3, 7, 5);
        ctx.beginPath();
        ctx.moveTo(-1, -1);
        ctx.lineTo(1, -1);
        ctx.stroke();
      }
      ctx.restore();
    }

    _drawTimingRing(ctx, cx, cy, cue, time) {
      const act = ACTIONS[cue.action];
      const targetR = 44;
      const maxR = 112;
      const currR = clamp(maxR - (cue.progress / 0.84) * (maxR - targetR), targetR * 0.72, maxR);
      const inSweet = Math.abs(cue.progress - 0.84) <= 0.16;

      ctx.save();
      ctx.translate(cx, cy);

      // Soft ambient medallion backdrop
      const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, targetR + 28);
      glow.addColorStop(0, inSweet ? 'rgba(255, 224, 138, 0.36)' : 'rgba(12, 18, 33, 0.72)');
      glow.addColorStop(1, 'rgba(12, 18, 33, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, targetR + 28, 0, Math.PI * 2);
      ctx.fill();

      // Static target ring
      ctx.fillStyle = 'rgba(12, 18, 33, 0.84)';
      ctx.strokeStyle = inSweet ? '#ffffff' : act.color;
      ctx.lineWidth = inSweet ? 4.5 : 3;
      ctx.beginPath();
      ctx.arc(0, 0, targetR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Contracting outer timing ring!
      ctx.strokeStyle = inSweet ? '#4ade80' : '#ffe08a';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, currR, 0, Math.PI * 2);
      ctx.stroke();

      // Center icon & key prompt
      ctx.font = '24px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(act.icon, 0, -6);

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 10px Inter, sans-serif';
      ctx.fillText(act.keyLabel, 0, 18);

      // Banner title right below ring
      ctx.fillStyle = '#ffe08a';
      ctx.font = '800 13px "Cinzel", Inter, sans-serif';
      ctx.fillText(cue.label, 0, targetR + 22);

      ctx.restore();
    }

    // ==================== PARTICLES & POPUPS ====================
    _spawnSparkles(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 55 + Math.random() * 155;
        this.state.particles.push({
          type: 'spark',
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 20,
          size: 2.5 + Math.random() * 3,
          color,
          life: 0.38 + Math.random() * 0.24,
          maxLife: 0.62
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
        life: 0.3,
        maxLife: 0.3
      });
    }

    _spawnConfetti(x, y, count) {
      const colors = ['#ffe08a', '#e7be62', '#34d399', '#ffffff', '#60a5fa'];
      for (let i = 0; i < count; i++) {
        const a = -Math.PI * 0.1 - Math.random() * Math.PI * 0.8;
        const spd = 150 + Math.random() * 400;
        this.state.particles.push({
          type: 'confetti',
          x: x + (Math.random() - 0.5) * 140,
          y: y + (Math.random() - 0.5) * 50,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 100,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 12,
          size: 7 + Math.random() * 5,
          color: colors[i % colors.length],
          life: 1.9 + Math.random() * 1.0,
          maxLife: 2.9
        });
      }
    }

    _addPopup(x, y, text, color, big) {
      this.state.popups.push({
        x: clamp(x, 120, this.width - 120),
        y,
        vy: big ? -68 : -48,
        text,
        color,
        big,
        life: big ? 1.05 : 0.78,
        maxLife: big ? 1.05 : 0.78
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

  window.MosqueRowGame = MosqueRowGame;
})();
