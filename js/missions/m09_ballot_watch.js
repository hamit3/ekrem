(function () {
  // Normalized coordinates (0..1) inside the stylized Turkey map bounding box
  const REGIONS = [
    { idx: 0, key: '1', name: 'İSTANBUL', area: 'Marmara', nx: 0.19, ny: 0.25 },
    { idx: 1, key: '2', name: 'İZMİR', area: 'Ege', nx: 0.13, ny: 0.56 },
    { idx: 2, key: '3', name: 'ANKARA', area: 'İç Anadolu', nx: 0.41, ny: 0.41 },
    { idx: 3, key: '4', name: 'TRABZON', area: 'Karadeniz', nx: 0.72, ny: 0.24 },
    { idx: 4, key: '5', name: 'ADANA', area: 'Akdeniz', nx: 0.51, ny: 0.73 },
    { idx: 5, key: '6', name: 'DİYARBAKIR', area: 'Güneydoğu', nx: 0.75, ny: 0.65 },
    { idx: 6, key: '7', name: 'VAN', area: 'Doğu Anadolu', nx: 0.90, ny: 0.51 }
  ];

  // Clean recognizable stylized silhouette of Turkey (normalized 0..1)
  const TURKEY_POLY = [
    [0.03, 0.22], [0.11, 0.14], [0.22, 0.21], [0.33, 0.17], [0.48, 0.13],
    [0.64, 0.18], [0.77, 0.17], [0.89, 0.16], [0.97, 0.28], [0.95, 0.46],
    [0.98, 0.62], [0.90, 0.73], [0.78, 0.74], [0.65, 0.77], [0.56, 0.85],
    [0.49, 0.78], [0.41, 0.86], [0.30, 0.83], [0.19, 0.78], [0.10, 0.72],
    [0.08, 0.55], [0.05, 0.40]
  ];

  const EVENT_TYPES = {
    tally: {
      id: 'tally',
      icon: '✉️',
      label: 'ISLAK İMZALI TUTANAK',
      short: 'TUTANAK',
      color: '#4ade80',
      popup: 'TUTANAK ONAYLANDI!'
    },
    outage: {
      id: 'outage',
      icon: '⚡',
      label: 'ELEKTRİK KESİNTİSİ!',
      short: 'KESİNTİ!',
      color: '#ff4d4f',
      popup: 'JENERATÖR DEVREDE!'
    },
    recount: {
      id: 'recount',
      icon: '⚠️',
      label: 'YENİDEN SAYIM İTİRAZI',
      short: 'İTİRAZ!',
      color: '#ffe08a',
      popup: 'OYLAR KORUNDU!'
    }
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  class BallotWatchGame {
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
        hud: document.getElementById('m9Hud'),
        secBar: document.getElementById('m9SecBar'),
        secVal: document.getElementById('m9SecVal'),
        voteVal: document.getElementById('m9VoteVal'),
        phaseLabel: document.getElementById('m9PhaseLabel'),
        countLabel: document.getElementById('m9CountLabel'),
        progressFill: document.getElementById('m9ProgressFill'),
        scoreVal: document.getElementById('m9ScoreVal'),
        comboBadge: document.getElementById('m9ComboBadge'),
        muteBtn: document.getElementById('m9MuteBtn'),
        pauseBtn: document.getElementById('m9PauseBtn'),
        controlsBar: document.getElementById('m9ControlsBar'),
        regionBtns: [0, 1, 2, 3, 4, 5, 6].map((i) => document.getElementById(`m9RegBtn${i}`)),
        banner: document.getElementById('stageBanner'),
        bannerEyebrow: document.getElementById('bannerEyebrow'),
        bannerTitle: document.getElementById('bannerTitle'),
        startOverlay: document.getElementById('m9StartOverlay'),
        backToHubBtn: document.getElementById('m9BackToHubBtn'),
        startBtn: document.getElementById('m9StartBtn'),
        bestStrip: document.getElementById('m9BestStrip'),
        bestScoreVal: document.getElementById('m9BestScoreVal'),
        pauseOverlay: document.getElementById('m9PauseOverlay'),
        resumeBtn: document.getElementById('m9ResumeBtn'),
        restartPauseBtn: document.getElementById('m9RestartPauseBtn'),
        hubPauseBtn: document.getElementById('m9HubPauseBtn'),
        gameOverOverlay: document.getElementById('m9GameOverOverlay'),
        goReason: document.getElementById('m9GoReason'),
        goCount: document.getElementById('m9GoCount'),
        goScore: document.getElementById('m9GoScore'),
        goTallies: document.getElementById('m9GoTallies'),
        goCrises: document.getElementById('m9GoCrises'),
        retryBtn: document.getElementById('m9RetryBtn'),
        hubGoBtn: document.getElementById('m9HubGoBtn'),
        victoryOverlay: document.getElementById('m9VictoryOverlay'),
        vicScore: document.getElementById('m9VicScore'),
        vicVote: document.getElementById('m9VicVote'),
        vicTallies: document.getElementById('m9VicTallies'),
        vicRank: document.getElementById('m9VicRank'),
        nextUnlockBanner: document.getElementById('m9NextUnlockBanner'),
        nextUnlockTitle: document.getElementById('m9NextUnlockTitle'),
        hubVictoryBtn: document.getElementById('m9HubVictoryBtn'),
        playAgainBtn: document.getElementById('m9PlayAgainBtn')
      };

      this._onResize = this._onResize.bind(this);
      this._onKeyDown = this._onKeyDown.bind(this);
      this._onCanvasPointer = this._onCanvasPointer.bind(this);
      this._loop = this._loop.bind(this);

      this._computeMapRect();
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

      this.ui.regionBtns.forEach((btn, idx) => {
        if (!btn) return;
        btn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (this.active && this.state.phase === 'playing') {
            this._actOnRegion(idx);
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
      const best = this.hub.store.getBestScore('sandik-nobeti');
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
      this._computeMapRect();
    }

    _onResize() {
      if (!this.active) return;
      this._resizeCanvas();
    }

    _computeMapRect() {
      const W = this.width;
      const H = this.height;
      const availW = Math.min(920, W - 36);
      const availH = Math.max(220, H - 275);
      // Turkey aspect ratio ~ 2.15 : 1
      let mapW = availW;
      let mapH = mapW / 2.12;
      if (mapH > availH) {
        mapH = availH;
        mapW = mapH * 2.12;
      }
      const x = Math.round((W - mapW) * 0.5);
      const y = Math.round(Math.max(118, (H - mapH) * 0.48));
      this.mapRect = { x, y, w: mapW, h: mapH };
    }

    _regionPos(region) {
      return {
        x: this.mapRect.x + region.nx * this.mapRect.w,
        y: this.mapRect.y + region.ny * this.mapRect.h
      };
    }

    _initState(phase) {
      this._computeMapRect();
      this.state = {
        phase, // 'briefing' | 'playing' | 'paused' | 'victory_anim' | 'victory' | 'gameover'
        time: 0,
        countedPct: 0, // 0..100 -> Win at 100%!
        security: 88, // 0..100 -> Lose at 0%!
        votePct: 49.4, // climbs organically as tallies come in!
        score: 0,
        combo: 0,
        maxCombo: 0,
        talliesCollected: 0,
        crisesSolved: 0,
        stageShown: 0,
        // One optional active event per region index (0..6)
        regionEvents: [null, null, null, null, null, null, null],
        spawnCooldown: 0.7,
        dataPulses: [], // glowing packets flying from regions to Ankara Coordination Center!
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
      this._showBanner('9. GÖREV · SEÇİM GECESİ', 'SANDIKLAR AÇILDI · OYLARA SAHİP ÇIK!');
      this._spawnEvent(0, 'tally');
      this._spawnEvent(2, 'tally');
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
      if (e.code === 'Space') e.preventDefault();
      if (e.repeat) return;

      if (e.code >= 'Digit1' && e.code <= 'Digit7') {
        const idx = parseInt(e.code.replace('Digit', ''), 10) - 1;
        this._actOnRegion(idx);
      } else if (e.code === 'Space') {
        // Smart dispatch to the most urgent active region!
        this._actOnMostUrgent();
      }
    }

    _onCanvasPointer(e) {
      if (!this.active || this.state.phase !== 'playing') return;
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Find closest region node within generous tap radius
      let bestIdx = -1;
      let bestDist = 72;
      for (const reg of REGIONS) {
        const pos = this._regionPos(reg);
        const d = Math.hypot(x - pos.x, y - pos.y);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = reg.idx;
        }
      }
      if (bestIdx >= 0) {
        this._actOnRegion(bestIdx);
      }
    }

    _actOnMostUrgent() {
      let bestIdx = -1;
      let highestUrgency = -1;
      for (let i = 0; i < REGIONS.length; i++) {
        const ev = this.state.regionEvents[i];
        if (!ev) continue;
        const urgency = ev.age / ev.maxAge + (ev.type === 'outage' ? 0.25 : 0);
        if (urgency > highestUrgency) {
          highestUrgency = urgency;
          bestIdx = i;
        }
      }
      if (bestIdx >= 0) {
        this._actOnRegion(bestIdx);
      }
    }

    _actOnRegion(idx) {
      const s = this.state;
      const ev = s.regionEvents[idx];
      const reg = REGIONS[idx];
      const pos = this._regionPos(reg);

      if (!ev) {
        // Gentle observer check pulse
        this._spawnRing(pos.x, pos.y, 10, 26, 'rgba(231, 190, 98, 0.5)');
        return;
      }

      const info = EVENT_TYPES[ev.type];
      s.regionEvents[idx] = null;

      s.combo += 1;
      if (s.combo > s.maxCombo) s.maxCombo = s.combo;
      const mult = this._comboMult();

      // Send luminous data pulse flying to Ankara Command Hub!
      const ankaraPos = this._regionPos(REGIONS[2]);
      s.dataPulses.push({
        sx: pos.x,
        sy: pos.y,
        tx: ankaraPos.x,
        ty: ankaraPos.y,
        t: 0,
        color: info.color
      });

      if (ev.type === 'tally') {
        s.talliesCollected += 1;
        s.countedPct = clamp(s.countedPct + 4.4, 0, 100);
        s.votePct = clamp(s.votePct + 0.24, 48.0, 56.8);
        s.security = clamp(s.security + 2, 0, 100);
        const pts = 90 * mult;
        s.score += pts;
        this.audio.playCollect('midterm', s.combo);
        this._addPopup(pos.x, pos.y - 28, `${reg.name} · ${info.popup} +${pts}`, '#4ade80', true);
      } else if (ev.type === 'outage') {
        s.crisesSolved += 1;
        s.countedPct = clamp(s.countedPct + 2.2, 0, 100);
        s.security = clamp(s.security + 5, 0, 100);
        const pts = 115 * mult;
        s.score += pts;
        this.audio.playSlapHit(s.combo);
        this._triggerShake(6, 0.16);
        this._addPopup(pos.x, pos.y - 28, `${info.popup} +${pts}`, '#ffe08a', true);
      } else {
        s.crisesSolved += 1;
        s.countedPct = clamp(s.countedPct + 3.2, 0, 100);
        s.votePct = clamp(s.votePct + 0.18, 48.0, 56.8);
        s.security = clamp(s.security + 4, 0, 100);
        const pts = 125 * mult;
        s.score += pts;
        this.audio.playCollect('transcript', s.combo);
        this._addPopup(pos.x, pos.y - 28, `${info.popup} +${pts}`, '#ffe08a', true);
      }

      this._spawnRing(pos.x, pos.y, 16, 56, info.color);
      this._spawnSparkles(pos.x, pos.y, 12, info.color);

      if (s.countedPct >= 100) {
        this._triggerVictory();
      }
    }

    _spawnEvent(forcedRegionIdx, forcedType) {
      const s = this.state;
      const openIndices = [];
      for (let i = 0; i < REGIONS.length; i++) {
        if (!s.regionEvents[i]) openIndices.push(i);
      }
      if (openIndices.length === 0) return;

      const idx = (forcedRegionIdx != null && !s.regionEvents[forcedRegionIdx])
        ? forcedRegionIdx
        : openIndices[Math.floor(Math.random() * openIndices.length)];

      const p = clamp(s.countedPct / 100, 0, 1);
      let type = forcedType;
      if (!type) {
        const roll = Math.random();
        if (roll < 0.56) type = 'tally';
        else if (roll < 0.80) type = 'outage';
        else type = 'recount';
      }

      const maxAge = Math.max(3.6, (type === 'outage' ? 5.6 : 6.4) - p * 1.9);
      s.regionEvents[idx] = {
        type,
        age: 0,
        maxAge,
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

      if (s.phase === 'briefing') return;

      if (s.shakeTime > 0) s.shakeTime = Math.max(0, s.shakeTime - dt);
      if (s.damageFlash > 0) s.damageFlash = Math.max(0, s.damageFlash - dt * 2.5);

      if (s.phase === 'victory_anim') {
        this._updateParticles(dt);
        this._updatePopups(dt);
        return;
      }

      // === PLAYING ===
      const p = clamp(s.countedPct / 100, 0, 1);

      // Gentle passive count progress as observers work across Turkey
      s.countedPct = clamp(s.countedPct + 0.55 * dt, 0, 100);
      if (s.countedPct >= 100) {
        this._triggerVictory();
        return;
      }

      // Dramatic Election Night Milestones
      if (s.countedPct >= 45 && s.stageShown < 1) {
        s.stageShown = 1;
        this.audio.playStageUp();
        this._showBanner('%45 AÇILDI · KRİTİK EŞİK', 'VERİ AKIŞI HIZLANIYOR · KESİNTİLERE DİKKAT!');
      } else if (s.countedPct >= 78 && s.stageShown < 2) {
        s.stageShown = 2;
        this.audio.playStageUp();
        this._showBanner('SON SANDIKLAR · %80 GEÇİLDİ!', 'TÜM TÜRKİYE NEFESİNİ TUTTU · NÖBETİ BİTİR!');
      }

      // Dynamic suspense pulse
      this.audio.updateMusic(dt, 0.28 + p * 0.72, true);

      // Spawn regional events across Turkey
      const activeCount = s.regionEvents.filter(Boolean).length;
      const maxActive = p > 0.72 ? 4 : p > 0.35 ? 3 : 2;
      s.spawnCooldown -= dt;
      if ((s.spawnCooldown <= 0 && activeCount < maxActive) || activeCount === 0) {
        this._spawnEvent();
        s.spawnCooldown = Math.max(0.75, 1.85 - p * 0.95);
      }

      // Update region events & expire missed ones
      for (let i = 0; i < REGIONS.length; i++) {
        const ev = s.regionEvents[i];
        if (!ev) continue;
        ev.age += dt;
        if (ev.age >= ev.maxAge) {
          s.regionEvents[i] = null;
          s.combo = 0;
          const penalty = ev.type === 'outage' ? 15 : ev.type === 'recount' ? 12 : 8;
          s.security = clamp(s.security - penalty, 0, 100);
          s.votePct = clamp(s.votePct - 0.18, 46.5, 56.8);
          s.damageFlash = 0.8;
          this._triggerShake(10, 0.25);
          this.audio.playHit();
          const pos = this._regionPos(REGIONS[i]);
          this._addPopup(pos.x, pos.y - 26, `${REGIONS[i].name} KAÇIRILDI! -${penalty}% GÜVENLİK`, '#ff5c5f', true);
        }
      }

      // Update flying data pulses
      for (let i = s.dataPulses.length - 1; i >= 0; i--) {
        s.dataPulses[i].t += dt * 2.4;
        if (s.dataPulses[i].t >= 1) s.dataPulses.splice(i, 1);
      }

      this._updateParticles(dt);
      this._updatePopups(dt);
      this._updateHUD();

      if (s.security <= 0) {
        this._triggerGameOver('Sandık güvenliği düştü — elektrik kesintilerine ve tutanaklara hızla müşahit gönder!');
      }
    }

    _triggerGameOver(reason) {
      const s = this.state;
      s.phase = 'gameover';
      this.audio.playGameOver();
      if (this.hub) {
        this.hub.store.recordScore('sandik-nobeti', s.score);
      }

      this.ui.goReason.textContent = reason;
      this.ui.goCount.textContent = `%${Math.round(s.countedPct)}`;
      this.ui.goScore.textContent = Math.floor(s.score).toLocaleString('tr-TR');
      this.ui.goTallies.textContent = s.talliesCollected;
      this.ui.goCrises.textContent = s.crisesSolved;

      const stamp = document.getElementById('m9FailStamp');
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
      s.countedPct = 100;
      s.regionEvents = [null, null, null, null, null, null, null];
      s.score += 900 + Math.round(s.security * 6);
      this._updateHUD();
      this.audio.playVictory();

      let unlockResult = null;
      if (this.hub) {
        unlockResult = this.hub.store.completeMission('sandik-nobeti', s.score);
      }

      this._addPopup(this.width * 0.5, this.mapRect.y + this.mapRect.h * 0.45, 'SANDIKLAR %100 AÇILDI! SEÇİM KAZANILDI!', '#ffe08a', true);
      this._spawnConfetti(this.width * 0.5, this.mapRect.y + this.mapRect.h * 0.45, 110);

      let rank = 'Sandık Muhafızı';
      if (s.security >= 80 && s.talliesCollected >= 14) rank = 'Demokrasi Kahramanı';
      else if (s.security >= 60) rank = 'Yüksek Güvenlik Lideri';

      this.ui.vicScore.textContent = Math.floor(s.score).toLocaleString('tr-TR');
      this.ui.vicVote.textContent = `%${s.votePct.toFixed(1)}`;
      this.ui.vicTallies.textContent = `${s.talliesCollected} Tutanak`;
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
        const stamp = document.getElementById('m9ApprovedStamp');
        if (stamp) {
          stamp.style.animation = 'none';
          void stamp.offsetWidth;
          stamp.style.animation = '';
        }
        this.ui.victoryOverlay.classList.remove('hidden');
      }, 1200);
    }

    _updateHUD() {
      const s = this.state;
      this.ui.phaseLabel.textContent = s.countedPct >= 80 ? 'SON SANDIKLAR · FİNAL!' : '9. GÖREV · SEÇİM GECESİ';
      this.ui.countLabel.textContent = `%${Math.round(s.countedPct)} AÇILDI`;
      this.ui.progressFill.style.width = `${s.countedPct}%`;

      this.ui.secBar.style.width = `${s.security}%`;
      this.ui.secVal.textContent = `%${Math.round(s.security)}`;
      this.ui.secBar.classList.toggle('low', s.security < 35);

      this.ui.voteVal.textContent = `%${s.votePct.toFixed(1)}`;
      this.ui.scoreVal.textContent = Math.floor(s.score).toLocaleString('tr-TR');

      if (s.combo >= 3) {
        this.ui.comboBadge.classList.remove('hidden');
        this.ui.comboBadge.textContent = `x${this._comboMult()} (${s.combo})`;
      } else {
        this.ui.comboBadge.classList.add('hidden');
      }

      // Highlight bottom quick region buttons with active event color!
      this.ui.regionBtns.forEach((btn, idx) => {
        if (!btn) return;
        const ev = s.regionEvents[idx];
        btn.classList.toggle('btn-pulse', Boolean(ev));
        btn.classList.toggle('m9-ev-tally', Boolean(ev && ev.type === 'tally'));
        btn.classList.toggle('m9-ev-outage', Boolean(ev && ev.type === 'outage'));
        btn.classList.toggle('m9-ev-recount', Boolean(ev && ev.type === 'recount'));
      });
    }

    // ==================== RENDERING ====================
    _render() {
      const ctx = this.ctx;
      const s = this.state;
      const W = this.width;
      const H = this.height;

      ctx.save();
      if (s.shakeTime > 0) {
        const mag = s.shakeIntensity * (s.shakeTime / s.shakeDuration);
        ctx.translate((Math.random() * 2 - 1) * mag, (Math.random() * 2 - 1) * mag * 0.6);
      }

      this._drawWarRoomBackground(ctx, W, H, s.time);
      this._drawTurkeyMap(ctx, s);
      this._drawDataPulses(ctx, s.dataPulses);
      this._drawRegionsAndEvents(ctx, s);
      this._drawParticles(ctx, s.particles);
      this._drawPopups(ctx, s.popups);

      if (s.damageFlash > 0) {
        ctx.fillStyle = `rgba(217, 42, 46, ${s.damageFlash * 0.28})`;
        ctx.fillRect(-20, -20, W + 40, H + 40);
      }

      ctx.restore();
    }

    _drawWarRoomBackground(ctx, W, H, time) {
      // Deep Election Coordination Center dark navy blueprint gradient
      const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 40, W * 0.5, H * 0.45, Math.max(W, H) * 0.72);
      bg.addColorStop(0, '#162442');
      bg.addColorStop(0.6, '#0d1528');
      bg.addColorStop(1, '#070b15');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle tactical radar coordinate grid
      ctx.strokeStyle = 'rgba(231, 190, 98, 0.055)';
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y < H; y += 48) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      // Soft sweeping radar ring centered on Ankara
      const ank = this._regionPos(REGIONS[2]);
      const rad = ((time * 95) % (this.mapRect.w * 0.68));
      const alpha = Math.max(0, 0.16 * (1 - rad / (this.mapRect.w * 0.68)));
      ctx.strokeStyle = `rgba(255, 224, 138, ${alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ank.x, ank.y, rad, 0, Math.PI * 2);
      ctx.stroke();
    }

    _drawTurkeyMap(ctx, s) {
      const R = this.mapRect;
      ctx.save();

      // Build stylized Turkey polygon path
      ctx.beginPath();
      TURKEY_POLY.forEach(([nx, ny], i) => {
        const px = R.x + nx * R.w;
        const py = R.y + ny * R.h;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();

      // Glowing brushed-gold & deep navy map fill
      const mapGrad = ctx.createLinearGradient(R.x, R.y, R.x + R.w, R.y + R.h);
      mapGrad.addColorStop(0, 'rgba(30, 52, 92, 0.92)');
      mapGrad.addColorStop(0.5, 'rgba(22, 39, 72, 0.95)');
      mapGrad.addColorStop(1, 'rgba(34, 46, 78, 0.92)');
      ctx.fillStyle = mapGrad;
      ctx.shadowColor = 'rgba(231, 190, 98, 0.25)';
      ctx.shadowBlur = 24;
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#e7be62';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Luminous network arcs connecting all 6 regions to Ankara Hub!
      const ank = this._regionPos(REGIONS[2]);
      ctx.strokeStyle = 'rgba(231, 190, 98, 0.22)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 6]);
      for (const reg of REGIONS) {
        if (reg.idx === 2) continue;
        const pos = this._regionPos(reg);
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
        ctx.lineTo(ank.x, ank.y);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Map title caption
      ctx.fillStyle = 'rgba(255, 224, 138, 0.55)';
      ctx.font = '800 10.5px "Cinzel", Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SEÇİM KOORDİNASYON MERKEZİ · CANLI HARİTA', R.x + R.w * 0.5, R.y - 12);

      ctx.restore();
    }

    _drawDataPulses(ctx, pulses) {
      for (const p of pulses) {
        const x = p.sx + (p.tx - p.sx) * p.t;
        const y = p.sy + (p.ty - p.sy) * p.t;
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(x, y, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _drawRegionsAndEvents(ctx, s) {
      for (const reg of REGIONS) {
        const pos = this._regionPos(reg);
        const ev = s.regionEvents[reg.idx];

        ctx.save();
        ctx.translate(pos.x, pos.y);

        // Base city hub dot
        ctx.fillStyle = ev ? EVENT_TYPES[ev.type].color : '#e7be62';
        ctx.beginPath();
        ctx.arc(0, 0, ev ? 7 : 5, 0, Math.PI * 2);
        ctx.fill();

        // City name & [key] pill underneath
        ctx.fillStyle = 'rgba(10, 15, 28, 0.84)';
        ctx.strokeStyle = ev ? EVENT_TYPES[ev.type].color : 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 1.2;
        const label = `[${reg.key}] ${reg.name}`;
        ctx.font = '800 9.5px Inter, sans-serif';
        const lw = ctx.measureText(label).width + 14;
        ctx.beginPath();
        ctx.roundRect(-lw * 0.5, 11, lw, 18, 99);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = ev ? '#ffffff' : '#dbe2f0';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, 0, 20);

        // Active Event Interactive Beacon right on top of the city!
        if (ev) {
          const info = EVENT_TYPES[ev.type];
          const ratio = clamp(1 - ev.age / ev.maxAge, 0, 1);
          const urgent = ratio < 0.35;
          const pulse = 1 + Math.sin(s.time * (urgent ? 18 : 8) + ev.phase) * 0.08;

          ctx.save();
          ctx.translate(0, -24);
          ctx.scale(pulse, pulse);

          // Outer glow
          const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 34);
          glow.addColorStop(0, info.color);
          glow.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = 0.42;
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(0, 0, 34, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;

          // Circular timer medallion
          ctx.fillStyle = 'rgba(12, 18, 33, 0.94)';
          ctx.beginPath();
          ctx.arc(0, 0, 23, 0, Math.PI * 2);
          ctx.fill();

          // Countdown arc ring!
          ctx.strokeStyle = info.color;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(0, 0, 23, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * ratio);
          ctx.stroke();

          ctx.font = '20px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(info.icon, 0, 1);

          // Tiny urgency callout above medallion
          ctx.fillStyle = info.color;
          ctx.font = '800 8.5px Inter, sans-serif';
          ctx.fillText(info.short, 0, -30);

          ctx.restore();
        }

        ctx.restore();
      }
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
          vy: Math.sin(a) * spd,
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
        const spd = 150 + Math.random() * 420;
        this.state.particles.push({
          type: 'confetti',
          x: x + (Math.random() - 0.5) * 180,
          y: y + (Math.random() - 0.5) * 50,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 90,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 12,
          size: 7 + Math.random() * 5,
          color: colors[i % colors.length],
          life: 1.9 + Math.random() * 1.1,
          maxLife: 3.0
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
        ctx.font = pop.big ? '800 16px "Cinzel", Inter, sans-serif' : '800 13px Inter, sans-serif';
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

  window.BallotWatchGame = BallotWatchGame;
})();
