(function () {
  const LANES = [
    { idx: 0, id: 'left', arrow: '◀', label: 'SOL', color: '#60a5fa', pose: 'left' },
    { idx: 1, id: 'down', arrow: '▼', label: 'AŞAĞI', color: '#4ade80', pose: 'down' },
    { idx: 2, id: 'up', arrow: '▲', label: 'YUKARI', color: '#ffe08a', pose: 'up' },
    { idx: 3, id: 'right', arrow: '▶', label: 'SAĞ', color: '#f43f5e', pose: 'right' }
  ];

  const DANCE_SECTIONS = [
    {
      index: 0,
      name: 'EGE ZEYBEĞİ',
      city: 'İZMİR KORDON',
      eyebrow: '1. DANS · İZMİR KORDON',
      title: 'EGE ZEYBEĞİ · VAKUR RİTİM',
      bpm: 96,
      startTime: 1.4,
      endTime: 22.5,
      bgTop: '#16284a',
      bgBot: '#3b2e4d',
      spotA: 'rgba(255, 214, 120, 0.22)',
      spotB: 'rgba(96, 165, 250, 0.18)',
      scale: [293.66, 329.63, 349.23, 440.0, 493.88, 587.33]
    },
    {
      index: 1,
      name: 'ANADOLU HALAYI',
      city: 'ANADOLU FESTİVALİ',
      eyebrow: '2. DANS · ANADOLU MEYDANI',
      title: 'OMUZ OMUZA HALAY!',
      bpm: 120,
      startTime: 22.5,
      endTime: 46.5,
      bgTop: '#2c1d3d',
      bgBot: '#5c2c24',
      spotA: 'rgba(251, 191, 36, 0.26)',
      spotB: 'rgba(244, 63, 94, 0.2)',
      scale: [329.63, 369.99, 440.0, 493.88, 554.37, 659.25]
    },
    {
      index: 2,
      name: 'KARADENİZ HORONU',
      city: 'TRABZON MEYDANI',
      eyebrow: '3. DANS · FİNAL · TRABZON',
      title: 'KARADENİZ HORONU · TAM COŞKU!',
      bpm: 148,
      startTime: 46.5,
      endTime: 70.5,
      bgTop: '#0f2e2c',
      bgBot: '#1c3b4a',
      spotA: 'rgba(52, 211, 153, 0.28)',
      spotB: 'rgba(255, 224, 138, 0.26)',
      scale: [392.0, 440.0, 493.88, 587.33, 659.25, 783.99]
    }
  ];

  const TOTAL_SONG_TIME = 72.0;

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function buildDanceChart() {
    const notes = [];
    // Section 1: Zeybek (stately, deliberate accents, 9/8 feel)
    const zeybekPattern = [2, 0, 1, 3, 2, 1, 0, 3, 1, 2, 0, 3, 2, 1, 2, 3, 0, 1, 2];
    let t = 2.4;
    for (let i = 0; i < zeybekPattern.length; i++) {
      notes.push({ time: t, lane: zeybekPattern[i], section: 0, hit: false, missed: false });
      t += i % 3 === 2 ? 1.25 : 0.92;
    }

    // Section 2: Halay (energetic medium bounce & syncopation)
    const halayPattern = [0, 3, 0, 3, 2, 1, 3, 0, 2, 2, 1, 3, 0, 1, 2, 3, 2, 1, 0, 3, 1, 2, 0, 3, 2, 1];
    t = 23.6;
    for (let i = 0; i < halayPattern.length; i++) {
      notes.push({ time: t, lane: halayPattern[i], section: 1, hit: false, missed: false });
      t += i % 4 === 3 ? 1.05 : 0.72;
    }

    // Section 3: Horon (brisk rapid Karadeniz finale!)
    const horonPattern = [
      0, 3, 2, 1, 0, 3, 2, 3, 1, 0, 2, 3, 1, 2, 0, 3,
      2, 1, 3, 0, 2, 3, 1, 0, 2, 1, 3, 2, 0, 3, 2, 1, 2
    ];
    t = 47.6;
    for (let i = 0; i < horonPattern.length; i++) {
      notes.push({ time: t, lane: horonPattern[i], section: 2, hit: false, missed: false });
      t += i % 6 === 5 ? 0.82 : 0.56;
    }

    return notes;
  }

  class DanceArenaGame {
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
        hud: document.getElementById('m5Hud'),
        hypeBar: document.getElementById('m5HypeBar'),
        hypeVal: document.getElementById('m5HypeVal'),
        feverBar: document.getElementById('m5FeverBar'),
        feverVal: document.getElementById('m5FeverVal'),
        danceLabel: document.getElementById('m5DanceLabel'),
        timeLabel: document.getElementById('m5TimeLabel'),
        progressFill: document.getElementById('m5ProgressFill'),
        scoreVal: document.getElementById('m5ScoreVal'),
        comboBadge: document.getElementById('m5ComboBadge'),
        muteBtn: document.getElementById('m5MuteBtn'),
        pauseBtn: document.getElementById('m5PauseBtn'),
        controlsBar: document.getElementById('m5ControlsBar'),
        pad0: document.getElementById('m5Pad0'),
        pad1: document.getElementById('m5Pad1'),
        pad2: document.getElementById('m5Pad2'),
        pad3: document.getElementById('m5Pad3'),
        banner: document.getElementById('stageBanner'),
        bannerEyebrow: document.getElementById('bannerEyebrow'),
        bannerTitle: document.getElementById('bannerTitle'),
        startOverlay: document.getElementById('m5StartOverlay'),
        backToHubBtn: document.getElementById('m5BackToHubBtn'),
        startBtn: document.getElementById('m5StartBtn'),
        bestStrip: document.getElementById('m5BestStrip'),
        bestScoreVal: document.getElementById('m5BestScoreVal'),
        pauseOverlay: document.getElementById('m5PauseOverlay'),
        resumeBtn: document.getElementById('m5ResumeBtn'),
        restartPauseBtn: document.getElementById('m5RestartPauseBtn'),
        hubPauseBtn: document.getElementById('m5HubPauseBtn'),
        gameOverOverlay: document.getElementById('m5GameOverOverlay'),
        goReason: document.getElementById('m5GoReason'),
        goHype: document.getElementById('m5GoHype'),
        goScore: document.getElementById('m5GoScore'),
        goMaxCombo: document.getElementById('m5GoMaxCombo'),
        goDance: document.getElementById('m5GoDance'),
        retryBtn: document.getElementById('m5RetryBtn'),
        hubGoBtn: document.getElementById('m5HubGoBtn'),
        victoryOverlay: document.getElementById('m5VictoryOverlay'),
        vicScore: document.getElementById('m5VicScore'),
        vicHype: document.getElementById('m5VicHype'),
        vicMaxCombo: document.getElementById('m5VicMaxCombo'),
        vicRank: document.getElementById('m5VicRank'),
        nextUnlockBanner: document.getElementById('m5NextUnlockBanner'),
        nextUnlockTitle: document.getElementById('m5NextUnlockTitle'),
        hubVictoryBtn: document.getElementById('m5HubVictoryBtn'),
        playAgainBtn: document.getElementById('m5PlayAgainBtn')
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

      const pads = [this.ui.pad0, this.ui.pad1, this.ui.pad2, this.ui.pad3];
      pads.forEach((pad, idx) => {
        if (!pad) return;
        pad.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (this.active && this.state.phase === 'playing') {
            this._hitLane(idx);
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
      const best = this.hub.store.getBestScore('dans-arenasi');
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
      const trackW = Math.round(clamp(W * 0.62, 260, 440));
      const trackLeft = Math.round((W - trackW) * 0.5);
      const laneW = trackW / 4;
      const stageFloorY = Math.round(clamp(H * 0.44, 210, 320));
      const trackTopY = stageFloorY + 18;
      const hitLineY = Math.round(clamp(H - 118, stageFloorY + 145, H - 96));

      this.layout = {
        W,
        H,
        stageFloorY,
        trackW,
        trackLeft,
        laneW,
        trackTopY,
        hitLineY
      };
    }

    _laneX(idx) {
      return this.layout.trackLeft + this.layout.laneW * (idx + 0.5);
    }

    _initState(phase) {
      this._computeLayout();
      this.state = {
        phase, // 'briefing' | 'playing' | 'paused' | 'victory_anim' | 'victory' | 'gameover'
        time: 0,
        songTime: 0,
        sectionIdx: 0,
        beatTimer: 0,
        beatCount: 0,
        beatPulse: 0,
        notes: buildDanceChart(),
        hype: 78, // 0..100 crowd hype
        fever: 0, // 0..100 -> ignites Coşku Modu!
        feverTimer: 0,
        score: 0,
        combo: 0,
        maxCombo: 0,
        perfects: 0,
        greats: 0,
        misses: 0,
        laneFlash: [0, 0, 0, 0],
        dancerPose: 'idle', // 'idle' | 'left' | 'down' | 'up' | 'right'
        poseTimer: 0,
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
      this._showBanner(DANCE_SECTIONS[0].eyebrow, DANCE_SECTIONS[0].title);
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

      if (['ArrowLeft', 'ArrowDown', 'ArrowUp', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.repeat) return;

      if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'Digit1') {
        this._hitLane(0);
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS' || e.code === 'KeyF' || e.code === 'Digit2') {
        this._hitLane(1);
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'KeyJ' || e.code === 'Digit3') {
        this._hitLane(2);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'KeyK' || e.code === 'Digit4') {
        this._hitLane(3);
      }
    }

    _onCanvasPointer(e) {
      if (!this.active || this.state.phase !== 'playing') return;
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (y >= this.layout.trackTopY && x >= this.layout.trackLeft && x <= this.layout.trackLeft + this.layout.trackW) {
        const lane = clamp(Math.floor((x - this.layout.trackLeft) / this.layout.laneW), 0, 3);
        this._hitLane(lane);
      }
    }

    _hitLane(laneIdx) {
      const s = this.state;
      s.laneFlash[laneIdx] = 1.0;
      s.dancerPose = LANES[laneIdx].pose;
      s.poseTimer = 0.36;

      // Find closest unhit note in this lane within hit window
      let bestNote = null;
      let bestDiff = Infinity;
      for (const n of s.notes) {
        if (n.hit || n.missed || n.lane !== laneIdx) continue;
        const diff = Math.abs(n.time - s.songTime);
        if (diff < bestDiff) {
          bestDiff = diff;
          bestNote = n;
        }
      }

      const lx = this._laneX(laneIdx);
      const hy = this.layout.hitLineY;
      const sec = DANCE_SECTIONS[s.sectionIdx];

      if (!bestNote || bestDiff > 0.25) {
        // Gentle tap feedback without punishing overly harshly
        this.audio.playFootstep(0.4);
        return;
      }

      bestNote.hit = true;
      const isFever = s.feverTimer > 0;
      const feverMult = isFever ? 3 : 1;

      if (bestDiff <= 0.11) {
        // MÜKEMMEL!
        s.perfects += 1;
        s.combo += 1;
        if (s.combo > s.maxCombo) s.maxCombo = s.combo;
        const pts = 110 * this._comboMult() * feverMult;
        s.score += pts;
        s.hype = clamp(s.hype + 4.2, 0, 100);
        if (!isFever) s.fever = clamp(s.fever + 14, 0, 100);
        this._playFolkNote(sec, laneIdx, true);
        this._addPopup(lx, hy - 30, `MÜKEMMEL! +${pts}`, '#ffe08a', true);
        this._spawnRing(lx, hy, 18, 48, LANES[laneIdx].color);
        this._spawnSparkles(lx, hy, 12, LANES[laneIdx].color);
      } else {
        // HARİKA!
        s.greats += 1;
        s.combo += 1;
        if (s.combo > s.maxCombo) s.maxCombo = s.combo;
        const pts = 70 * this._comboMult() * feverMult;
        s.score += pts;
        s.hype = clamp(s.hype + 2.6, 0, 100);
        if (!isFever) s.fever = clamp(s.fever + 9, 0, 100);
        this._playFolkNote(sec, laneIdx, false);
        this._addPopup(lx, hy - 24, `HARİKA! +${pts}`, '#6ee7b7', false);
        this._spawnSparkles(lx, hy, 7, '#6ee7b7');
      }

      // Ignite COŞKU MODU automatically when Fever reaches 100%!
      if (s.fever >= 100 && s.feverTimer <= 0) {
        s.fever = 0;
        s.feverTimer = 6.2;
        this.audio.playStageUp();
        this._triggerShake(8, 0.25);
        this._addPopup(this.width * 0.5, this.layout.stageFloorY - 90, 'COŞKU MODU! x3 PUAN!', '#ffe08a', true);
        this._spawnConfetti(this.width * 0.5, this.layout.stageFloorY - 50, 48);
      }
    }

    _playFolkNote(section, laneIdx, perfect) {
      if (!this.audio || !this.audio.ctx || this.audio.muted) return;
      const f = section.scale[(laneIdx + (perfect ? 2 : 0)) % section.scale.length];
      const now = this.audio.ctx.currentTime;
      this.audio._tone('triangle', f, f * 1.01, 0.16, 0.14, now);
      if (perfect) {
        this.audio._tone('sine', f * 1.5, f * 1.5, 0.18, 0.08, now + 0.02);
      }
    }

    _playFolkBeat(section, step) {
      if (!this.audio || !this.audio.ctx || this.audio.muted) return;
      const now = this.audio.ctx.currentTime;
      if (section.index === 0) {
        // Zeybek heavy davul pulse
        if (step % 2 === 0) this.audio._tone('sine', 105, 42, 0.14, 0.12, now);
        else this.audio._noise(0.05, 'bandpass', 1400, 1.5, 0.04, now);
      } else if (section.index === 1) {
        // Halay davul + darbuka bounce
        if (step % 2 === 0) this.audio._tone('sine', 112, 46, 0.11, 0.11, now);
        else this.audio._noise(0.045, 'bandpass', 2200, 1.8, 0.055, now);
      } else {
        // Horon brisk Karadeniz rhythm + bright kemençe pulse!
        this.audio._tone('sine', step % 2 === 0 ? 124 : 90, 48, 0.08, 0.09, now);
        const kem = section.scale[step % section.scale.length];
        this.audio._tone('sawtooth', kem, kem, 0.075, 0.024, now);
      }
    }

    _comboMult() {
      if (this.state.combo >= 15) return 3;
      if (this.state.combo >= 6) return 2;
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
        s.beatPulse = Math.abs(Math.sin(s.time * 3.2));
        return;
      }

      if (s.shakeTime > 0) s.shakeTime = Math.max(0, s.shakeTime - dt);
      if (s.damageFlash > 0) s.damageFlash = Math.max(0, s.damageFlash - dt * 2.5);

      if (s.phase === 'victory_anim') {
        s.beatPulse = Math.abs(Math.sin(s.time * 6));
        this._updateParticles(dt);
        this._updatePopups(dt);
        return;
      }

      // === PLAYING ===
      s.songTime += dt;

      // Determine active dance section (Zeybek -> Halay -> Horon)
      for (let i = DANCE_SECTIONS.length - 1; i >= 0; i--) {
        if (s.songTime >= DANCE_SECTIONS[i].startTime && s.sectionIdx < i) {
          s.sectionIdx = i;
          this.audio.playStageUp();
          this._showBanner(DANCE_SECTIONS[i].eyebrow, DANCE_SECTIONS[i].title);
          this._spawnConfetti(this.width * 0.5, this.layout.stageFloorY - 40, 32);
          break;
        }
      }

      const sec = DANCE_SECTIONS[s.sectionIdx];
      const beatLen = 60 / sec.bpm;
      s.beatTimer += dt;
      if (s.beatTimer >= beatLen) {
        s.beatTimer -= beatLen;
        s.beatCount += 1;
        s.beatPulse = 1.0;
        this._playFolkBeat(sec, s.beatCount);
      }
      s.beatPulse = Math.max(0, s.beatPulse - dt * 3.5);

      if (s.feverTimer > 0) {
        s.feverTimer = Math.max(0, s.feverTimer - dt);
        if (Math.random() < dt * 16) {
          this._spawnSparkles(Math.random() * this.width, this.layout.stageFloorY - 40, 1, '#ffe08a');
        }
      }

      if (s.poseTimer > 0) {
        s.poseTimer -= dt;
        if (s.poseTimer <= 0) s.dancerPose = 'idle';
      }

      for (let i = 0; i < 4; i++) {
        if (s.laneFlash[i] > 0) s.laneFlash[i] = Math.max(0, s.laneFlash[i] - dt * 4.5);
      }

      // Check missed notes that passed the hit window
      for (const n of s.notes) {
        if (n.hit || n.missed) continue;
        if (s.songTime - n.time > 0.25) {
          n.missed = true;
          s.misses += 1;
          s.combo = 0;
          s.hype = clamp(s.hype - 6.5, 0, 100);
          s.damageFlash = 0.55;
          this.audio.playHit();
          this._addPopup(this._laneX(n.lane), this.layout.hitLineY - 22, 'KAÇIRDIN!', '#ff6b6b', false);

          if (s.hype <= 0) {
            this._triggerGameOver('Ritim koptu ve meydanın coşkusu düştü — ritmi tekrar yakala!');
            return;
          }
        }
      }

      // Check song completion
      if (s.songTime >= TOTAL_SONG_TIME) {
        if (s.hype >= 60) {
          this._triggerVictory();
        } else {
          this._triggerGameOver(`3 dans tamamlandı ancak Meydan Coşkusu %${Math.round(s.hype)} kaldı (En az %60 gerekli).`);
        }
        return;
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
        this.hub.store.recordScore('dans-arenasi', s.score);
      }

      this.ui.goReason.textContent = reason;
      this.ui.goHype.textContent = `%${Math.round(s.hype)}`;
      this.ui.goScore.textContent = Math.floor(s.score).toLocaleString('tr-TR');
      this.ui.goMaxCombo.textContent = `x${s.maxCombo}`;
      this.ui.goDance.textContent = DANCE_SECTIONS[s.sectionIdx].name;

      const stamp = document.getElementById('m5FailStamp');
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
      s.score += 700;
      this._updateHUD();
      this.audio.playVictory();

      let unlockResult = null;
      if (this.hub) {
        unlockResult = this.hub.store.completeMission('dans-arenasi', s.score);
      }

      this._addPopup(this.width * 0.5, this.layout.stageFloorY - 70, 'MEYDANLAR COŞTU! +700', '#ffe08a', true);
      this._spawnConfetti(this.width * 0.5, this.layout.stageFloorY - 40, 95);

      let rank = 'Meydanın Ritmi';
      if (s.hype >= 88 && s.perfects >= 30) rank = 'Horon & Zeybek Ustası';
      else if (s.hype >= 75) rank = 'Coşku Lideri';

      this.ui.vicScore.textContent = Math.floor(s.score).toLocaleString('tr-TR');
      this.ui.vicHype.textContent = `%${Math.round(s.hype)}`;
      this.ui.vicMaxCombo.textContent = `${s.maxCombo} Kombo`;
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
        const stamp = document.getElementById('m5ApprovedStamp');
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
      const sec = DANCE_SECTIONS[s.sectionIdx];
      const pct = clamp((s.songTime / TOTAL_SONG_TIME) * 100, 0, 100);
      const rem = Math.max(0, Math.ceil(TOTAL_SONG_TIME - s.songTime));

      this.ui.danceLabel.textContent = `${s.sectionIdx + 1}/3 · ${sec.name}`;
      this.ui.timeLabel.textContent = `${rem} sn`;
      this.ui.progressFill.style.width = `${pct}%`;

      this.ui.hypeBar.style.width = `${s.hype}%`;
      this.ui.hypeVal.textContent = `%${Math.round(s.hype)}`;
      this.ui.hypeBar.classList.toggle('low', s.hype < 45);

      const feverPct = s.feverTimer > 0 ? 100 : s.fever;
      this.ui.feverBar.style.width = `${feverPct}%`;
      this.ui.feverVal.textContent = s.feverTimer > 0 ? 'x3 COŞKU!' : `%${Math.round(s.fever)}`;

      this.ui.scoreVal.textContent = Math.floor(s.score).toLocaleString('tr-TR');

      if (s.combo >= 3) {
        this.ui.comboBadge.classList.remove('hidden');
        this.ui.comboBadge.textContent = `${s.combo} KOMBO`;
      } else {
        this.ui.comboBadge.classList.add('hidden');
      }
    }

    // ==================== RENDERING ====================
    _render() {
      const ctx = this.ctx;
      const s = this.state;
      const W = this.width;
      const H = this.height;
      const sec = DANCE_SECTIONS[s.sectionIdx];

      ctx.save();
      if (s.shakeTime > 0) {
        const mag = s.shakeIntensity * (s.shakeTime / s.shakeDuration);
        ctx.translate((Math.random() * 2 - 1) * mag, (Math.random() * 2 - 1) * mag * 0.6);
      }

      this._drawFestivalStage(ctx, W, H, sec, s);
      this._drawDancers(ctx, W, this.layout.stageFloorY, sec, s);
      this._drawRhythmHighway(ctx, s);
      this._drawParticles(ctx, s.particles);
      this._drawPopups(ctx, s.popups);

      if (s.damageFlash > 0) {
        ctx.fillStyle = `rgba(217, 42, 46, ${s.damageFlash * 0.28})`;
        ctx.fillRect(-20, -20, W + 40, H + 40);
      }

      ctx.restore();
    }

    _drawFestivalStage(ctx, W, H, sec, s) {
      const floorY = this.layout.stageFloorY;

      // Sky & Night Festival Backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, sec.bgTop);
      bg.addColorStop(0.5, sec.bgBot);
      bg.addColorStop(1, '#0b101d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Sweeping festival spotlights reacting to the beat!
      const sway = Math.sin(s.time * (1.8 + s.sectionIdx * 0.8)) * 90;
      const boost = s.feverTimer > 0 ? 1.5 : 1 + s.beatPulse * 0.35;

      for (const side of [-1, 1]) {
        const sx = W * 0.5 + side * W * 0.36;
        const grad = ctx.createLinearGradient(sx, 0, W * 0.5 + side * 40 + sway, floorY + 20);
        grad.addColorStop(0, side < 0 ? sec.spotA : sec.spotB);
        grad.addColorStop(1, 'rgba(255, 224, 138, 0)');
        ctx.save();
        ctx.globalAlpha = clamp(boost, 0.7, 1.35);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(sx - 24, 0);
        ctx.lineTo(sx + 24, 0);
        ctx.lineTo(W * 0.5 + side * 120 + sway, floorY + 20);
        ctx.lineTo(W * 0.5 - side * 40 + sway, floorY + 20);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Illuminated stage platform
      const stageGrad = ctx.createLinearGradient(0, floorY - 12, 0, floorY + 22);
      stageGrad.addColorStop(0, s.feverTimer > 0 ? '#5b3f16' : '#26324d');
      stageGrad.addColorStop(1, '#121828');
      ctx.fillStyle = stageGrad;
      ctx.fillRect(0, floorY - 10, W, 32);

      // Glowing golden stage edge lights pulsing with beat
      ctx.fillStyle = s.feverTimer > 0 ? '#ffe08a' : `rgba(231, 190, 98, ${0.5 + s.beatPulse * 0.45})`;
      ctx.fillRect(0, floorY - 10, W, 3);
      for (let lx = 24; lx < W; lx += 56) {
        ctx.beginPath();
        ctx.arc(lx, floorY + 4, 3 + s.beatPulse * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cheering crowd silhouettes along left & right wings
      ctx.fillStyle = 'rgba(10, 14, 24, 0.75)';
      for (let i = 0; i < 16; i++) {
        const cx = (i / 15) * W;
        if (Math.abs(cx - W * 0.5) < 160) continue;
        const hop = Math.abs(Math.sin(s.time * (5 + s.sectionIdx * 2) + i)) * (4 + s.beatPulse * 5);
        ctx.beginPath();
        ctx.arc(cx, floorY - 14 - hop, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _drawDancers(ctx, W, floorY, sec, s) {
      const cx = W * 0.5;
      const spacing = Math.min(92, W * 0.18);

      // Flanking synchronized folk dancers (left & right)
      this._drawDancerFigure(ctx, cx - spacing, floorY - 2, s.dancerPose, false, sec.index, s.time, s.beatPulse);
      this._drawDancerFigure(ctx, cx + spacing, floorY - 2, s.dancerPose, false, sec.index, s.time, s.beatPulse);

      // Hero center dancer: Ekrem!
      this._drawDancerFigure(ctx, cx, floorY + 2, s.dancerPose, true, sec.index, s.time, s.beatPulse);
    }

    _drawDancerFigure(ctx, x, footY, pose, isEkrem, sectionIdx, time, pulse) {
      ctx.save();
      ctx.translate(x, footY);

      const scale = isEkrem ? 1.05 : 0.88;
      ctx.scale(scale, scale);

      // Contact shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Dynamic dance bounce & Horon rapid shoulder shimmy!
      const horonShimmy = sectionIdx === 2 ? Math.sin(time * 34) * 3 : 0;
      const bounce = -pulse * (sectionIdx === 2 ? 9 : 5) - (pose === 'up' ? 12 : 0);
      const crouch = pose === 'down' ? 14 : 0;
      const lean = pose === 'left' ? -0.18 : pose === 'right' ? 0.18 : 0;

      ctx.translate(horonShimmy, bounce + crouch);
      ctx.rotate(lean);

      // Legs
      ctx.strokeStyle = isEkrem ? '#182745' : '#262f42';
      ctx.lineWidth = 8.5;
      ctx.lineCap = 'round';
      const step = pose === 'left' ? -10 : pose === 'right' ? 10 : Math.sin(time * (6 + sectionIdx * 4)) * 5;
      ctx.beginPath();
      ctx.moveTo(-5, -36);
      ctx.lineTo(-9 + step, -2 - crouch * 0.6);
      ctx.moveTo(5, -36);
      ctx.lineTo(9 - step, -2 - crouch * 0.6);
      ctx.stroke();

      // Torso (Ekrem in crisp white rolled-sleeve shirt + navy vest/trousers, folk dancers in regional accent)
      ctx.fillStyle = isEkrem ? '#f3f5f9' : (sectionIdx === 2 ? '#1c2331' : '#2c364f');
      ctx.beginPath();
      ctx.roundRect(-14, -76, 28, 42, [9, 9, 4, 4]);
      ctx.fill();
      if (isEkrem) {
        ctx.fillStyle = '#c82333';
        ctx.fillRect(-1.5, -74, 3, 18);
      }

      // Expressive Folk Dance Arms!
      ctx.strokeStyle = isEkrem ? '#eef2f7' : '#3a4663';
      ctx.lineWidth = 7;
      ctx.beginPath();
      if (pose === 'up' || sectionIdx === 0) {
        // Heroic wide Zeybek / Upraised arms!
        ctx.moveTo(-12, -68);
        ctx.lineTo(-34, -84 - pulse * 6);
        ctx.moveTo(12, -68);
        ctx.lineTo(34, -84 - pulse * 6);
      } else if (pose === 'down') {
        // Low rhythmic knee-drop clap
        ctx.moveTo(-12, -66);
        ctx.lineTo(-26, -46);
        ctx.moveTo(12, -66);
        ctx.lineTo(26, -46);
      } else if (sectionIdx === 1) {
        // Halay linked arms + white handkerchief (mendil)!
        ctx.moveTo(-12, -68);
        ctx.lineTo(-32, -62);
        ctx.moveTo(12, -68);
        ctx.lineTo(30, -86);
      } else {
        // Horon high shoulder-linked energy!
        ctx.moveTo(-12, -68);
        ctx.lineTo(-30, -76 + horonShimmy);
        ctx.moveTo(12, -68);
        ctx.lineTo(30, -76 - horonShimmy);
      }
      ctx.stroke();

      // Halay waving white handkerchief (mendil) in right hand during Section 2!
      if (isEkrem && sectionIdx === 1) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(30, -86);
        ctx.lineTo(42, -96 + Math.sin(time * 16) * 5);
        ctx.lineTo(36, -74);
        ctx.closePath();
        ctx.fill();
      }

      // Head
      ctx.fillStyle = isEkrem ? '#f2c7a4' : '#e2b898';
      ctx.beginPath();
      ctx.arc(0, -89, 11.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2b2d38';
      ctx.beginPath();
      ctx.arc(0, -92, 11.8, Math.PI * 1.02, Math.PI * 1.98);
      ctx.fill();

      if (isEkrem) {
        ctx.strokeStyle = '#1f2430';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-8, -92, 7, 5);
        ctx.strokeRect(1, -92, 7, 5);
      }

      ctx.restore();
    }

    _drawRhythmHighway(ctx, s) {
      const L = this.layout;
      const topY = L.trackTopY;
      const botY = L.hitLineY + 32;
      const travelSec = 1.55 - s.sectionIdx * 0.16; // Faster note scroll from Zeybek -> Horon!

      // Dark obsidian glass highway panel
      ctx.save();
      ctx.fillStyle = s.feverTimer > 0 ? 'rgba(26, 20, 12, 0.86)' : 'rgba(10, 15, 28, 0.82)';
      ctx.strokeStyle = s.feverTimer > 0 ? '#ffe08a' : 'rgba(231, 190, 98, 0.34)';
      ctx.lineWidth = s.feverTimer > 0 ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.roundRect(L.trackLeft, topY, L.trackW, botY - topY, 16);
      ctx.fill();
      ctx.stroke();

      // Lane vertical dividers + tap flash glow
      for (let i = 0; i < 4; i++) {
        const lx = L.trackLeft + i * L.laneW;
        if (s.laneFlash[i] > 0) {
          const fl = ctx.createLinearGradient(0, topY, 0, botY);
          fl.addColorStop(0, 'rgba(255,255,255,0)');
          fl.addColorStop(1, LANES[i].color);
          ctx.save();
          ctx.globalAlpha = s.laneFlash[i] * 0.32;
          ctx.fillStyle = fl;
          ctx.fillRect(lx + 2, topY + 2, L.laneW - 4, botY - topY - 4);
          ctx.restore();
        }
        if (i > 0) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(lx, topY + 8);
          ctx.lineTo(lx, botY - 8);
          ctx.stroke();
        }
      }

      // Golden Hit Line across all 4 lanes
      ctx.fillStyle = s.feverTimer > 0 ? 'rgba(255, 224, 138, 0.32)' : 'rgba(231, 190, 98, 0.16)';
      ctx.fillRect(L.trackLeft + 4, L.hitLineY - 14, L.trackW - 8, 28);
      ctx.strokeStyle = '#ffe08a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(L.trackLeft + 6, L.hitLineY);
      ctx.lineTo(L.trackLeft + L.trackW - 6, L.hitLineY);
      ctx.stroke();

      // 4 Target Receptor Rings on Hit Line
      for (let i = 0; i < 4; i++) {
        const cx = this._laneX(i);
        const flash = s.laneFlash[i];
        const r = 21 + flash * 4;
        ctx.fillStyle = 'rgba(15, 22, 40, 0.9)';
        ctx.strokeStyle = flash > 0.1 ? '#ffffff' : LANES[i].color;
        ctx.lineWidth = flash > 0.1 ? 3.5 : 2.2;
        ctx.beginPath();
        ctx.arc(cx, L.hitLineY, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = flash > 0.1 ? '#ffffff' : LANES[i].color;
        ctx.font = '800 15px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(LANES[i].arrow, cx, L.hitLineY + 1);
      }

      // Falling luminous beat notes
      for (const n of s.notes) {
        if (n.hit || n.missed) continue;
        const dtNote = n.time - s.songTime;
        if (dtNote > travelSec || dtNote < -0.26) continue;

        const progress = 1 - dtNote / travelSec;
        const ny = topY + 20 + progress * (L.hitLineY - (topY + 20));
        const nx = this._laneX(n.lane);
        const laneInfo = LANES[n.lane];

        // Glowing note orb
        const glow = ctx.createRadialGradient(nx, ny, 4, nx, ny, 28);
        glow.addColorStop(0, laneInfo.color);
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(nx, ny, 28, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = laneInfo.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(nx, ny, 19, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#0f1628';
        ctx.font = '900 15px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(laneInfo.arrow, nx, ny + 1);
      }

      ctx.restore();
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
        life: 0.26,
        maxLife: 0.26
      });
    }

    _spawnConfetti(x, y, count) {
      const colors = ['#ffe08a', '#e7be62', '#f43f5e', '#34d399', '#60a5fa', '#ffffff'];
      for (let i = 0; i < count; i++) {
        const a = -Math.PI * 0.1 - Math.random() * Math.PI * 0.8;
        const spd = 150 + Math.random() * 420;
        this.state.particles.push({
          type: 'confetti',
          x: x + (Math.random() - 0.5) * 180,
          y: y + (Math.random() - 0.5) * 50,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 100,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 14,
          size: 7 + Math.random() * 5,
          color: colors[i % colors.length],
          life: 1.8 + Math.random() * 1.0,
          maxLife: 2.8
        });
      }
    }

    _addPopup(x, y, text, color, big) {
      this.state.popups.push({
        x: clamp(x, 100, this.width - 100),
        y,
        vy: big ? -72 : -52,
        text,
        color,
        big,
        life: big ? 0.92 : 0.68,
        maxLife: big ? 0.92 : 0.68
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
          pt.vy += 350 * dt;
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

  window.DanceArenaGame = DanceArenaGame;
})();
