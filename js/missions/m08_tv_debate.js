(function () {
  const TOPICS = {
    ekonomi: {
      id: 'ekonomi',
      key: '1',
      icon: '💰',
      label: 'EKONOMİ',
      color: '#ffe08a',
      questions: ['ENFLASYON & GEÇİM?', 'BÜTÇE ŞEFFAFLIĞI?', 'KENT LOKANTALARI?', 'ÜRETİM PLANI?'],
      rebuttals: ['ŞEFFAF BÜTÇE!', 'ÜRETEN EKONOMİ!', 'HALKÇI PROJE!']
    },
    egitim: {
      id: 'egitim',
      key: '2',
      icon: '🎓',
      label: 'EĞİTİM',
      color: '#4ade80',
      questions: ['GENÇLERE BURS?', 'YURT SORUNU?', 'OKULLARDA ÖĞÜN?', 'BİLİM & ÜNİVERSİTE?'],
      rebuttals: ['YURT & BURS HAZIR!', 'EŞİT EĞİTİM!', 'GENÇLİĞE YATIRIM!']
    },
    adalet: {
      id: 'adalet',
      key: '3',
      icon: '⚖️',
      label: 'ADALET',
      color: '#60a5fa',
      questions: ['HUKUK GÜVENİ?', 'LİYAKAT SİSTEMİ?', 'BASIN ÖZGÜRLÜĞÜ?', 'KURUMSAL DENETİM?'],
      rebuttals: ['LİYAKAT & ADALET!', 'BAĞIMSIZ HUKUK!', 'HERKESE EŞİT HUKUK!']
    },
    altyapi: {
      id: 'altyapi',
      key: '4',
      icon: '🚇',
      label: 'ALTYAPI',
      color: '#f43f5e',
      questions: ['DEPREM HAZIRLIĞI?', 'YENİ METRO HATLARI?', 'YEŞİL ULAŞIM?', 'DİRENÇLİ KENTLER?'],
      rebuttals: ['10 METRO HATTI!', 'DEPREM SEFERBERLİĞİ!', 'YEŞİL DÖNÜŞÜM!']
    },
    block: {
      id: 'block',
      key: 'SPACE',
      icon: '🛡️',
      label: 'BLOK',
      color: '#ff5c5f',
      questions: ['SÖZ KESME ATAĞI!', 'YANILTICI KJ ALT BANT!', 'PROVOKATİF MANŞET!'],
      rebuttals: ['SAKİN & NET KARŞILIK!', 'SÖZ HAKKI BİZDE!', 'GERÇEKLER ORTADA!']
    }
  };

  // 22-round dynamic national live broadcast schedule across 3 escalating rounds
  const DEBATE_SCHEDULE = [
    // Round 1: Opening Policy Questions
    { round: 1, type: 'ekonomi', speed: 225 },
    { round: 1, type: 'egitim', speed: 235 },
    { round: 1, type: 'adalet', speed: 245 },
    { round: 1, type: 'altyapi', speed: 255 },
    { round: 1, type: 'ekonomi', speed: 265 },
    { round: 1, type: 'block', speed: 270 },
    { round: 1, type: 'egitim', speed: 275 },
    // Round 2: Crossfire & Interruptions
    { round: 2, type: 'adalet', speed: 295 },
    { round: 2, type: 'block', speed: 305 },
    { round: 2, type: 'altyapi', speed: 310 },
    { round: 2, type: 'ekonomi', speed: 320 },
    { round: 2, type: 'block', speed: 325 },
    { round: 2, type: 'egitim', speed: 330 },
    { round: 2, type: 'adalet', speed: 340 },
    { round: 2, type: 'altyapi', speed: 345 },
    // Round 3: Prime-Time Climax!
    { round: 3, type: 'block', speed: 365 },
    { round: 3, type: 'ekonomi', speed: 375 },
    { round: 3, type: 'egitim', speed: 380 },
    { round: 3, type: 'block', speed: 390 },
    { round: 3, type: 'adalet', speed: 395 },
    { round: 3, type: 'altyapi', speed: 405 },
    { round: 3, type: 'block', speed: 415 }
  ];

  const ROUND_BANNERS = {
    1: { eyebrow: '1. TUR · CANLI YAYIN BAŞLADI', title: 'ULUSAL STÜDYO · PROJE SORULARI' },
    2: { eyebrow: '2. TUR · ÇAPRAZ ATEŞ', title: 'SÖZ KESMELERE DİKKAT · [SPACE] İLE BLOKLA!' },
    3: { eyebrow: '3. TUR · FİNAL BÖLÜMÜ', title: 'MİLYONLAR EKRAN BAŞINDA · ZİRVE ANLARI!' }
  };

  const TICKER_TEXT =
    '● CANLI YAYIN: BÜYÜK SEÇİM MÜNAZARASI MİLYONLARCA İZLEYİCİYLE BULUŞUYOR   ★   ' +
    'KAMUOYU GÜVEN İBRESİ ANLIK ÖLÇÜLÜYOR   ★   ' +
    'EKONOMİ, EĞİTİM, ADALET VE ALTYAPI PROJELERİ MASADA   ★   ' +
    'SÖZ KESME VE YANILTICI KJ HAMLELERİNE KARŞI [SPACE] İLE SAKİN & NET KARŞILIK VER   ★   ';

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  class TvDebateGame {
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
        hud: document.getElementById('m8Hud'),
        trustBar: document.getElementById('m8TrustBar'),
        trustVal: document.getElementById('m8TrustVal'),
        roundLabel: document.getElementById('m8RoundLabel'),
        qLabel: document.getElementById('m8QLabel'),
        progressFill: document.getElementById('m8ProgressFill'),
        scoreVal: document.getElementById('m8ScoreVal'),
        comboBadge: document.getElementById('m8ComboBadge'),
        muteBtn: document.getElementById('m8MuteBtn'),
        pauseBtn: document.getElementById('m8PauseBtn'),
        controlsBar: document.getElementById('m8ControlsBar'),
        btn0: document.getElementById('m8Btn0'),
        btn1: document.getElementById('m8Btn1'),
        btn2: document.getElementById('m8Btn2'),
        btn3: document.getElementById('m8Btn3'),
        btnBlock: document.getElementById('m8BtnBlock'),
        banner: document.getElementById('stageBanner'),
        bannerEyebrow: document.getElementById('bannerEyebrow'),
        bannerTitle: document.getElementById('bannerTitle'),
        startOverlay: document.getElementById('m8StartOverlay'),
        backToHubBtn: document.getElementById('m8BackToHubBtn'),
        startBtn: document.getElementById('m8StartBtn'),
        bestStrip: document.getElementById('m8BestStrip'),
        bestScoreVal: document.getElementById('m8BestScoreVal'),
        pauseOverlay: document.getElementById('m8PauseOverlay'),
        resumeBtn: document.getElementById('m8ResumeBtn'),
        restartPauseBtn: document.getElementById('m8RestartPauseBtn'),
        hubPauseBtn: document.getElementById('m8HubPauseBtn'),
        gameOverOverlay: document.getElementById('m8GameOverOverlay'),
        goReason: document.getElementById('m8GoReason'),
        goTrust: document.getElementById('m8GoTrust'),
        goScore: document.getElementById('m8GoScore'),
        goCrits: document.getElementById('m8GoCrits'),
        goBlocks: document.getElementById('m8GoBlocks'),
        retryBtn: document.getElementById('m8RetryBtn'),
        hubGoBtn: document.getElementById('m8HubGoBtn'),
        victoryOverlay: document.getElementById('m8VictoryOverlay'),
        vicScore: document.getElementById('m8VicScore'),
        vicTrust: document.getElementById('m8VicTrust'),
        vicCrits: document.getElementById('m8VicCrits'),
        vicRank: document.getElementById('m8VicRank'),
        nextUnlockBanner: document.getElementById('m8NextUnlockBanner'),
        nextUnlockTitle: document.getElementById('m8NextUnlockTitle'),
        hubVictoryBtn: document.getElementById('m8HubVictoryBtn'),
        playAgainBtn: document.getElementById('m8PlayAgainBtn')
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

      const bindTap = (el, topicId) => {
        if (!el) return;
        el.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (this.active && this.state.phase === 'playing') {
            this._respond(topicId);
          }
        });
      };
      bindTap(this.ui.btn0, 'ekonomi');
      bindTap(this.ui.btn1, 'egitim');
      bindTap(this.ui.btn2, 'adalet');
      bindTap(this.ui.btn3, 'altyapi');
      bindTap(this.ui.btnBlock, 'block');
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
      const best = this.hub.store.getBestScore('canli-yayin-tartismasi');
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
      const stageY = Math.round(clamp(H * 0.72, 320, H - 135));
      const ekremX = Math.round(clamp(W * 0.19, 80, 210));
      const panelX = Math.round(clamp(W * 0.85, W - 180, W - 75));
      const zoneCenterX = Math.round(ekremX + (panelX - ekremX) * 0.28);
      const zoneHalfW = Math.round(clamp((panelX - ekremX) * 0.14, 52, 88));
      const cardY = Math.round(clamp(stageY - 120, 170, stageY - 95));

      this.layout = { W, H, stageY, ekremX, panelX, zoneCenterX, zoneHalfW, cardY };
    }

    _initState(phase) {
      this._computeLayout();
      this.state = {
        phase, // 'briefing' | 'playing' | 'paused' | 'victory_anim' | 'victory' | 'gameover'
        time: 0,
        tickerOffset: 0,
        scheduleIdx: 0,
        resolvedCount: 0,
        currentRound: 1,
        trust: 56, // 0..100, need >= 75 at broadcast end!
        score: 0,
        combo: 0,
        maxCombo: 0,
        critHits: 0,
        blocksDone: 0,
        activeCard: null, // { type, question, x, speed, resolved, deflected, vx, vy, rot }
        spawnDelay: 0.9,
        ekremPoseTimer: 0,
        ekremPose: 'idle', // 'idle' | 'point' | 'block'
        studioFlash: 0,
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
      this._showBanner(ROUND_BANNERS[1].eyebrow, ROUND_BANNERS[1].title);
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

      if (e.code === 'Digit1' || e.code === 'KeyQ' || e.code === 'KeyA') {
        this._respond('ekonomi');
      } else if (e.code === 'Digit2' || e.code === 'KeyW' || e.code === 'KeyS') {
        this._respond('egitim');
      } else if (e.code === 'Digit3' || e.code === 'KeyE' || e.code === 'KeyD') {
        this._respond('adalet');
      } else if (e.code === 'Digit4' || e.code === 'KeyR' || e.code === 'KeyF') {
        this._respond('altyapi');
      } else if (e.code === 'Space') {
        this._respond('block');
      }
    }

    _onCanvasPointer(e) {
      if (!this.active || this.state.phase !== 'playing') return;
      const card = this.state.activeCard;
      if (!card || card.resolved) return;

      // Direct tap on an incoming Crimson Block card blocks it immediately!
      if (card.type === 'block') {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        if (Math.abs(x - card.x) < 110 && Math.abs(y - this.layout.cardY) < 60) {
          this._respond('block');
        }
      }
    }

    _respond(choiceId) {
      const s = this.state;
      const card = s.activeCard;
      if (!card || card.resolved) return;

      const L = this.layout;
      const topic = TOPICS[card.type];
      const distFromZone = Math.abs(card.x - L.zoneCenterX);
      const inGoldZone = distFromZone <= L.zoneHalfW + 18;

      if (choiceId !== card.type) {
        // Wrong category response!
        card.resolved = true;
        card.deflected = false;
        s.resolvedCount += 1;
        s.combo = 0;
        s.trust = clamp(s.trust - 8.5, 0, 100);
        s.damageFlash = 0.65;
        this._triggerShake(8, 0.22);
        this.audio.playHit();
        this._addPopup(card.x, L.cardY - 36, `YANLIŞ KART! (${topic.icon} ${topic.label})`, '#ff6b6b', true);
        this._afterCardResolved();
        return;
      }

      // Matching card played!
      card.resolved = true;
      card.deflected = true;
      card.vx = 520;
      card.vy = -340;
      card.spin = 10;
      s.resolvedCount += 1;
      s.combo += 1;
      if (s.combo > s.maxCombo) s.maxCombo = s.combo;

      s.ekremPose = card.type === 'block' ? 'block' : 'point';
      s.ekremPoseTimer = 0.48;
      if (card.type === 'block') s.blocksDone += 1;

      const mult = this._comboMult();
      const rebuttal = topic.rebuttals[s.resolvedCount % topic.rebuttals.length];

      if (inGoldZone) {
        // CRITICAL "NET CEVAP!"
        s.critHits += 1;
        const pts = (card.type === 'block' ? 145 : 130) * mult;
        s.score += pts;
        s.trust = clamp(s.trust + (card.type === 'block' ? 8 : 6.5), 0, 100);
        s.studioFlash = 0.9;
        this.audio.playSlapHit(s.combo);
        this._triggerShake(8, 0.2);
        this._addPopup(L.zoneCenterX, L.cardY - 40, `NET CEVAP! ${rebuttal} +${pts}`, '#ffe08a', true);
        this._spawnRing(L.zoneCenterX, L.cardY, 22, 74, topic.color);
        this._spawnSparkles(L.zoneCenterX, L.cardY, 16, topic.color);
      } else {
        // GOOD RESPONSE
        const pts = 75 * mult;
        s.score += pts;
        s.trust = clamp(s.trust + 3.8, 0, 100);
        this.audio.playCollect('midterm', s.combo);
        this._addPopup(card.x, L.cardY - 34, `${rebuttal} +${pts}`, '#6ee7b7', false);
        this._spawnSparkles(card.x, L.cardY, 9, topic.color);
      }

      this._afterCardResolved();
    }

    _afterCardResolved() {
      const s = this.state;
      s.spawnDelay = s.currentRound === 3 ? 0.5 : s.currentRound === 2 ? 0.65 : 0.8;

      if (s.trust <= 0) {
        this._triggerGameOver('Kamuoyu güven ibresi sıfırlandı — altın bölgede doğru proje kartıyla karşılık ver!');
        return;
      }

      if (s.resolvedCount >= DEBATE_SCHEDULE.length) {
        if (s.trust >= 75) {
          this._triggerVictory();
        } else {
          this._triggerGameOver(`Canlı yayın sona erdi ancak Kamuoyu Güveni %${Math.round(s.trust)} kaldı (En az %75 gerekli).`);
        }
      }
    }

    _spawnNextCard() {
      const s = this.state;
      if (s.scheduleIdx >= DEBATE_SCHEDULE.length) return;

      const entry = DEBATE_SCHEDULE[s.scheduleIdx];
      s.scheduleIdx += 1;

      if (entry.round !== s.currentRound) {
        s.currentRound = entry.round;
        this.audio.playStageUp();
        this._showBanner(ROUND_BANNERS[entry.round].eyebrow, ROUND_BANNERS[entry.round].title);
      }

      const topic = TOPICS[entry.type];
      const question = topic.questions[s.scheduleIdx % topic.questions.length];

      // Scale horizontal speed nicely for narrow mobile screens so reaction time stays fair!
      const screenScale = clamp(this.width / 1000, 0.56, 1.15);

      s.activeCard = {
        type: entry.type,
        question,
        x: this.layout.panelX - 30,
        y: this.layout.cardY,
        speed: entry.speed * screenScale,
        resolved: false,
        deflected: false,
        vx: 0,
        vy: 0,
        rot: 0,
        spin: 0,
        fade: 1
      };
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
      s.tickerOffset += dt * 78;

      if (s.phase === 'paused' || s.phase === 'gameover' || s.phase === 'victory') {
        this._updateParticles(dt * 0.45);
        return;
      }

      if (s.phase === 'briefing') return;

      if (s.shakeTime > 0) s.shakeTime = Math.max(0, s.shakeTime - dt);
      if (s.damageFlash > 0) s.damageFlash = Math.max(0, s.damageFlash - dt * 2.5);
      if (s.studioFlash > 0) s.studioFlash = Math.max(0, s.studioFlash - dt * 2.6);
      if (s.ekremPoseTimer > 0) {
        s.ekremPoseTimer -= dt;
        if (s.ekremPoseTimer <= 0) s.ekremPose = 'idle';
      }

      if (s.phase === 'victory_anim') {
        this._updateParticles(dt);
        this._updatePopups(dt);
        return;
      }

      // === PLAYING ===
      const progress = clamp(s.resolvedCount / DEBATE_SCHEDULE.length, 0, 1);
      this.audio.updateMusic(dt, 0.25 + progress * 0.68, true);

      // Manage active question/interruption card
      if (!s.activeCard || s.activeCard.resolved) {
        if (s.activeCard && s.activeCard.deflected) {
          s.activeCard.x += s.activeCard.vx * dt;
          s.activeCard.y += s.activeCard.vy * dt;
          s.activeCard.vy += 900 * dt;
          s.activeCard.rot += s.activeCard.spin * dt;
          s.activeCard.fade = Math.max(0, s.activeCard.fade - dt * 1.8);
        }
        s.spawnDelay -= dt;
        if (s.spawnDelay <= 0 && s.scheduleIdx < DEBATE_SCHEDULE.length) {
          this._spawnNextCard();
        }
      } else {
        const card = s.activeCard;
        card.x -= card.speed * dt;
        if (card.x <= this.layout.ekremX + 18) {
          // Missed the rebuttal!
          card.resolved = true;
          card.deflected = false;
          s.resolvedCount += 1;
          s.combo = 0;
          s.trust = clamp(s.trust - 9.5, 0, 100);
          s.damageFlash = 0.78;
          this._triggerShake(10, 0.24);
          this.audio.playHit();
          this._addPopup(this.layout.ekremX + 60, this.layout.cardY - 34, 'CEVAPSIZ KALDI! -9% GÜVEN', '#ff5c5f', true);
          this._afterCardResolved();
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
        this.hub.store.recordScore('canli-yayin-tartismasi', s.score);
      }

      this.ui.goReason.textContent = reason;
      this.ui.goTrust.textContent = `%${Math.round(s.trust)}`;
      this.ui.goScore.textContent = Math.floor(s.score).toLocaleString('tr-TR');
      this.ui.goCrits.textContent = s.critHits;
      this.ui.goBlocks.textContent = s.blocksDone;

      const stamp = document.getElementById('m8FailStamp');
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
      s.score += 800 + Math.round(s.trust * 6);
      this._updateHUD();
      this.audio.playVictory();

      let unlockResult = null;
      if (this.hub) {
        unlockResult = this.hub.store.completeMission('canli-yayin-tartismasi', s.score);
      }

      this._addPopup(this.width * 0.5, this.layout.cardY - 25, 'CANLI YAYININ KAZANANI! +800', '#ffe08a', true);
      this._spawnConfetti(this.width * 0.5, this.height * 0.4, 95);

      let rank = 'Ekranların Kazananı';
      if (s.trust >= 94 && s.critHits >= 12) rank = 'Tartışmasız Lider';
      else if (s.trust >= 85) rank = 'Milyonların Güveni';

      this.ui.vicScore.textContent = Math.floor(s.score).toLocaleString('tr-TR');
      this.ui.vicTrust.textContent = `%${Math.round(s.trust)}`;
      this.ui.vicCrits.textContent = `${s.critHits} Net Cevap`;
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
        const stamp = document.getElementById('m8ApprovedStamp');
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
      const pct = clamp((s.resolvedCount / DEBATE_SCHEDULE.length) * 100, 0, 100);
      this.ui.roundLabel.textContent = `${s.currentRound}. TUR · CANLI YAYIN`;
      this.ui.qLabel.textContent = `${Math.min(DEBATE_SCHEDULE.length, s.resolvedCount)} / ${DEBATE_SCHEDULE.length} SORU`;
      this.ui.progressFill.style.width = `${pct}%`;

      this.ui.trustBar.style.width = `${s.trust}%`;
      this.ui.trustVal.textContent = `%${Math.round(s.trust)}`;
      this.ui.trustBar.classList.toggle('low', s.trust < 55);

      this.ui.scoreVal.textContent = Math.floor(s.score).toLocaleString('tr-TR');

      if (s.combo >= 3) {
        this.ui.comboBadge.classList.remove('hidden');
        this.ui.comboBadge.textContent = `x${this._comboMult()} (${s.combo})`;
      } else {
        this.ui.comboBadge.classList.add('hidden');
      }

      // Pulse the matching answer button when card approaches the golden rebuttal zone!
      const activeType = (s.activeCard && !s.activeCard.resolved) ? s.activeCard.type : null;
      const map = {
        ekonomi: this.ui.btn0,
        egitim: this.ui.btn1,
        adalet: this.ui.btn2,
        altyapi: this.ui.btn3,
        block: this.ui.btnBlock
      };
      for (const k of Object.keys(map)) {
        if (map[k]) map[k].classList.toggle('btn-pulse', activeType === k);
      }
    }

    // ==================== RENDERING ====================
    _render() {
      const ctx = this.ctx;
      const s = this.state;
      const W = this.width;
      const H = this.height;
      const L = this.layout;

      ctx.save();
      if (s.shakeTime > 0) {
        const mag = s.shakeIntensity * (s.shakeTime / s.shakeDuration);
        ctx.translate((Math.random() * 2 - 1) * mag, (Math.random() * 2 - 1) * mag * 0.6);
      }

      this._drawStudioBackdrop(ctx, W, H, L, s);
      this._drawRebuttalZone(ctx, L, s);
      this._drawPodiumsAndCharacters(ctx, L, s);
      this._drawActiveCard(ctx, s.activeCard, L, s.time);
      this._drawLiveTicker(ctx, W, L.stageY + 34, s.tickerOffset);
      this._drawParticles(ctx, s.particles);
      this._drawPopups(ctx, s.popups);

      if (s.studioFlash > 0) {
        ctx.fillStyle = `rgba(255, 224, 138, ${s.studioFlash * 0.16})`;
        ctx.fillRect(-20, -20, W + 40, H + 40);
      }
      if (s.damageFlash > 0) {
        ctx.fillStyle = `rgba(217, 42, 46, ${s.damageFlash * 0.28})`;
        ctx.fillRect(-20, -20, W + 40, H + 40);
      }

      ctx.restore();
    }

    _drawStudioBackdrop(ctx, W, H, L, s) {
      // Sleek National Broadcast Studio gradient
      const bg = ctx.createLinearGradient(0, 0, 0, L.stageY);
      bg.addColorStop(0, '#0a1124');
      bg.addColorStop(0.55, '#152242');
      bg.addColorStop(1, '#1e2c4f');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, L.stageY);

      // Curved glowing LED studio screen strips
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.22)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const ry = 105 + i * 38;
        ctx.beginPath();
        ctx.moveTo(0, ry);
        ctx.quadraticCurveTo(W * 0.5, ry - 22, W, ry);
        ctx.stroke();
      }

      // Giant live Public Trust Gauge LED backdrop behind center studio!
      const gaugeX = W * 0.5;
      const gaugeY = Math.max(145, L.stageY - 200);
      ctx.save();
      ctx.fillStyle = 'rgba(10, 16, 30, 0.72)';
      ctx.strokeStyle = 'rgba(231, 190, 98, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(gaugeX - 118, gaugeY - 34, 236, 68, 14);
      ctx.fill();
      ctx.stroke();

      // Blinking Red LIVE badge
      const blink = Math.sin(s.time * 6) > -0.2;
      ctx.fillStyle = blink ? '#ef4444' : '#7f1d1d';
      ctx.beginPath();
      ctx.arc(gaugeX - 96, gaugeY - 14, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ff8587';
      ctx.font = '800 9.5px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('CANLI YAYIN · KAMUOYU GÜVENİ', gaugeX - 85, gaugeY - 11);

      ctx.fillStyle = s.trust >= 75 ? '#4ade80' : '#ffe08a';
      ctx.font = '800 22px "Cinzel", Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`%${Math.round(s.trust)}`, gaugeX, gaugeY + 18);
      ctx.restore();

      // Glossy broadcast studio floor
      const floor = ctx.createLinearGradient(0, L.stageY, 0, H);
      floor.addColorStop(0, '#1f2942');
      floor.addColorStop(0.4, '#131a2d');
      floor.addColorStop(1, '#090d18');
      ctx.fillStyle = floor;
      ctx.fillRect(0, L.stageY, W, H - L.stageY);

      ctx.fillStyle = '#e7be62';
      ctx.fillRect(0, L.stageY - 2, W, 3);
    }

    _drawRebuttalZone(ctx, L, s) {
      const zX = L.zoneCenterX;
      const zW = L.zoneHalfW * 2;
      const zY = L.cardY;
      const cardInZone = s.activeCard && !s.activeCard.resolved && Math.abs(s.activeCard.x - zX) <= L.zoneHalfW + 18;

      ctx.save();
      ctx.fillStyle = cardInZone ? 'rgba(231, 190, 98, 0.24)' : 'rgba(231, 190, 98, 0.08)';
      ctx.strokeStyle = cardInZone ? '#ffe08a' : 'rgba(231, 190, 98, 0.48)';
      ctx.lineWidth = cardInZone ? 3 : 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.roundRect(zX - L.zoneHalfW, zY - 46, zW, 92, 14);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = cardInZone ? '#ffffff' : '#ffe08a';
      ctx.font = '800 9.5px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(cardInZone ? '★ ŞİMDİ YANITLA! ★' : 'ALTIN YANIT BÖLGESİ', zX, zY - 54);
      ctx.restore();
    }

    _drawPodiumsAndCharacters(ctx, L, s) {
      // === LEFT PODIUM: EKREM ===
      ctx.save();
      ctx.translate(L.ekremX, L.stageY);

      // Character standing behind podium
      const bob = Math.sin(s.time * 2.6) * -1.5;
      ctx.fillStyle = '#1b3159';
      ctx.beginPath();
      ctx.roundRect(-18, -118 + bob, 36, 52, 10);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-6, -117 + bob);
      ctx.lineTo(2, -96 + bob);
      ctx.lineTo(10, -117 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c82333';
      ctx.fillRect(0.5, -115 + bob, 3.2, 20);

      // Expressive gesturing arm!
      ctx.strokeStyle = '#243d6b';
      ctx.lineWidth = 7.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (s.ekremPose === 'point') {
        ctx.moveTo(10, -104);
        ctx.lineTo(44, -116);
      } else if (s.ekremPose === 'block') {
        ctx.moveTo(10, -104);
        ctx.lineTo(36, -124);
      } else {
        ctx.moveTo(10, -104);
        ctx.lineTo(24, -84);
      }
      ctx.stroke();

      // Head
      ctx.fillStyle = '#f2c7a4';
      ctx.beginPath();
      ctx.arc(2, -134 + bob, 13.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2b2d38';
      ctx.beginPath();
      ctx.arc(0, -137 + bob, 13.8, Math.PI * 0.96, Math.PI * 2.04);
      ctx.fill();
      ctx.strokeStyle = '#1f2430';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(4, -138 + bob, 8.5, 5.5);

      // Sleek Broadcast Podium with Gold Crest
      const podGrad = ctx.createLinearGradient(-34, -74, 34, 0);
      podGrad.addColorStop(0, '#18243f');
      podGrad.addColorStop(1, '#0e1629');
      ctx.fillStyle = podGrad;
      ctx.strokeStyle = '#e7be62';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-34, -74, 68, 74, [8, 8, 2, 2]);
      ctx.fill();
      ctx.stroke();

      // Podium microphone
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(18, -74);
      ctx.quadraticCurveTo(22, -94, 12, -98);
      ctx.stroke();

      ctx.fillStyle = '#ffe08a';
      ctx.font = '800 9px "Cinzel", Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('EKREM İMAMOĞLU', 0, -40);
      ctx.restore();

      // === RIGHT DESK: MODERATOR / PANEL ===
      ctx.save();
      ctx.translate(L.panelX, L.stageY);

      ctx.fillStyle = '#2b3040';
      ctx.beginPath();
      ctx.roundRect(-18, -114, 36, 48, 10);
      ctx.fill();
      ctx.fillStyle = '#dfb594';
      ctx.beginPath();
      ctx.arc(-1, -130, 12.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#22242e';
      ctx.beginPath();
      ctx.arc(0, -133, 12.8, Math.PI, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1d2233';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-36, -70, 72, 70, [8, 8, 2, 2]);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '800 9px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('STÜDYO PANELİ', 0, -38);
      ctx.restore();
    }

    _drawActiveCard(ctx, card, L, time) {
      if (!card || card.fade <= 0) return;
      if (card.resolved && !card.deflected) return;

      const topic = TOPICS[card.type];
      const isBlock = card.type === 'block';
      const cw = Math.min(206, Math.max(152, this.width * 0.24));
      const ch = 70;

      ctx.save();
      ctx.globalAlpha = clamp(card.fade, 0, 1);
      ctx.translate(card.x, card.y + Math.sin(time * 7) * 3);
      ctx.rotate(card.rot);

      // Card body
      ctx.fillStyle = isBlock ? 'rgba(48, 14, 22, 0.96)' : 'rgba(13, 20, 38, 0.96)';
      ctx.strokeStyle = topic.color;
      ctx.lineWidth = isBlock ? 3 : 2.4;
      ctx.beginPath();
      ctx.roundRect(-cw * 0.5, -ch * 0.5, cw, ch, 13);
      ctx.fill();
      ctx.stroke();

      // Top category pill
      ctx.fillStyle = topic.color;
      ctx.font = '800 10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${topic.icon} [${topic.key}] ${topic.label}`, 0, -14);

      // Question text
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 12px "Cinzel", Inter, sans-serif';
      ctx.fillText(card.question, 0, 11);

      ctx.restore();
    }

    _drawLiveTicker(ctx, W, y, offset) {
      ctx.save();
      ctx.fillStyle = 'rgba(12, 18, 33, 0.9)';
      ctx.fillRect(0, y, W, 26);
      ctx.fillStyle = '#d9383a';
      ctx.fillRect(0, y, 88, 26);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('● SON DAKİKA', 44, y + 13);

      ctx.beginPath();
      ctx.rect(88, y, W - 88, 26);
      ctx.clip();

      ctx.fillStyle = '#ffe08a';
      ctx.font = '700 11px Inter, sans-serif';
      ctx.textAlign = 'left';
      const textW = ctx.measureText(TICKER_TEXT).width;
      const x = 96 - (offset % textW);
      ctx.fillText(TICKER_TEXT, x, y + 13);
      ctx.fillText(TICKER_TEXT, x + textW, y + 13);
      ctx.restore();
    }

    // ==================== PARTICLES & POPUPS ====================
    _spawnSparkles(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 60 + Math.random() * 180;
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
        const spd = 150 + Math.random() * 400;
        this.state.particles.push({
          type: 'confetti',
          x: x + (Math.random() - 0.5) * 160,
          y: y + (Math.random() - 0.5) * 40,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 90,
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
        ctx.font = pop.big ? '800 16.5px "Cinzel", Inter, sans-serif' : '800 13px Inter, sans-serif';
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

  window.TvDebateGame = TvDebateGame;
})();
