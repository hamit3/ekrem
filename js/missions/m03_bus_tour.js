(function () {
  const TARGET_METERS = 7000;

  const REGIONS = [
    {
      meters: 0,
      city: 'İSTANBUL',
      region: 'MARMARA ÇIKIŞI',
      roadTint: '#2b3140',
      grassLeft: '#264432',
      grassRight: '#203a2b',
      shoulder: '#918775',
      treeColor: '#2f613d',
      weather: 'clear',
      shout: 'İSTANBUL YOLA ÇIKTI!'
    },
    {
      meters: 1000,
      city: 'TRABZON',
      region: 'KARADENİZ ROTASI',
      roadTint: '#252c38',
      grassLeft: '#1b4730',
      grassRight: '#153b27',
      shoulder: '#757d78',
      treeColor: '#1f5e36',
      weather: 'rain',
      shout: 'KARADENİZ COŞTU!'
    },
    {
      meters: 2000,
      city: 'ANKARA',
      region: 'İÇ ANADOLU BOZKIRI',
      roadTint: '#323540',
      grassLeft: '#6a5b3c',
      grassRight: '#5b4d32',
      shoulder: '#a18c6a',
      treeColor: '#56643a',
      weather: 'clear',
      shout: 'ANKARA HAZIR!'
    },
    {
      meters: 3000,
      city: 'İZMİR',
      region: 'EGE KIYI YOLU',
      roadTint: '#2f3644',
      grassLeft: '#355c3c',
      grassRight: '#275978', // Aegean sea glimpse on right!
      shoulder: '#bda982',
      treeColor: '#3f7246',
      weather: 'sunny',
      shout: 'EGE SELAMLADI!'
    },
    {
      meters: 4000,
      city: 'ADANA',
      region: 'AKDENİZ SICAKLIĞI',
      roadTint: '#34323b',
      grassLeft: '#685032',
      grassRight: '#574229',
      shoulder: '#b89464',
      treeColor: '#3d6938',
      weather: 'sunny',
      shout: 'ADANA MEYDANI DOLDU!'
    },
    {
      meters: 5000,
      city: 'DİYARBAKIR',
      region: 'GÜNEYDOĞU GÜN BATIMI',
      roadTint: '#332d38',
      grassLeft: '#6e4736',
      grassRight: '#5c3b2d',
      shoulder: '#ab7f5c',
      treeColor: '#4c5733',
      weather: 'sunset',
      shout: 'DİYARBAKIR KARDEŞLİĞİ!'
    },
    {
      meters: 6000,
      city: 'VAN',
      region: 'DOĞU ANADOLU FİNALİ',
      roadTint: '#2b3242',
      grassLeft: '#465463',
      grassRight: '#3c4a59',
      shoulder: '#95a1ad',
      treeColor: '#355248',
      weather: 'mist',
      shout: 'VAN FİNALİNE AZ KALDI!'
    }
  ];

  const GREET_WORDS = [
    'MERHABA TÜRKİYE!',
    'KARANFİL YAĞMURU!',
    'HER ŞEY ÇOK GÜZEL OLACAK!',
    'MEYDANLAR DOLU!',
    'HALK SELAMLADI!'
  ];

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  class TurkeyBusTourGame {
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

      this.touchStartX = null;
      this.touchStartY = null;

      this.ui = {
        hud: document.getElementById('m3Hud'),
        hearts: document.getElementById('m3Hearts'),
        fuelBar: document.getElementById('m3FuelBar'),
        fuelVal: document.getElementById('m3FuelVal'),
        turboBar: document.getElementById('m3TurboBar'),
        turboVal: document.getElementById('m3TurboVal'),
        regionLabel: document.getElementById('m3RegionLabel'),
        distanceLabel: document.getElementById('m3DistanceLabel'),
        progressFill: document.getElementById('m3ProgressFill'),
        busMarker: document.getElementById('m3BusMarker'),
        scoreVal: document.getElementById('m3ScoreVal'),
        comboBadge: document.getElementById('m3ComboBadge'),
        muteBtn: document.getElementById('m3MuteBtn'),
        pauseBtn: document.getElementById('m3PauseBtn'),
        controlsBar: document.getElementById('m3ControlsBar'),
        btnLeft: document.getElementById('m3BtnLeft'),
        btnGreet: document.getElementById('m3BtnGreet'),
        btnTurbo: document.getElementById('m3BtnTurbo'),
        btnRight: document.getElementById('m3BtnRight'),
        banner: document.getElementById('stageBanner'),
        bannerEyebrow: document.getElementById('bannerEyebrow'),
        bannerTitle: document.getElementById('bannerTitle'),
        startOverlay: document.getElementById('m3StartOverlay'),
        backToHubBtn: document.getElementById('m3BackToHubBtn'),
        startBtn: document.getElementById('m3StartBtn'),
        bestStrip: document.getElementById('m3BestStrip'),
        bestScoreVal: document.getElementById('m3BestScoreVal'),
        pauseOverlay: document.getElementById('m3PauseOverlay'),
        resumeBtn: document.getElementById('m3ResumeBtn'),
        restartPauseBtn: document.getElementById('m3RestartPauseBtn'),
        hubPauseBtn: document.getElementById('m3HubPauseBtn'),
        gameOverOverlay: document.getElementById('m3GameOverOverlay'),
        goReason: document.getElementById('m3GoReason'),
        goDistance: document.getElementById('m3GoDistance'),
        goScore: document.getElementById('m3GoScore'),
        goCrowds: document.getElementById('m3GoCrowds'),
        goRegion: document.getElementById('m3GoRegion'),
        retryBtn: document.getElementById('m3RetryBtn'),
        hubGoBtn: document.getElementById('m3HubGoBtn'),
        victoryOverlay: document.getElementById('m3VictoryOverlay'),
        vicScore: document.getElementById('m3VicScore'),
        vicCrowds: document.getElementById('m3VicCrowds'),
        vicMics: document.getElementById('m3VicMics'),
        vicRank: document.getElementById('m3VicRank'),
        nextUnlockBanner: document.getElementById('m3NextUnlockBanner'),
        nextUnlockTitle: document.getElementById('m3NextUnlockTitle'),
        hubVictoryBtn: document.getElementById('m3HubVictoryBtn'),
        playAgainBtn: document.getElementById('m3PlayAgainBtn')
      };

      this._onResize = this._onResize.bind(this);
      this._onKeyDown = this._onKeyDown.bind(this);
      this._onTouchStart = this._onTouchStart.bind(this);
      this._onTouchEnd = this._onTouchEnd.bind(this);
      this._loop = this._loop.bind(this);

      this._computeRoadLayout();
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

      const bindTap = (el, fn) => {
        if (!el) return;
        el.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (this.active && this.state.phase === 'playing') fn();
        });
      };
      bindTap(this.ui.btnLeft, () => this._shiftLane(-1));
      bindTap(this.ui.btnRight, () => this._shiftLane(1));
      bindTap(this.ui.btnGreet, () => this._triggerGreet());
      bindTap(this.ui.btnTurbo, () => this._triggerTurbo());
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
      this.canvas.addEventListener('touchstart', this._onTouchStart, { passive: true });
      this.canvas.addEventListener('touchend', this._onTouchEnd, { passive: true });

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
      this.canvas.removeEventListener('touchstart', this._onTouchStart);
      this.canvas.removeEventListener('touchend', this._onTouchEnd);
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
      const best = this.hub.store.getBestScore('turkiye-turu-otobusu');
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
      this._computeRoadLayout();
      if (this.state && this.state.bus) {
        this.state.bus.x = this._laneX(this.state.bus.lane);
        this.state.bus.y = this.road.busY;
      }
    }

    _onResize() {
      if (!this.active) return;
      this._resizeCanvas();
    }

    _computeRoadLayout() {
      const W = this.width;
      const H = this.height;
      const roadW = Math.round(clamp(W * 0.56, 234, 460));
      const roadLeft = Math.round((W - roadW) * 0.5);
      const laneW = roadW / 3;
      const busY = Math.round(clamp(H * 0.74, 300, H - 132));

      this.road = {
        W,
        H,
        roadW,
        roadLeft,
        roadRight: roadLeft + roadW,
        laneW,
        busY
      };
    }

    _laneX(laneIndex) {
      return this.road.roadLeft + this.road.laneW * (laneIndex + 0.5);
    }

    _initState(phase) {
      this._computeRoadLayout();

      this.state = {
        phase, // 'briefing' | 'playing' | 'paused' | 'victory_anim' | 'victory' | 'gameover'
        time: 0,
        roadScroll: 0,
        distance: 0,
        regionIndex: 0,
        speed: 440,
        baseSpeed: 440,
        maxSpeed: 790,
        speedRatio: 0,
        hearts: 3,
        maxHearts: 3,
        fuel: 100,
        turbo: 35,
        turboTimer: 0,
        score: 0,
        combo: 0,
        maxCombo: 0,
        comboTimer: 0,
        crowdsGreeted: 0,
        micsCollected: 0,
        shakeTime: 0,
        shakeDuration: 0.2,
        shakeIntensity: 0,
        damageFlash: 0,
        lastHitReason: '',
        bus: {
          lane: 1, // 0, 1, 2
          x: this._laneX(1),
          y: this.road.busY,
          w: Math.min(58, this.road.laneW * 0.62),
          h: 112,
          tilt: 0,
          invulnTimer: 0,
          greetTimer: 0,
          greetCooldown: 0
        },
        obstacles: [],
        pickups: [],
        crowds: [],
        arches: [],
        spawnCooldown: 0.9,
        crowdCooldown: 2.2,
        fuelCooldown: 5.5,
        finishArchSpawned: false,
        particles: [],
        popups: [],
        rainDrops: this._createRain()
      };

      this._updateHUD();
    }

    _createRain() {
      const list = [];
      for (let i = 0; i < 42; i++) {
        list.push({ x: Math.random(), y: Math.random(), speed: 0.85 + Math.random() * 0.7 });
      }
      return list;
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
      this._showBanner('1 / 7 · İSTANBUL', REGIONS[0].region);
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

      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.repeat) return;

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        this._shiftLane(-1);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        this._shiftLane(1);
      } else if (e.code === 'Space' || e.code === 'KeyF' || e.code === 'KeyE') {
        this._triggerGreet();
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        this._triggerTurbo();
      }
    }

    _onTouchStart(e) {
      if (!this.active || this.state.phase !== 'playing') return;
      if (e.touches && e.touches.length > 0) {
        this.touchStartX = e.touches[0].clientX;
        this.touchStartY = e.touches[0].clientY;
      }
    }

    _onTouchEnd(e) {
      if (!this.active || this.state.phase !== 'playing' || this.touchStartX === null) return;
      const touch = e.changedTouches && e.changedTouches[0];
      if (!touch) return;
      const dx = touch.clientX - this.touchStartX;
      const dy = touch.clientY - this.touchStartY;
      this.touchStartX = null;
      this.touchStartY = null;

      if (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy)) {
        this._shiftLane(dx > 0 ? 1 : -1);
      } else if (dy < -42) {
        this._triggerTurbo();
      }
    }

    _shiftLane(delta) {
      const bus = this.state.bus;
      const next = clamp(bus.lane + delta, 0, 2);
      if (next !== bus.lane) {
        bus.lane = next;
        bus.tilt = delta * 0.22;
        this.audio.playSlide();
      }
    }

    _triggerGreet() {
      const s = this.state;
      const bus = s.bus;
      if (bus.greetCooldown > 0) return;

      bus.greetTimer = 0.55;
      bus.greetCooldown = 0.35;
      this.audio.playSlapSwing();

      // Shower festive red carnations & gold petals from the bus sunroof!
      this._spawnCarnations(bus.x, bus.y - 12, 12);

      // Check if any roadside crowd is within greeting range
      let greetedAny = false;
      for (const cr of s.crowds) {
        if (cr.greeted) continue;
        if (Math.abs(cr.y - bus.y) < 165) {
          cr.greeted = true;
          greetedAny = true;
          s.crowdsGreeted += 1;
          this._incrementCombo();
          const mult = this._comboMult();
          const pts = 110 * mult;
          s.score += pts;
          s.turbo = clamp(s.turbo + 30, 0, 100);
          s.fuel = clamp(s.fuel + 4, 0, 100);

          const word = GREET_WORDS[s.crowdsGreeted % GREET_WORDS.length];
          this._addPopup(cr.x, cr.y - 24, `${word} +${pts}`, '#ffe08a', true);
          this._spawnCarnations(cr.x, cr.y, 16);
          this._spawnRing(cr.x, cr.y, 14, 58, 'rgba(255, 224, 138, 0.9)');
        }
      }

      if (greetedAny) {
        this.audio.playCollect('transcript', s.combo);
      }
    }

    _triggerTurbo() {
      const s = this.state;
      if (s.turboTimer > 0) return;
      if (s.turbo < 50) {
        this._addPopup(s.bus.x, s.bus.y - 68, 'TURBO İÇİN %50 GEREKLİ!', '#b6bfd1', false);
        return;
      }

      const duration = 2.6 + (s.turbo / 100) * 2.2;
      s.turbo = 0;
      s.turboTimer = duration;
      this.audio.playStageUp();
      this._triggerShake(8, 0.25);
      this._addPopup(s.bus.x, s.bus.y - 72, 'ANADOLU TURBOSU! x2 HIZ', '#ffe08a', true);
      this._spawnRing(s.bus.x, s.bus.y, 20, 90, 'rgba(255, 224, 138, 0.92)');
    }

    _incrementCombo() {
      this.state.combo += 1;
      if (this.state.combo > this.state.maxCombo) this.state.maxCombo = this.state.combo;
      this.state.comboTimer = 4.0;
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
        s.roadScroll += 260 * dt;
        return;
      }

      if (s.shakeTime > 0) s.shakeTime = Math.max(0, s.shakeTime - dt);
      if (s.damageFlash > 0) s.damageFlash = Math.max(0, s.damageFlash - dt * 2.5);

      if (s.phase === 'victory_anim') {
        s.roadScroll += 220 * dt;
        this._updateParticles(dt);
        this._updatePopups(dt);
        return;
      }

      // === PLAYING ===
      const progress = clamp(s.distance / TARGET_METERS, 0, 1);
      s.speedRatio = progress;
      const targetSpeed = s.baseSpeed + (s.maxSpeed - s.baseSpeed) * Math.pow(progress, 0.9);
      const turboBoost = s.turboTimer > 0 ? 1.52 : 1.0;
      s.speed = targetSpeed * turboBoost;

      if (s.turboTimer > 0) {
        s.turboTimer = Math.max(0, s.turboTimer - dt);
        if (Math.random() < dt * 36) {
          this._spawnSparkles(s.bus.x + (Math.random() - 0.5) * 30, s.bus.y + 58, 1, '#ffe08a');
        }
      }

      // Advance distance & road scroll
      const metersDelta = (s.speed * dt) / 7.2;
      s.distance += metersDelta;
      s.roadScroll += s.speed * dt;
      s.score += metersDelta * (s.turboTimer > 0 ? 1.5 : 0.6);

      // Fuel drain (gentle & fair, replenished by fuel cans + city pit stops)
      const fuelDrain = (2.6 + progress * 1.45) * (s.turboTimer > 0 ? 0.55 : 1.0);
      s.fuel = clamp(s.fuel - fuelDrain * dt, 0, 100);
      if (s.fuel <= 0) {
        s.lastHitReason = 'Seçim otobüsünün yakıtı tükendi! Yoldaki yeşil mazot bidonlarını topla.';
        this._triggerGameOver();
        return;
      }

      // Check 7 region city transitions
      for (let i = REGIONS.length - 1; i >= 0; i--) {
        if (s.distance >= REGIONS[i].meters && s.regionIndex < i) {
          s.regionIndex = i;
          const reg = REGIONS[i];
          s.fuel = clamp(s.fuel + 14, 0, 100);
          s.score += 180;
          this.audio.playStageUp();
          this._showBanner(`${i + 1} / 7 · ${reg.city}`, reg.region);
          this._addPopup(s.bus.x, s.bus.y - 76, `${reg.shout} +14% YAKIT`, '#4ade80', true);
          // Spawn celebratory highway welcome arch!
          s.arches.push({ y: -80, label: `HOŞ GELDİNİZ · ${reg.city}`, isFinish: false });
          break;
        }
      }

      // Finish line arch approaching 7000m
      if (!s.finishArchSpawned && TARGET_METERS - s.distance <= 130) {
        s.finishArchSpawned = true;
        s.arches.push({ y: -90, label: '81 İL TÜRKİYE TURU TAMAMLANDI!', isFinish: true });
      }
      if (s.distance >= TARGET_METERS) {
        this._triggerVictory();
        return;
      }

      // Dynamic music
      this.audio.updateMusic(dt, 0.25 + progress * 0.72, true);

      // Combo timer
      if (s.combo > 0) {
        s.comboTimer -= dt;
        if (s.comboTimer <= 0) s.combo = 0;
      }

      // Smooth bus lane interpolation & timers
      const bus = s.bus;
      const targetX = this._laneX(bus.lane);
      bus.x += (targetX - bus.x) * Math.min(1, dt * 15);
      bus.tilt *= Math.pow(0.04, dt);
      if (bus.invulnTimer > 0) bus.invulnTimer = Math.max(0, bus.invulnTimer - dt);
      if (bus.greetTimer > 0) bus.greetTimer = Math.max(0, bus.greetTimer - dt);
      if (bus.greetCooldown > 0) bus.greetCooldown = Math.max(0, bus.greetCooldown - dt);

      // Spawning waves (halt obstacles in final 220m runway!)
      if (TARGET_METERS - s.distance > 220) {
        s.spawnCooldown -= dt;
        s.crowdCooldown -= dt;
        s.fuelCooldown -= dt;

        if (s.spawnCooldown <= 0) {
          this._spawnHighwayWave(progress);
        }
        if (s.crowdCooldown <= 0) {
          this._spawnRoadsideCrowd();
          s.crowdCooldown = Math.max(2.1, 3.6 - progress * 1.1) + Math.random() * 0.8;
        }
      }

      // Update arches
      for (let i = s.arches.length - 1; i >= 0; i--) {
        s.arches[i].y += s.speed * dt;
        if (s.arches[i].y > this.height + 120) s.arches.splice(i, 1);
      }

      // Update crowds
      for (let i = s.crowds.length - 1; i >= 0; i--) {
        const cr = s.crowds[i];
        cr.y += s.speed * dt;
        if (cr.y > this.height + 120) s.crowds.splice(i, 1);
      }

      // Update obstacles & check collisions
      this._updateObstacles(dt);

      // Update pickups
      this._updatePickups(dt);

      // Weather rain drops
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
    }

    _spawnHighwayWave(progress) {
      const s = this.state;
      // Always guarantee at least 1 completely open lane!
      const lanes = [0, 1, 2];
      // Shuffle lanes
      for (let i = lanes.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [lanes[i], lanes[j]] = [lanes[j], lanes[i]];
      }

      const blockCount = progress > 0.25 && Math.random() < (0.35 + progress * 0.42) ? 2 : 1;
      const blockedLanes = lanes.slice(0, blockCount);
      const openLane = lanes[blockCount];

      for (const lane of blockedLanes) {
        const roll = Math.random();
        let kind = 'barricade';
        let h = 44;
        let relSpeed = 0;
        if (roll < 0.36) {
          kind = 'convoy';
          h = 92;
          relSpeed = -150; // moves forward slower than bus
        } else if (roll < 0.68) {
          kind = 'roadwork';
          h = 52;
        }
        s.obstacles.push({
          kind,
          lane,
          x: this._laneX(lane),
          y: -90 - Math.random() * 25,
          w: Math.min(54, this.road.laneW * 0.64),
          h,
          relSpeed,
          blasted: false,
          vx: 0,
          vy: 0,
          rot: 0,
          spin: 0
        });
      }

      // Place Fuel Can or Rally Microphone in the safe open lane!
      const needFuel = s.fuel < 55 || s.fuelCooldown <= 0;
      if (needFuel) {
        s.pickups.push({
          kind: 'fuel',
          lane: openLane,
          x: this._laneX(openLane),
          y: -115,
          r: 22,
          collected: false,
          phase: Math.random() * 6
        });
        s.fuelCooldown = s.fuel < 45 ? 3.8 : 6.2;
      } else if (Math.random() < 0.72) {
        s.pickups.push({
          kind: 'mic',
          lane: openLane,
          x: this._laneX(openLane),
          y: -110,
          r: 20,
          collected: false,
          phase: Math.random() * 6
        });
      }

      // Fair escalating wave cadence
      const gapSec = Math.max(0.68, 1.38 - progress * 0.58) + (Math.random() - 0.35) * 0.24;
      s.spawnCooldown = gapSec;
    }

    _spawnRoadsideCrowd() {
      const side = Math.random() < 0.5 ? 'left' : 'right';
      const x = side === 'left'
        ? Math.max(36, this.road.roadLeft - 46)
        : Math.min(this.width - 36, this.road.roadRight + 46);
      this.state.crowds.push({
        side,
        x,
        y: -70,
        greeted: false,
        phase: Math.random() * 6
      });
    }

    _updateObstacles(dt) {
      const s = this.state;
      const bus = s.bus;
      const bx1 = bus.x - bus.w * 0.42;
      const bx2 = bus.x + bus.w * 0.42;
      const by1 = bus.y - bus.h * 0.42;
      const by2 = bus.y + bus.h * 0.42;

      for (let i = s.obstacles.length - 1; i >= 0; i--) {
        const obs = s.obstacles[i];
        if (obs.blasted) {
          obs.x += obs.vx * dt;
          obs.y += obs.vy * dt;
          obs.rot += obs.spin * dt;
          if (obs.y > this.height + 160 || obs.y < -220 || obs.x < -160 || obs.x > this.width + 160) {
            s.obstacles.splice(i, 1);
          }
          continue;
        }

        obs.y += (s.speed + obs.relSpeed) * dt;
        if (obs.y > this.height + 130) {
          s.obstacles.splice(i, 1);
          continue;
        }

        const ox1 = obs.x - obs.w * 0.44;
        const ox2 = obs.x + obs.w * 0.44;
        const oy1 = obs.y - obs.h * 0.44;
        const oy2 = obs.y + obs.h * 0.44;

        if (bx1 < ox2 && bx2 > ox1 && by1 < oy2 && by2 > oy1) {
          if (s.turboTimer > 0) {
            // Turbo blasts obstacles right off the road!
            obs.blasted = true;
            obs.vx = (obs.x < bus.x ? -1 : 1) * (340 + Math.random() * 140);
            obs.vy = -260;
            obs.spin = 11;
            s.score += 65;
            this.audio.playSlapHit(s.combo);
            this._triggerShake(7, 0.16);
            this._spawnSparkles(obs.x, obs.y, 10, '#ffe08a');
            this._addPopup(obs.x, obs.y - 20, 'TURBO GEÇİŞ! +65', '#ffe08a', false);
          } else if (bus.invulnTimer <= 0) {
            this._onBusHit(obs);
          }
        }
      }
    }

    _onBusHit(obs) {
      const s = this.state;
      const bus = s.bus;
      s.hearts -= 1;
      s.combo = 0;
      bus.invulnTimer = 1.5;
      s.damageFlash = 1.0;
      this._triggerShake(13, 0.34);
      this.audio.playHit();
      this._spawnSparkles(bus.x, bus.y - 24, 12, '#ff6b6b');

      obs.blasted = true;
      obs.vx = (obs.x <= bus.x ? -1 : 1) * 240;
      obs.vy = -120;
      obs.spin = 7;

      const reasons = {
        barricade: 'Yol barikatına çarptın! Şeritleri zamanında değiştir.',
        roadwork: 'Yol çalışması bariyerine takıldın!',
        convoy: 'Yavaş konvoy aracına çarptın!'
      };
      s.lastHitReason = reasons[obs.kind] || 'Yoldaki engele çarptın!';
      this._addPopup(bus.x, bus.y - 68, 'OTOBÜS HASAR ALDI!', '#ff5c5f', true);
      this._updateHUD();

      if (s.hearts <= 0) {
        this._triggerGameOver();
      }
    }

    _updatePickups(dt) {
      const s = this.state;
      const bus = s.bus;

      for (let i = s.pickups.length - 1; i >= 0; i--) {
        const pk = s.pickups[i];
        pk.y += s.speed * dt;

        if (pk.y > this.height + 90 || pk.collected) {
          s.pickups.splice(i, 1);
          continue;
        }

        const dist = Math.hypot(bus.x - pk.x, bus.y - pk.y);
        if (dist < pk.r + 44) {
          pk.collected = true;
          this._incrementCombo();
          const mult = this._comboMult();
          if (pk.kind === 'fuel') {
            s.fuel = clamp(s.fuel + 24, 0, 100);
            const pts = 45 * mult;
            s.score += pts;
            this.audio.playCollect('midterm', s.combo);
            this._addPopup(pk.x, pk.y - 16, `+24% YAKIT · +${pts}`, '#4ade80', false);
            this._spawnSparkles(pk.x, pk.y, 10, '#4ade80');
          } else {
            s.micsCollected += 1;
            s.turbo = clamp(s.turbo + 22, 0, 100);
            const pts = 70 * mult;
            s.score += pts;
            this.audio.playCollect('exam', s.combo);
            this._addPopup(pk.x, pk.y - 16, `MİTİNG +${pts}`, '#ffe08a', false);
            this._spawnSparkles(pk.x, pk.y, 9, '#ffe08a');
          }
        }
      }
    }

    _triggerGameOver() {
      const s = this.state;
      s.phase = 'gameover';
      this.audio.playGameOver();
      if (this.hub) {
        this.hub.store.recordScore('turkiye-turu-otobusu', s.score);
      }

      this.ui.goReason.textContent = s.lastHitReason || 'Yol engelleri konvoyu durdurdu, tekrar dene!';
      this.ui.goDistance.textContent = `${Math.floor(s.distance)} / ${TARGET_METERS} m`;
      this.ui.goScore.textContent = Math.floor(s.score).toLocaleString('tr-TR');
      this.ui.goCrowds.textContent = s.crowdsGreeted;
      this.ui.goRegion.textContent = REGIONS[s.regionIndex].city;

      const stamp = document.getElementById('m3FailStamp');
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
      s.distance = TARGET_METERS;
      s.score += 750;
      s.obstacles = [];
      this._updateHUD();
      this.audio.playVictory();

      let unlockResult = null;
      if (this.hub) {
        unlockResult = this.hub.store.completeMission('turkiye-turu-otobusu', s.score);
      }

      this._addPopup(this.width * 0.5, this.road.busY - 88, '81 İL TURU TAMAMLANDI! +750', '#ffe08a', true);
      this._spawnConfetti(this.width * 0.5, this.height * 0.42, 90);

      let rank = 'Anadolu Yolcusu';
      if (s.crowdsGreeted >= 12 && s.hearts === 3) rank = 'Meydanların Efsanesi';
      else if (s.crowdsGreeted >= 7) rank = 'Halkın Konvoyu';

      this.ui.vicScore.textContent = Math.floor(s.score).toLocaleString('tr-TR');
      this.ui.vicCrowds.textContent = s.crowdsGreeted;
      this.ui.vicMics.textContent = s.micsCollected;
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
        const stamp = document.getElementById('m3ApprovedStamp');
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
      const sealEls = this.ui.hearts.children;
      for (let i = 0; i < sealEls.length; i++) {
        sealEls[i].classList.toggle('active', i < s.hearts);
        sealEls[i].classList.toggle('lost', i >= s.hearts);
      }

      this.ui.fuelBar.style.width = `${s.fuel}%`;
      this.ui.fuelVal.textContent = `${Math.round(s.fuel)}%`;
      this.ui.fuelBar.classList.toggle('low', s.fuel < 28);

      const turboDisplay = s.turboTimer > 0 ? 100 : s.turbo;
      this.ui.turboBar.style.width = `${turboDisplay}%`;
      this.ui.turboVal.textContent = s.turboTimer > 0 ? 'AKTİF!' : `${Math.round(s.turbo)}%`;

      const pct = clamp((s.distance / TARGET_METERS) * 100, 0, 100);
      const reg = REGIONS[s.regionIndex];
      this.ui.regionLabel.textContent = `${s.regionIndex + 1}/7 · ${reg.city}`;
      this.ui.distanceLabel.textContent = `${Math.floor(s.distance)} / ${TARGET_METERS} m`;
      this.ui.progressFill.style.width = `${pct}%`;
      this.ui.busMarker.style.left = `${pct}%`;

      this.ui.scoreVal.textContent = Math.floor(s.score).toLocaleString('tr-TR');

      const mult = this._comboMult();
      if (mult > 1) {
        this.ui.comboBadge.classList.remove('hidden');
        this.ui.comboBadge.textContent = `x${mult} (${s.combo})`;
      } else {
        this.ui.comboBadge.classList.add('hidden');
      }

      // Highlight Greet button when crowd is nearby & Turbo button when ready!
      const crowdNear = s.crowds.some((c) => !c.greeted && Math.abs(c.y - s.bus.y) < 185);
      if (this.ui.btnGreet) this.ui.btnGreet.classList.toggle('btn-pulse', crowdNear);
      if (this.ui.btnTurbo) this.ui.btnTurbo.classList.toggle('btn-pulse', s.turbo >= 50 && s.turboTimer <= 0);
    }

    // ==================== RENDERING ====================
    _render() {
      const ctx = this.ctx;
      const s = this.state;
      const W = this.width;
      const H = this.height;
      const reg = REGIONS[s.regionIndex];

      ctx.save();
      if (s.shakeTime > 0) {
        const mag = s.shakeIntensity * (s.shakeTime / s.shakeDuration);
        ctx.translate((Math.random() * 2 - 1) * mag, (Math.random() * 2 - 1) * mag * 0.7);
      }

      this._drawHighwayBackground(ctx, W, H, s.roadScroll, reg, s.turboTimer > 0);
      this._drawRoadsideCrowds(ctx, s.crowds, s.bus.y, s.time);
      this._drawPickups(ctx, s.pickups, s.time);
      this._drawObstacles(ctx, s.obstacles, s.time);
      this._drawCampaignBus(ctx, s.bus, s.time, s.turboTimer > 0);
      this._drawArches(ctx, s.arches);
      this._drawWeather(ctx, W, H, reg, s.rainDrops, s.turboTimer > 0, s.time);
      this._drawParticles(ctx, s.particles);
      this._drawPopups(ctx, s.popups);

      if (s.damageFlash > 0) {
        ctx.fillStyle = `rgba(217, 42, 46, ${s.damageFlash * 0.35})`;
        ctx.fillRect(-20, -20, W + 40, H + 40);
      }

      ctx.restore();
    }

    _drawHighwayBackground(ctx, W, H, scroll, reg, isTurbo) {
      const r = this.road;

      // Left & right regional terrain
      ctx.fillStyle = reg.grassLeft;
      ctx.fillRect(0, 0, r.roadLeft, H);
      ctx.fillStyle = reg.grassRight;
      ctx.fillRect(r.roadRight, 0, W - r.roadRight, H);

      // Subtle scrolling landscape bands & trees on sides
      const treeSpan = 128;
      const off = scroll % treeSpan;
      for (let y = -treeSpan + off; y < H + treeSpan; y += treeSpan) {
        // Left roadside trees
        const lx = r.roadLeft - 38 - ((Math.floor((y - off) / treeSpan) * 19) % 34);
        if (lx > 10) {
          ctx.fillStyle = 'rgba(0,0,0,0.22)';
          ctx.beginPath();
          ctx.ellipse(lx + 4, y + 6, 18, 12, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = reg.treeColor;
          ctx.beginPath();
          ctx.arc(lx, y, 18, 0, Math.PI * 2);
          ctx.fill();
        }
        // Right roadside trees (or Aegean coastal shimmer in İzmir!)
        const rx = r.roadRight + 38 + ((Math.floor((y - off) / treeSpan) * 23) % 34);
        if (rx < W - 10) {
          if (reg.city === 'İZMİR') {
            ctx.fillStyle = 'rgba(255, 240, 200, 0.14)';
            ctx.fillRect(rx - 10, y, 42, 4);
          } else {
            ctx.fillStyle = 'rgba(0,0,0,0.22)';
            ctx.beginPath();
            ctx.ellipse(rx + 4, y + 6, 18, 12, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = reg.treeColor;
            ctx.beginPath();
            ctx.arc(rx, y, 18, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Highway shoulders & metallic guardrails
      ctx.fillStyle = reg.shoulder;
      ctx.fillRect(r.roadLeft - 14, 0, 14, H);
      ctx.fillRect(r.roadRight, 0, 14, H);

      // Asphalt body
      const roadGrad = ctx.createLinearGradient(r.roadLeft, 0, r.roadRight, 0);
      roadGrad.addColorStop(0, '#222734');
      roadGrad.addColorStop(0.5, reg.roadTint);
      roadGrad.addColorStop(1, '#222734');
      ctx.fillStyle = roadGrad;
      ctx.fillRect(r.roadLeft, 0, r.roadW, H);

      // Edge golden/white continuous highway lines
      ctx.fillStyle = isTurbo ? 'rgba(255, 224, 138, 0.85)' : 'rgba(245, 242, 232, 0.72)';
      ctx.fillRect(r.roadLeft + 6, 0, 4, H);
      ctx.fillRect(r.roadRight - 10, 0, 4, H);

      // Dashed scrolling lane dividers (2 dividers for 3 lanes)
      const dashSpan = 74;
      const dashOff = scroll % dashSpan;
      ctx.fillStyle = isTurbo ? 'rgba(255, 224, 138, 0.8)' : 'rgba(255, 255, 255, 0.45)';
      for (let lane = 1; lane <= 2; lane++) {
        const lx = r.roadLeft + r.laneW * lane - 2;
        for (let y = -dashSpan + dashOff; y < H + dashSpan; y += dashSpan) {
          ctx.fillRect(lx, y, 4, 34);
        }
      }
    }

    _drawRoadsideCrowds(ctx, crowds, busY, time) {
      for (const cr of crowds) {
        ctx.save();
        ctx.translate(cr.x, cr.y);

        const near = !cr.greeted && Math.abs(cr.y - busY) < 185;
        if (near) {
          const pulse = 0.65 + Math.sin(time * 14) * 0.35;
          ctx.strokeStyle = `rgba(255, 224, 138, ${pulse})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, 36 + pulse * 6, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Cluster of cheering citizens with flags
        const offsets = [[-12, -10], [8, -14], [-8, 10], [10, 8], [0, -2]];
        offsets.forEach(([ox, oy], idx) => {
          const jump = (cr.greeted ? Math.abs(Math.sin(time * 14 + idx)) * -7 : Math.sin(time * 6 + idx) * -2);
          ctx.fillStyle = idx % 2 === 0 ? '#1e3a5f' : '#b91c1c';
          ctx.beginPath();
          ctx.arc(ox, oy + jump, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#f3cba9';
          ctx.beginPath();
          ctx.arc(ox, oy - 6 + jump, 4.5, 0, Math.PI * 2);
          ctx.fill();
        });

        // Label cue
        ctx.font = '800 10px Inter, sans-serif';
        ctx.textAlign = 'center';
        if (cr.greeted) {
          ctx.fillStyle = '#6ee7b7';
          ctx.fillText('✓ SELAMLANDI!', 0, -30);
        } else if (near) {
          ctx.fillStyle = '#ffe08a';
          ctx.fillText('🌹 SELAMLA! (SPACE)', 0, -34);
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.75)';
          ctx.fillText('HALK DURAĞI', 0, -28);
        }

        ctx.restore();
      }
    }

    _drawPickups(ctx, pickups, time) {
      for (const pk of pickups) {
        if (pk.collected) continue;
        ctx.save();
        const bob = Math.sin(time * 6 + pk.phase) * 3;
        ctx.translate(pk.x, pk.y + bob);

        const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
        if (pk.kind === 'fuel') {
          glow.addColorStop(0, 'rgba(74, 222, 128, 0.7)');
          glow.addColorStop(1, 'rgba(74, 222, 128, 0)');
        } else {
          glow.addColorStop(0, 'rgba(255, 224, 138, 0.72)');
          glow.addColorStop(1, 'rgba(255, 224, 138, 0)');
        }
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 34, 0, Math.PI * 2);
        ctx.fill();

        if (pk.kind === 'fuel') {
          ctx.fillStyle = '#16a34a';
          ctx.strokeStyle = '#dcfce7';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-14, -17, 28, 34, 5);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = '800 10px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('⛽', 0, 4);
        } else {
          ctx.fillStyle = '#e7be62';
          ctx.strokeStyle = '#fff8db';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 17, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#171207';
          ctx.font = '800 14px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🎤', 0, 5);
        }
        ctx.restore();
      }
    }

    _drawObstacles(ctx, obstacles, time) {
      for (const obs of obstacles) {
        ctx.save();
        ctx.translate(obs.x, obs.y);
        ctx.rotate(obs.rot);

        // Shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
        ctx.beginPath();
        ctx.ellipse(3, 6, obs.w * 0.52, obs.h * 0.44, 0, 0, Math.PI * 2);
        ctx.fill();

        const hw = obs.w * 0.5;
        const hh = obs.h * 0.5;

        if (obs.kind === 'convoy') {
          // Dark slow convoy van/truck
          ctx.fillStyle = '#2d3342';
          ctx.strokeStyle = '#525b70';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-hw, -hh, obs.w, obs.h, 8);
          ctx.fill();
          ctx.stroke();
          // Windshield & rear red taillights
          ctx.fillStyle = '#121826';
          ctx.fillRect(-hw + 6, -hh + 12, obs.w - 12, 16);
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(-hw + 4, hh - 7, 10, 5);
          ctx.fillRect(hw - 14, hh - 7, 10, 5);
          ctx.fillStyle = '#cbd5e1';
          ctx.font = '800 8px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('KONVOY', 0, 8);
        } else if (obs.kind === 'roadwork') {
          // Construction barrier with blinking amber beacon
          ctx.fillStyle = '#f59e0b';
          ctx.strokeStyle = '#1f2430';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-hw, -hh + 8, obs.w, obs.h - 16, 5);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#181c26';
          ctx.font = '800 8.5px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('ÇALIŞMA', 0, 3);
          const blink = Math.sin(time * 16) > 0;
          ctx.fillStyle = blink ? '#fef08a' : '#b45309';
          ctx.beginPath();
          ctx.arc(-hw + 8, -hh + 6, 5, 0, Math.PI * 2);
          ctx.arc(hw - 8, -hh + 6, 5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Red-white road barricade
          ctx.fillStyle = '#d93232';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.roundRect(-hw, -hh + 6, obs.w, obs.h - 12, 5);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = '800 9px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('BARİKAT', 0, 3);
        }

        ctx.restore();
      }
    }

    _drawCampaignBus(ctx, bus, time, isTurbo) {
      ctx.save();
      ctx.translate(bus.x, bus.y);
      ctx.rotate(bus.tilt);

      if (bus.invulnTimer > 0 && Math.floor(time * 22) % 2 === 0) {
        ctx.globalAlpha = 0.48;
      }

      const hw = bus.w * 0.5;
      const hh = bus.h * 0.5;

      // Headlight cones illuminating the road ahead
      const beam = ctx.createLinearGradient(0, -hh, 0, -hh - 135);
      beam.addColorStop(0, isTurbo ? 'rgba(255, 232, 150, 0.42)' : 'rgba(255, 244, 210, 0.25)');
      beam.addColorStop(1, 'rgba(255, 244, 210, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(-hw + 4, -hh);
      ctx.lineTo(hw - 4, -hh);
      ctx.lineTo(hw + 32, -hh - 135);
      ctx.lineTo(-hw - 32, -hh - 135);
      ctx.closePath();
      ctx.fill();

      // Turbo golden aura & exhaust flame
      if (isTurbo) {
        const flameH = 26 + Math.sin(time * 40) * 10;
        const flGrad = ctx.createLinearGradient(0, hh, 0, hh + flameH);
        flGrad.addColorStop(0, '#ffffff');
        flGrad.addColorStop(0.4, '#ffe08a');
        flGrad.addColorStop(1, 'rgba(217, 134, 30, 0)');
        ctx.fillStyle = flGrad;
        ctx.beginPath();
        ctx.moveTo(-14, hh);
        ctx.lineTo(14, hh);
        ctx.lineTo(0, hh + flameH);
        ctx.closePath();
        ctx.fill();
      }

      // Ground shadow
      ctx.fillStyle = 'rgba(8, 10, 18, 0.48)';
      ctx.beginPath();
      ctx.roundRect(-hw + 4, -hh + 6, bus.w, bus.h, 12);
      ctx.fill();

      // Main luxury navy-and-gold campaign bus body
      const bodyGrad = ctx.createLinearGradient(-hw, 0, hw, 0);
      bodyGrad.addColorStop(0, '#162542');
      bodyGrad.addColorStop(0.5, '#243c6b');
      bodyGrad.addColorStop(1, '#162542');
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = isTurbo ? '#ffe08a' : '#e7be62';
      ctx.lineWidth = isTurbo ? 2.8 : 2;
      ctx.beginPath();
      ctx.roundRect(-hw, -hh, bus.w, bus.h, 11);
      ctx.fill();
      ctx.stroke();

      // Campaign red & gold side stripes
      ctx.fillStyle = '#d9383a';
      ctx.fillRect(-hw + 2, -hh + 22, 4, bus.h - 36);
      ctx.fillRect(hw - 6, -hh + 22, 4, bus.h - 36);

      // Panoramic front windshield
      ctx.fillStyle = '#0e172a';
      ctx.beginPath();
      ctx.roundRect(-hw + 6, -hh + 5, bus.w - 12, 16, [6, 6, 2, 2]);
      ctx.fill();
      ctx.fillStyle = 'rgba(180, 220, 255, 0.28)';
      ctx.fillRect(-hw + 9, -hh + 7, bus.w - 24, 4);

      // Roof lettering
      ctx.fillStyle = '#ffe08a';
      ctx.font = '800 8px "Cinzel", Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TÜRKİYE TURU', 0, hh - 14);

      // Open sunroof rally platform with Ekrem waving!
      ctx.fillStyle = '#111829';
      ctx.strokeStyle = 'rgba(231, 190, 98, 0.65)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-16, -16, 32, 30, 6);
      ctx.fill();
      ctx.stroke();

      // Ekrem figure on top platform (shirt + head + waving arms when greeting!)
      const wave = bus.greetTimer > 0 ? Math.sin(time * 26) * 8 : Math.sin(time * 6) * 2;
      ctx.fillStyle = '#f3f5f9';
      ctx.beginPath();
      ctx.ellipse(0, 2, 11, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      // Waving arms
      ctx.strokeStyle = '#f3cba9';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-10, 1);
      ctx.lineTo(-17 - (bus.greetTimer > 0 ? 5 : 0), -5 + wave);
      ctx.moveTo(10, 1);
      ctx.lineTo(17 + (bus.greetTimer > 0 ? 5 : 0), -5 - wave);
      ctx.stroke();
      // Head
      ctx.fillStyle = '#ecc09c';
      ctx.beginPath();
      ctx.arc(0, -3, 6.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2b2d38';
      ctx.beginPath();
      ctx.arc(0, -5, 6.8, Math.PI, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    _drawArches(ctx, arches) {
      const r = this.road;
      for (const arch of arches) {
        ctx.save();
        ctx.fillStyle = arch.isFinish ? '#d49d32' : '#18243d';
        ctx.strokeStyle = '#ffe08a';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(r.roadLeft - 18, arch.y - 18, r.roadW + 36, 36, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = arch.isFinish ? '#171207' : '#ffe08a';
        ctx.font = '800 12px "Cinzel", Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(arch.label, r.roadLeft + r.roadW * 0.5, arch.y);
        ctx.restore();
      }
    }

    _drawWeather(ctx, W, H, reg, rainDrops, isTurbo, time) {
      if (reg.weather === 'rain') {
        ctx.save();
        ctx.strokeStyle = 'rgba(200, 224, 255, 0.28)';
        ctx.lineWidth = 1.3;
        for (const r of rainDrops) {
          const rx = r.x * W;
          const ry = r.y * H;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 5, ry + 18);
          ctx.stroke();
        }
        ctx.restore();
      } else if (reg.weather === 'sunset') {
        const wash = ctx.createLinearGradient(0, 0, 0, H);
        wash.addColorStop(0, 'rgba(230, 96, 56, 0.14)');
        wash.addColorStop(1, 'rgba(40, 18, 46, 0.12)');
        ctx.fillStyle = wash;
        ctx.fillRect(0, 0, W, H);
      } else if (reg.weather === 'mist') {
        const mist = ctx.createLinearGradient(0, 0, 0, H * 0.55);
        mist.addColorStop(0, 'rgba(215, 230, 245, 0.22)');
        mist.addColorStop(1, 'rgba(215, 230, 245, 0)');
        ctx.fillStyle = mist;
        ctx.fillRect(0, 0, W, H * 0.55);
      }

      // Vertical turbo speed lines!
      if (isTurbo) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 232, 155, 0.25)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 12; i++) {
          const x = ((i * 113 + Math.floor(time * 90)) % W);
          const y = ((time * 1600 + i * 190) % (H + 160)) - 80;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + 65);
          ctx.stroke();
        }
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
          vy: Math.sin(a) * spd,
          size: 2.5 + Math.random() * 3,
          color,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6
        });
      }
    }

    _spawnCarnations(x, y, count) {
      const colors = ['#e11d48', '#f43f5e', '#ffe08a', '#ffffff'];
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 210;
        this.state.particles.push({
          type: 'petal',
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 40,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 14,
          size: 6 + Math.random() * 5,
          color: colors[i % colors.length],
          life: 0.65 + Math.random() * 0.4,
          maxLife: 1.05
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
        const a = -Math.PI * 0.1 - Math.random() * Math.PI * 0.8;
        const spd = 160 + Math.random() * 420;
        this.state.particles.push({
          type: 'petal',
          x: x + (Math.random() - 0.5) * 140,
          y: y + (Math.random() - 0.5) * 60,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 110,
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
        if (pt.type === 'petal') {
          pt.vy += 320 * dt;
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
        } else if (pt.type === 'petal') {
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot);
          ctx.fillStyle = pt.color;
          ctx.fillRect(-pt.size * 0.5, -pt.size * 0.3, pt.size, pt.size * 0.6);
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

  window.TurkeyBusTourGame = TurkeyBusTourGame;
})();
