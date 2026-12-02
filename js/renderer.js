(function () {
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpColor(c1, c2, t) {
    const r = Math.round(lerp(c1[0], c2[0], t));
    const g = Math.round(lerp(c1[1], c2[1], t));
    const b = Math.round(lerp(c1[2], c2[2], t));
    return `rgb(${r},${g},${b})`;
  }

  class GameRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      // Pre-generated deterministic architectural silhouettes
      this.skyline = this._buildSkyline();
      this.buildings = this._buildMidBuildings();
      this.clouds = this._buildClouds();
      this.birds = this._buildBirds();

      this.resize();
    }

    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    _buildSkyline() {
      // Iconic Istanbul silhouette modules repeating cleanly across 2200px
      return [
        { type: 'hill', x: 0, w: 420, h: 70 },
        { type: 'mosque', x: 180, w: 180, h: 115, minarets: 2 },
        { type: 'galata', x: 540, w: 46, h: 150 },
        { type: 'hill', x: 480, w: 500, h: 82 },
        { type: 'mosque', x: 860, w: 220, h: 138, minarets: 4 },
        { type: 'bridge', x: 1200, w: 460, h: 118 },
        { type: 'mosque', x: 1740, w: 190, h: 120, minarets: 2 },
        { type: 'hill', x: 1620, w: 580, h: 75 }
      ];
    }

    _buildMidBuildings() {
      const items = [];
      let cursor = 0;
      const palette = [
        { wall: '#cbb99d', trim: '#e4d7be', roof: '#8f4732' },
        { wall: '#bfa78a', trim: '#dfd0ba', roof: '#7c3f2e' },
        { wall: '#d1c2a9', trim: '#ece1cd', roof: '#945139' },
        { wall: '#b8a58f', trim: '#d9cbb6', roof: '#6f3d2d' }
      ];
      for (let i = 0; i < 18; i++) {
        const w = 135 + ((i * 47) % 85);
        const h = 140 + ((i * 63) % 95);
        const style = palette[i % palette.length];
        const hasTree = i % 2 === 0;
        const hasArch = i % 3 === 0;
        items.push({ x: cursor, w, h, style, hasTree, hasArch, windows: 3 + (i % 3) });
        cursor += w + 18;
      }
      return { items, span: cursor };
    }

    _buildClouds() {
      const list = [];
      for (let i = 0; i < 9; i++) {
        list.push({
          x: i * 260 + (i % 3) * 45,
          y: 55 + (i % 4) * 38,
          w: 110 + (i % 3) * 55,
          h: 26 + (i % 2) * 14,
          speed: 8 + (i % 4) * 4
        });
      }
      return list;
    }

    _buildBirds() {
      const list = [];
      for (let i = 0; i < 7; i++) {
        list.push({
          x: 160 + i * 240,
          y: 80 + (i % 3) * 44,
          phase: i * 1.1,
          speed: 35 + (i % 3) * 16
        });
      }
      return list;
    }

    render(state) {
      const ctx = this.ctx;
      const W = this.width;
      const H = this.height;
      const groundY = state.groundY;

      ctx.save();

      // Apply subtle camera shake
      if (state.shakeTime > 0) {
        const mag = state.shakeIntensity * (state.shakeTime / state.shakeDuration);
        const sx = (Math.random() * 2 - 1) * mag;
        const sy = (Math.random() * 2 - 1) * mag * 0.7;
        ctx.translate(sx, sy);
      }

      const progress = Math.min(1, state.visualProgress);

      this._drawSky(ctx, W, H, groundY, progress, state.time);
      this._drawCloudsAndBirds(ctx, W, groundY, progress, state.time);
      this._drawIstanbulSkyline(ctx, W, groundY, state.worldScroll, progress);
      this._drawMidArchitecture(ctx, W, groundY, state.worldScroll, progress);
      this._drawSunbeams(ctx, W, groundY, progress, state.time);
      this._drawStreet(ctx, W, H, groundY, state.worldScroll, progress, state.speedRatio);

      // Beyazit University Gate when approaching finish
      if (state.gateX !== null && state.gateX < W + 450) {
        this._drawBeyazitGate(ctx, state.gateX, groundY, state.time, state.gateCrossed);
      }

      // Collectibles (exam points)
      for (let i = 0; i < state.collectibles.length; i++) {
        this._drawCollectible(ctx, state.collectibles[i], state.time);
      }

      // Obstacles & Blockers
      for (let i = 0; i < state.obstacles.length; i++) {
        this._drawObstacle(ctx, state.obstacles[i], groundY, state.time, state.player);
      }

      // Player character (Ekrem Imamoglu)
      this._drawPlayer(ctx, state.player, groundY, state.time, state.speedRatio);

      // Particles (dust, papers, sparkles, shockwaves, confetti)
      this._drawParticles(ctx, state.particles);

      // Floating combat/score popups
      this._drawPopups(ctx, state.popups);

      // High-speed wind lines
      if (state.speedRatio > 0.35 && state.phase === 'playing') {
        this._drawSpeedLines(ctx, W, H, state.speedRatio, state.time);
      }

      // Cancellation crimson pressure aura on left edge
      this._drawCancellationThreat(ctx, W, H, state);

      // Damage red flash
      if (state.damageFlash > 0) {
        ctx.fillStyle = `rgba(217, 42, 46, ${state.damageFlash * 0.36})`;
        ctx.fillRect(-20, -20, W + 40, H + 40);
      }

      ctx.restore();
    }

    _drawSky(ctx, W, H, groundY, p, time) {
      // Smoothly transition from Morning -> Afternoon -> Dramatic Sunset
      let topCol, midCol, botCol, sunCol, sunY;
      if (p < 0.5) {
        const t = p * 2;
        topCol = lerpColor([28, 56, 108], [36, 48, 86], t);
        midCol = lerpColor([89, 134, 184], [156, 118, 122], t);
        botCol = lerpColor([246, 206, 148], [244, 168, 106], t);
        sunCol = lerpColor([255, 244, 198], [255, 212, 134], t);
        sunY = lerp(groundY * 0.34, groundY * 0.42, t);
      } else {
        const t = (p - 0.5) * 2;
        topCol = lerpColor([36, 48, 86], [24, 22, 54], t);
        midCol = lerpColor([156, 118, 122], [148, 58, 74], t);
        botCol = lerpColor([244, 168, 106], [245, 126, 74], t);
        sunCol = lerpColor([255, 212, 134], [255, 162, 92], t);
        sunY = lerp(groundY * 0.42, groundY * 0.56, t);
      }

      const grad = ctx.createLinearGradient(0, 0, 0, groundY);
      grad.addColorStop(0, topCol);
      grad.addColorStop(0.55, midCol);
      grad.addColorStop(1, botCol);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, groundY + 10);

      // Sun disc + atmospheric halo
      const sunX = W * 0.74;
      const pulse = Math.sin(time * 1.4) * 4;
      const halo = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 210 + pulse);
      halo.addColorStop(0, 'rgba(255, 246, 214, 0.75)');
      halo.addColorStop(0.28, 'rgba(255, 204, 124, 0.28)');
      halo.addColorStop(1, 'rgba(255, 180, 100, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 210 + pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = sunCol;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    _drawCloudsAndBirds(ctx, W, groundY, p, time) {
      const cloudAlpha = lerp(0.26, 0.19, p);
      ctx.fillStyle = `rgba(255, 238, 216, ${cloudAlpha})`;
      const span = W + 400;
      for (const c of this.clouds) {
        const cx = ((c.x - time * c.speed) % span + span) % span - 200;
        const cy = Math.min(c.y, groundY * 0.45);
        ctx.beginPath();
        ctx.ellipse(cx, cy, c.w * 0.5, c.h * 0.45, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - c.w * 0.28, cy + 5, c.w * 0.32, c.h * 0.35, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + c.w * 0.26, cy + 4, c.w * 0.35, c.h * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Seagulls / pigeons gliding over Istanbul
      ctx.strokeStyle = 'rgba(30, 32, 48, 0.45)';
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      for (const b of this.birds) {
        const bx = ((b.x - time * b.speed) % (W + 200) + (W + 200)) % (W + 200) - 100;
        const by = b.y + Math.sin(time * 2.2 + b.phase) * 7;
        const wing = Math.sin(time * 7 + b.phase) * 5;
        ctx.beginPath();
        ctx.moveTo(bx - 8, by + wing);
        ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
        ctx.quadraticCurveTo(bx + 3, by - 4, bx + 8, by + wing);
        ctx.stroke();
      }
    }

    _drawIstanbulSkyline(ctx, W, groundY, scroll, p) {
      const span = 2200;
      const offset = (scroll * 0.12) % span;
      const baseY = groundY - 58;
      const silColor = lerpColor([58, 75, 110], [54, 34, 62], p);
      const hazeColor = lerpColor([180, 165, 165], [176, 102, 92], p);

      ctx.save();
      ctx.fillStyle = silColor;

      for (let repeat = -1; repeat <= Math.ceil(W / span) + 1; repeat++) {
        const originX = repeat * span - offset;
        for (const item of this.skyline) {
          const x = originX + item.x;
          if (x + item.w < -60 || x > W + 60) continue;

          if (item.type === 'hill') {
            ctx.beginPath();
            ctx.moveTo(x, baseY + 60);
            ctx.quadraticCurveTo(x + item.w * 0.5, baseY - item.h, x + item.w, baseY + 60);
            ctx.fill();
          } else if (item.type === 'mosque') {
            // Main dome & semi-domes
            const cx = x + item.w * 0.5;
            ctx.fillRect(x + 26, baseY - item.h * 0.48, item.w - 52, item.h * 0.48 + 58);
            ctx.beginPath();
            ctx.arc(cx, baseY - item.h * 0.48, item.w * 0.25, Math.PI, 0);
            ctx.fill();
            // Side semi domes
            ctx.beginPath();
            ctx.arc(cx - item.w * 0.24, baseY - item.h * 0.36, item.w * 0.13, Math.PI, 0);
            ctx.arc(cx + item.w * 0.24, baseY - item.h * 0.36, item.w * 0.13, Math.PI, 0);
            ctx.fill();
            // Spire finial
            ctx.fillRect(cx - 1.5, baseY - item.h * 0.78, 3, 18);
            // Slender Ottoman minarets
            const positions = item.minarets === 4
              ? [x + 8, x + 28, x + item.w - 28, x + item.w - 8]
              : [x + 14, x + item.w - 14];
            for (const mx of positions) {
              ctx.fillRect(mx - 3, baseY - item.h * 0.92, 6, item.h * 0.92 + 58);
              ctx.beginPath();
              ctx.moveTo(mx - 4, baseY - item.h * 0.92);
              ctx.lineTo(mx, baseY - item.h * 1.12);
              ctx.lineTo(mx + 4, baseY - item.h * 0.92);
              ctx.fill();
            }
          } else if (item.type === 'galata') {
            const cx = x + item.w * 0.5;
            ctx.fillRect(x + 6, baseY - item.h * 0.76, item.w - 12, item.h * 0.76 + 58);
            ctx.fillRect(x + 2, baseY - item.h * 0.79, item.w - 4, 8);
            ctx.beginPath();
            ctx.moveTo(x + 4, baseY - item.h * 0.79);
            ctx.lineTo(cx, baseY - item.h * 1.06);
            ctx.lineTo(x + item.w - 4, baseY - item.h * 0.79);
            ctx.fill();
            ctx.fillRect(cx - 1, baseY - item.h * 1.14, 2, 16);
          } else if (item.type === 'bridge') {
            // Bosphorus suspension bridge silhouette
            const p1 = x + item.w * 0.24;
            const p2 = x + item.w * 0.76;
            const topY = baseY - item.h;
            ctx.fillRect(p1 - 4, topY, 8, item.h + 50);
            ctx.fillRect(p2 - 4, topY, 8, item.h + 50);
            ctx.fillRect(x, baseY - 26, item.w, 6);
            ctx.strokeStyle = silColor;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(x, baseY - 26);
            ctx.quadraticCurveTo(x + item.w * 0.12, baseY - 40, p1, topY + 6);
            ctx.quadraticCurveTo(x + item.w * 0.5, baseY - 12, p2, topY + 6);
            ctx.quadraticCurveTo(x + item.w * 0.88, baseY - 40, x + item.w, baseY - 26);
            ctx.stroke();
          }
        }
      }

      // Soft atmospheric depth mist over skyline
      const mist = ctx.createLinearGradient(0, baseY - 90, 0, groundY);
      mist.addColorStop(0, 'rgba(255,220,185,0)');
      mist.addColorStop(1, hazeColor.replace('rgb', 'rgba').replace(')', ', 0.42)'));
      ctx.fillStyle = mist;
      ctx.fillRect(0, baseY - 90, W, 160);
      ctx.restore();
    }

    _drawMidArchitecture(ctx, W, groundY, scroll, p) {
      const span = this.buildings.span;
      const offset = (scroll * 0.36) % span;
      const baseY = groundY;
      const duskTint = p * 0.38;

      for (let repeat = -1; repeat <= Math.ceil(W / span) + 1; repeat++) {
        const originX = repeat * span - offset;
        for (const b of this.buildings.items) {
          const x = originX + b.x;
          if (x + b.w < -100 || x > W + 100) continue;

          const topY = baseY - b.h;

          // Building body
          ctx.fillStyle = b.style.wall;
          ctx.fillRect(x, topY, b.w, b.h);

          // Side shadow for 3D depth
          ctx.fillStyle = 'rgba(20, 22, 36, 0.18)';
          ctx.fillRect(x + b.w - 14, topY, 14, b.h);

          // Cornice & terracotta roof
          ctx.fillStyle = b.style.trim;
          ctx.fillRect(x - 4, topY - 6, b.w + 8, 9);
          ctx.fillStyle = b.style.roof;
          ctx.beginPath();
          ctx.moveTo(x - 6, topY - 6);
          ctx.lineTo(x + 12, topY - 22);
          ctx.lineTo(x + b.w - 12, topY - 22);
          ctx.lineTo(x + b.w + 6, topY - 6);
          ctx.closePath();
          ctx.fill();

          // Arched windows with warm dusk glow
          const rows = b.h > 180 ? 3 : 2;
          const colGap = (b.w - 28) / b.windows;
          for (let r = 0; r < rows; r++) {
            const wy = topY + 22 + r * 44;
            if (wy + 28 > baseY - 30) continue;
            for (let c = 0; c < b.windows; c++) {
              const wx = x + 16 + c * colGap;
              const lit = ((c + r + b.windows) % 3 === 0) && p > 0.35;
              ctx.fillStyle = lit ? 'rgba(255, 214, 130, 0.72)' : 'rgba(34, 44, 64, 0.56)';
              ctx.beginPath();
              ctx.roundRect(wx, wy, 14, 24, [7, 7, 1, 1]);
              ctx.fill();
              ctx.fillStyle = b.style.trim;
              ctx.fillRect(wx - 2, wy + 24, 18, 3);
            }
          }

          // Ground stone archways
          if (b.hasArch) {
            ctx.fillStyle = 'rgba(28, 32, 46, 0.42)';
            const archW = 30;
            const count = Math.floor((b.w - 20) / 42);
            for (let a = 0; a < count; a++) {
              const ax = x + 16 + a * 42;
              ctx.beginPath();
              ctx.roundRect(ax, baseY - 40, archW, 40, [15, 15, 0, 0]);
              ctx.fill();
            }
          }

          // Dusk lighting wash over buildings
          if (duskTint > 0.02) {
            ctx.fillStyle = `rgba(38, 22, 48, ${duskTint})`;
            ctx.fillRect(x, topY - 22, b.w, b.h + 22);
          }

          // Plane tree (Çınar ağacı) between buildings
          if (b.hasTree) {
            const tx = x + b.w + 9;
            ctx.fillStyle = '#47362b';
            ctx.fillRect(tx - 5, baseY - 68, 10, 68);
            const foliageBase = lerpColor([62, 98, 66], [96, 76, 52], p);
            const foliageHi = lerpColor([96, 138, 86], [148, 102, 58], p);
            ctx.fillStyle = foliageBase;
            ctx.beginPath();
            ctx.arc(tx, baseY - 82, 34, 0, Math.PI * 2);
            ctx.arc(tx - 20, baseY - 68, 24, 0, Math.PI * 2);
            ctx.arc(tx + 22, baseY - 70, 25, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = foliageHi;
            ctx.beginPath();
            ctx.arc(tx + 6, baseY - 90, 22, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Historic Istanbul streetlamps (closer parallax)
      const lampSpan = 360;
      const lampOffset = (scroll * 0.65) % lampSpan;
      for (let lx = -lampOffset; lx < W + lampSpan; lx += lampSpan) {
        ctx.fillStyle = '#1f2533';
        ctx.fillRect(lx - 2.5, groundY - 126, 5, 126);
        ctx.fillRect(lx - 7, groundY - 14, 14, 14);
        // Lantern head
        ctx.beginPath();
        ctx.moveTo(lx - 9, groundY - 126);
        ctx.lineTo(lx + 9, groundY - 126);
        ctx.lineTo(lx + 6, groundY - 140);
        ctx.lineTo(lx - 6, groundY - 140);
        ctx.closePath();
        ctx.fill();
        // Warm glow
        const glowAlpha = 0.25 + p * 0.45;
        const glow = ctx.createRadialGradient(lx, groundY - 133, 2, lx, groundY - 133, 42);
        glow.addColorStop(0, `rgba(255, 226, 145, ${glowAlpha})`);
        glow.addColorStop(1, 'rgba(255, 200, 100, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(lx, groundY - 133, 42, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _drawSunbeams(ctx, W, groundY, p, time) {
      ctx.save();
      const beamAlpha = lerp(0.06, 0.11, p);
      for (let i = 0; i < 3; i++) {
        const bx = W * (0.48 + i * 0.18) + Math.sin(time * 0.4 + i) * 20;
        const grad = ctx.createLinearGradient(bx + 120, 0, bx - 120, groundY);
        grad.addColorStop(0, `rgba(255, 224, 152, ${beamAlpha})`);
        grad.addColorStop(1, 'rgba(255, 200, 120, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(bx + 90, 0);
        ctx.lineTo(bx + 185, 0);
        ctx.lineTo(bx - 30, groundY);
        ctx.lineTo(bx - 160, groundY);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    _drawStreet(ctx, W, H, groundY, scroll, p, speedRatio) {
      // Sidewalk curb strip
      const curbGrad = ctx.createLinearGradient(0, groundY - 10, 0, groundY + 12);
      curbGrad.addColorStop(0, '#969086');
      curbGrad.addColorStop(0.5, '#7c766e');
      curbGrad.addColorStop(1, '#55514d');
      ctx.fillStyle = curbGrad;
      ctx.fillRect(0, groundY - 8, W, 16);

      // Main cobblestone avenue
      const roadGrad = ctx.createLinearGradient(0, groundY + 6, 0, H);
      roadGrad.addColorStop(0, '#444854');
      roadGrad.addColorStop(0.35, '#2e3340');
      roadGrad.addColorStop(1, '#181c26');
      ctx.fillStyle = roadGrad;
      ctx.fillRect(0, groundY + 6, W, H - groundY);

      // Warm sunlight reflection sheen on cobblestones
      const sheen = ctx.createLinearGradient(0, groundY + 6, 0, groundY + 68);
      sheen.addColorStop(0, `rgba(255, 204, 134, ${0.14 + p * 0.08})`);
      sheen.addColorStop(1, 'rgba(255, 204, 134, 0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(0, groundY + 6, W, 68);

      // Scrolling tram rails (Beyazit - Kabatas T1 vibe!)
      ctx.fillStyle = 'rgba(218, 226, 240, 0.25)';
      ctx.fillRect(0, groundY + 18, W, 2.5);
      ctx.fillRect(0, groundY + 34, W, 2.5);

      // Scrolling cobblestone joints
      const tileW = 56;
      const offset = scroll % tileW;
      ctx.strokeStyle = 'rgba(18, 21, 30, 0.34)';
      ctx.lineWidth = 1.5;
      for (let x = -offset; x < W + tileW; x += tileW) {
        ctx.beginPath();
        ctx.moveTo(x, groundY + 8);
        ctx.lineTo(x - 16, groundY + 58);
        ctx.stroke();

        // Subtle stone highlight
        ctx.fillStyle = 'rgba(255, 240, 215, 0.045)';
        ctx.fillRect(x + 6, groundY + 11, 22, 5);
      }

      // Curbstone joints
      const curbW = 48;
      const curbOff = scroll % curbW;
      ctx.strokeStyle = 'rgba(30, 28, 26, 0.35)';
      for (let x = -curbOff; x < W + curbW; x += curbW) {
        ctx.beginPath();
        ctx.moveTo(x, groundY - 8);
        ctx.lineTo(x, groundY + 8);
        ctx.stroke();
      }
    }

    _drawBeyazitGate(ctx, x, groundY, time, crossed) {
      ctx.save();
      const gateW = 300;
      const gateH = 265;
      const topY = groundY - gateH;

      // Golden beacon behind gate
      const glow = ctx.createRadialGradient(x + gateW * 0.5, groundY - 90, 20, x + gateW * 0.5, groundY - 90, 240);
      glow.addColorStop(0, 'rgba(255, 225, 130, 0.55)');
      glow.addColorStop(0.55, 'rgba(244, 190, 74, 0.16)');
      glow.addColorStop(1, 'rgba(244, 190, 74, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x + gateW * 0.5, groundY - 90, 240, 0, Math.PI * 2);
      ctx.fill();

      // Side flanking stone wings
      const stoneGrad = ctx.createLinearGradient(x, topY, x + gateW, groundY);
      stoneGrad.addColorStop(0, '#ece2cd');
      stoneGrad.addColorStop(0.5, '#dfd0b3');
      stoneGrad.addColorStop(1, '#c7b38f');
      ctx.fillStyle = stoneGrad;

      // Left and right piers
      ctx.fillRect(x, topY + 55, 76, gateH - 55);
      ctx.fillRect(x + gateW - 76, topY + 55, 76, gateH - 55);
      // Central monumental portal body
      ctx.fillRect(x + 62, topY + 18, gateW - 124, 96);

      // Decorative crown arch top
      ctx.beginPath();
      ctx.arc(x + gateW * 0.5, topY + 28, 56, Math.PI, 0);
      ctx.fill();

      // Golden Ottoman emblem medallion on crown
      ctx.fillStyle = '#d49d32';
      ctx.beginPath();
      ctx.arc(x + gateW * 0.5, topY + 16, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff0b8';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Monumental central archway opening
      ctx.fillStyle = 'rgba(255, 242, 200, 0.28)';
      ctx.beginPath();
      ctx.moveTo(x + 88, groundY);
      ctx.lineTo(x + 88, groundY - 120);
      ctx.arc(x + gateW * 0.5, groundY - 120, 62, Math.PI, 0);
      ctx.lineTo(x + gateW - 88, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#9c8357';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Side smaller decorative arches
      ctx.fillStyle = 'rgba(38, 42, 56, 0.35)';
      ctx.beginPath();
      ctx.roundRect(x + 20, groundY - 115, 36, 115, [18, 18, 0, 0]);
      ctx.roundRect(x + gateW - 56, groundY - 115, 36, 115, [18, 18, 0, 0]);
      ctx.fill();

      // Ornate gold-framed plaque: İSTANBUL ÜNİVERSİTESİ
      ctx.fillStyle = '#18243d';
      ctx.fillRect(x + 70, topY + 50, gateW - 140, 34);
      ctx.strokeStyle = '#e7be62';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 70, topY + 50, gateW - 140, 34);

      ctx.fillStyle = '#ffe599';
      ctx.font = '700 11.5px "Cinzel", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('İSTANBUL ÜNİVERSİTESİ', x + gateW * 0.5, topY + 71);

      // Floating glowing Diploma pedestal inside the gate
      if (!crossed) {
        const dipY = groundY - 62 + Math.sin(time * 4) * 6;
        const dipX = x + gateW * 0.5;
        ctx.save();
        ctx.translate(dipX, dipY);
        ctx.rotate(-0.12);
        ctx.fillStyle = '#fff8df';
        ctx.strokeStyle = '#d49d32';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(-24, -15, 48, 30, 4);
        ctx.fill();
        ctx.stroke();
        // Red ribbon
        ctx.fillStyle = '#d9383a';
        ctx.fillRect(-5, -15, 10, 30);
        ctx.fillStyle = '#ffe08a';
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
    }

    _drawCollectible(ctx, item, time) {
      if (item.collected) return;
      ctx.save();
      const bob = Math.sin(time * 5 + item.phase) * 5;
      const x = item.x;
      const y = item.y + bob;
      ctx.translate(x, y);

      // Ambient glow
      const glowRadius = item.tier === 'transcript' ? 38 : item.tier === 'midterm' ? 32 : 25;
      const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, glowRadius);
      if (item.tier === 'transcript') {
        glow.addColorStop(0, 'rgba(64, 232, 160, 0.72)');
        glow.addColorStop(0.55, 'rgba(247, 214, 122, 0.35)');
        glow.addColorStop(1, 'rgba(247, 214, 122, 0)');
      } else if (item.tier === 'midterm') {
        glow.addColorStop(0, 'rgba(255, 224, 120, 0.78)');
        glow.addColorStop(1, 'rgba(255, 190, 70, 0)');
      } else {
        glow.addColorStop(0, 'rgba(255, 232, 160, 0.55)');
        glow.addColorStop(1, 'rgba(255, 210, 100, 0)');
      }
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(Math.sin(time * 3 + item.phase) * 0.1);

      if (item.tier === 'transcript') {
        // Golden transcript folder + emerald ribbon
        ctx.fillStyle = '#f5cb5c';
        ctx.strokeStyle = '#fff5cc';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-18, -22, 36, 44, 5);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#189e64';
        ctx.fillRect(-18, -5, 36, 10);
        ctx.fillStyle = '#1d2436';
        ctx.font = '800 9px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('TRANS', 0, -10);
        ctx.fillStyle = '#ffffff';
        ctx.fillText('+1 HAK', 0, 3);
      } else {
        // Exam Sheet with crisp 100 / AA mark
        const w = item.tier === 'midterm' ? 30 : 25;
        const h = item.tier === 'midterm' ? 36 : 31;
        ctx.fillStyle = item.tier === 'midterm' ? '#fff7dc' : '#fcfaf4';
        ctx.strokeStyle = item.tier === 'midterm' ? '#e5aa32' : '#c8b896';
        ctx.lineWidth = item.tier === 'midterm' ? 2.4 : 1.6;
        ctx.beginPath();
        ctx.roundRect(-w / 2, -h / 2, w, h, 4);
        ctx.fill();
        ctx.stroke();

        // Faux exam lines
        ctx.fillStyle = 'rgba(40, 50, 72, 0.22)';
        ctx.fillRect(-w / 2 + 4, 3, w - 8, 2);
        ctx.fillRect(-w / 2 + 4, 8, w - 12, 2);

        // Red/Gold Grade
        ctx.fillStyle = item.tier === 'midterm' ? '#c97b0b' : '#cf2e32';
        ctx.font = item.tier === 'midterm' ? '800 12px Inter, sans-serif' : '800 11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(item.tier === 'midterm' ? 'AA' : '100', 0, -2);
      }

      ctx.restore();
    }

    _drawObstacle(ctx, obs, groundY, time, player) {
      ctx.save();

      if (obs.kind === 'blocker' || obs.kind === 'heavy_blocker') {
        this._drawBlocker(ctx, obs, groundY, time, player);
        ctx.restore();
        return;
      }

      // Ground contact shadow
      ctx.fillStyle = 'rgba(10, 12, 20, 0.34)';
      ctx.beginPath();
      ctx.ellipse(obs.x + obs.w * 0.5, groundY + 6, obs.w * 0.55, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      if (obs.kind === 'files') {
        // Realistic stacked bureaucracy dossier folders tied with red ribbon
        const x = obs.x;
        const y = obs.y;
        const w = obs.w;
        const h = obs.h;
        const layers = 5;
        const lh = h / layers;
        for (let i = 0; i < layers; i++) {
          const ly = y + i * lh;
          const jitter = (i % 2 === 0 ? -2 : 2);
          ctx.fillStyle = i % 2 === 0 ? '#e8dcc0' : '#f4eee0';
          ctx.strokeStyle = '#a69474';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(x + jitter, ly, w, lh - 1, 2);
          ctx.fill();
          ctx.stroke();
          // Spine tab
          ctx.fillStyle = '#c4513d';
          ctx.fillRect(x + jitter + 4, ly + 2, 7, lh - 5);
        }
        // Red twine wrap
        ctx.fillStyle = '#c92a2e';
        ctx.fillRect(x + w * 0.5 - 3, y, 6, h);
        // Top red stamp badge
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(x + 6, y - 10, w - 12, 13);
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 8.5px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('DOSYA', x + w * 0.5, y - 1);
      } else if (obs.kind === 'barricade') {
        const x = obs.x;
        const y = obs.y;
        const w = obs.w;
        const h = obs.h;
        // Metal legs
        ctx.strokeStyle = '#3c4354';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(x + 8, y + 6);
        ctx.lineTo(x + 2, y + h);
        ctx.moveTo(x + w - 8, y + 6);
        ctx.lineTo(x + w - 2, y + h);
        ctx.stroke();

        // Red-white hazard board
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(x, y + 4, w, 24, 4);
        ctx.clip();
        ctx.fillStyle = '#f8f9fa';
        ctx.fillRect(x, y + 4, w, 24);
        ctx.fillStyle = '#d93232';
        for (let sx = -20; sx < w + 20; sx += 22) {
          ctx.beginPath();
          ctx.moveTo(x + sx, y + 4);
          ctx.lineTo(x + sx + 11, y + 4);
          ctx.lineTo(x + sx + 2, y + 28);
          ctx.lineTo(x + sx - 9, y + 28);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        ctx.strokeStyle = '#202634';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(x, y + 4, w, 24, 4);
        ctx.stroke();

        // Small red "İPTAL" sign on barricade
        ctx.fillStyle = '#181e2c';
        ctx.fillRect(x + w * 0.5 - 22, y + 32, 44, 15);
        ctx.fillStyle = '#ff6b6b';
        ctx.font = '800 9px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ENGEL', x + w * 0.5, y + 43);
      } else if (obs.kind === 'tall_barrier') {
        // Tall official red-ribbon double barrier (Double Jump!)
        const x = obs.x;
        const y = obs.y;
        const w = obs.w;
        const h = obs.h;
        ctx.fillStyle = '#2b3242';
        ctx.fillRect(x + 4, y, 7, h);
        ctx.fillRect(x + w - 11, y, 7, h);

        // Two horizontal hazard beams
        for (const offset of [6, 36]) {
          ctx.fillStyle = '#c8282b';
          ctx.beginPath();
          ctx.roundRect(x - 2, y + offset, w + 4, 20, 4);
          ctx.fill();
          ctx.fillStyle = '#fff5e0';
          ctx.font = '800 9.5px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(offset === 6 ? 'KOMİSYON' : 'GEÇİŞ YOK', x + w * 0.5, y + offset + 13.5);
        }
      } else if (obs.kind === 'flying_stamp') {
        // Overhead flying red cancellation rubber stamp -> Duck/Slide under!
        const cx = obs.x + obs.w * 0.5;
        const cy = obs.y + obs.h * 0.5 + Math.sin(time * 9 + obs.phase) * 3;
        ctx.save();
        ctx.translate(cx, cy);

        // Red danger motion trail
        const trail = ctx.createLinearGradient(0, 0, 88, 0);
        trail.addColorStop(0, 'rgba(220, 38, 38, 0.38)');
        trail.addColorStop(1, 'rgba(220, 38, 38, 0)');
        ctx.fillStyle = trail;
        ctx.fillRect(10, -14, 88, 28);

        // Wooden stamp handle
        ctx.fillStyle = '#7c4a26';
        ctx.beginPath();
        ctx.arc(0, -24, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-6, -20, 12, 16);

        // Heavy stamp base
        ctx.fillStyle = '#252a38';
        ctx.beginPath();
        ctx.roundRect(-34, -6, 68, 16, 4);
        ctx.fill();

        // Glowing red rubber plate
        ctx.fillStyle = '#e02d32';
        ctx.fillRect(-32, 9, 64, 9);
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 9.5px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('İPTAL DAMGASI', 0, 5);

        // Down-arrow duck cue
        ctx.fillStyle = 'rgba(255, 224, 138, 0.85)';
        ctx.font = '700 10px Inter, sans-serif';
        ctx.fillText('↓ EĞİL', 0, 32);

        ctx.restore();
      }

      ctx.restore();
    }

    _drawBlocker(ctx, obs, groundY, time, player) {
      const cx = obs.x + obs.w * 0.5;
      const footY = obs.y + obs.h;
      const isHeavy = obs.kind === 'heavy_blocker';

      // Shadow (fades if slapped into the air)
      if (!obs.slapped) {
        ctx.fillStyle = 'rgba(10, 12, 20, 0.38)';
        ctx.beginPath();
        ctx.ellipse(cx, groundY + 6, isHeavy ? 28 : 22, 7, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.translate(cx, footY);

      if (obs.slapped) {
        ctx.translate(0, -48);
        ctx.rotate(obs.spin);
        ctx.translate(0, 48);
        ctx.globalAlpha = Math.max(0, 1 - obs.slapAge * 0.9);
      }

      const scale = isHeavy ? 1.12 : 1.0;
      ctx.scale(scale, scale);

      const walkCycle = obs.slapped ? 0 : Math.sin(time * 10 + obs.phase);

      // Target indicator ring when inside slap reach!
      if (!obs.slapped) {
        const dist = obs.x - (player.x + player.w);
        if (dist < 170 && dist > -30) {
          const pulse = 0.65 + Math.sin(time * 18) * 0.35;
          ctx.save();
          ctx.strokeStyle = `rgba(255, 214, 102, ${pulse})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, -52, 34 + pulse * 4, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#ffe08a';
          ctx.font = '800 11px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('✋ TOKAT!', 0, -100);
          ctx.restore();
        }
      }

      // Legs (dark charcoal slacks)
      this._drawLimb(ctx, -4, -36, -6 - walkCycle * 10, -18, -8 - walkCycle * 14, 0, 8, '#1b1f2c', '#12151f');
      this._drawLimb(ctx, 4, -36, 6 + walkCycle * 10, -18, 8 + walkCycle * 14, 0, 8, '#262b3b', '#171a26');

      // Suit torso (stern dark overcoat)
      ctx.fillStyle = isHeavy ? '#1a1c28' : '#252a38';
      ctx.beginPath();
      ctx.roundRect(-15, -76, 30, 44, [8, 8, 4, 4]);
      ctx.fill();

      // White shirt V & dark crimson tie
      ctx.fillStyle = '#e5e7eb';
      ctx.beginPath();
      ctx.moveTo(-6, -75);
      ctx.lineTo(0, -61);
      ctx.lineTo(6, -75);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#9f1c20';
      ctx.fillRect(-1.5, -73, 3, 18);

      // Head facing LEFT (blocking Ekrem!)
      ctx.fillStyle = '#dfb594';
      ctx.beginPath();
      ctx.arc(-1, -88, 12, 0, Math.PI * 2);
      ctx.fill();

      // Stern dark hair
      ctx.fillStyle = '#242228';
      ctx.beginPath();
      ctx.arc(0, -91, 12.2, Math.PI * 1.05, Math.PI * 2.08);
      ctx.fill();

      // Dark sunglasses / stern brow
      ctx.fillStyle = '#11131b';
      ctx.fillRect(-12, -91, 11, 5);
      if (obs.slapped) {
        // Surprised mouth when slapped
        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath();
        ctx.arc(-6, -81, 3.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Frown
        ctx.strokeStyle = '#5c3c28';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-10, -81);
        ctx.lineTo(-4, -82);
        ctx.stroke();
      }

      // Outstretched blocking arm holding "İPTAL!" clipboard / red stamp sign
      ctx.strokeStyle = isHeavy ? '#1a1c28' : '#252a38';
      ctx.lineWidth = 7.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-8, -66);
      ctx.lineTo(-26, -58 + walkCycle * 3);
      ctx.stroke();

      // Sign / Clipboard ("İPTAL!" or "DUR!")
      ctx.save();
      ctx.translate(-32, -62 + walkCycle * 3);
      ctx.rotate(obs.slapped ? 0.9 : -0.08);
      ctx.fillStyle = '#d62828';
      ctx.strokeStyle = '#fff0f0';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-13, -18, 26, 32, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 8px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isHeavy ? 'RET!' : 'İPTAL', 0, 1);
      ctx.restore();

      ctx.restore();
    }

    _drawPlayer(ctx, p, groundY, time, speedRatio) {
      const cx = p.x + p.w * 0.5;
      const footY = p.y + p.h;
      const altitude = Math.max(0, groundY - footY);

      // Ground contact shadow shrinks with altitude
      const shadowScale = Math.max(0.35, 1 - altitude / 240);
      ctx.fillStyle = `rgba(10, 14, 24, ${0.42 * shadowScale})`;
      ctx.beginPath();
      ctx.ellipse(cx, groundY + 6, (p.sliding ? 34 : 24) * shadowScale, 7 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, footY);

      // Invulnerability blink after hit
      if (p.invulnTimer > 0 && Math.floor(time * 22) % 2 === 0) {
        ctx.globalAlpha = 0.45;
      }

      if (p.sliding) {
        this._drawPlayerSlide(ctx, p, time);
      } else {
        this._drawPlayerRunOrJump(ctx, p, time, speedRatio);
      }

      // Dramatic Slap Arc FX when slapping!
      if (p.slapAnimTimer > 0) {
        const progress = 1 - p.slapAnimTimer / p.slapAnimDuration;
        this._drawSlapArc(ctx, progress, p.sliding);
      }

      ctx.restore();
    }

    _drawPlayerRunOrJump(ctx, p, time, speedRatio) {
      const airborne = !p.onGround;
      const cycle = p.runPhase;
      const lean = airborne ? (p.vy < 0 ? 0.14 : 0.24) : 0.16 + speedRatio * 0.12;
      const bob = airborne ? 0 : Math.abs(Math.sin(cycle)) * -6;

      ctx.translate(0, bob);

      // Compute leg poses
      let lKneeX, lKneeY, lFootX, lFootY;
      let rKneeX, rKneeY, rFootX, rFootY;

      if (airborne) {
        // Athletic mid-air hurdle tuck
        lKneeX = 14; lKneeY = -28; lFootX = 4; lFootY = -12;
        rKneeX = -10; rKneeY = -22; rFootX = -22; rFootY = -10;
      } else {
        const s1 = Math.sin(cycle);
        const c1 = Math.cos(cycle);
        const s2 = Math.sin(cycle + Math.PI);
        const c2 = Math.cos(cycle + Math.PI);

        lKneeX = s1 * 17 + 4;
        lKneeY = -21 + Math.max(0, -c1) * -6;
        lFootX = s1 * 23 - (c1 > 0 ? c1 * 10 : 0);
        lFootY = Math.min(0, -Math.max(0, -c1) * 14);

        rKneeX = s2 * 17 + 4;
        rKneeY = -21 + Math.max(0, -c2) * -6;
        rFootX = s2 * 23 - (c2 > 0 ? c2 * 10 : 0);
        rFootY = Math.min(0, -Math.max(0, -c2) * 14);
      }

      // Back arm
      const armSwing = airborne ? -0.6 : Math.sin(cycle + Math.PI);
      this._drawLimb(
        ctx,
        -2, -68,
        -6 + armSwing * 14, -54,
        2 + armSwing * 22, -46 - Math.abs(armSwing) * 4,
        7, '#162542', '#e4b898'
      );

      // Back leg (navy tailored trousers + dark dress shoe)
      this._drawLimb(ctx, -3, -38, rKneeX, rKneeY, rFootX, rFootY, 9, '#16233b', '#141720');
      this._drawShoe(ctx, rFootX, rFootY);

      // Front leg
      this._drawLimb(ctx, 3, -38, lKneeX, lKneeY, lFootX, lFootY, 9.5, '#1e3052', '#171a24');
      this._drawShoe(ctx, lFootX, lFootY);

      // Torso (tailored slim-fit navy suit jacket, leaning forward dynamically)
      ctx.save();
      ctx.translate(0, -40);
      ctx.rotate(lean);

      // Fluttering jacket coattail
      const tailFlutter = Math.sin(time * 22) * (3 + speedRatio * 4);
      ctx.fillStyle = '#182847';
      ctx.beginPath();
      ctx.moveTo(-14, -10);
      ctx.lineTo(-22 - speedRatio * 8, 6 + tailFlutter * 0.4);
      ctx.lineTo(-4, 4);
      ctx.closePath();
      ctx.fill();

      // Main navy suit torso
      const suitGrad = ctx.createLinearGradient(-14, -38, 16, 4);
      suitGrad.addColorStop(0, '#243a63');
      suitGrad.addColorStop(1, '#162542');
      ctx.fillStyle = suitGrad;
      ctx.beginPath();
      ctx.roundRect(-14, -38, 28, 42, [9, 9, 4, 4]);
      ctx.fill();

      // Crisp white dress shirt collar & chest
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(2, -38);
      ctx.lineTo(13, -38);
      ctx.lineTo(11, -18);
      ctx.closePath();
      ctx.fill();

      // Suit lapel highlight
      ctx.strokeStyle = '#324d80';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(1, -37);
      ctx.lineTo(8, -18);
      ctx.stroke();

      // Iconic fluttering red/burgundy tie
      const tieWave = Math.sin(time * 20) * 3;
      ctx.fillStyle = '#c82333';
      ctx.beginPath();
      ctx.moveTo(7, -36);
      ctx.lineTo(11, -36);
      ctx.lineTo(-5 - speedRatio * 10, -14 + tieWave);
      ctx.lineTo(-9 - speedRatio * 10, -16 + tieWave);
      ctx.closePath();
      ctx.fill();

      // Head (expressive stylized realistic side-3/4 profile)
      ctx.save();
      ctx.translate(4, -50);
      ctx.rotate(-lean * 0.45);

      // Neck
      ctx.fillStyle = '#d9a986';
      ctx.fillRect(-5, 6, 9, 8);

      // Head silhouette
      const skinGrad = ctx.createRadialGradient(4, -3, 2, 0, 0, 15);
      skinGrad.addColorStop(0, '#f3cba9');
      skinGrad.addColorStop(1, '#d7a17d');
      ctx.fillStyle = skinGrad;
      ctx.beginPath();
      ctx.ellipse(1, -2, 12.5, 13.5, 0.08, 0, Math.PI * 2);
      ctx.fill();

      // Distinctive nose profile
      ctx.fillStyle = '#e4b38f';
      ctx.beginPath();
      ctx.moveTo(12, -5);
      ctx.lineTo(16, -1);
      ctx.lineTo(12, 2);
      ctx.closePath();
      ctx.fill();

      // Combed-back dark hair with subtle silver temple accent
      ctx.fillStyle = '#2b2d38';
      ctx.beginPath();
      ctx.moveTo(-11, -2);
      ctx.quadraticCurveTo(-13, -17, 4, -16);
      ctx.quadraticCurveTo(12, -16, 11, -10);
      ctx.quadraticCurveTo(2, -11, -3, -7);
      ctx.quadraticCurveTo(-8, -5, -10, 2);
      ctx.closePath();
      ctx.fill();
      // Subtle silver side temple highlight
      ctx.fillStyle = 'rgba(215, 222, 234, 0.55)';
      ctx.fillRect(-6, -7, 4, 5);

      // Thin-rimmed signature glasses with crisp glint
      ctx.strokeStyle = '#1f2430';
      ctx.lineWidth = 1.6;
      ctx.fillStyle = 'rgba(215, 240, 255, 0.35)';
      ctx.beginPath();
      ctx.roundRect(4, -7.5, 9, 6.2, 2);
      ctx.fill();
      ctx.stroke();
      // Glasses arm
      ctx.beginPath();
      ctx.moveTo(-4, -4.5);
      ctx.lineTo(4, -4.5);
      ctx.stroke();
      // Lens shine
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.fillRect(6, -6.5, 2.5, 1.5);

      // Focused eye & determined smile/expression
      ctx.fillStyle = '#141720';
      ctx.beginPath();
      ctx.arc(9, -4.4, 1.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#8b5139';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (p.slapAnimTimer > 0) {
        // Confident battle shout / grin
        ctx.arc(8, 4, 3, 0, Math.PI);
      } else {
        ctx.moveTo(6, 5);
        ctx.quadraticCurveTo(9.5, 6.2, 12, 4.4);
      }
      ctx.stroke();

      ctx.restore(); // end head

      // Front arm (either running swing OR dramatic forward slap extension!)
      if (p.slapAnimTimer > 0) {
        const t = 1 - p.slapAnimTimer / p.slapAnimDuration;
        const reach = Math.sin(Math.min(1, t * 1.45) * Math.PI * 0.65);
        const elbowX = 14 + reach * 16;
        const elbowY = -28 - reach * 4;
        const handX = 24 + reach * 34;
        const handY = -30 - reach * 6;
        this._drawLimb(ctx, 2, -30, elbowX, elbowY, handX, handY, 8, '#243a63', '#f0c4a0');
        // Open slapping palm
        ctx.fillStyle = '#f3cba9';
        ctx.beginPath();
        ctx.ellipse(handX + 4, handY, 7, 5, -0.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const fSwing = airborne ? 0.7 : Math.sin(cycle);
        this._drawLimb(
          ctx,
          2, -29,
          -2 + fSwing * 15, -16,
          10 + fSwing * 20, -14 - Math.max(0, fSwing) * 8,
          7.5, '#263e6b', '#f0c4a0'
        );
      }

      ctx.restore(); // end torso
    }

    _drawPlayerSlide(ctx, p, time) {
      // Sleek low power-slide pose under flying red stamps!
      ctx.save();
      // Extended front sliding leg
      this._drawLimb(ctx, -6, -12, 14, -10, 32, -5, 9, '#1e3052', '#171a24');
      this._drawShoe(ctx, 32, -4);
      // Tucked back leg
      this._drawLimb(ctx, -10, -10, -2, -18, -14, -5, 8.5, '#16233b', '#141720');

      // Reclined suit torso
      ctx.save();
      ctx.translate(-12, -16);
      ctx.rotate(-0.88);
      ctx.fillStyle = '#1e3257';
      ctx.beginPath();
      ctx.roundRect(-12, -32, 24, 34, 7);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, -32, 8, 12);
      ctx.fillStyle = '#c82333';
      ctx.fillRect(2, -30, 4, 16);

      // Head tucked forward looking ahead
      ctx.translate(2, -42);
      ctx.rotate(0.72);
      ctx.fillStyle = '#ecc09c';
      ctx.beginPath();
      ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2b2d38';
      ctx.beginPath();
      ctx.arc(-1, -3, 11.5, Math.PI * 0.95, Math.PI * 2.02);
      ctx.fill();
      ctx.strokeStyle = '#1f2430';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(3, -5, 8, 5);

      ctx.restore();
      ctx.restore();
    }

    _drawSlapArc(ctx, progress, sliding) {
      ctx.save();
      const yOff = sliding ? -24 : -66;
      const alpha = Math.max(0, 1 - progress * 1.15);
      const radius = 44 + progress * 24;

      // Sweeping golden-white kinetic crescent
      ctx.strokeStyle = `rgba(255, 232, 150, ${alpha * 0.9})`;
      ctx.lineWidth = 10 * (1 - progress * 0.7);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(16, yOff, radius, -0.95 + progress * 0.4, 0.55 + progress * 0.25);
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.75})`;
      ctx.lineWidth = 4 * (1 - progress * 0.6);
      ctx.beginPath();
      ctx.arc(20, yOff, radius - 8, -0.8 + progress * 0.35, 0.45 + progress * 0.2);
      ctx.stroke();
      ctx.restore();
    }

    _drawLimb(ctx, x1, y1, mx, my, x2, y2, width, upperCol, lowerCol) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = upperCol;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(mx, my);
      ctx.stroke();

      ctx.strokeStyle = upperCol;
      ctx.lineWidth = width * 0.86;
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Hand / cuff accent
      if (lowerCol && (lowerCol.startsWith('#e') || lowerCol.startsWith('#f'))) {
        ctx.fillStyle = lowerCol;
        ctx.beginPath();
        ctx.arc(x2, y2, width * 0.52, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _drawShoe(ctx, x, y) {
      ctx.fillStyle = '#141720';
      ctx.beginPath();
      ctx.ellipse(x + 4, y - 2, 8.5, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(x + 3, y - 4, 5, 1.4);
    }

    _drawParticles(ctx, particles) {
      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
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
        } else if (pt.type === 'paper') {
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot);
          ctx.scale(1, Math.cos(pt.rot * 1.7));
          ctx.fillStyle = pt.color;
          ctx.fillRect(-pt.size * 0.6, -pt.size * 0.4, pt.size * 1.2, pt.size * 0.85);
          ctx.fillStyle = 'rgba(200, 40, 44, 0.55)';
          ctx.fillRect(-pt.size * 0.35, -1.5, pt.size * 0.7, 2.5);
        } else if (pt.type === 'confetti') {
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot);
          ctx.fillStyle = pt.color;
          ctx.fillRect(-pt.size * 0.5, -pt.size * 0.25, pt.size, pt.size * 0.5);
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
      for (let i = 0; i < popups.length; i++) {
        const pop = popups[i];
        const t = 1 - pop.life / pop.maxLife;
        const alpha = pop.life < 0.28 ? pop.life / 0.28 : 1;
        const scale = t < 0.14 ? 0.65 + (t / 0.14) * 0.5 : 1.05 - Math.min(0.1, (t - 0.14) * 0.2);

        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.translate(pop.x, pop.y);
        ctx.scale(scale, scale);

        ctx.font = pop.big
          ? '800 22px "Cinzel", Inter, sans-serif'
          : '800 16px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(12, 16, 28, 0.85)';
        ctx.strokeText(pop.text, 0, 0);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, 0, 0);

        ctx.restore();
      }
    }

    _drawSpeedLines(ctx, W, H, speedRatio, time) {
      ctx.save();
      const intensity = (speedRatio - 0.35) / 0.65;
      ctx.strokeStyle = `rgba(255, 240, 210, ${0.14 * intensity})`;
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 12; i++) {
        const y = ((i * 97 + Math.floor(time * 240)) % H);
        const len = 70 + (i % 4) * 45;
        const x = W - (((time * 1800 + i * 230) % (W + 240)));
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + len, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    _drawCancellationThreat(ctx, W, H, state) {
      if (state.phase !== 'playing') return;
      const dangerLevel = (3 - state.hearts) * 0.34 + state.speedRatio * 0.18;
      const pulse = 0.75 + Math.sin(state.time * (3.5 + dangerLevel * 5)) * 0.25;
      const grad = ctx.createLinearGradient(0, 0, 150 + dangerLevel * 90, 0);
      grad.addColorStop(0, `rgba(195, 24, 32, ${Math.min(0.45, dangerLevel * 0.42 * pulse)})`);
      grad.addColorStop(1, 'rgba(195, 24, 32, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 260, H);

      // Subtle drifting "İPTAL DALGASI" watermark on left edge when down to 1 heart
      if (state.hearts === 1) {
        ctx.save();
        ctx.globalAlpha = 0.22 * pulse;
        ctx.translate(34, H * 0.5);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = '#ff5a5f';
        ctx.font = '800 14px "Cinzel", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('İPTAL RİSKİ YÜKSEK', 0, 0);
        ctx.restore();
      }
    }
  }

  window.GameRenderer = GameRenderer;
})();
