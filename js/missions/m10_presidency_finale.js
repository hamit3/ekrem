(function () {
  const TARGET_METERS = 1500;

  const OATH_LINES = [
    {
      step: 1,
      eyebrow: 'TBMM GENEL KURULU · YEMİN TÖRENİ (1 / 3)',
      line: '“Devletin varlığı ve bağımsızlığını, vatanın ve milletin bölünmez bütünlüğünü koruyacağıma...”',
      cta: '✋ YEMİN ET · DEVAM (1/3)'
    },
    {
      step: 2,
      eyebrow: 'TBMM GENEL KURULU · YEMİN TÖRENİ (2 / 3)',
      line: '“Anayasaya, hukukun üstünlüğüne, demokrasiye ve Atatürk ilke ve inkılaplarına bağlı kalacağıma...”',
      cta: '✋ YEMİN ET · DEVAM (2/3)'
    },
    {
      step: 3,
      eyebrow: 'TBMM GENEL KURULU · YEMİN TÖRENİ (3 / 3)',
      line: '“Büyük Türk Milleti önünde namusum ve şerefim üzerine and içerim!”',
      cta: '🇹🇷 YEMİNİ TAMAMLA VE GÖREVE BAŞLA (3/3)'
    }
  ];

  const FINALE_STAGES = [
    { pct: 0.0, eyebrow: 'BÜYÜK FİNAL · ANKARA', title: 'CUMHURİYET BULVARI · HALK KORTEJİ' },
    { pct: 0.35, eyebrow: 'BÜYÜK FİNAL · 2. ETAP', title: 'ANITKABİR YOLU · DİPLOMA KALKANI AKTİF!' },
    { pct: 0.72, eyebrow: 'SON 400 METRE!', title: 'TBMM VE ÇANKAYA KAPISINA KOŞU!' }
  ];

  const SLAP_WORDS = ['ZAFER TOKADI!', 'GEÇİT YOK!', 'HALK GELİYOR!', 'TAM İSABET!', 'ÇANKAYA YOLU AÇIK!'];

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  class PresidencyFinaleGame {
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

      this.keys = { down: false };

      this.ui = {
        hud: document.getElementById('m10Hud'),
        hearts: document.getElementById('m10Hearts'),
        shieldBadge: document.getElementById('m10ShieldBadge'),
        waveBar: document.getElementById('m10WaveBar'),
        waveVal: document.getElementById('m10WaveVal'),
        stageLabel: document.getElementById('m10StageLabel'),
        distanceLabel: document.getElementById('m10DistanceLabel'),
        progressFill: document.getElementById('m10ProgressFill'),
        marker: document.getElementById('m10Marker'),
        scoreVal: document.getElementById('m10ScoreVal'),
        comboBadge: document.getElementById('m10ComboBadge'),
        muteBtn: document.getElementById('m10MuteBtn'),
        pauseBtn: document.getElementById('m10PauseBtn'),
        controlsBar: document.getElementById('m10ControlsBar'),
        btnSlide: document.getElementById('m10BtnSlide'),
        btnJump: document.getElementById('m10BtnJump'),
        btnSlap: document.getElementById('m10BtnSlap'),
        btnWave: document.getElementById('m10BtnWave'),
        oathOverlay: document.getElementById('m10OathOverlay'),
        oathEyebrow: document.getElementById('m10OathEyebrow'),
        oathLine: document.getElementById('m10OathLine'),
        oathBtn: document.getElementById('m10OathBtn'),
        banner: document.getElementById('stageBanner'),
        bannerEyebrow: document.getElementById('bannerEyebrow'),
        bannerTitle: document.getElementById('bannerTitle'),
        startOverlay: document.getElementById('m10StartOverlay'),
        backToHubBtn: document.getElementById('m10BackToHubBtn'),
        startBtn: document.getElementById('m10StartBtn'),
        bestStrip: document.getElementById('m10BestStrip'),
        bestScoreVal: document.getElementById('m10BestScoreVal'),
        pauseOverlay: document.getElementById('m10PauseOverlay'),
        resumeBtn: document.getElementById('m10ResumeBtn'),
        restartPauseBtn: document.getElementById('m10RestartPauseBtn'),
        hubPauseBtn: document.getElementById('m10HubPauseBtn'),
        gameOverOverlay: document.getElementById('m10GameOverOverlay'),
        goReason: document.getElementById('m10GoReason'),
        goDistance: document.getElementById('m10GoDistance'),
        goScore: document.getElementById('m10GoScore'),
        goSlaps: document.getElementById('m10GoSlaps'),
        goCombo: document.getElementById('m10GoCombo'),
        retryBtn: document.getElementById('m10RetryBtn'),
        hubGoBtn: document.getElementById('m10HubGoBtn'),
        victoryOverlay: document.getElementById('m10VictoryOverlay'),
        vicScore: document.getElementById('m10VicScore'),
        vicCampaignTotal: document.getElementById('m10VicCampaignTotal'),
        vicSlaps: document.getElementById('m10VicSlaps'),
        vicCompleted: document.getElementById('m10VicCompleted'),
        hubVictoryBtn: document.getElementById('m10HubVictoryBtn'),
        playAgainBtn: document.getElementById('m10PlayAgainBtn')
      };

      this._onResize = this._onResize.bind(this);
      this._onKeyDown = this._onKeyDown.bind(this);
      this._onKeyUp = this._onKeyUp.bind(this);
      this._onCanvasMouse = this._onCanvasMouse.bind(this);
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

      if (this.ui.oathBtn) {
        this.ui.oathBtn.addEventListener('click', () => this._advanceOath());
      }

      if (this.ui.btnJump) {
        this.ui.btnJump.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (this.active && this.state.phase === 'playing') this._triggerJump();
        });
      }
      if (this.ui.btnSlide) {
        this.ui.btnSlide.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (this.active && this.state.phase === 'playing') {
            this.keys.down = true;
            this._triggerSlide();
          }
        });
        this.ui.btnSlide.addEventListener('pointerup', () => { this.keys.down = false; });
        this.ui.btnSlide.addEventListener('pointerleave', () => { this.keys.down = false; });
      }
      if (this.ui.btnSlap) {
        this.ui.btnSlap.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (this.active && this.state.phase === 'playing') this._triggerSlap();
        });
      }
      if (this.ui.btnWave) {
        this.ui.btnWave.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (this.active && this.state.phase === 'playing') this._triggerPeopleWave();
        });
      }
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
      window.addEventListener('keyup', this._onKeyUp);
      this.canvas.addEventListener('mousedown', this._onCanvasMouse);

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
      window.removeEventListener('keyup', this._onKeyUp);
      this.canvas.removeEventListener('mousedown', this._onCanvasMouse);
    }

    exitToHub() {
      this.unmount();
      if (this.onExitToHub) this.onExitToHub();
    }

    _hideAllOverlays() {
      this.ui.startOverlay.classList.add('hidden');
      this.ui.pauseOverlay.classList.add('hidden');
      this.ui.gameOverOverlay.classList.add('hidden');
      this.ui.oathOverlay.classList.add('hidden');
      this.ui.victoryOverlay.classList.add('hidden');
    }

    _refreshBestStrip() {
      if (!this.hub || !this.ui.bestStrip) return;
      const best = this.hub.store.getBestScore('cumhurbaskanligi-finali');
      if (best > 0) {
        this.ui.bestStrip.classList.remove('hidden');
        this.ui.bestScoreVal.textContent = best.toLocaleString('tr-TR');
      } else {
        this.ui.bestStrip.classList.add('hidden');
      }
    }

    _groundY() {
      return Math.round(clamp(this.height * 0.78, 330, this.height - 96));
    }

    _resizeCanvas() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      if (this.state && this.state.player) {
        const newG = this._groundY();
        const dy = newG - this.state.groundY;
        this.state.groundY = newG;
        this.state.player.y += dy;
        this.state.player.x = Math.round(clamp(this.width * 0.24, 96, 260));
        for (const o of this.state.obstacles) o.y += dy;
        for (const c of this.state.collectibles) c.y += dy;
      }
    }

    _onResize() {
      if (!this.active) return;
      this._resizeCanvas();
    }

    _initState(phase) {
      const groundY = this._groundY();
      const playerX = Math.round(clamp(this.width * 0.24, 96, 260));

      this.state = {
        phase, // 'briefing' | 'playing' | 'paused' | 'oath' | 'victory_anim' | 'victory' | 'gameover'
        time: 0,
        groundY,
        worldScroll: 0,
        distance: 0,
        speed: 470,
        baseSpeed: 470,
        maxSpeed: 840,
        speedRatio: 0,
        hearts: 3,
        maxHearts: 3,
        diplomaShield: true, // Starts with Diploma Shield active from Chapter 1!
        waveCharge: 40, // 0..100 -> Halk Dalgası Super Overdrive!
        waveTimer: 0,
        score: 0,
        combo: 0,
        maxCombo: 0,
        comboTimer: 0,
        slapsLanded: 0,
        stageIndex: 0,
        oathStep: 0,
        hitstop: 0,
        shakeTime: 0,
        shakeDuration: 0.2,
        shakeIntensity: 0,
        damageFlash: 0,
        lastHitReason: '',
        gateX: null,
        gateSpawned: false,
        spawnCooldown: 1.0,
        fireworkTimer: 1.2,
        footstepTimer: 0,
        player: {
          x: playerX,
          y: groundY - 96,
          w: 44,
          h: 96,
          standH: 96,
          slideH: 46,
          vy: 0,
          onGround: true,
          jumpsLeft: 2,
          coyoteTimer: 0,
          jumpBuffer: 0,
          sliding: false,
          slideTimer: 0,
          runPhase: 0,
          invulnTimer: 0,
          slapCooldown: 0,
          slapAnimTimer: 0,
          slapAnimDuration: 0.24,
          slapActiveTimer: 0
        },
        obstacles: [],
        collectibles: [],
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
      this._showBanner(FINALE_STAGES[0].eyebrow, FINALE_STAGES[0].title);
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

      if (this.state.phase === 'oath' && (e.code === 'Space' || e.code === 'Enter') && !e.repeat) {
        e.preventDefault();
        this._advanceOath();
        return;
      }

      if ((this.state.phase === 'briefing' || this.state.phase === 'gameover') && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        this.startGame();
        return;
      }

      if (this.state.phase !== 'playing') return;

      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }

      if ((e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') && !e.repeat) {
        this._triggerJump();
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        this.keys.down = true;
        this._triggerSlide();
      } else if ((e.code === 'KeyF' || e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'Enter') && !e.repeat) {
        this._triggerSlap();
      } else if ((e.code === 'KeyE' || e.code === 'KeyQ' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !e.repeat) {
        this._triggerPeopleWave();
      }
    }

    _onKeyUp(e) {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        this.keys.down = false;
      }
    }

    _onCanvasMouse(e) {
      if (!this.active || this.state.phase !== 'playing' || e.button !== 0) return;
      this._triggerSlap();
    }

    _triggerJump() {
      const p = this.state.player;
      p.jumpBuffer = 0.12;
      this._tryConsumeJump();
    }

    _tryConsumeJump() {
      const p = this.state.player;
      if (p.jumpBuffer <= 0) return;
      if (p.onGround || p.coyoteTimer > 0) {
        if (p.sliding) this._endSlide();
        p.vy = -755;
        p.onGround = false;
        p.coyoteTimer = 0;
        p.jumpsLeft = 1;
        p.jumpBuffer = 0;
        this.audio.playJump(false);
        this._spawnDust(p.x + p.w * 0.5, this.state.groundY, 8);
      } else if (p.jumpsLeft > 0) {
        if (p.sliding) this._endSlide();
        p.vy = -680;
        p.jumpsLeft = 0;
        p.jumpBuffer = 0;
        this.audio.playJump(true);
        this._spawnRing(p.x + p.w * 0.5, p.y + p.h, 12, 36, 'rgba(255, 224, 138, 0.78)');
      }
    }

    _triggerSlide() {
      const p = this.state.player;
      if (!p.onGround) {
        p.vy = Math.max(p.vy, 860);
        return;
      }
      if (!p.sliding) {
        p.sliding = true;
        p.h = p.slideH;
        p.y = this.state.groundY - p.h;
        p.slideTimer = 0.52;
        this.audio.playSlide();
        this._spawnDust(p.x + 12, this.state.groundY, 6);
      } else {
        p.slideTimer = Math.max(p.slideTimer, 0.22);
      }
    }

    _endSlide() {
      const p = this.state.player;
      if (!p.sliding) return;
      p.sliding = false;
      p.h = p.standH;
      p.y = this.state.groundY - p.h;
    }

    _triggerSlap() {
      const p = this.state.player;
      if (p.slapCooldown > 0) return;
      p.slapCooldown = 0.34;
      p.slapAnimTimer = p.slapAnimDuration;
      p.slapActiveTimer = 0.2;
      this.audio.playSlapSwing();
      this._checkSlapHits();
    }

    _triggerPeopleWave() {
      const s = this.state;
      if (s.waveTimer > 0) return;
      if (s.waveCharge < 100) {
        this._addPopup(s.player.x + 25, s.player.y - 24, 'HALK DALGASI %100 OLMALI!', '#b6bfd1', false);
        return;
      }
      s.waveCharge = 0;
      s.waveTimer = 4.6;
      this.audio.playStageUp();
      this._triggerShake(10, 0.28);
      this._addPopup(this.width * 0.5, this.height * 0.36, 'HALK DALGASI AKTİF! x4 PUAN · TAM HIZ!', '#ffe08a', true);
      this._spawnFirework(this.width * 0.55, this.height * 0.28);
      this._spawnFirework(this.width * 0.76, this.height * 0.24);
    }

    _checkSlapHits() {
      const p = this.state.player;
      const reachLeft = p.x + 12;
      const reachRight = p.x + p.w + 142;
      const reachTop = p.y - 24;
      const reachBot = p.y + p.h + 14;

      let hitAny = false;
      for (const obs of this.state.obstacles) {
        if (obs.slapped || (obs.kind !== 'blocker' && obs.kind !== 'heavy_blocker')) continue;
        if (obs.x < reachRight && obs.x + obs.w > reachLeft && obs.y < reachBot && obs.y + obs.h > reachTop) {
          obs.slapped = true;
          obs.slapAge = 0;
          obs.vx = 560 + this.state.speed * 0.55;
          obs.vy = -480;
          obs.spinSpeed = 12;
          hitAny = true;

          this.state.slapsLanded += 1;
          this._incrementCombo();
          const pts = 110 * this._comboMult();
          this.state.score += pts;
          this.state.waveCharge = clamp(this.state.waveCharge + 18, 0, 100);
          const word = SLAP_WORDS[this.state.slapsLanded % SLAP_WORDS.length];
          this._addPopup(obs.x + obs.w * 0.5, obs.y - 14, `${word} +${pts}`, '#ffe08a', true);
          this._spawnRing(obs.x + 12, obs.y + 34, 16, 74, 'rgba(255, 224, 138, 0.95)');
          this._spawnSparkles(obs.x + 12, obs.y + 34, 12, '#ffe08a');
        }
      }

      if (hitAny) {
        this.audio.playSlapHit(this.state.combo);
        this.state.hitstop = 0.045;
        this._triggerShake(10, 0.22);
      }
    }

    _enterOathCeremony() {
      const s = this.state;
      s.phase = 'oath';
      s.distance = TARGET_METERS;
      s.oathStep = 0;
      s.obstacles = [];
      s.collectibles = [];
      this.ui.controlsBar.classList.add('hidden');
      this._updateHUD();
      this.audio.playStageUp();
      this._spawnFirework(this.width * 0.3, this.height * 0.25);
      this._spawnFirework(this.width * 0.7, this.height * 0.22);
      this._renderOathPrompt();
      this.ui.oathOverlay.classList.remove('hidden');
    }

    _renderOathPrompt() {
      const item = OATH_LINES[this.state.oathStep];
      if (!item) return;
      this.ui.oathEyebrow.textContent = item.eyebrow;
      this.ui.oathLine.textContent = item.line;
      this.ui.oathBtn.textContent = item.cta;
    }

    _advanceOath() {
      const s = this.state;
      s.oathStep += 1;
      s.score += 350;
      this.audio.playStageUp();
      this._spawnFirework(this.width * (0.25 + s.oathStep * 0.22), this.height * 0.24);
      this._spawnConfetti(this.width * 0.5, this.height * 0.4, 45);

      if (s.oathStep >= OATH_LINES.length) {
        this.ui.oathOverlay.classList.add('hidden');
        this._triggerGrandVictory();
      } else {
        this._renderOathPrompt();
      }
    }

    _triggerGrandVictory() {
      const s = this.state;
      s.phase = 'victory_anim';
      s.score += 1500;
      this._updateHUD();
      this.audio.playVictory();

      if (this.hub) {
        this.hub.store.completeMission('cumhurbaskanligi-finali', s.score);
      }

      this._spawnFirework(this.width * 0.25, this.height * 0.25);
      this._spawnFirework(this.width * 0.5, this.height * 0.2);
      this._spawnFirework(this.width * 0.75, this.height * 0.26);
      this._spawnConfetti(this.width * 0.5, this.height * 0.38, 130);
      this._addPopup(this.width * 0.5, this.height * 0.42, 'TÜRKİYE CUMHURİYETİ CUMHURBAŞKANI!', '#ffe08a', true);

      const totalScore = this.hub ? this.hub.store.data.totalScore : s.score;
      const doneCount = this.hub ? this.hub.store.getCompletedCount() : 10;

      this.ui.vicScore.textContent = Math.floor(s.score).toLocaleString('tr-TR');
      this.ui.vicCampaignTotal.textContent = Math.floor(totalScore).toLocaleString('tr-TR');
      this.ui.vicSlaps.textContent = s.slapsLanded;
      this.ui.vicCompleted.textContent = `${doneCount} / 10 Görev`;

      this.victoryTimeout = setTimeout(() => {
        s.phase = 'victory';
        const stamp = document.getElementById('m10ApprovedStamp');
        if (stamp) {
          stamp.style.animation = 'none';
          void stamp.offsetWidth;
          stamp.style.animation = '';
        }
        this.ui.victoryOverlay.classList.remove('hidden');
      }, 1350);
    }

    _triggerGameOver() {
      const s = this.state;
      s.phase = 'gameover';
      this.audio.playGameOver();
      if (this.hub) {
        this.hub.store.recordScore('cumhurbaskanligi-finali', s.score);
      }

      this.ui.goReason.textContent = s.lastHitReason || 'Final yürüyüşünde engele takıldın — Çankaya kapısı çok yakın!';
      this.ui.goDistance.textContent = `${Math.floor(s.distance)} / ${TARGET_METERS} m`;
      this.ui.goScore.textContent = Math.floor(s.score).toLocaleString('tr-TR');
      this.ui.goSlaps.textContent = s.slapsLanded;
      this.ui.goCombo.textContent = `x${s.maxCombo}`;

      const stamp = document.getElementById('m10FailStamp');
      if (stamp) {
        stamp.style.animation = 'none';
        void stamp.offsetWidth;
        stamp.style.animation = '';
      }
      this.ui.gameOverOverlay.classList.remove('hidden');
    }

    _incrementCombo() {
      this.state.combo += 1;
      if (this.state.combo > this.state.maxCombo) this.state.maxCombo = this.state.combo;
      this.state.comboTimer = 3.5;
    }

    _comboMult() {
      const base = this.state.waveTimer > 0 ? 4 : 1;
      if (this.state.combo >= 10) return Math.max(base, 4);
      if (this.state.combo >= 5) return Math.max(base, 3);
      if (this.state.combo >= 3) return Math.max(base, 2);
      return base;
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
        s.worldScroll += 250 * dt;
        s.player.runPhase += dt * 11;
        return;
      }

      if (s.phase === 'oath' || s.phase === 'victory_anim') {
        s.fireworkTimer -= dt;
        if (s.fireworkTimer <= 0) {
          this._spawnFirework(this.width * (0.18 + Math.random() * 0.64), this.height * (0.16 + Math.random() * 0.24));
          s.fireworkTimer = 0.85;
        }
        this._updateParticles(dt);
        this._updatePopups(dt);
        return;
      }

      if (s.hitstop > 0) {
        s.hitstop -= dt;
        this._updateParticles(dt * 0.35);
        return;
      }

      if (s.shakeTime > 0) s.shakeTime = Math.max(0, s.shakeTime - dt);
      if (s.damageFlash > 0) s.damageFlash = Math.max(0, s.damageFlash - dt * 2.6);

      // === PLAYING ===
      const progress = clamp(s.distance / TARGET_METERS, 0, 1);
      s.speedRatio = progress;
      const waveBoost = s.waveTimer > 0 ? 1.38 : 1.0;
      s.speed = (s.baseSpeed + (s.maxSpeed - s.baseSpeed) * Math.pow(progress, 0.88)) * waveBoost;

      if (s.waveTimer > 0) {
        s.waveTimer = Math.max(0, s.waveTimer - dt);
        if (Math.random() < dt * 28) {
          this._spawnSparkles(s.player.x, s.player.y + 45, 1, '#ffe08a');
        }
      }

      const metersDelta = (s.speed * dt) / 28;
      s.distance += metersDelta;
      s.worldScroll += s.speed * dt;
      s.score += metersDelta * (s.waveTimer > 0 ? 2.5 : 1.0);

      // Stage banners
      for (let i = FINALE_STAGES.length - 1; i >= 0; i--) {
        if (progress >= FINALE_STAGES[i].pct && s.stageIndex < i) {
          s.stageIndex = i;
          this.audio.playStageUp();
          this._showBanner(FINALE_STAGES[i].eyebrow, FINALE_STAGES[i].title);
          this._spawnFirework(this.width * 0.72, this.height * 0.25);
          break;
        }
      }

      // Periodic ceremonial fireworks over Ankara skyline!
      s.fireworkTimer -= dt;
      if (s.fireworkTimer <= 0) {
        this._spawnFirework(this.width * (0.35 + Math.random() * 0.55), this.height * (0.15 + Math.random() * 0.22));
        s.fireworkTimer = Math.max(1.0, 2.8 - progress * 1.4);
      }

      // TBMM & Çankaya Grand Gate approaching 1500m!
      const pxLeft = (TARGET_METERS - s.distance) * 28;
      if (!s.gateSpawned && pxLeft <= this.width + 280) {
        s.gateSpawned = true;
        s.gateX = s.player.x + pxLeft - 110;
      }
      if (s.gateSpawned) {
        s.gateX -= s.speed * dt;
        if (s.player.x + s.player.w * 0.5 >= s.gateX + 135) {
          this._enterOathCeremony();
          return;
        }
      }

      this.audio.updateMusic(dt, 0.35 + progress * 0.65, true);

      if (s.combo > 0) {
        s.comboTimer -= dt;
        if (s.comboTimer <= 0) s.combo = 0;
      }

      this._updatePlayerPhysics(dt);

      if (TARGET_METERS - s.distance > 85) {
        s.spawnCooldown -= dt;
        if (s.spawnCooldown <= 0) {
          this._spawnWave(progress);
        }
      }

      this._updateObstacles(dt);
      this._updateCollectibles(dt);
      this._updateParticles(dt);
      this._updatePopups(dt);
      this._updateHUD();
    }

    _updatePlayerPhysics(dt) {
      const s = this.state;
      const p = s.player;
      if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
      if (p.slapCooldown > 0) p.slapCooldown = Math.max(0, p.slapCooldown - dt);
      if (p.slapAnimTimer > 0) p.slapAnimTimer = Math.max(0, p.slapAnimTimer - dt);
      if (p.slapActiveTimer > 0) {
        p.slapActiveTimer = Math.max(0, p.slapActiveTimer - dt);
        this._checkSlapHits();
      }
      if (p.jumpBuffer > 0) p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);
      if (p.coyoteTimer > 0) p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);

      if (p.sliding) {
        p.slideTimer -= dt;
        if (p.slideTimer <= 0 && !this.keys.down) this._endSlide();
      }

      const prevOnGround = p.onGround;
      p.vy += 2150 * dt;
      p.y += p.vy * dt;

      const floorY = s.groundY - p.h;
      if (p.y >= floorY) {
        p.y = floorY;
        if (!prevOnGround && p.vy > 220) {
          this._spawnDust(p.x + p.w * 0.5, s.groundY, 6);
          if (this.keys.down) this._triggerSlide();
        }
        p.vy = 0;
        p.onGround = true;
        p.jumpsLeft = 2;
        p.coyoteTimer = 0.095;
        this._tryConsumeJump();
      } else {
        if (prevOnGround) p.coyoteTimer = 0.095;
        p.onGround = false;
      }

      if (p.onGround && !p.sliding) {
        const stride = 13 + s.speedRatio * 8;
        p.runPhase += dt * stride;
        s.footstepTimer += dt * stride;
        if (s.footstepTimer >= Math.PI) {
          s.footstepTimer -= Math.PI;
          this.audio.playFootstep(s.speedRatio);
        }
      }
    }

    _spawnWave(d) {
      const s = this.state;
      const gY = s.groundY;
      const spawnX = this.width + 90;
      const pool = ['barricade', 'blocker', 'flying_stamp', 'tall_barrier', 'heavy_blocker'];
      const pick = pool[Math.floor(Math.random() * pool.length)];

      if (pick === 'barricade') {
        s.obstacles.push({ kind: 'barricade', x: spawnX, y: gY - 58, w: 68, h: 58, phase: 0 });
        this._spawnStars(spawnX + 34, gY - 135, 3, 46, 'star');
      } else if (pick === 'tall_barrier') {
        s.obstacles.push({ kind: 'tall_barrier', x: spawnX, y: gY - 94, w: 72, h: 94, phase: 0 });
        this._spawnStars(spawnX + 36, gY - 185, 3, 50, 'star');
      } else if (pick === 'flying_stamp') {
        s.obstacles.push({ kind: 'flying_stamp', x: spawnX, y: gY - 96, w: 80, h: 42, extraSpeed: 95 + d * 95, phase: Math.random() * 6 });
        this._spawnStars(spawnX, gY - 26, 3, 44, 'star');
      } else {
        const isHeavy = pick === 'heavy_blocker';
        const h = isHeavy ? 104 : 92;
        s.obstacles.push({
          kind: pick,
          x: spawnX,
          y: gY - h,
          w: isHeavy ? 52 : 46,
          h,
          extraSpeed: 50 + d * 65,
          slapped: false,
          slapAge: 0,
          vx: 0,
          vy: 0,
          spin: 0,
          spinSpeed: 0,
          phase: Math.random() * 6
        });
        this._spawnStars(spawnX + 90, gY - 56, 2, 46, 'star');
      }

      // Periodically spawn a Diploma Shield recharge if shield is down!
      if (!s.diplomaShield && Math.random() < 0.28) {
        s.collectibles.push({
          x: spawnX + 180,
          y: gY - 145,
          r: 22,
          kind: 'shield',
          collected: false,
          phase: Math.random() * 6
        });
      }

      s.spawnCooldown = Math.max(0.68, 1.32 - d * 0.52) + (Math.random() - 0.35) * 0.25;
    }

    _spawnStars(cx, y, count, spacing, kind) {
      const half = (count - 1) / 2;
      for (let i = 0; i < count; i++) {
        this.state.collectibles.push({
          x: cx + (i - half) * spacing,
          y: y + Math.abs(i - half) * 14,
          r: 17,
          kind,
          collected: false,
          phase: i * 0.5
        });
      }
    }

    _updateObstacles(dt) {
      const s = this.state;
      const p = s.player;
      const px1 = p.x + 10;
      const py1 = p.y + 8;
      const px2 = p.x + p.w - 8;
      const py2 = p.y + p.h - 4;

      for (let i = s.obstacles.length - 1; i >= 0; i--) {
        const obs = s.obstacles[i];
        if (obs.slapped) {
          obs.slapAge += dt;
          obs.x += obs.vx * dt;
          obs.y += obs.vy * dt;
          obs.vy += 1250 * dt;
          obs.spin += obs.spinSpeed * dt;
          if (obs.slapAge > 1.2 || obs.x > this.width + 260) s.obstacles.splice(i, 1);
          continue;
        }

        obs.x -= (s.speed + (obs.extraSpeed || 0)) * dt;
        if (obs.x + obs.w < -120) {
          s.obstacles.splice(i, 1);
          continue;
        }

        const ox1 = obs.x + 7;
        const oy1 = obs.y + 6;
        const ox2 = obs.x + obs.w - 7;
        const oy2 = obs.y + obs.h - 6;

        if (px1 < ox2 && px2 > ox1 && py1 < oy2 && py2 > oy1) {
          if (s.waveTimer > 0) {
            // Halk Dalgası blasts through EVERYTHING!
            obs.slapped = true;
            obs.slapAge = 0;
            obs.vx = 520;
            obs.vy = -420;
            obs.spinSpeed = 12;
            s.score += 120;
            this.audio.playSlapHit(s.combo);
            this._triggerShake(7, 0.16);
            this._spawnSparkles(obs.x, obs.y + 20, 12, '#ffe08a');
            this._addPopup(obs.x, obs.y - 10, 'HALK DALGASI! +120', '#ffe08a', false);
          } else if (p.invulnTimer <= 0) {
            this._onPlayerHit(obs);
          }
        }
      }
    }

    _onPlayerHit(obs) {
      const s = this.state;
      const p = s.player;
      p.invulnTimer = 1.5;

      // Diploma Shield absorbs the hit cleanly!
      if (s.diplomaShield) {
        s.diplomaShield = false;
        this._triggerShake(9, 0.22);
        this.audio.playStageUp();
        this._spawnRing(p.x + p.w * 0.5, p.y + 45, 24, 78, '#ffe08a');
        this._addPopup(p.x + 25, p.y - 18, '🎓 DİPLOMA KALKANI KORUDU!', '#ffe08a', true);
        if (obs.kind === 'blocker' || obs.kind === 'heavy_blocker') {
          obs.slapped = true;
          obs.slapAge = 0;
          obs.vx = 360;
          obs.vy = -260;
          obs.spinSpeed = 8;
        }
        this._updateHUD();
        return;
      }

      s.hearts -= 1;
      s.combo = 0;
      s.damageFlash = 0.9;
      this._triggerShake(13, 0.32);
      this.audio.playHit();
      s.lastHitReason = 'Final yolundaki engele takıldın — Çankaya kapısı çok yakın!';
      this._addPopup(p.x + 22, p.y - 16, 'ENGEL!', '#ff5c5f', true);
      this._updateHUD();

      if (s.hearts <= 0) {
        this._triggerGameOver();
      }
    }

    _updateCollectibles(dt) {
      const s = this.state;
      const p = s.player;
      const pcx = p.x + p.w * 0.5;
      const pcy = p.y + p.h * 0.5;

      for (let i = s.collectibles.length - 1; i >= 0; i--) {
        const c = s.collectibles[i];
        c.x -= s.speed * dt;
        if (c.x < -70 || c.collected) {
          s.collectibles.splice(i, 1);
          continue;
        }

        const dist = Math.hypot(pcx - c.x, pcy - c.y);
        if (dist < c.r + 36) {
          c.collected = true;
          this._incrementCombo();
          if (c.kind === 'shield') {
            s.diplomaShield = true;
            s.score += 150;
            this.audio.playCollect('transcript', s.combo);
            this._addPopup(c.x, c.y - 14, '🎓 DİPLOMA KALKANI YENİLENDİ!', '#4ade80', true);
            this._spawnSparkles(c.x, c.y, 14, '#4ade80');
          } else {
            const pts = 35 * this._comboMult();
            s.score += pts;
            s.waveCharge = clamp(s.waveCharge + 9, 0, 100);
            this.audio.playCollect('exam', s.combo);
            this._addPopup(c.x, c.y - 10, `+${pts}`, '#ffe08a', false);
            this._spawnSparkles(c.x, c.y, 6, '#ffe08a');
          }
        }
      }
    }

    _updateHUD() {
      const s = this.state;
      const sealEls = this.ui.hearts.children;
      for (let i = 0; i < sealEls.length; i++) {
        sealEls[i].classList.toggle('active', i < s.hearts);
        sealEls[i].classList.toggle('lost', i >= s.hearts);
      }

      if (this.ui.shieldBadge) {
        this.ui.shieldBadge.textContent = s.diplomaShield ? '🎓 KALKAN AKTİF' : 'KALKAN YOK';
        this.ui.shieldBadge.classList.toggle('is-on', s.diplomaShield);
      }

      const wavePct = s.waveTimer > 0 ? 100 : s.waveCharge;
      this.ui.waveBar.style.width = `${wavePct}%`;
      this.ui.waveVal.textContent = s.waveTimer > 0 ? 'x4 AKTİF!' : `%${Math.round(s.waveCharge)}`;

      const pct = clamp((s.distance / TARGET_METERS) * 100, 0, 100);
      this.ui.stageLabel.textContent = s.stageIndex === 2 ? 'SON 400M · TBMM & ÇANKAYA' : 'BÜYÜK FİNAL · ANKARA BULVARI';
      this.ui.distanceLabel.textContent = `${Math.floor(s.distance)} / ${TARGET_METERS} m`;
      this.ui.progressFill.style.width = `${pct}%`;
      this.ui.marker.style.left = `${pct}%`;

      this.ui.scoreVal.textContent = Math.floor(s.score).toLocaleString('tr-TR');

      if (s.combo >= 3 || s.waveTimer > 0) {
        this.ui.comboBadge.classList.remove('hidden');
        this.ui.comboBadge.textContent = s.waveTimer > 0 ? 'x4 HALK DALGASI' : `x${this._comboMult()} (${s.combo})`;
      } else {
        this.ui.comboBadge.classList.add('hidden');
      }

      if (this.ui.btnWave) {
        this.ui.btnWave.classList.toggle('btn-pulse', s.waveCharge >= 100 && s.waveTimer <= 0);
      }
    }

    // ==================== RENDERING ====================
    _render() {
      const ctx = this.ctx;
      const s = this.state;
      const W = this.width;
      const H = this.height;
      const gY = s.groundY;

      ctx.save();
      if (s.shakeTime > 0) {
        const mag = s.shakeIntensity * (s.shakeTime / s.shakeDuration);
        ctx.translate((Math.random() * 2 - 1) * mag, (Math.random() * 2 - 1) * mag * 0.7);
      }

      if (s.phase === 'oath' || s.phase === 'victory_anim' || s.phase === 'victory') {
        this._drawAssemblyHall(ctx, W, H, s.time);
        this._drawParticles(ctx, s.particles);
        this._drawPopups(ctx, s.popups);
        ctx.restore();
        return;
      }

      this._drawAnkaraSkyAndSkyline(ctx, W, H, gY, s.worldScroll, s.time);
      this._drawCeremonialBoulevard(ctx, W, H, gY, s.worldScroll, s.waveTimer > 0);
      if (s.gateX !== null && s.gateX < W + 420) {
        this._drawTbmmGate(ctx, s.gateX, gY, s.time);
      }
      this._drawSupporterCortege(ctx, s, gY);
      this._drawCollectibles(ctx, s.collectibles, s.time);
      this._drawObstacles(ctx, s.obstacles, gY, s.time, s.player);
      this._drawEkremHero(ctx, s.player, gY, s.diplomaShield, s.waveTimer > 0, s.time);
      this._drawParticles(ctx, s.particles);
      this._drawPopups(ctx, s.popups);

      if (s.damageFlash > 0) {
        ctx.fillStyle = `rgba(217, 42, 46, ${s.damageFlash * 0.34})`;
        ctx.fillRect(-20, -20, W + 40, H + 40);
      }

      ctx.restore();
    }

    _drawAnkaraSkyAndSkyline(ctx, W, H, gY, scroll, time) {
      // Majestic crimson-gold Ankara sunset victory sky!
      const sky = ctx.createLinearGradient(0, 0, 0, gY);
      sky.addColorStop(0, '#141736');
      sky.addColorStop(0.45, '#592341');
      sky.addColorStop(0.82, '#c85842');
      sky.addColorStop(1, '#f4b566');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, gY + 10);

      // Anıtkabir & Atakule iconic Ankara skyline silhouette
      const span = 1400;
      const off = (scroll * 0.14) % span;
      ctx.fillStyle = 'rgba(26, 20, 44, 0.72)';
      for (let rep = -1; rep <= Math.ceil(W / span) + 1; rep++) {
        const ox = rep * span - off;
        // Rolling Ankara hills
        ctx.beginPath();
        ctx.moveTo(ox, gY);
        ctx.quadraticCurveTo(ox + 350, gY - 125, ox + 720, gY);
        ctx.quadraticCurveTo(ox + 1050, gY - 95, ox + 1400, gY);
        ctx.fill();

        // Anıtkabir monumental colonnade silhouette on hill
        const ax = ox + 265;
        const ay = gY - 98;
        ctx.fillRect(ax, ay, 160, 44);
        ctx.fillRect(ax - 12, ay - 10, 184, 12);
        ctx.fillStyle = 'rgba(255, 224, 146, 0.25)';
        for (let c = 0; c < 8; c++) {
          ctx.fillRect(ax + 12 + c * 18, ay + 6, 8, 28);
        }
        ctx.fillStyle = 'rgba(26, 20, 44, 0.72)';

        // Atakule tower silhouette
        const tx = ox + 980;
        ctx.fillRect(tx - 6, gY - 165, 12, 165);
        ctx.beginPath();
        ctx.ellipse(tx, gY - 168, 26, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(tx - 2, gY - 196, 4, 24);
      }

      // Ceremonial boulevard lamp posts with fluttering Turkish flags!
      const flagSpan = 260;
      const flagOff = (scroll * 0.6) % flagSpan;
      for (let fx = -flagOff; fx < W + flagSpan; fx += flagSpan) {
        ctx.fillStyle = '#1e2433';
        ctx.fillRect(fx - 2.5, gY - 135, 5, 135);
        // Fluttering Crimson Flag
        const wave = Math.sin(time * 9 + fx * 0.02) * 3;
        ctx.fillStyle = '#d9262a';
        ctx.beginPath();
        ctx.moveTo(fx + 2, gY - 130);
        ctx.lineTo(fx + 44, gY - 126 + wave);
        ctx.lineTo(fx + 44, gY - 102 + wave);
        ctx.lineTo(fx + 2, gY - 106);
        ctx.closePath();
        ctx.fill();
        // Crisp crescent + star glint
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(fx + 18, gY - 116 + wave * 0.5, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#d9262a';
        ctx.beginPath();
        ctx.arc(fx + 20, gY - 116 + wave * 0.5, 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _drawCeremonialBoulevard(ctx, W, H, gY, scroll, isWave) {
      const roadGrad = ctx.createLinearGradient(0, gY, 0, H);
      roadGrad.addColorStop(0, '#3a3f4e');
      roadGrad.addColorStop(0.4, '#252a38');
      roadGrad.addColorStop(1, '#121622');
      ctx.fillStyle = roadGrad;
      ctx.fillRect(0, gY, W, H - gY);

      // Ceremonial crimson-gold boulevard runner strip!
      ctx.fillStyle = isWave ? 'rgba(255, 224, 138, 0.45)' : 'rgba(217, 56, 58, 0.35)';
      ctx.fillRect(0, gY + 6, W, 14);
      ctx.fillStyle = '#e7be62';
      ctx.fillRect(0, gY + 5, W, 2.5);
      ctx.fillRect(0, gY + 19, W, 2.5);

      const tile = 64;
      const off = scroll % tile;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1.5;
      for (let x = -off; x < W + tile; x += tile) {
        ctx.beginPath();
        ctx.moveTo(x, gY + 22);
        ctx.lineTo(x - 16, gY + 64);
        ctx.stroke();
      }
    }

    _drawSupporterCortege(ctx, s, gY) {
      // Growing cheering cortege jogging proudly behind Ekrem!
      const count = Math.min(4, 1 + Math.floor(s.speedRatio * 4));
      const baseX = s.player.x - 58;
      const colors = ['#2563eb', '#16a34a', '#d97706', '#dc2626'];

      for (let i = 0; i < count; i++) {
        const sx = baseX - i * 38;
        if (sx < 14) continue;
        const bob = Math.abs(Math.sin(s.time * 12 + i * 1.3)) * -6;
        ctx.save();
        ctx.translate(sx, gY + bob);
        ctx.globalAlpha = 0.85 - i * 0.12;
        ctx.fillStyle = '#182032';
        ctx.fillRect(-6, -28, 5, 28);
        ctx.fillRect(1, -28, 5, 28);
        ctx.fillStyle = colors[i % colors.length];
        ctx.beginPath();
        ctx.roundRect(-10, -58, 20, 32, 6);
        ctx.fill();
        ctx.fillStyle = '#ecc09c';
        ctx.beginPath();
        ctx.arc(0, -68, 8.5, 0, Math.PI * 2);
        ctx.fill();
        // Little waving flag
        ctx.fillStyle = '#d9262a';
        ctx.fillRect(8, -86, 14, 10);
        ctx.restore();
      }
    }

    _drawTbmmGate(ctx, x, gY, time) {
      ctx.save();
      const w = 320;
      const h = 260;
      const topY = gY - h;

      const glow = ctx.createRadialGradient(x + w * 0.5, gY - 100, 20, x + w * 0.5, gY - 100, 260);
      glow.addColorStop(0, 'rgba(255, 224, 138, 0.62)');
      glow.addColorStop(1, 'rgba(255, 224, 138, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x + w * 0.5, gY - 100, 260, 0, Math.PI * 2);
      ctx.fill();

      // Monumental marble columns & pediment
      ctx.fillStyle = '#ede3cf';
      ctx.fillRect(x, topY + 40, w, 58);
      ctx.fillRect(x + 12, topY + 98, 42, h - 98);
      ctx.fillRect(x + w - 54, topY + 98, 42, h - 98);

      // Gold-framed plaque: TBMM & ÇANKAYA
      ctx.fillStyle = '#141e36';
      ctx.fillRect(x + 30, topY + 52, w - 60, 36);
      ctx.strokeStyle = '#e7be62';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x + 30, topY + 52, w - 60, 36);

      ctx.fillStyle = '#ffe08a';
      ctx.font = '800 12px "Cinzel", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('T.B.M.M. · CUMHURBAŞKANLIĞI', x + w * 0.5, topY + 74);

      ctx.restore();
    }

    _drawCollectibles(ctx, list, time) {
      for (const c of list) {
        if (c.collected) continue;
        ctx.save();
        ctx.translate(c.x, c.y + Math.sin(time * 5 + c.phase) * 5);
        const isShield = c.kind === 'shield';
        const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 32);
        glow.addColorStop(0, isShield ? 'rgba(74, 222, 128, 0.8)' : 'rgba(255, 224, 138, 0.78)');
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 32, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = isShield ? '#16a34a' : '#e7be62';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = '16px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(isShield ? '🎓' : '⭐', 0, 1);
        ctx.restore();
      }
    }

    _drawObstacles(ctx, obstacles, gY, time, player) {
      for (const obs of obstacles) {
        ctx.save();
        if (obs.kind === 'blocker' || obs.kind === 'heavy_blocker') {
          const cx = obs.x + obs.w * 0.5;
          const fy = obs.y + obs.h;
          ctx.translate(cx, fy);
          if (obs.slapped) {
            ctx.translate(0, -48);
            ctx.rotate(obs.spin);
            ctx.translate(0, 48);
            ctx.globalAlpha = Math.max(0, 1 - obs.slapAge * 0.9);
          }
          // Target indicator when in slap range
          if (!obs.slapped && obs.x - (player.x + player.w) < 175 && obs.x - player.x > -20) {
            ctx.strokeStyle = '#ffe08a';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(0, -52, 34, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#ffe08a';
            ctx.font = '800 10.5px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('✋ TOKAT!', 0, -96);
          }
          ctx.fillStyle = '#1b202e';
          ctx.fillRect(-10, -38, 7, 38);
          ctx.fillRect(3, -38, 7, 38);
          ctx.fillStyle = '#252a38';
          ctx.beginPath();
          ctx.roundRect(-15, -78, 30, 44, 7);
          ctx.fill();
          ctx.fillStyle = '#dfb594';
          ctx.beginPath();
          ctx.arc(-1, -90, 11.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#d9262a';
          ctx.beginPath();
          ctx.roundRect(-42, -74, 24, 30, 4);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = '800 8px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('ENGEL', -30, -56);
        } else if (obs.kind === 'flying_stamp') {
          const cx = obs.x + obs.w * 0.5;
          const cy = obs.y + obs.h * 0.5 + Math.sin(time * 9 + obs.phase) * 3;
          ctx.translate(cx, cy);
          ctx.fillStyle = '#252a38';
          ctx.beginPath();
          ctx.roundRect(-36, -12, 72, 22, 5);
          ctx.fill();
          ctx.fillStyle = '#e02d32';
          ctx.fillRect(-34, 8, 68, 9);
          ctx.fillStyle = '#ffffff';
          ctx.font = '800 9px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('SON İTİRAZ', 0, 2);
          ctx.fillStyle = '#ffe08a';
          ctx.fillText('↓ EĞİL', 0, 29);
        } else {
          // Barricade or Tall Barrier
          ctx.fillStyle = obs.kind === 'tall_barrier' ? '#b91c1c' : '#d93232';
          ctx.strokeStyle = '#ffe08a';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(obs.x, obs.y, obs.w, obs.h, 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = '800 9.5px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(obs.kind === 'tall_barrier' ? 'ÇİFT BARİKAT' : 'BARİKAT', obs.x + obs.w * 0.5, obs.y + obs.h * 0.5);
        }
        ctx.restore();
      }
    }

    _drawEkremHero(ctx, p, gY, hasShield, isWave, time) {
      const cx = p.x + p.w * 0.5;
      const fy = p.y + p.h;
      ctx.save();
      ctx.translate(cx, fy);

      if (p.invulnTimer > 0 && Math.floor(time * 22) % 2 === 0) {
        ctx.globalAlpha = 0.45;
      }

      // Golden Diploma Shield or Halk Dalgası aura!
      if (hasShield || isWave) {
        ctx.strokeStyle = isWave ? '#ffe08a' : 'rgba(74, 222, 128, 0.8)';
        ctx.lineWidth = isWave ? 4 : 2.5;
        ctx.beginPath();
        ctx.arc(0, p.sliding ? -22 : -48, p.sliding ? 36 : 54, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (p.sliding) {
        ctx.fillStyle = '#1b3159';
        ctx.beginPath();
        ctx.roundRect(-24, -32, 48, 28, 9);
        ctx.fill();
        ctx.fillStyle = '#f2c7a4';
        ctx.beginPath();
        ctx.arc(16, -28, 10.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const bob = p.onGround ? Math.abs(Math.sin(p.runPhase)) * -5 : 0;
        ctx.translate(0, bob);
        const s1 = p.onGround ? Math.sin(p.runPhase) * 18 : 12;
        ctx.strokeStyle = '#182745';
        ctx.lineWidth = 9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-3, -38);
        ctx.lineTo(-3 - s1, -2);
        ctx.moveTo(3, -38);
        ctx.lineTo(3 + s1, -2);
        ctx.stroke();

        ctx.fillStyle = '#1f3661';
        ctx.beginPath();
        ctx.roundRect(-14, -78, 28, 42, 8);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(1, -77);
        ctx.lineTo(12, -77);
        ctx.lineTo(10, -56);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#c82333';
        ctx.fillRect(6, -75, 3, 18);

        // Head
        ctx.fillStyle = '#f2c7a4';
        ctx.beginPath();
        ctx.arc(3, -90, 12.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2b2d38';
        ctx.beginPath();
        ctx.arc(1, -93, 12.8, Math.PI * 0.96, Math.PI * 2.04);
        ctx.fill();
        ctx.strokeStyle = '#1f2430';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(5, -94, 8, 5.5);

        // Slap crescent FX
        if (p.slapAnimTimer > 0) {
          const prog = 1 - p.slapAnimTimer / p.slapAnimDuration;
          ctx.strokeStyle = `rgba(255, 232, 150, ${Math.max(0, 1 - prog)})`;
          ctx.lineWidth = 9 * (1 - prog * 0.6);
          ctx.beginPath();
          ctx.arc(18, -64, 44 + prog * 22, -0.9, 0.6);
          ctx.stroke();
        }
      }

      ctx.restore();
    }

    _drawAssemblyHall(ctx, W, H, time) {
      // Grand TBMM General Assembly Oath Stage!
      const bg = ctx.createRadialGradient(W * 0.5, H * 0.35, 30, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
      bg.addColorStop(0, '#3a1a28');
      bg.addColorStop(0.55, '#18213d');
      bg.addColorStop(1, '#090d19');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Radiant golden crescent-star backdrop behind podium
      const cx = W * 0.5;
      const cy = H * 0.34;
      const halo = ctx.createRadialGradient(cx, cy, 12, cx, cy, 180);
      halo.addColorStop(0, 'rgba(255, 224, 138, 0.4)');
      halo.addColorStop(1, 'rgba(255, 224, 138, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, 180, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 224, 138, 0.24)';
      ctx.beginPath();
      ctx.arc(cx - 10, cy, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#261c34';
      ctx.beginPath();
      ctx.arc(cx + 8, cy, 45, 0, Math.PI * 2);
      ctx.fill();
    }

    // ==================== PARTICLES & POPUPS ====================
    _spawnDust(x, y, count) {
      for (let i = 0; i < count; i++) {
        this.state.particles.push({
          type: 'spark',
          x: x + (Math.random() - 0.5) * 16,
          y: y - 4,
          vx: -70 - Math.random() * 90,
          vy: -20 - Math.random() * 50,
          size: 3 + Math.random() * 4,
          color: 'rgba(235, 220, 195, 0.55)',
          life: 0.35,
          maxLife: 0.35
        });
      }
    }

    _spawnSparkles(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 60 + Math.random() * 190;
        this.state.particles.push({
          type: 'spark',
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 2.5 + Math.random() * 3.5,
          color,
          life: 0.38 + Math.random() * 0.24,
          maxLife: 0.62
        });
      }
    }

    _spawnFirework(x, y) {
      const palette = ['#ffe08a', '#ff4d4f', '#ffffff', '#fbbf24'];
      const col = palette[Math.floor(Math.random() * palette.length)];
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2 + Math.random() * 0.2;
        const spd = 80 + Math.random() * 165;
        this.state.particles.push({
          type: 'spark',
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 3 + Math.random() * 2.5,
          color: i % 2 === 0 ? col : '#ffe08a',
          life: 0.75 + Math.random() * 0.4,
          maxLife: 1.15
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
      const colors = ['#ffe08a', '#e7be62', '#d9262a', '#ffffff', '#34d399'];
      for (let i = 0; i < count; i++) {
        const a = -Math.PI * 0.08 - Math.random() * Math.PI * 0.84;
        const spd = 160 + Math.random() * 440;
        this.state.particles.push({
          type: 'confetti',
          x: x + (Math.random() - 0.5) * 200,
          y: y + (Math.random() - 0.5) * 50,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 110,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 14,
          size: 7 + Math.random() * 6,
          color: colors[i % colors.length],
          life: 2.0 + Math.random() * 1.1,
          maxLife: 3.1
        });
      }
    }

    _addPopup(x, y, text, color, big) {
      this.state.popups.push({
        x: clamp(x, 125, this.width - 125),
        y,
        vy: big ? -72 : -52,
        text,
        color,
        big,
        life: big ? 1.0 : 0.72,
        maxLife: big ? 1.0 : 0.72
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
          pt.vy += 320 * dt;
          pt.rot += pt.rotSpeed * dt;
        } else if (pt.type === 'spark') {
          pt.vy += 180 * dt;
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

  window.PresidencyFinaleGame = PresidencyFinaleGame;
})();
