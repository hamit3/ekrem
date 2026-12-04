(function () {
  const TARGET_STUDENTS = 40;
  const LANE_COUNT = 4;

  const ITEMS = [
    { id: 'burs', key: '1', icon: '🎓', label: 'BURS', color: '#ffe08a' },
    { id: 'yurt', key: '2', icon: '🏠', label: 'YURT', color: '#4ade80' },
    { id: 'ulasim', key: '3', icon: '🚇', label: 'ULAŞIM', color: '#60a5fa' },
    { id: 'kitap', key: '4', icon: '📘', label: 'KİTAP', color: '#f43f5e' }
  ];

  const CHEERS = [
    'BURS GELDİ!',
    'YURT ÇIKTI!',
    'ÜCRETSİZ METRO!',
    'GELECEK BİZİM!',
    'TEŞEKKÜRLER BAŞKANIM!',
    'GENÇLİK KAZANDI!'
  ];

  const HOODIES = ['#2563eb', '#059669', '#d97706', '#7c3aed', '#db2777', '#0891b2'];

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  class StudentsAidGame {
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
        hud: document.getElementById('m7Hud'),
        hearts: document.getElementById('m7Hearts'),
        bonusBar: document.getElementById('m7BonusBar'),
        bonusVal: document.getElementById('m7BonusVal'),
        phaseLabel: document.getElementById('m7PhaseLabel'),
        helpedLabel: document.getElementById('m7HelpedLabel'),
        progressFill: document.getElementById('m7ProgressFill'),
        scoreVal: document.getElementById('m7ScoreVal'),
        comboBadge: document.getElementById('m7ComboBadge'),
        muteBtn: document.getElementById('m7MuteBtn'),
        pauseBtn: document.getElementById('m7PauseBtn'),
        controlsBar: document.getElementById('m7ControlsBar'),
        btnUp: document.getElementById('m7BtnUp'),
        btnDown: document.getElementById('m7BtnDown'),
        btn0: document.getElementById('m7Btn0'),
        btn1: document.getElementById('m7Btn1'),
        btn2: document.getElementById('m7Btn2'),
        btn3: document.getElementById('m7Btn3'),
        banner: document.getElementById('stageBanner'),
        bannerEyebrow: document.getElementById('bannerEyebrow'),
        bannerTitle: document.getElementById('bannerTitle'),
        startOverlay: document.getElementById('m7StartOverlay'),
        backToHubBtn: document.getElementById('m7BackToHubBtn'),
        startBtn: document.getElementById('m7StartBtn'),
        bestStrip: document.getElementById('m7BestStrip'),
        bestScoreVal: document.getElementById('m7BestScoreVal'),
        pauseOverlay: document.getElementById('m7PauseOverlay'),
        resumeBtn: document.getElementById('m7ResumeBtn'),
        restartPauseBtn: document.getElementById('m7RestartPauseBtn'),
        hubPauseBtn: document.getElementById('m7HubPauseBtn'),
        gameOverOverlay: document.getElementById('m7GameOverOverlay'),
        goReason: document.getElementById('m7GoReason'),
        goHelped: document.getElementById('m7GoHelped'),
        goScore: document.getElementById('m7GoScore'),
        goBarriers: document.getElementById('m7GoBarriers'),
        goCombo: document.getElementById('m7GoCombo'),
        retryBtn: document.getElementById('m7RetryBtn'),
        hubGoBtn: document.getElementById('m7HubGoBtn'),
        victoryOverlay: document.getElementById('m7VictoryOverlay'),
        vicScore: document.getElementById('m7VicScore'),
        vicHelped: document.getElementById('m7VicHelped'),
        vicBarriers: document.getElementById('m7VicBarriers'),
        vicRank: document.getElementById('m7VicRank'),
        nextUnlockBanner: document.getElementById('m7NextUnlockBanner'),
        nextUnlockTitle: document.getElementById('m7NextUnlockTitle'),
        hubVictoryBtn: document.getElementById('m7HubVictoryBtn'),
        playAgainBtn: document.getElementById('m7PlayAgainBtn')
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

      const bindTap = (el, fn) => {
        if (!el) return;
        el.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (this.active && this.state.phase === 'playing') fn();
        });
      };
      bindTap(this.ui.btnUp, () => this._shiftLane(-1));
      bindTap(this.ui.btnDown, () => this._shiftLane(1));
      bindTap(this.ui.btn0, () => this._throwItem('burs'));
      bindTap(this.ui.btn1, () => this._throwItem('yurt'));
      bindTap(this.ui.btn2, () => this._throwItem('ulasim'));
      bindTap(this.ui.btn3, () => this._throwItem('kitap'));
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
      const best = this.hub.store.getBestScore('ogrencilere-yardim');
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
      if (this.state && this.state.ekrem) {
        this.state.ekrem.x = this.layout.ekremX;
        this.state.ekrem.y = this._laneY(this.state.ekrem.lane);
      }
    }

    _onResize() {
      if (!this.active) return;
      this._resizeCanvas();
    }

    _computeLayout() {
      const W = this.width;
      const H = this.height;
      const topY = Math.max(122, Math.round(H * 0.22));
      const botY = Math.min(H - 102, Math.round(H * 0.84));
      const laneH = (botY - topY) / LANE_COUNT;
      const ekremX = Math.round(clamp(W * 0.12, 62, 130));
      const failLineX = ekremX + 18;

      this.layout = { W, H, topY, botY, laneH, ekremX, failLineX };
    }

    _laneY(laneIdx) {
      return this.layout.topY + this.layout.laneH * (laneIdx + 0.5);
    }

    _initState(phase) {
      this._computeLayout();
      this.state = {
        phase, // 'briefing' | 'playing' | 'paused' | 'victory_anim' | 'victory' | 'gameover'
        time: 0,
        helped: 0,
        hearts: 3,
        maxHearts: 3,
        score: 0,
        combo: 0,
        maxCombo: 0,
        barriersBroken: 0,
        stageBannerIdx: 0,
        libraryTimer: 0, // Golden Library 5s auto-double boost!
        libraryAutoFire: 0,
        ekrem: {
          lane: 1,
          x: this.layout.ekremX,
          y: this._laneY(1),
          throwAnim: 0,
          throwCooldown: 0
        },
        students: [],
        barriers: [],
        bonuses: [],
        projectiles: [],
        spawnCooldown: 0.7,
        barrierCooldown: 4.5,
        bonusCooldown: 12.0,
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
      this._showBanner('7. GÖREV · ÜNİVERSİTE KAMPÜSÜ', 'GENÇLERE BURS, YURT & ULAŞIM DESTEĞİ');
      this._spawnStudent(1);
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

      if (['ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.repeat) return;

      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        this._shiftLane(-1);
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        this._shiftLane(1);
      } else if (e.code === 'Digit1' || e.code === 'KeyZ') {
        this._throwItem('burs');
      } else if (e.code === 'Digit2' || e.code === 'KeyX') {
        this._throwItem('yurt');
      } else if (e.code === 'Digit3' || e.code === 'KeyC') {
        this._throwItem('ulasim');
      } else if (e.code === 'Digit4' || e.code === 'KeyV') {
        this._throwItem('kitap');
      } else if (e.code === 'Space') {
        // Smart throw: if a student is in current lane, throw what they need (or clear barrier)!
        this._smartThrowCurrentLane();
      }
    }

    _onCanvasPointer(e) {
      if (!this.active || this.state.phase !== 'playing') return;
      const rect = this.canvas.getBoundingClientRect();
      const y = e.clientY - rect.top;

      if (y >= this.layout.topY && y <= this.layout.botY) {
        const lane = clamp(Math.floor((y - this.layout.topY) / this.layout.laneH), 0, LANE_COUNT - 1);
        this.state.ekrem.lane = lane;
        this._smartThrowCurrentLane();
      }
    }

    _shiftLane(delta) {
      const ek = this.state.ekrem;
      const next = clamp(ek.lane + delta, 0, LANE_COUNT - 1);
      if (next !== ek.lane) {
        ek.lane = next;
        this.audio.playFootstep(0.35);
      }
    }

    _smartThrowCurrentLane() {
      const lane = this.state.ekrem.lane;
      // Find leftmost unhelped student in this lane
      let nearest = null;
      for (const st of this.state.students) {
        if (st.helped || st.lane !== lane) continue;
        if (!nearest || st.x < nearest.x) nearest = st;
      }
      if (nearest) {
        this._throwItem(nearest.needId);
      } else {
        this._throwItem('burs');
      }
    }

    _throwItem(itemId) {
      const s = this.state;
      if (s.ekrem.throwCooldown > 0) return;

      const item = ITEMS.find((i) => i.id === itemId);
      if (!item) return;

      s.ekrem.throwCooldown = 0.16;
      s.ekrem.throwAnim = 0.25;
      this.audio.playSlapSwing();

      s.projectiles.push({
        itemId: item.id,
        icon: item.icon,
        color: item.color,
        lane: s.ekrem.lane,
        x: s.ekrem.x + 28,
        y: this._laneY(s.ekrem.lane),
        vx: 760,
        golden: s.libraryTimer > 0,
        used: false
      });
    }

    _spawnStudent(forcedLane) {
      const s = this.state;
      const progress = clamp(s.helped / TARGET_STUDENTS, 0, 1);
      const lane = forcedLane != null ? forcedLane : Math.floor(Math.random() * LANE_COUNT);
      const item = ITEMS[Math.floor(Math.random() * ITEMS.length)];
      const speed = (108 + progress * 88) * (0.9 + Math.random() * 0.25);

      s.students.push({
        lane,
        x: this.width + 45,
        y: this._laneY(lane),
        speed,
        needId: item.id,
        needIcon: item.icon,
        needKey: item.key,
        needColor: item.color,
        hoodie: HOODIES[Math.floor(Math.random() * HOODIES.length)],
        helped: false,
        cheerTimer: 0,
        walkPhase: Math.random() * 6
      });
    }

    _spawnBarrier() {
      const lane = Math.floor(Math.random() * LANE_COUNT);
      const labels = ['YÜKSEK KİRA', 'KONTENJAN DOLU'];
      this.state.barriers.push({
        lane,
        x: this.width + 40,
        y: this._laneY(lane),
        speed: 95 + clamp(this.state.helped / TARGET_STUDENTS, 0, 1) * 55,
        label: labels[Math.floor(Math.random() * labels.length)],
        broken: false
      });
    }

    _spawnLibraryBonus() {
      const lane = Math.floor(Math.random() * LANE_COUNT);
      this.state.bonuses.push({
        lane,
        x: this.width + 40,
        y: this._laneY(lane),
        speed: 145,
        phase: Math.random() * 6,
        collected: false
      });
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
      const progress = clamp(s.helped / TARGET_STUDENTS, 0, 1);

      if (s.helped >= 15 && s.stageBannerIdx < 1) {
        s.stageBannerIdx = 1;
        this.audio.playStageUp();
        this._showBanner('VİZE HAFTASI YOĞUNLUĞU!', 'YÜKSEK KİRA & KONTENJAN ENGELLERİNİ AŞ');
      } else if (s.helped >= 28 && s.stageBannerIdx < 2) {
        s.stageBannerIdx = 2;
        this.audio.playStageUp();
        this._showBanner('SON HAMLE · KAMPÜS FİNALİ', 'GENÇLİĞİN GELECEĞİNE OMUZ VER!');
      }

      // Dynamic music
      this.audio.updateMusic(dt, 0.22 + progress * 0.65, true);

      // Smooth Ekrem lane glide
      const ek = s.ekrem;
      const targetY = this._laneY(ek.lane);
      ek.y += (targetY - ek.y) * Math.min(1, dt * 18);
      if (ek.throwAnim > 0) ek.throwAnim = Math.max(0, ek.throwAnim - dt);
      if (ek.throwCooldown > 0) ek.throwCooldown = Math.max(0, ek.throwCooldown - dt);

      // Golden Library Mode (auto-fires matching golden support packages across lanes!)
      if (s.libraryTimer > 0) {
        s.libraryTimer = Math.max(0, s.libraryTimer - dt);
        s.libraryAutoFire -= dt;
        if (s.libraryAutoFire <= 0) {
          s.libraryAutoFire = 0.45;
          const targetSt = s.students.find((st) => !st.helped && st.x < this.width - 30);
          if (targetSt) {
            const item = ITEMS.find((i) => i.id === targetSt.needId);
            s.projectiles.push({
              itemId: item.id,
              icon: item.icon,
              color: '#ffe08a',
              lane: targetSt.lane,
              x: ek.x + 28,
              y: this._laneY(targetSt.lane),
              vx: 900,
              golden: true,
              used: false
            });
          }
        }
      }

      // Spawn students, barriers, and golden library bonus
      s.spawnCooldown -= dt;
      if (s.spawnCooldown <= 0 && s.students.filter((st) => !st.helped).length < 6) {
        this._spawnStudent();
        s.spawnCooldown = Math.max(0.72, 1.85 - progress * 0.92);
      }

      s.barrierCooldown -= dt;
      if (s.barrierCooldown <= 0 && progress > 0.12) {
        this._spawnBarrier();
        s.barrierCooldown = Math.max(3.2, 6.2 - progress * 2.4);
      }

      s.bonusCooldown -= dt;
      if (s.bonusCooldown <= 0) {
        this._spawnLibraryBonus();
        s.bonusCooldown = 14 + Math.random() * 5;
      }

      // Update projectiles & check hits
      for (let i = s.projectiles.length - 1; i >= 0; i--) {
        const pr = s.projectiles[i];
        pr.x += pr.vx * dt;
        if (pr.x > this.width + 60 || pr.used) {
          s.projectiles.splice(i, 1);
          continue;
        }

        // Check hit on Golden Library Bonus
        for (const bn of s.bonuses) {
          if (bn.collected || bn.lane !== pr.lane) continue;
          if (Math.abs(pr.x - bn.x) < 38) {
            bn.collected = true;
            pr.used = true;
            s.libraryTimer = 5.2;
            s.libraryAutoFire = 0.1;
            s.score += 180;
            this.audio.playStageUp();
            this._addPopup(bn.x, bn.y - 24, 'ALTIN KÜTÜPHANE! 5 SN ÇİFT DESTEK!', '#ffe08a', true);
            this._spawnConfetti(bn.x, bn.y, 40);
            break;
          }
        }
        if (pr.used) continue;

        // Check hit on Barriers (shatters Yüksek Kira / Kontenjan Dolu!)
        for (const br of s.barriers) {
          if (br.broken || br.lane !== pr.lane) continue;
          if (Math.abs(pr.x - br.x) < 38) {
            br.broken = true;
            pr.used = true;
            s.barriersBroken += 1;
            s.score += 45;
            this.audio.playSlapHit(s.combo);
            this._triggerShake(6, 0.15);
            this._addPopup(br.x, br.y - 22, 'ENGEL AŞILDI! +45', '#ffe08a', false);
            this._spawnSparkles(br.x, br.y, 12, '#ff8587');
            break;
          }
        }
        if (pr.used) continue;

        // Check hit on Students
        for (const st of s.students) {
          if (st.helped || st.lane !== pr.lane) continue;
          if (Math.abs(pr.x - st.x) < 36) {
            pr.used = true;
            if (pr.itemId === st.needId || pr.golden) {
              st.helped = true;
              st.cheerTimer = 0.65;
              s.helped += 1;
              s.combo += 1;
              if (s.combo > s.maxCombo) s.maxCombo = s.combo;
              const pts = (pr.golden ? 120 : 80) * this._comboMult();
              s.score += pts;
              this.audio.playCollect(pr.golden ? 'transcript' : 'midterm', s.combo);
              const word = CHEERS[s.helped % CHEERS.length];
              this._addPopup(st.x, st.y - 34, `${word} +${pts}`, '#ffe08a', true);
              this._spawnSparkles(st.x, st.y, 12, st.needColor);
              this._spawnRing(st.x, st.y, 14, 46, st.needColor);

              if (s.helped >= TARGET_STUDENTS) {
                this._triggerVictory();
                return;
              }
            } else {
              // Wrong item thrown at student
              s.combo = 0;
              this.audio.playHit();
              this._addPopup(st.x, st.y - 30, `YANLIŞ PAKET! (${st.needIcon} GEREKLİ)`, '#fca5a5', false);
            }
            break;
          }
        }
      }

      // Update students
      for (let i = s.students.length - 1; i >= 0; i--) {
        const st = s.students[i];
        st.y = this._laneY(st.lane);
        if (st.helped) {
          st.cheerTimer -= dt;
          if (st.cheerTimer <= 0) s.students.splice(i, 1);
          continue;
        }
        st.x -= st.speed * dt;
        st.walkPhase += dt * 10;

        if (st.x <= this.layout.failLineX) {
          s.students.splice(i, 1);
          s.hearts -= 1;
          s.combo = 0;
          s.damageFlash = 0.85;
          this._triggerShake(11, 0.28);
          this.audio.playHit();
          this._addPopup(this.layout.failLineX + 70, st.y - 20, 'ÖĞRENCİ DESTEKSİZ GEÇTİ!', '#ff5c5f', true);
          this._updateHUD();

          if (s.hearts <= 0) {
            this._triggerGameOver('3 öğrenciye destek ulaştırılamadı — şeride dokunarak veya 1-4 tuşlarıyla hızla yetiş!');
            return;
          }
        }
      }

      // Update barriers & bonuses
      for (let i = s.barriers.length - 1; i >= 0; i--) {
        const br = s.barriers[i];
        br.y = this._laneY(br.lane);
        br.x -= br.speed * dt;
        if (br.broken || br.x < this.layout.failLineX - 20) s.barriers.splice(i, 1);
      }

      for (let i = s.bonuses.length - 1; i >= 0; i--) {
        const bn = s.bonuses[i];
        bn.y = this._laneY(bn.lane);
        bn.x -= bn.speed * dt;
        if (bn.collected || bn.x < -50) s.bonuses.splice(i, 1);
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
        this.hub.store.recordScore('ogrencilere-yardim', s.score);
      }

      this.ui.goReason.textContent = reason;
      this.ui.goHelped.textContent = `${s.helped} / ${TARGET_STUDENTS}`;
      this.ui.goScore.textContent = Math.floor(s.score).toLocaleString('tr-TR');
      this.ui.goBarriers.textContent = s.barriersBroken;
      this.ui.goCombo.textContent = `x${s.maxCombo}`;

      const stamp = document.getElementById('m7FailStamp');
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
      s.helped = TARGET_STUDENTS;
      s.score += 700 + s.hearts * 120;
      this._updateHUD();
      this.audio.playVictory();

      let unlockResult = null;
      if (this.hub) {
        unlockResult = this.hub.store.completeMission('ogrencilere-yardim', s.score);
      }

      this._addPopup(this.width * 0.5, this.height * 0.4, 'GENÇLİK KAZANDI! +700', '#ffe08a', true);
      this._spawnConfetti(this.width * 0.5, this.height * 0.42, 95);

      let rank = 'Gençliğin Umudu';
      if (s.hearts === 3 && s.maxCombo >= 10) rank = 'Eğitim Kahramanı';
      else if (s.hearts >= 2) rank = 'Kampüsün Dostu';

      this.ui.vicScore.textContent = Math.floor(s.score).toLocaleString('tr-TR');
      this.ui.vicHelped.textContent = `${TARGET_STUDENTS} Öğrenci`;
      this.ui.vicBarriers.textContent = s.barriersBroken;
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
        const stamp = document.getElementById('m7ApprovedStamp');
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

      const bonusPct = s.libraryTimer > 0 ? (s.libraryTimer / 5.2) * 100 : 0;
      this.ui.bonusBar.style.width = `${bonusPct}%`;
      this.ui.bonusVal.textContent = s.libraryTimer > 0 ? `${s.libraryTimer.toFixed(1)}s` : 'HAZIR';

      const pct = clamp((s.helped / TARGET_STUDENTS) * 100, 0, 100);
      this.ui.phaseLabel.textContent = s.libraryTimer > 0 ? '📚 ALTIN KÜTÜPHANE AKTİF!' : '7. GÖREV · KAMPÜS & YURTLAR';
      this.ui.helpedLabel.textContent = `${s.helped} / ${TARGET_STUDENTS} ÖĞRENCİ`;
      this.ui.progressFill.style.width = `${pct}%`;

      this.ui.scoreVal.textContent = Math.floor(s.score).toLocaleString('tr-TR');

      if (s.combo >= 3) {
        this.ui.comboBadge.classList.remove('hidden');
        this.ui.comboBadge.textContent = `x${this._comboMult()} (${s.combo})`;
      } else {
        this.ui.comboBadge.classList.add('hidden');
      }

      // Highlight the item button needed by the leftmost student in Ekrem's current lane!
      let currentLaneNeed = null;
      let minX = Infinity;
      for (const st of s.students) {
        if (!st.helped && st.lane === s.ekrem.lane && st.x < minX) {
          minX = st.x;
          currentLaneNeed = st.needId;
        }
      }
      const btnPairs = [
        [this.ui.btn0, 'burs'],
        [this.ui.btn1, 'yurt'],
        [this.ui.btn2, 'ulasim'],
        [this.ui.btn3, 'kitap']
      ];
      for (const [btn, id] of btnPairs) {
        if (btn) btn.classList.toggle('btn-pulse', currentLaneNeed === id);
      }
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

      this._drawCampusCorridors(ctx, W, H, s);
      this._drawBonuses(ctx, s.bonuses, s.time);
      this._drawBarriers(ctx, s.barriers);
      this._drawStudents(ctx, s.students, s.time);
      this._drawProjectiles(ctx, s.projectiles);
      this._drawEkremLauncher(ctx, s.ekrem, s.libraryTimer > 0, s.time);
      this._drawParticles(ctx, s.particles);
      this._drawPopups(ctx, s.popups);

      if (s.damageFlash > 0) {
        ctx.fillStyle = `rgba(217, 42, 46, ${s.damageFlash * 0.28})`;
        ctx.fillRect(-20, -20, W + 40, H + 40);
      }

      ctx.restore();
    }

    _drawCampusCorridors(ctx, W, H, s) {
      const L = this.layout;
      // Rich deep twilight campus background
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#13203b');
      bg.addColorStop(0.5, '#1d2b46');
      bg.addColorStop(1, '#0d1322');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Campus header strip
      ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.fillRect(0, L.topY - 26, W, 24);
      ctx.fillStyle = 'rgba(231, 190, 98, 0.72)';
      ctx.font = '800 10.5px "Cinzel", Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ÜNİVERSİTE KAMPÜSÜ · YURTLAR BÖLGESİ · METRO HATTI', W * 0.5, L.topY - 10);

      // 4 Campus Corridors
      for (let i = 0; i < LANE_COUNT; i++) {
        const y = L.topY + i * L.laneH;
        const isCurrent = i === s.ekrem.lane;
        ctx.fillStyle = isCurrent
          ? (s.libraryTimer > 0 ? 'rgba(231, 190, 98, 0.16)' : 'rgba(231, 190, 98, 0.09)')
          : (i % 2 === 0 ? 'rgba(255, 255, 255, 0.03)' : 'rgba(255, 255, 255, 0.015)');
        ctx.fillRect(0, y, W, L.laneH);

        // Lane border line
        ctx.strokeStyle = isCurrent ? 'rgba(231, 190, 98, 0.42)' : 'rgba(255, 255, 255, 0.09)';
        ctx.lineWidth = isCurrent ? 1.8 : 1;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();

        // Subtle corridor floor arrows pointing toward Ekrem
        ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
        ctx.font = '700 11px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`KORİDOR ${i + 1}`, L.failLineX + 18, y + 18);
      }

      // Vertical warning threshold line behind Ekrem
      ctx.strokeStyle = 'rgba(217, 56, 58, 0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(L.failLineX, L.topY);
      ctx.lineTo(L.failLineX, L.botY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    _drawStudents(ctx, students, time) {
      for (const st of students) {
        ctx.save();
        const alpha = st.helped ? clamp(st.cheerTimer / 0.65, 0, 1) : 1;
        const jump = st.helped ? Math.abs(Math.sin(time * 22)) * -12 : Math.abs(Math.sin(st.walkPhase)) * -3;
        ctx.globalAlpha = alpha;
        ctx.translate(st.x, st.y + jump);

        // Shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
        ctx.beginPath();
        ctx.ellipse(0, 22, 16, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Backpack
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.roundRect(6, -12, 11, 18, 4);
        ctx.fill();

        // Legs
        const stride = st.helped ? 0 : Math.sin(st.walkPhase) * 6;
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 5.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-3, 6);
        ctx.lineTo(-4 - stride, 21);
        ctx.moveTo(3, 6);
        ctx.lineTo(4 + stride, 21);
        ctx.stroke();

        // Colorful campus hoodie
        ctx.fillStyle = st.hoodie;
        ctx.beginPath();
        ctx.roundRect(-10, -14, 20, 23, 6);
        ctx.fill();

        // Head
        ctx.fillStyle = '#f0c5a2';
        ctx.beginPath();
        ctx.arc(0, -22, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#252836';
        ctx.beginPath();
        ctx.arc(1, -24, 8.8, Math.PI * 0.95, Math.PI * 2.08);
        ctx.fill();

        // Need bubble clearly floating beside/above student
        if (!st.helped) {
          ctx.fillStyle = 'rgba(12, 18, 33, 0.92)';
          ctx.strokeStyle = st.needColor;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-34, -44, 68, 24, 99);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = '800 11px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`${st.needIcon} [${st.needKey}]`, 0, -32);
        }

        ctx.restore();
      }
    }

    _drawBarriers(ctx, barriers) {
      for (const br of barriers) {
        if (br.broken) continue;
        ctx.save();
        ctx.translate(br.x, br.y);
        ctx.fillStyle = 'rgba(42, 14, 20, 0.94)';
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(-38, -22, 76, 44, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ff8587';
        ctx.font = '800 8px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ENGEL · VUR', 0, -6);
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 9.5px Inter, sans-serif';
        ctx.fillText(br.label, 0, 10);
        ctx.restore();
      }
    }

    _drawBonuses(ctx, bonuses, time) {
      for (const bn of bonuses) {
        if (bn.collected) continue;
        ctx.save();
        ctx.translate(bn.x, bn.y + Math.sin(time * 6 + bn.phase) * 5);

        const glow = ctx.createRadialGradient(0, 0, 5, 0, 0, 38);
        glow.addColorStop(0, 'rgba(255, 224, 138, 0.85)');
        glow.addColorStop(1, 'rgba(255, 224, 138, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 38, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#e7be62';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 21, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = '19px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('📚', 0, 1);

        ctx.fillStyle = '#ffe08a';
        ctx.font = '800 9px Inter, sans-serif';
        ctx.fillText('ALTIN KÜTÜPHANE', 0, -29);
        ctx.restore();
      }
    }

    _drawProjectiles(ctx, projectiles) {
      for (const pr of projectiles) {
        ctx.save();
        ctx.translate(pr.x, pr.y);

        // Luminous speed trail
        const trail = ctx.createLinearGradient(-44, 0, 0, 0);
        trail.addColorStop(0, 'rgba(255, 224, 138, 0)');
        trail.addColorStop(1, pr.color);
        ctx.fillStyle = trail;
        ctx.fillRect(-44, -6, 44, 12);

        ctx.fillStyle = 'rgba(15, 22, 40, 0.92)';
        ctx.strokeStyle = pr.golden ? '#ffe08a' : pr.color;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = '18px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pr.icon, 0, 1);
        ctx.restore();
      }
    }

    _drawEkremLauncher(ctx, ek, isGolden, time) {
      ctx.save();
      ctx.translate(ek.x, ek.y);

      if (isGolden) {
        const aura = ctx.createRadialGradient(0, 0, 10, 0, 0, 48);
        aura.addColorStop(0, 'rgba(255, 224, 138, 0.5)');
        aura.addColorStop(1, 'rgba(255, 224, 138, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, 48, 0, Math.PI * 2);
        ctx.fill();
      }

      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.beginPath();
      ctx.ellipse(0, 26, 20, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Legs
      ctx.fillStyle = '#182745';
      ctx.fillRect(-8, 6, 6.5, 20);
      ctx.fillRect(1.5, 6, 6.5, 20);

      // Tailored navy jacket + white shirt + burgundy tie
      ctx.fillStyle = '#1f355c';
      ctx.beginPath();
      ctx.roundRect(-13, -18, 26, 27, 7);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, -17);
      ctx.lineTo(10, -17);
      ctx.lineTo(8, -2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c82333';
      ctx.fillRect(4, -16, 2.5, 13);

      // Throwing arm extension
      const reach = ek.throwAnim > 0 ? 18 : 6;
      ctx.strokeStyle = '#243c6b';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(4, -8);
      ctx.lineTo(14 + reach, -8);
      ctx.stroke();

      // Head
      ctx.fillStyle = '#f2c7a4';
      ctx.beginPath();
      ctx.arc(0, -28, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2b2d38';
      ctx.beginPath();
      ctx.arc(-1, -30, 10.2, Math.PI * 0.98, Math.PI * 2.02);
      ctx.fill();
      ctx.strokeStyle = '#1f2430';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(2, -31, 6, 4.5);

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
        life: 0.26,
        maxLife: 0.26
      });
    }

    _spawnConfetti(x, y, count) {
      const colors = ['#ffe08a', '#e7be62', '#34d399', '#60a5fa', '#f43f5e', '#ffffff'];
      for (let i = 0; i < count; i++) {
        const a = -Math.PI * 0.1 - Math.random() * Math.PI * 0.8;
        const spd = 140 + Math.random() * 380;
        this.state.particles.push({
          type: 'confetti',
          x: x + (Math.random() - 0.5) * 140,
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
        x: clamp(x, 115, this.width - 115),
        y,
        vy: big ? -70 : -50,
        text,
        color,
        big,
        life: big ? 0.95 : 0.7,
        maxLife: big ? 0.95 : 0.7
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

  window.StudentsAidGame = StudentsAidGame;
})();
