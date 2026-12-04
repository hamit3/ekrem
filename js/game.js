(function () {
  const STORAGE_KEY = 'diploma_kosusu_stats_v1';

  const MODES = {
    story: {
      name: 'Hikâye Modu',
      targetMeters: 1200,
      baseSpeed: 435,
      maxSpeed: 775,
      endless: false
    },
    hard: {
      name: 'Zorlu Süreç',
      targetMeters: 1600,
      baseSpeed: 495,
      maxSpeed: 880,
      endless: false
    },
    endless: {
      name: 'Sonsuz Koşu',
      targetMeters: Infinity,
      baseSpeed: 445,
      maxSpeed: 960,
      endless: true
    }
  };

  const STAGES = [
    { threshold: 0.0, eyebrow: '1. BÖLÜM', title: 'SAHİL VE TRAMVAY YOLU', hud: '1. BÖLÜM · SAHİL YOLU' },
    { threshold: 0.28, eyebrow: '2. BÖLÜM', title: 'VEZNECİLER BÜROKRASİSİ', hud: '2. BÖLÜM · VEZNECİLER' },
    { threshold: 0.58, eyebrow: '3. BÖLÜM', title: 'KOMİSYON BASKINI', hud: '3. BÖLÜM · KOMİSYON' },
    { threshold: 0.82, eyebrow: 'FİNAL BÖLÜMÜ', title: 'BEYAZIT KAPISI KOŞUSU', hud: 'FİNAL · BEYAZIT KAPISI' }
  ];

  const SLAP_WORDS = ['ŞLAK!', 'ÇAT!', 'TAM İSABET!', 'GEÇİT YOK!', 'BÜROKRASİYE TOKAT!'];

  class DiplomaRunGame {
    constructor() {
      this.canvas = document.getElementById('gameCanvas');
      this.renderer = new window.GameRenderer(this.canvas);
      this.audio = new window.SoundEngine();
      this.hub = window.CampaignHub ? new window.CampaignHub() : null;
      this.suspended = false;
      this.mission2 = window.PrisonSurvivalGame
        ? new window.PrisonSurvivalGame(this.canvas, this.audio, this.hub, () => this.showHub())
        : null;
      this.mission3 = window.TurkeyBusTourGame
        ? new window.TurkeyBusTourGame(this.canvas, this.audio, this.hub, () => this.showHub())
        : null;
      this.mission4 = window.MosqueRowGame
        ? new window.MosqueRowGame(this.canvas, this.audio, this.hub, () => this.showHub())
        : null;
      this.mission5 = window.DanceArenaGame
        ? new window.DanceArenaGame(this.canvas, this.audio, this.hub, () => this.showHub())
        : null;
      this.mission6 = window.RetireesAidGame
        ? new window.RetireesAidGame(this.canvas, this.audio, this.hub, () => this.showHub())
        : null;
      this.mission7 = window.StudentsAidGame
        ? new window.StudentsAidGame(this.canvas, this.audio, this.hub, () => this.showHub())
        : null;
      this.mission8 = window.TvDebateGame
        ? new window.TvDebateGame(this.canvas, this.audio, this.hub, () => this.showHub())
        : null;
      this.mission9 = window.BallotWatchGame
        ? new window.BallotWatchGame(this.canvas, this.audio, this.hub, () => this.showHub())
        : null;
      this.mission10 = window.PresidencyFinaleGame
        ? new window.PresidencyFinaleGame(this.canvas, this.audio, this.hub, () => this.showHub())
        : null;

      this.ui = {
        hud: document.getElementById('hud'),
        hearts: document.getElementById('heartsContainer'),
        slapBar: document.getElementById('slapCooldownBar'),
        stageLabel: document.getElementById('stageLabel'),
        distanceLabel: document.getElementById('distanceLabel'),
        progressFill: document.getElementById('progressFill'),
        runnerMarker: document.getElementById('runnerMarker'),
        scoreValue: document.getElementById('scoreValue'),
        gpaValue: document.getElementById('gpaValue'),
        comboBadge: document.getElementById('comboBadge'),
        stageBanner: document.getElementById('stageBanner'),
        bannerEyebrow: document.getElementById('bannerEyebrow'),
        bannerTitle: document.getElementById('bannerTitle'),
        controlsBar: document.getElementById('controlsBar'),
        controlPills: document.querySelector('.control-pills'),
        startOverlay: document.getElementById('startOverlay'),
        pauseOverlay: document.getElementById('pauseOverlay'),
        gameOverOverlay: document.getElementById('gameOverOverlay'),
        victoryOverlay: document.getElementById('victoryOverlay'),
        bestScoreStrip: document.getElementById('bestScoreStrip'),
        bestScoreValue: document.getElementById('bestScoreValue'),
        diplomasWonValue: document.getElementById('diplomasWonValue'),
        goDistance: document.getElementById('goDistance'),
        goScore: document.getElementById('goScore'),
        goSlaps: document.getElementById('goSlaps'),
        goGpa: document.getElementById('goGpa'),
        gameOverReason: document.getElementById('gameOverReason'),
        vicScore: document.getElementById('vicScore'),
        vicGpa: document.getElementById('vicGpa'),
        vicSlaps: document.getElementById('vicSlaps'),
        vicRank: document.getElementById('vicRank'),
        muteBtn: document.getElementById('muteBtn'),
        pauseBtn: document.getElementById('pauseBtn'),
        startBtn: document.getElementById('startBtn'),
        resumeBtn: document.getElementById('resumeBtn'),
        restartFromPauseBtn: document.getElementById('restartFromPauseBtn'),
        menuFromPauseBtn: document.getElementById('menuFromPauseBtn'),
        retryBtn: document.getElementById('retryBtn'),
        menuFromGoBtn: document.getElementById('menuFromGoBtn'),
        playAgainVictoryBtn: document.getElementById('playAgainVictoryBtn'),
        tryEndlessBtn: document.getElementById('tryEndlessBtn'),
        menuFromVictoryBtn: document.getElementById('menuFromVictoryBtn'),
        backToHubBtn: document.getElementById('backToHubBtn'),
        nextUnlockBanner: document.getElementById('nextUnlockBanner'),
        nextUnlockTitle: document.getElementById('nextUnlockTitle'),
        touchJump: document.getElementById('touchJump'),
        touchSlide: document.getElementById('touchSlide'),
        touchSlap: document.getElementById('touchSlap'),
        modeBtns: document.querySelectorAll('.mode-btn')
      };

      this.selectedMode = 'story';
      this.savedStats = this._loadStats();
      this._refreshBestStrip();

      this.keys = { down: false };
      this.lastTime = 0;
      this.bannerTimeout = null;
      this.victoryRevealTimeout = null;

      this._initState(this.hub ? 'hub' : 'menu');
      this._bindEvents();
      if (this.hub) {
        this.hub.onLaunchMission = (mission) => {
          if (this.mission2) this.mission2.unmount();
          if (this.mission3) this.mission3.unmount();
          if (this.mission4) this.mission4.unmount();
          if (this.mission5) this.mission5.unmount();
          if (this.mission6) this.mission6.unmount();
          if (this.mission7) this.mission7.unmount();
          if (this.mission8) this.mission8.unmount();
          if (this.mission9) this.mission9.unmount();
          if (this.mission10) this.mission10.unmount();

          if (mission.id === 'diploma-kosusu') {
            this.suspended = false;
            this.renderer.resize();
            this.openMissionBriefing();
          } else if (mission.id === 'hapishanede-ayakta-kal' && this.mission2) {
            this.suspended = true;
            this._hideAllOverlays();
            this.ui.hud.classList.add('hidden');
            this.ui.controlsBar.classList.add('hidden');
            this.mission2.openBriefing();
          } else if (mission.id === 'turkiye-turu-otobusu' && this.mission3) {
            this.suspended = true;
            this._hideAllOverlays();
            this.ui.hud.classList.add('hidden');
            this.ui.controlsBar.classList.add('hidden');
            this.mission3.openBriefing();
          } else if (mission.id === 'camide-saf-tut' && this.mission4) {
            this.suspended = true;
            this._hideAllOverlays();
            this.ui.hud.classList.add('hidden');
            this.ui.controlsBar.classList.add('hidden');
            this.mission4.openBriefing();
          } else if (mission.id === 'dans-arenasi' && this.mission5) {
            this.suspended = true;
            this._hideAllOverlays();
            this.ui.hud.classList.add('hidden');
            this.ui.controlsBar.classList.add('hidden');
            this.mission5.openBriefing();
          } else if (mission.id === 'emeklilere-yardim' && this.mission6) {
            this.suspended = true;
            this._hideAllOverlays();
            this.ui.hud.classList.add('hidden');
            this.ui.controlsBar.classList.add('hidden');
            this.mission6.openBriefing();
          } else if (mission.id === 'ogrencilere-yardim' && this.mission7) {
            this.suspended = true;
            this._hideAllOverlays();
            this.ui.hud.classList.add('hidden');
            this.ui.controlsBar.classList.add('hidden');
            this.mission7.openBriefing();
          } else if (mission.id === 'canli-yayin-tartismasi' && this.mission8) {
            this.suspended = true;
            this._hideAllOverlays();
            this.ui.hud.classList.add('hidden');
            this.ui.controlsBar.classList.add('hidden');
            this.mission8.openBriefing();
          } else if (mission.id === 'sandik-nobeti' && this.mission9) {
            this.suspended = true;
            this._hideAllOverlays();
            this.ui.hud.classList.add('hidden');
            this.ui.controlsBar.classList.add('hidden');
            this.mission9.openBriefing();
          } else if (mission.id === 'cumhurbaskanligi-finali' && this.mission10) {
            this.suspended = true;
            this._hideAllOverlays();
            this.ui.hud.classList.add('hidden');
            this.ui.controlsBar.classList.add('hidden');
            this.mission10.openBriefing();
          }
        };
        this.hub.openHub();
      }
      this._loop(performance.now());
    }

    _loadStats() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) return JSON.parse(raw);
      } catch (e) {}
      return { bestScore: 0, diplomasWon: 0 };
    }

    _saveStats(wonDiploma) {
      if (this.state.score > this.savedStats.bestScore) {
        this.savedStats.bestScore = Math.floor(this.state.score);
      }
      if (wonDiploma) {
        this.savedStats.diplomasWon += 1;
      }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.savedStats));
      } catch (e) {}
      this._refreshBestStrip();

      if (this.hub) {
        if (wonDiploma) {
          return this.hub.store.completeMission('diploma-kosusu', this.state.score);
        }
        this.hub.store.recordScore('diploma-kosusu', this.state.score);
      }
      return null;
    }

    _refreshBestStrip() {
      if (this.savedStats.bestScore > 0 || this.savedStats.diplomasWon > 0) {
        this.ui.bestScoreStrip.classList.remove('hidden');
        this.ui.bestScoreValue.textContent = this.savedStats.bestScore.toLocaleString('tr-TR');
        this.ui.diplomasWonValue.textContent = this.savedStats.diplomasWon;
      }
    }

    _computeGroundY() {
      return Math.round(Math.min(this.renderer.height - 96, Math.max(this.renderer.height * 0.78, 340)));
    }

    _initState(phase) {
      const mode = MODES[this.selectedMode];
      const groundY = this._computeGroundY();
      const playerX = Math.round(Math.min(240, Math.max(58, this.renderer.width * 0.17)));

      this.state = {
        phase, // 'menu' | 'playing' | 'paused' | 'victory_run' | 'victory' | 'gameover'
        modeKey: this.selectedMode,
        mode,
        time: 0,
        playTime: 0,
        groundY,
        worldScroll: 0,
        distance: 0, // in meters
        visualProgress: 0,
        speed: mode.baseSpeed,
        speedRatio: 0,
        score: 0,
        examCollected: 0,
        slapsLanded: 0,
        combo: 0,
        maxCombo: 0,
        comboTimer: 0,
        hearts: 3,
        maxHearts: 3,
        stageIndex: 0,
        hitstop: 0,
        shakeTime: 0,
        shakeDuration: 0.2,
        shakeIntensity: 0,
        damageFlash: 0,
        lastHitReason: '',
        gateX: null,
        gateSpawned: false,
        gateCrossed: false,
        spawnCooldown: 1.05,
        transcriptCooldown: 16,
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
          slapCooldownMax: 0.36,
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

    _bindEvents() {
      window.addEventListener('resize', () => {
        this.renderer.resize();
        const newGround = this._computeGroundY();
        const dy = newGround - this.state.groundY;
        this.state.groundY = newGround;
        this.state.player.y += dy;
        this.state.player.x = Math.round(Math.min(240, Math.max(58, this.renderer.width * 0.17)));
        for (const o of this.state.obstacles) o.y += dy;
        for (const c of this.state.collectibles) c.y += dy;
      });

      window.addEventListener('keydown', (e) => {
        if (this.suspended) return;
        if (this.state.phase === 'playing' && ['Space', 'ArrowUp', 'ArrowDown', 'ArrowRight'].includes(e.code)) {
          e.preventDefault();
        }

        if (e.code === 'Escape' || e.code === 'KeyP') {
          if (this.state.phase === 'playing') this.pause();
          else if (this.state.phase === 'paused') this.resume();
          return;
        }

        if (this.state.phase === 'gameover' && (e.code === 'Space' || e.code === 'Enter')) {
          this.startGame();
          return;
        }

        if (this.state.phase === 'menu' && (e.code === 'Space' || e.code === 'Enter')) {
          this.startGame();
          return;
        }

        if (this.state.phase !== 'playing') return;

        if ((e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') && !e.repeat) {
          this._triggerJump();
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          this.keys.down = true;
          this._triggerSlide();
        } else if ((e.code === 'KeyF' || e.code === 'KeyE' || e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'Enter') && !e.repeat) {
          this._triggerSlap();
        }
      });

      window.addEventListener('keyup', (e) => {
        if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          this.keys.down = false;
        }
      });

      // Mouse left-click on canvas triggers slap!
      this.canvas.addEventListener('mousedown', (e) => {
        if (this.suspended) return;
        if (e.button !== 0) return;
        if (this.state.phase === 'playing') {
          this._triggerSlap();
        }
      });

      // Touch buttons
      this.ui.touchJump.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (this.state.phase === 'playing') this._triggerJump();
      });
      this.ui.touchSlide.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (this.state.phase === 'playing') {
          this.keys.down = true;
          this._triggerSlide();
        }
      });
      this.ui.touchSlide.addEventListener('pointerup', () => { this.keys.down = false; });
      this.ui.touchSlide.addEventListener('pointerleave', () => { this.keys.down = false; });

      this.ui.touchSlap.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (this.state.phase === 'playing') this._triggerSlap();
      });

      // Mode buttons
      this.ui.modeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          this.ui.modeBtns.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          this.selectedMode = btn.dataset.mode;
        });
      });

      // Overlay buttons
      if (this.ui.backToHubBtn) {
        this.ui.backToHubBtn.addEventListener('click', () => this.showHub());
      }
      this.ui.startBtn.addEventListener('click', () => this.startGame());
      this.ui.pauseBtn.addEventListener('click', () => {
        if (this.state.phase === 'playing') this.pause();
        else if (this.state.phase === 'paused') this.resume();
      });
      this.ui.resumeBtn.addEventListener('click', () => this.resume());
      this.ui.restartFromPauseBtn.addEventListener('click', () => this.startGame());
      this.ui.menuFromPauseBtn.addEventListener('click', () => this.showHub());
      this.ui.retryBtn.addEventListener('click', () => this.startGame());
      this.ui.menuFromGoBtn.addEventListener('click', () => this.showHub());
      this.ui.playAgainVictoryBtn.addEventListener('click', () => this.startGame());
      this.ui.tryEndlessBtn.addEventListener('click', () => {
        this.selectedMode = 'endless';
        this.ui.modeBtns.forEach((b) => b.classList.toggle('active', b.dataset.mode === 'endless'));
        this.startGame();
      });
      this.ui.menuFromVictoryBtn.addEventListener('click', () => this.showHub());

      this.ui.muteBtn.addEventListener('click', () => {
        this.audio.init();
        const muted = this.audio.toggleMute();
        this.ui.muteBtn.textContent = muted ? '🔇' : '🔊';
      });
    }

    startGame() {
      if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
      this.audio.init();
      if (this.victoryRevealTimeout) clearTimeout(this.victoryRevealTimeout);
      this._hideAllOverlays();
      this._initState('playing');
      this.ui.hud.classList.remove('hidden');
      this.ui.controlsBar.classList.remove('hidden');
      if (this.ui.controlPills) this.ui.controlPills.classList.remove('faded');
      this._showStageBanner(STAGES[0].eyebrow, STAGES[0].title);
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

    openMissionBriefing() {
      if (this.victoryRevealTimeout) clearTimeout(this.victoryRevealTimeout);
      this._hideAllOverlays();
      this.ui.hud.classList.add('hidden');
      this.ui.controlsBar.classList.add('hidden');
      this.ui.startOverlay.classList.remove('hidden');
      this._initState('menu');
    }

    showHub() {
      if (this.victoryRevealTimeout) clearTimeout(this.victoryRevealTimeout);
      if (this.mission2) this.mission2.unmount();
      if (this.mission3) this.mission3.unmount();
      if (this.mission4) this.mission4.unmount();
      if (this.mission5) this.mission5.unmount();
      if (this.mission6) this.mission6.unmount();
      if (this.mission7) this.mission7.unmount();
      if (this.mission8) this.mission8.unmount();
      if (this.mission9) this.mission9.unmount();
      if (this.mission10) this.mission10.unmount();
      this.suspended = false;
      this.renderer.resize();
      this._hideAllOverlays();
      this.ui.hud.classList.add('hidden');
      this.ui.controlsBar.classList.add('hidden');
      this._initState('hub');
      if (this.hub) {
        this.hub.openHub();
      } else {
        this.ui.startOverlay.classList.remove('hidden');
      }
    }

    showMenu() {
      this.showHub();
    }

    _hideAllOverlays() {
      if (this.hub) this.hub.hideHub();
      this.ui.startOverlay.classList.add('hidden');
      this.ui.pauseOverlay.classList.add('hidden');
      this.ui.gameOverOverlay.classList.add('hidden');
      this.ui.victoryOverlay.classList.add('hidden');
    }

    _showStageBanner(eyebrow, title) {
      if (this.bannerTimeout) clearTimeout(this.bannerTimeout);
      this.ui.bannerEyebrow.textContent = eyebrow;
      this.ui.bannerTitle.textContent = title;
      this.ui.stageBanner.classList.remove('hidden');
      this.ui.stageBanner.style.animation = 'none';
      void this.ui.stageBanner.offsetWidth;
      this.ui.stageBanner.style.animation = '';
      this.bannerTimeout = setTimeout(() => {
        this.ui.stageBanner.classList.add('hidden');
      }, 2700);
    }

    _triggerJump() {
      const p = this.state.player;
      p.jumpBuffer = 0.12;
      this._tryConsumeJump();
    }

    _tryConsumeJump() {
      const p = this.state.player;
      if (p.jumpBuffer <= 0) return;

      const canGroundJump = p.onGround || p.coyoteTimer > 0;
      if (canGroundJump) {
        if (p.sliding) this._endSlide();
        p.vy = -740;
        p.onGround = false;
        p.coyoteTimer = 0;
        p.jumpsLeft = 1;
        p.jumpBuffer = 0;
        this.audio.playJump(false);
        this._spawnDust(p.x + p.w * 0.5, this.state.groundY, 8);
      } else if (p.jumpsLeft > 0) {
        if (p.sliding) this._endSlide();
        p.vy = -665;
        p.jumpsLeft = 0;
        p.jumpBuffer = 0;
        this.audio.playJump(true);
        this._spawnRing(p.x + p.w * 0.5, p.y + p.h, 12, 34, 'rgba(255, 224, 138, 0.7)');
        this._spawnDust(p.x + p.w * 0.5, p.y + p.h, 6);
      }
    }

    _triggerSlide() {
      const p = this.state.player;
      if (!p.onGround) {
        // Fast-fall so ducking right after jumping feels crisp
        p.vy = Math.max(p.vy, 860);
        return;
      }
      if (!p.sliding) {
        p.sliding = true;
        p.h = p.slideH;
        p.y = this.state.groundY - p.h;
        p.slideTimer = 0.52;
        this.audio.playSlide();
        this._spawnDust(p.x + p.w * 0.3, this.state.groundY, 7);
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

      p.slapCooldown = p.slapCooldownMax;
      p.slapAnimTimer = p.slapAnimDuration;
      p.slapActiveTimer = 0.2;
      this.audio.playSlapSwing();
      this._checkSlapHits();
    }

    _checkSlapHits() {
      const p = this.state.player;
      const reachLeft = p.x + 12;
      const reachRight = p.x + p.w + 138;
      const reachTop = p.y - 22;
      const reachBot = p.y + p.h + 14;

      let hitAny = false;
      for (const obs of this.state.obstacles) {
        if (obs.slapped) continue;
        if (obs.kind !== 'blocker' && obs.kind !== 'heavy_blocker') continue;

        const overlapX = obs.x < reachRight && obs.x + obs.w > reachLeft;
        const overlapY = obs.y < reachBot && obs.y + obs.h > reachTop;

        if (overlapX && overlapY) {
          obs.slapped = true;
          obs.slapAge = 0;
          obs.vx = 520 + this.state.speed * 0.55;
          obs.vy = -460 - Math.random() * 90;
          obs.spinSpeed = 10 + Math.random() * 5;
          hitAny = true;

          this.state.slapsLanded += 1;
          this._incrementCombo();
          const mult = this._comboMultiplier();
          const basePts = obs.kind === 'heavy_blocker' ? 120 : 75;
          const pts = basePts * mult;
          this.state.score += pts;

          const word = SLAP_WORDS[this.state.slapsLanded % SLAP_WORDS.length];
          this._addPopup(obs.x + obs.w * 0.5, obs.y - 12, `${word} +${pts}`, '#ffe08a', true);
          this._spawnRing(obs.x + 10, obs.y + 34, 16, 72, 'rgba(255, 224, 138, 0.95)');
          this._spawnPapers(obs.x + 12, obs.y + 30, 14);
          this._spawnSparkles(obs.x + 12, obs.y + 34, 10, '#ffe08a');
        }
      }

      if (hitAny) {
        this.audio.playSlapHit(this.state.combo);
        this.state.hitstop = 0.048;
        this._triggerShake(10, 0.22);
      }
    }

    _incrementCombo() {
      this.state.combo += 1;
      if (this.state.combo > this.state.maxCombo) {
        this.state.maxCombo = this.state.combo;
      }
      this.state.comboTimer = 3.2;
    }

    _comboMultiplier() {
      if (this.state.combo >= 12) return 4;
      if (this.state.combo >= 6) return 3;
      if (this.state.combo >= 3) return 2;
      return 1;
    }

    _computeGPA() {
      // Base 2.00 + rises up to 4.00 with exam points & slaps
      const target = this.state.mode.endless ? 2500 : this.state.mode.targetMeters * 1.45;
      const ratio = Math.min(1, this.state.score / Math.max(900, target));
      return (2.0 + ratio * 2.0).toFixed(2);
    }

    _triggerShake(intensity, duration) {
      this.state.shakeIntensity = Math.max(this.state.shakeIntensity, intensity);
      this.state.shakeDuration = duration;
      this.state.shakeTime = duration;
    }

    _loop(now) {
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      if (!this.suspended) {
        this._update(dt);
        this.renderer.render(this.state);
      }

      requestAnimationFrame((t) => this._loop(t));
    }

    _update(dt) {
      const s = this.state;
      s.time += dt;

      if (s.phase === 'paused' || s.phase === 'gameover' || s.phase === 'victory') {
        this._updateParticles(dt * 0.5);
        return;
      }

      // Live scenic jog on hub / start screen
      if (s.phase === 'menu' || s.phase === 'hub') {
        const demoSpeed = 240;
        s.worldScroll += demoSpeed * dt;
        s.visualProgress = (Math.sin(s.time * 0.08) * 0.5 + 0.5) * 0.65;
        s.player.runPhase += dt * 11;
        return;
      }

      // Hitstop kinetic freeze on juicy slap impact
      if (s.hitstop > 0) {
        s.hitstop -= dt;
        this._updateParticles(dt * 0.35);
        return;
      }

      // Shake & damage flash decay
      if (s.shakeTime > 0) s.shakeTime = Math.max(0, s.shakeTime - dt);
      if (s.damageFlash > 0) s.damageFlash = Math.max(0, s.damageFlash - dt * 2.8);

      // Victory cinematic slow-motion run through Beyazit Gate
      if (s.phase === 'victory_run') {
        const slowDt = dt * 0.58;
        s.worldScroll += s.speed * 0.55 * slowDt;
        if (s.gateX !== null) s.gateX -= s.speed * 0.55 * slowDt;
        s.player.runPhase += slowDt * 13;
        this._updatePlayerPhysics(slowDt);
        this._updateParticles(dt);
        this._updatePopups(dt);
        return;
      }

      // === PLAYING STATE ===
      s.playTime += dt;

      // Fade bottom keyboard hint pills gently after 10 seconds
      if (s.playTime > 10 && this.ui.controlPills && !this.ui.controlPills.classList.contains('faded')) {
        this.ui.controlPills.classList.add('faded');
      }

      // Progress & escalating speed curve
      const metersDelta = (s.speed * dt) / 28;
      s.distance += metersDelta;
      s.worldScroll += s.speed * dt;

      if (s.mode.endless) {
        const ramp = Math.min(1, s.distance / 2200);
        s.speed = s.mode.baseSpeed + (s.mode.maxSpeed - s.mode.baseSpeed) * ramp;
        s.speedRatio = ramp;
        s.visualProgress = (s.distance % 1600) / 1600;
      } else {
        const progress = Math.min(1, s.distance / s.mode.targetMeters);
        // Smooth accelerating difficulty curve
        s.speed = s.mode.baseSpeed + (s.mode.maxSpeed - s.mode.baseSpeed) * Math.pow(progress, 0.88);
        s.speedRatio = progress;
        s.visualProgress = progress;

        // Check stage transitions
        for (let i = STAGES.length - 1; i >= 0; i--) {
          if (progress >= STAGES[i].threshold && s.stageIndex < i) {
            s.stageIndex = i;
            this.audio.playStageUp();
            this._showStageBanner(STAGES[i].eyebrow, STAGES[i].title);
            break;
          }
        }

        // Spawn Beyazit University Gate approaching finish line!
        const metersLeft = s.mode.targetMeters - s.distance;
        const pixelsLeft = metersLeft * 28;
        if (!s.gateSpawned && pixelsLeft <= this.renderer.width + 260) {
          s.gateSpawned = true;
          s.gateX = s.player.x + pixelsLeft - 120;
        }
        if (s.gateSpawned) {
          s.gateX -= s.speed * dt;
          if (!s.gateCrossed && s.player.x + s.player.w * 0.5 >= s.gateX + 135) {
            this._triggerVictory();
            return;
          }
        }
      }

      // Dynamic music pulse
      this.audio.updateMusic(dt, s.speedRatio, true);

      // Combo timer
      if (s.combo > 0) {
        s.comboTimer -= dt;
        if (s.comboTimer <= 0) {
          s.combo = 0;
        }
      }

      // Update player physics & slap window
      this._updatePlayerPhysics(dt);

      // Spawn obstacles & collectibles (halt spawning when close to Beyazit Gate!)
      const stopSpawning = !s.mode.endless && (s.mode.targetMeters - s.distance) < 72;
      if (!stopSpawning) {
        s.spawnCooldown -= dt;
        s.transcriptCooldown -= dt;
        if (s.spawnCooldown <= 0) {
          this._spawnWave();
        }
      }

      // Update obstacles & check collisions
      this._updateObstacles(dt);

      // Update collectibles
      this._updateCollectibles(dt);

      // Update particles & popups
      this._updateParticles(dt);
      this._updatePopups(dt);

      // Update HUD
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

      // Slide handling
      if (p.sliding) {
        p.slideTimer -= dt;
        if (Math.random() < dt * 24) {
          this._spawnDust(p.x + 8, s.groundY, 1);
        }
        if (p.slideTimer <= 0 && !this.keys.down) {
          this._endSlide();
        }
      }

      // Vertical gravity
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

      // Run cycle & synced cobblestone footsteps
      if (p.onGround && !p.sliding) {
        const strideSpeed = 12 + s.speedRatio * 8.5;
        p.runPhase += dt * strideSpeed;
        s.footstepTimer += dt * strideSpeed;
        if (s.footstepTimer >= Math.PI) {
          s.footstepTimer -= Math.PI;
          if (s.phase === 'playing') {
            this.audio.playFootstep(s.speedRatio);
            this._spawnDust(p.x + p.w * 0.3, s.groundY, 2);
          }
        }
      }
    }

    _spawnWave() {
      const s = this.state;
      const W = this.renderer.width;
      const gY = s.groundY;
      const spawnX = W + 90;
      const d = s.speedRatio; // 0 -> 1 difficulty factor

      // Determine available obstacle pool based on difficulty progression
      const pool = ['files', 'barricade', 'blocker'];
      if (d > 0.14 || s.distance > 160) pool.push('flying_stamp', 'blocker');
      if (d > 0.34 || s.distance > 380) pool.push('tall_barrier', 'heavy_blocker');
      if (d > 0.58) pool.push('combo_blocker_stamp', 'combo_barricade_blocker');

      const pick = pool[Math.floor(Math.random() * pool.length)];
      let waveWidth = 80;

      if (pick === 'files') {
        const w = 52;
        const h = 58;
        s.obstacles.push({ kind: 'files', x: spawnX, y: gY - h, w, h, phase: Math.random() * 6 });
        this._spawnExamArc(spawnX + w * 0.5, gY - 125, 3, 46, 'exam');
      } else if (pick === 'barricade') {
        const w = 68;
        const h = 56;
        s.obstacles.push({ kind: 'barricade', x: spawnX, y: gY - h, w, h, phase: Math.random() * 6 });
        this._spawnExamArc(spawnX + w * 0.5, gY - 135, 3, 52, Math.random() < 0.35 ? 'midterm' : 'exam');
      } else if (pick === 'tall_barrier') {
        const w = 72;
        const h = 92;
        s.obstacles.push({ kind: 'tall_barrier', x: spawnX, y: gY - h, w, h, phase: Math.random() * 6 });
        this._spawnExamArc(spawnX + w * 0.5, gY - 185, 3, 54, 'midterm');
      } else if (pick === 'flying_stamp') {
        const w = 78;
        const h = 42;
        // Positioned at standing head/chest height so sliding (h=46) clears easily!
        s.obstacles.push({
          kind: 'flying_stamp',
          x: spawnX,
          y: gY - 96,
          w,
          h,
          extraSpeed: 80 + d * 110,
          phase: Math.random() * 6
        });
        // Low exam points encouraging a crisp slide underneath
        this._spawnExamLine(spawnX - 30, gY - 26, 3, 48, 'exam');
      } else if (pick === 'blocker' || pick === 'heavy_blocker') {
        const isHeavy = pick === 'heavy_blocker';
        const w = isHeavy ? 52 : 46;
        const h = isHeavy ? 104 : 92;
        s.obstacles.push({
          kind: pick,
          x: spawnX,
          y: gY - h,
          w,
          h,
          extraSpeed: isHeavy ? 55 + d * 75 : 35 + d * 65,
          slapped: false,
          slapAge: 0,
          vx: 0,
          vy: 0,
          spin: 0,
          spinSpeed: 0,
          phase: Math.random() * 6
        });
        // Reward exam points right behind the blocker for slapping straight through!
        this._spawnExamLine(spawnX + 85, gY - 52, 2, 44, isHeavy ? 'midterm' : 'exam');
      } else if (pick === 'combo_blocker_stamp') {
        // Slap the blocker, then slide under the incoming flying stamp!
        const gap = Math.round(s.speed * 0.62);
        s.obstacles.push({
          kind: 'blocker',
          x: spawnX,
          y: gY - 92,
          w: 46,
          h: 92,
          extraSpeed: 45,
          slapped: false,
          slapAge: 0,
          vx: 0,
          vy: 0,
          spin: 0,
          spinSpeed: 0,
          phase: 0
        });
        s.obstacles.push({
          kind: 'flying_stamp',
          x: spawnX + gap,
          y: gY - 96,
          w: 78,
          h: 42,
          extraSpeed: 75,
          phase: 1.4
        });
        this._spawnExamLine(spawnX + gap - 18, gY - 26, 3, 44, 'exam');
        waveWidth = gap + 90;
      } else if (pick === 'combo_barricade_blocker') {
        // Jump barricade, land and slap the heavy blocker!
        const gap = Math.round(s.speed * 0.68);
        s.obstacles.push({ kind: 'barricade', x: spawnX, y: gY - 56, w: 68, h: 56, phase: 0 });
        this._spawnExamArc(spawnX + 34, gY - 135, 3, 46, 'exam');
        s.obstacles.push({
          kind: 'heavy_blocker',
          x: spawnX + gap,
          y: gY - 104,
          w: 52,
          h: 104,
          extraSpeed: 40,
          slapped: false,
          slapAge: 0,
          vx: 0,
          vy: 0,
          spin: 0,
          spinSpeed: 0,
          phase: 2.1
        });
        waveWidth = gap + 90;
      }

      // Occasionally spawn a rare golden Transcript heal/bonus pickup!
      const healNeeded = s.hearts < s.maxHearts;
      if (s.transcriptCooldown <= 0 && (healNeeded || Math.random() < 0.35)) {
        s.collectibles.push({
          x: spawnX + waveWidth + 130,
          y: gY - 145,
          r: 22,
          tier: 'transcript',
          value: 100,
          collected: false,
          phase: Math.random() * 6
        });
        s.transcriptCooldown = healNeeded ? 13 : 22;
      }

      // Compute next wave cooldown (gets faster & tighter as difficulty rises, always fair!)
      const extraTime = waveWidth / s.speed;
      const baseGap = 1.42 - d * 0.62; // 1.42s down to 0.80s
      const variance = (Math.random() - 0.35) * 0.32;
      s.spawnCooldown = Math.max(0.68, baseGap + variance + extraTime);
    }

    _spawnExamArc(centerX, apexY, count, spacing, tier) {
      const half = (count - 1) / 2;
      for (let i = 0; i < count; i++) {
        const offset = i - half;
        const x = centerX + offset * spacing;
        const y = apexY + offset * offset * 22;
        this.state.collectibles.push({
          x,
          y,
          r: 18,
          tier: (tier === 'midterm' && i === Math.floor(count / 2)) ? 'midterm' : 'exam',
          value: (tier === 'midterm' && i === Math.floor(count / 2)) ? 50 : 20,
          collected: false,
          phase: i * 0.6
        });
      }
    }

    _spawnExamLine(startX, y, count, spacing, tier) {
      for (let i = 0; i < count; i++) {
        this.state.collectibles.push({
          x: startX + i * spacing,
          y,
          r: 18,
          tier,
          value: tier === 'midterm' ? 50 : 20,
          collected: false,
          phase: i * 0.5
        });
      }
    }

    _updateObstacles(dt) {
      const s = this.state;
      const p = s.player;

      // Forgiving inner player hurtbox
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
          if (obs.slapAge > 1.2 || obs.x > this.renderer.width + 260) {
            s.obstacles.splice(i, 1);
          }
          continue;
        }

        const moveSpeed = s.speed + (obs.extraSpeed || 0);
        obs.x -= moveSpeed * dt;

        // Remove once off left edge
        if (obs.x + obs.w < -120) {
          s.obstacles.splice(i, 1);
          continue;
        }

        // Collision check (skip if invulnerable)
        if (p.invulnTimer > 0) continue;

        const padX = obs.kind === 'flying_stamp' ? 8 : 7;
        const padY = 6;
        const ox1 = obs.x + padX;
        const oy1 = obs.y + padY;
        const ox2 = obs.x + obs.w - padX;
        const oy2 = obs.y + obs.h - padY;

        if (px1 < ox2 && px2 > ox1 && py1 < oy2 && py2 > oy1) {
          this._onPlayerHit(obs);
        }
      }
    }

    _onPlayerHit(obs) {
      const s = this.state;
      const p = s.player;

      s.hearts -= 1;
      s.combo = 0;
      p.invulnTimer = 1.55;
      s.damageFlash = 1.0;
      this._triggerShake(13, 0.34);
      this.audio.playHit();
      this._spawnPapers(p.x + p.w * 0.5, p.y + 30, 10);

      const reasons = {
        files: 'Bürokrasi dosya yığınına takıldın!',
        barricade: 'İptal barikatına çarptın!',
        tall_barrier: 'Komisyon bariyerini aşamadın!',
        flying_stamp: 'Uçan İPTAL damgasına yakalandın! (↓ ile eğil)',
        blocker: 'Önünü kesen engelleyiciye çarptın! (F / Tık ile tokat at)',
        heavy_blocker: 'Ağır komisyon görevlisine takıldın! (Tokat ile savur)'
      };
      s.lastHitReason = reasons[obs.kind] || 'Bürokrasi engeline takıldın!';
      this._addPopup(p.x + p.w * 0.5, p.y - 16, 'İPTAL RİSKİ!', '#ff5c5f', true);

      // Push obstacle aside slightly so player doesn't feel stuck
      if (obs.kind === 'blocker' || obs.kind === 'heavy_blocker') {
        obs.slapped = true;
        obs.slapAge = 0;
        obs.vx = 240;
        obs.vy = -180;
        obs.spinSpeed = 4;
      }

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

        if (c.x < -80 || c.collected) {
          s.collectibles.splice(i, 1);
          continue;
        }

        const dx = pcx - c.x;
        const dy = pcy - c.y;
        const dist = Math.hypot(dx, dy);

        // Subtle magnetic pull when very close for silky feel
        if (dist < 82) {
          c.x += (dx / Math.max(1, dist)) * 360 * dt;
          c.y += (dy / Math.max(1, dist)) * 360 * dt;
        }

        if (dist < c.r + 30) {
          c.collected = true;
          s.examCollected += 1;
          this._incrementCombo();
          const mult = this._comboMultiplier();
          const pts = c.value * mult;
          s.score += pts;
          this.audio.playCollect(c.tier, s.combo);

          if (c.tier === 'transcript') {
            if (s.hearts < s.maxHearts) {
              s.hearts += 1;
              this._addPopup(c.x, c.y - 14, `+${pts} · +1 DİPLOMA HAKKI!`, '#4ade80', true);
            } else {
              s.score += 100;
              this._addPopup(c.x, c.y - 14, `TRANSKRİPT +${pts + 100}!`, '#4ade80', true);
            }
            this._spawnSparkles(c.x, c.y, 14, '#4ade80');
          } else if (c.tier === 'midterm') {
            this._addPopup(c.x, c.y - 12, `AA +${pts}`, '#ffe08a', false);
            this._spawnSparkles(c.x, c.y, 9, '#ffe08a');
          } else {
            this._addPopup(c.x, c.y - 10, `+${pts}`, '#fff3c4', false);
            this._spawnSparkles(c.x, c.y, 6, '#ffe599');
          }
        }
      }
    }

    _triggerGameOver() {
      const s = this.state;
      s.phase = 'gameover';
      this.audio.playGameOver();
      this._saveStats(false);

      this.ui.goDistance.textContent = `${Math.floor(s.distance)} m`;
      this.ui.goScore.textContent = Math.floor(s.score).toLocaleString('tr-TR');
      this.ui.goSlaps.textContent = s.slapsLanded;
      this.ui.goGpa.textContent = this._computeGPA();
      this.ui.gameOverReason.textContent = s.lastHitReason || 'Bürokrasi engelleri hızını kesti, tekrar dene!';

      // Retrigger stamp animation
      const stamp = document.getElementById('cancelStamp');
      stamp.style.animation = 'none';
      void stamp.offsetWidth;
      stamp.style.animation = '';

      this.ui.gameOverOverlay.classList.remove('hidden');
    }

    _triggerVictory() {
      const s = this.state;
      s.gateCrossed = true;
      s.phase = 'victory_run';
      s.distance = s.mode.targetMeters;
      s.score += 500; // Diploma completion bonus!
      this._updateHUD();
      this.audio.playVictory();
      const unlockResult = this._saveStats(true);

      if (this.ui.nextUnlockBanner) {
        if (unlockResult && unlockResult.nextMission) {
          this.ui.nextUnlockTitle.textContent = `${unlockResult.nextMission.order}. Görev: ${unlockResult.nextMission.title}`;
          this.ui.nextUnlockBanner.classList.remove('hidden');
        } else {
          this.ui.nextUnlockBanner.classList.add('hidden');
        }
      }

      this._addPopup(s.player.x + 20, s.player.y - 24, 'DİPLOMA ALINDI! +500', '#ffe08a', true);
      this._spawnConfetti(s.player.x + 40, s.player.y, 75);

      const gpaNum = parseFloat(this._computeGPA());
      let rank = 'Başarılı';
      if (gpaNum >= 3.5) rank = 'Yüksek Onur';
      else if (gpaNum >= 3.0) rank = 'Onur Öğrencisi';

      this.ui.vicScore.textContent = Math.floor(s.score).toLocaleString('tr-TR');
      this.ui.vicGpa.textContent = gpaNum.toFixed(2);
      this.ui.vicSlaps.textContent = s.slapsLanded;
      this.ui.vicRank.textContent = rank;

      this.victoryRevealTimeout = setTimeout(() => {
        s.phase = 'victory';
        const stamp = document.getElementById('approvedStamp');
        stamp.style.animation = 'none';
        void stamp.offsetWidth;
        stamp.style.animation = '';
        this.ui.victoryOverlay.classList.remove('hidden');
      }, 1150);
    }

    _updateHUD() {
      const s = this.state;
      // Hearts / Diploma Seals
      const sealEls = this.ui.hearts.children;
      for (let i = 0; i < sealEls.length; i++) {
        sealEls[i].classList.toggle('active', i < s.hearts);
        sealEls[i].classList.toggle('lost', i >= s.hearts);
      }

      // Slap Cooldown
      const slapReady = 1 - s.player.slapCooldown / s.player.slapCooldownMax;
      this.ui.slapBar.style.width = `${Math.max(0, Math.min(100, slapReady * 100))}%`;

      // Progress & Stage
      if (s.mode.endless) {
        this.ui.stageLabel.textContent = `SONSUZ KOŞU · HIZ x${(1 + s.speedRatio).toFixed(1)}`;
        this.ui.distanceLabel.textContent = `${Math.floor(s.distance)} m`;
        const loopPct = ((s.distance % 500) / 500) * 100;
        this.ui.progressFill.style.width = `${loopPct}%`;
        this.ui.runnerMarker.style.left = `${loopPct}%`;
      } else {
        const pct = Math.min(100, (s.distance / s.mode.targetMeters) * 100);
        this.ui.stageLabel.textContent = STAGES[s.stageIndex].hud;
        this.ui.distanceLabel.textContent = `${Math.floor(s.distance)} / ${s.mode.targetMeters} m`;
        this.ui.progressFill.style.width = `${pct}%`;
        this.ui.runnerMarker.style.left = `${pct}%`;
      }

      // Score, GPA & Combo
      this.ui.scoreValue.textContent = Math.floor(s.score).toLocaleString('tr-TR');
      this.ui.gpaValue.textContent = this._computeGPA();

      const mult = this._comboMultiplier();
      if (mult > 1) {
        this.ui.comboBadge.classList.remove('hidden');
        this.ui.comboBadge.textContent = `x${mult} KOMBO (${s.combo})`;
      } else {
        this.ui.comboBadge.classList.add('hidden');
      }
    }

    // ==================== PARTICLES & POPUPS ====================
    _spawnDust(x, y, count) {
      for (let i = 0; i < count; i++) {
        this.state.particles.push({
          type: 'dust',
          x: x + (Math.random() - 0.5) * 18,
          y: y - Math.random() * 6,
          vx: -60 - Math.random() * 110,
          vy: -18 - Math.random() * 55,
          size: 3 + Math.random() * 5,
          color: 'rgba(225, 212, 192, 0.55)',
          life: 0.32 + Math.random() * 0.22,
          maxLife: 0.54
        });
      }
    }

    _spawnSparkles(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 190;
        this.state.particles.push({
          type: 'spark',
          x,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 40,
          size: 2.5 + Math.random() * 3.5,
          color,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6
        });
      }
    }

    _spawnPapers(x, y, count) {
      for (let i = 0; i < count; i++) {
        this.state.particles.push({
          type: 'paper',
          x: x + (Math.random() - 0.5) * 24,
          y: y + (Math.random() - 0.5) * 24,
          vx: 80 + Math.random() * 290,
          vy: -140 - Math.random() * 240,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 14,
          size: 10 + Math.random() * 7,
          color: i % 3 === 0 ? '#fff2cc' : '#f8f9fa',
          life: 0.85 + Math.random() * 0.5,
          maxLife: 1.35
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
        const angle = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
        const spd = 160 + Math.random() * 440;
        this.state.particles.push({
          type: 'confetti',
          x: x + (Math.random() - 0.5) * 80,
          y: y + (Math.random() - 0.5) * 50,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 120,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 12,
          size: 7 + Math.random() * 6,
          color: colors[i % colors.length],
          life: 1.8 + Math.random() * 1.1,
          maxLife: 2.9
        });
      }
    }

    _addPopup(x, y, text, color, big) {
      this.state.popups.push({
        x,
        y,
        vy: big ? -85 : -62,
        text,
        color,
        big,
        life: big ? 0.95 : 0.72,
        maxLife: big ? 0.95 : 0.72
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
        if (pt.type === 'paper') {
          pt.vy += 420 * dt;
          pt.vx *= 0.985;
          pt.rot += pt.rotSpeed * dt;
        } else if (pt.type === 'confetti') {
          pt.vy += 380 * dt;
          pt.vx *= 0.99;
          pt.rot += pt.rotSpeed * dt;
        } else if (pt.type === 'spark') {
          pt.vy += 520 * dt;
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
        if (pop.life <= 0) {
          list.splice(i, 1);
        }
      }
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.diplomaGame = new DiplomaRunGame();
  });
})();
