(function () {
  const CAMPAIGN_STORAGE_KEY = 'ekrem_campaign_v1';
  const LEGACY_DIPLOMA_KEY = 'diploma_kosusu_stats_v1';

  const RANKS = [
    'Yolun Başında',
    'Diplomalı Lider',
    'Direnç Simgesi',
    'Anadolu Yolcusu',
    'Birlik Öncüsü',
    'Meydanların Ritmi',
    'Emeklinin Dostu',
    'Gençliğin Umudu',
    'Ekranların Kazananı',
    'Sandık Muhafızı',
    'Cumhurbaşkanı'
  ];

  const CAMPAIGN_MISSIONS = [
    {
      id: 'diploma-kosusu',
      order: 1,
      icon: '🎓',
      title: 'Diploma Koşusu',
      subtitle: 'Beyazıt Yolu · Sınav puanlarını topla, engellerden kaç, tokat at ve diplomanı al.',
      location: 'İstanbul · Beyazıt',
      genre: 'Aksiyon Koşusu',
      reward: 'İstanbul Üniversitesi Lisans Diploması',
      playable: true,
      specHighlights: [
        'Bürokrasi dosya yığınları, barikatlar ve uçan İPTAL damgalarından sıyrıl.',
        'Önünü kesen engelleyicilere okkalı tokat atarak kombo puanı kazan.',
        '1200 m sonunda tarihi Beyazıt Kapısı’ndan geçip resmi diplomanı onayla.'
      ]
    },
    {
      id: 'hapishanede-ayakta-kal',
      order: 2,
      icon: '🏛️',
      title: 'Hapishanede Ayakta Kal',
      subtitle: 'Zorlu süreçte moralini, sağlığını ve halkla bağını koruyarak 30 gün dimdik dur.',
      location: 'Silivri · Koğuş & Avlu',
      genre: 'Hayatta Kalma & Yönetim',
      reward: 'Direnç & Tahliye Tutanağı',
      playable: true,
      specHighlights: [
        'Moral, Sağlık ve Destek Bağlantısı göstergelerini dengede tut.',
        'Kitap/not çalışması, avlu egzersizi ve destek mektuplarıyla güç topla.',
        'Günler hızlandıkça gelen yıpratma dalgalarını zamanlamayla savuştur.'
      ]
    },
    {
      id: 'turkiye-turu-otobusu',
      order: 3,
      icon: '🚌',
      title: 'Seçim Otobüsüyle Türkiye Turu',
      subtitle: 'Anadolu yollarında engelleri aş, 7 bölgede meydanlara ulaş ve halkı selamla.',
      location: '81 İl · Anadolu Otoyolu',
      genre: '3 Şeritli Sürüş & Miting',
      reward: '81 İl Tur Haritası Mührü',
      playable: true,
      specHighlights: [
        '3 şeritli dinamik otoyolda yol barikatları ve daralmalardan kaçın.',
        'Yol kenarındaki kalabalığa el sallayıp karanfil atarak Turbo barını doldur.',
        'Karadeniz’den Ege’ye değişen iklimlerde tüm bölge duraklarını tamamla.'
      ]
    },
    {
      id: 'camide-saf-tut',
      order: 4,
      icon: '🕌',
      title: 'Camide Saf Tut',
      subtitle: 'Cemaatle omuz omuza hizalan, kusursuz uyumla saf tut ve avluda selamlaş.',
      location: 'Tarihi Selatin Camii',
      genre: 'Hassas Ritim & Uyum',
      reward: 'Birlik ve Beraberlik Nişanı',
      playable: true,
      specHighlights: [
        'Cemaat safında omuz hizasını hassas biçimde yakala.',
        'Altın zamanlama halkalarıyla Kıyam, Rüku ve Secde uyumunu koru.',
        'Çıkışta cami avlusunda vatandaşla sıcak selamlaşma serisini tamamla.'
      ]
    },
    {
      id: 'dans-arenasi',
      order: 5,
      icon: '🕺',
      title: 'Dans Etme Oyunu',
      subtitle: 'Zeybekten halaya, Karadeniz horonuna kadar ritmi yakala ve meydanı coştur.',
      location: 'Trabzon · İzmir · Anadolu',
      genre: 'Müzikli Ritim Dansı',
      reward: 'Halkın Ritmi Altın Plaketi',
      playable: true,
      specHighlights: [
        '4 şeritli ritim akışında doğru anda basarak dans figürlerini zincirle.',
        'Zeybek (ağır), Halay (orta) ve Horon (yüksek tempo) aşamalarını geç.',
        'Coşku Modunu açıp x3 kombo ile meydanı konfetilere boğ.'
      ]
    },
    {
      id: 'emeklilere-yardim',
      order: 6,
      icon: '🤝',
      title: 'Emeklilere Yardım Et',
      subtitle: 'Halk pazarında ve Kent Lokantası’nda emeklilere hızlıca destek paketleri ulaştır.',
      location: 'Halk Pazarı & Kent Lokantası',
      genre: 'Hızlı Destek Yönetimi',
      reward: 'Emekli Dayanışma Madalyası',
      playable: false,
      specHighlights: [
        'Pazar çantası, fatura desteği, sıcak yemek ve ikramiyeyi doğru eşleştir.',
        'Hatasız teslimatlarla Dayanışma Zinciri kombosunu büyüt.',
        'Artan kalabalığa ve zam dalgalarına karşı memnuniyeti koru.'
      ]
    },
    {
      id: 'ogrencilere-yardim',
      order: 7,
      icon: '📚',
      title: 'Öğrencilere Yardım Et',
      subtitle: 'Gençlere burs, yurt anahtarı, ulaşım kartı ve ders kitaplarını hızla yetiştir.',
      location: 'Üniversite Kampüsü & Yurtlar',
      genre: 'Şeritli Dağıtım Aksiyonu',
      reward: 'Gençlik ve Eğitim Beratı',
      playable: false,
      specHighlights: [
        '4 kampüs şeridinde ilerleyen öğrencilerin ihtiyaçlarına göre paket fırlat.',
        'Yüksek kira ve kontenjan engellerini seri manevralarla aş.',
        'Altın Kütüphane bonusuyla tüm kampüse çift destek yağdır.'
      ]
    },
    {
      id: 'canli-yayin-tartismasi',
      order: 8,
      icon: '🎙️',
      title: 'Canlı Yayın & Tartışma Arenası',
      subtitle: 'Büyük TV yayınında zor sorulara ve söz kesmelere net projelerle karşılık ver.',
      location: 'Ulusal TV Stüdyosu',
      genre: 'Taktiksel Argüman Düellosu',
      reward: 'Halkın Güveni Stüdyo Kupası',
      playable: false,
      specHighlights: [
        'Ekonomi, eğitim ve adalet sorularına doğru kanıt kartıyla yanıt ver.',
        'Söz kesme ve yanıltıcı alt bant hamlelerini zamanlamayla bloke et.',
        'Canlı yayın güven ibresini %75’in üzerine taşıyarak stüdyoyu kazan.'
      ]
    },
    {
      id: 'sandik-nobeti',
      order: 9,
      icon: '🗳️',
      title: 'Sandık Başında Nöbet',
      subtitle: 'Seçim gecesi 7 bölgeden ıslak imzalı tutanakları topla, kesintileri anında çöz.',
      location: 'Seçim Koordinasyon Merkezi',
      genre: 'Stratejik Harita Savunması',
      reward: 'YSK Resmi Mazbatası',
      playable: false,
      specHighlights: [
        'Türkiye haritası üzerinde illerden gelen ıslak imzalı tutanakları topla.',
        'Elektrik kesintisi ve veri aksaklıklarına anında müşahit yönlendir.',
        'Sandık sayımını %100’e ulaştırıp seçim gecesini zaferle kapat.'
      ]
    },
    {
      id: 'cumhurbaskanligi-finali',
      order: 10,
      icon: '🇹🇷',
      title: 'Büyük Final: Cumhurbaşkanlığı',
      subtitle: 'Tüm yolculuğun zirvesi! Halk kortejiyle Ankara’ya yürü ve yemin törenine ulaş.',
      location: 'Ankara · TBMM & Köşk',
      genre: 'Epik Final Koşusu & Tören',
      reward: 'T.C. Cumhurbaşkanlığı Mazbatası',
      playable: false,
      specHighlights: [
        'Önceki 9 görevden kazandığın destek güçleriyle son büyük engelleri aş.',
        'Arkanda büyüyen halk korteji ve konfetilerle Ankara finaline koş.',
        'TBMM kapısından geçerek Cumhurbaşkanlığı Yemin Törenini tamamla.'
      ]
    }
  ];

  class CampaignStore {
    constructor() {
      this.data = this._load();
    }

    _load() {
      let data = {
        completed: {},
        bestScores: {},
        totalScore: 0
      };
      try {
        const raw = localStorage.getItem(CAMPAIGN_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            data = {
              completed: parsed.completed || {},
              bestScores: parsed.bestScores || {},
              totalScore: parsed.totalScore || 0
            };
          }
        }
      } catch (e) {}

      // Migrate legacy Diploma Kosusu progress seamlessly
      try {
        const legacyRaw = localStorage.getItem(LEGACY_DIPLOMA_KEY);
        if (legacyRaw) {
          const legacy = JSON.parse(legacyRaw);
          if (legacy) {
            if (legacy.bestScore > (data.bestScores['diploma-kosusu'] || 0)) {
              data.bestScores['diploma-kosusu'] = Math.floor(legacy.bestScore);
            }
            if (legacy.diplomasWon > 0 && !data.completed['diploma-kosusu']) {
              data.completed['diploma-kosusu'] = {
                count: legacy.diplomasWon,
                completedAt: Date.now()
              };
            }
          }
        }
      } catch (e) {}

      this._recalcTotal(data);
      return data;
    }

    _recalcTotal(data) {
      let sum = 0;
      for (const k of Object.keys(data.bestScores)) {
        sum += Number(data.bestScores[k]) || 0;
      }
      data.totalScore = sum;
    }

    _save() {
      this._recalcTotal(this.data);
      try {
        localStorage.setItem(CAMPAIGN_STORAGE_KEY, JSON.stringify(this.data));
      } catch (e) {}
    }

    isCompleted(missionId) {
      return Boolean(this.data.completed[missionId]);
    }

    isUnlocked(mission) {
      if (mission.order === 1) return true;
      const prev = CAMPAIGN_MISSIONS.find((m) => m.order === mission.order - 1);
      return prev ? this.isCompleted(prev.id) : false;
    }

    getBestScore(missionId) {
      return this.data.bestScores[missionId] || 0;
    }

    getCompletedCount() {
      return CAMPAIGN_MISSIONS.filter((m) => this.isCompleted(m.id)).length;
    }

    getCurrentRank() {
      const count = Math.min(RANKS.length - 1, this.getCompletedCount());
      return RANKS[count];
    }

    recordScore(missionId, score) {
      const clean = Math.floor(score || 0);
      if (clean > (this.data.bestScores[missionId] || 0)) {
        this.data.bestScores[missionId] = clean;
        this._save();
      }
    }

    completeMission(missionId, score) {
      const wasCompleted = this.isCompleted(missionId);
      const prevCount = (this.data.completed[missionId] && this.data.completed[missionId].count) || 0;
      this.data.completed[missionId] = {
        count: prevCount + 1,
        completedAt: Date.now()
      };
      if (score != null) {
        const clean = Math.floor(score);
        if (clean > (this.data.bestScores[missionId] || 0)) {
          this.data.bestScores[missionId] = clean;
        }
      }
      this._save();

      const mission = CAMPAIGN_MISSIONS.find((m) => m.id === missionId);
      const nextMission = mission
        ? CAMPAIGN_MISSIONS.find((m) => m.order === mission.order + 1)
        : null;

      return {
        firstClear: !wasCompleted,
        nextMission
      };
    }
  }

  class CampaignHub {
    constructor() {
      this.store = new CampaignStore();
      this.onLaunchMission = null;

      this.els = {
        hubOverlay: document.getElementById('campaignHubOverlay'),
        missionList: document.getElementById('campaignMissionList'),
        rankBadge: document.getElementById('campaignRankValue'),
        progressText: document.getElementById('campaignProgressText'),
        progressFill: document.getElementById('campaignProgressFill'),
        totalScore: document.getElementById('campaignTotalScore'),
        heroCtaBtn: document.getElementById('hubPrimaryCtaBtn'),
        heroCtaText: document.getElementById('hubPrimaryCtaText'),
        previewOverlay: document.getElementById('missionPreviewOverlay'),
        previewStatus: document.getElementById('previewStatusTag'),
        previewIcon: document.getElementById('previewIcon'),
        previewOrder: document.getElementById('previewOrder'),
        previewTitle: document.getElementById('previewTitle'),
        previewMeta: document.getElementById('previewMeta'),
        previewDesc: document.getElementById('previewDesc'),
        previewBullets: document.getElementById('previewBullets'),
        previewReward: document.getElementById('previewReward'),
        previewHint: document.getElementById('previewLockHint'),
        previewCloseBtn: document.getElementById('previewCloseBtn'),
        previewActionBtn: document.getElementById('previewActionBtn'),
        previewFreePlayBtn: document.getElementById('previewFreePlayBtn')
      };

      this._activeHeroMission = CAMPAIGN_MISSIONS[0];
      this._previewMission = null;
      this._bindEvents();
      this.render();
    }

    _bindEvents() {
      if (this.els.heroCtaBtn) {
        this.els.heroCtaBtn.addEventListener('click', () => {
          this._handleMissionSelect(this._activeHeroMission);
        });
      }
      if (this.els.previewCloseBtn) {
        this.els.previewCloseBtn.addEventListener('click', () => this.closePreview());
      }
      if (this.els.previewActionBtn) {
        this.els.previewActionBtn.addEventListener('click', () => {
          this.closePreview();
          const m1 = CAMPAIGN_MISSIONS[0];
          if (this.onLaunchMission) this.onLaunchMission(m1);
        });
      }
      if (this.els.previewFreePlayBtn) {
        this.els.previewFreePlayBtn.addEventListener('click', () => {
          const target = this._previewMission;
          this.closePreview();
          if (target && target.playable && this.onLaunchMission) {
            this.hideHub();
            this.onLaunchMission(target);
          }
        });
      }
      if (this.els.previewOverlay) {
        this.els.previewOverlay.addEventListener('click', (e) => {
          if (e.target === this.els.previewOverlay) this.closePreview();
        });
      }
    }

    openHub() {
      this.closePreview();
      this.render();
      if (this.els.hubOverlay) {
        this.els.hubOverlay.classList.remove('hidden');
      }
    }

    hideHub() {
      this.closePreview();
      if (this.els.hubOverlay) {
        this.els.hubOverlay.classList.add('hidden');
      }
    }

    closePreview() {
      if (this.els.previewOverlay) {
        this.els.previewOverlay.classList.add('hidden');
      }
    }

    _getPrimaryMission() {
      // First unlocked playable mission that isn't completed, else next unlocked mission, else mission 1
      const nextUnfinishedPlayable = CAMPAIGN_MISSIONS.find(
        (m) => this.store.isUnlocked(m) && m.playable && !this.store.isCompleted(m.id)
      );
      if (nextUnfinishedPlayable) return nextUnfinishedPlayable;

      const nextUnlocked = CAMPAIGN_MISSIONS.find(
        (m) => this.store.isUnlocked(m) && !this.store.isCompleted(m.id)
      );
      if (nextUnlocked) return nextUnlocked;

      return CAMPAIGN_MISSIONS[0];
    }

    render() {
      const completedCount = this.store.getCompletedCount();
      const totalCount = CAMPAIGN_MISSIONS.length;
      const pct = Math.round((completedCount / totalCount) * 100);

      if (this.els.rankBadge) this.els.rankBadge.textContent = this.store.getCurrentRank();
      if (this.els.progressText) this.els.progressText.textContent = `${completedCount} / ${totalCount} GÖREV`;
      if (this.els.progressFill) this.els.progressFill.style.width = `${pct}%`;
      if (this.els.totalScore) {
        this.els.totalScore.textContent = this.store.data.totalScore.toLocaleString('tr-TR');
      }

      // Hero CTA button
      const primary = this._getPrimaryMission();
      this._activeHeroMission = primary;
      if (this.els.heroCtaText) {
        if (primary.playable) {
          const verb = this.store.isCompleted(primary.id) ? 'TEKRAR OYNA' : 'GÖREVE BAŞLA';
          this.els.heroCtaText.textContent = `${primary.order}. GÖREV · ${primary.title.toUpperCase()} (${verb})`;
        } else {
          this.els.heroCtaText.textContent = `${primary.order}. GÖREV AÇILDI · ${primary.title.toUpperCase()} (İNCELE)`;
        }
      }

      // Render 10-stage journey cards
      if (!this.els.missionList) return;
      this.els.missionList.innerHTML = '';

      CAMPAIGN_MISSIONS.forEach((mission) => {
        const unlocked = this.store.isUnlocked(mission);
        const completed = this.store.isCompleted(mission.id);
        const best = this.store.getBestScore(mission.id);

        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'mission-card';
        if (completed) card.classList.add('is-completed');
        else if (unlocked && mission.playable) card.classList.add('is-active');
        else if (unlocked) card.classList.add('is-unlocked-soon');
        else card.classList.add('is-locked');

        let statusHtml = '';
        if (completed) {
          statusHtml = `<span class="m-badge badge-done">✓ TAMAMLANDI</span>`;
        } else if (unlocked && mission.playable) {
          statusHtml = `<span class="m-badge badge-play">▶ OYNA</span>`;
        } else if (unlocked) {
          statusHtml = `<span class="m-badge badge-soon">🔓 AÇILDI · YAKINDA</span>`;
        } else {
          statusHtml = `<span class="m-badge badge-lock">🔒 KİLİTLİ</span>`;
        }

        const scoreLine = best > 0
          ? `<span class="m-score">Rekor: ${best.toLocaleString('tr-TR')}</span>`
          : `<span class="m-genre">${mission.genre}</span>`;

        const lockCaption = !unlocked
          ? `<span class="m-req">Önce ${mission.order - 1}. görevi tamamla</span>`
          : scoreLine;

        card.innerHTML = `
          <div class="m-order">${String(mission.order).padStart(2, '0')}</div>
          <div class="m-icon" aria-hidden="true">${mission.icon}</div>
          <div class="m-body">
            <div class="m-top">
              <strong class="m-title">${mission.title}</strong>
              ${statusHtml}
            </div>
            <p class="m-sub">${mission.subtitle}</p>
            <div class="m-foot">
              <span class="m-loc">${mission.location}</span>
              ${lockCaption}
            </div>
          </div>
        `;

        card.addEventListener('click', () => this._handleMissionSelect(mission));
        this.els.missionList.appendChild(card);
      });
    }

    _handleMissionSelect(mission) {
      const unlocked = this.store.isUnlocked(mission);
      if (unlocked && mission.playable) {
        this.hideHub();
        if (this.onLaunchMission) {
          this.onLaunchMission(mission);
        }
        return;
      }
      this._openPreview(mission, unlocked);
    }

    _openPreview(mission, unlocked) {
      if (!this.els.previewOverlay) return;
      this._previewMission = mission;

      this.els.previewIcon.textContent = mission.icon;
      this.els.previewOrder.textContent = `${mission.order}. GÖREV · ${mission.location.toUpperCase()}`;
      this.els.previewTitle.textContent = mission.title;
      this.els.previewMeta.textContent = mission.genre;
      this.els.previewDesc.textContent = mission.subtitle;
      this.els.previewReward.textContent = mission.reward;

      this.els.previewBullets.innerHTML = '';
      mission.specHighlights.forEach((line) => {
        const li = document.createElement('li');
        li.textContent = line;
        this.els.previewBullets.appendChild(li);
      });

      if (unlocked) {
        this.els.previewStatus.textContent = '🔓 GÖREV KİLİDİ AÇILDI · GELİŞTİRME SIRADA';
        this.els.previewStatus.className = 'eyebrow-tag unlocked';
        this.els.previewHint.textContent =
          'Harika! Önceki görevi tamamladığın için bu aşamanın kilidi açıldı. Bu bölüm spek planına göre bir sonraki adımda oynanabilir olacak.';
        this.els.previewActionBtn.classList.add('hidden');
        if (this.els.previewFreePlayBtn) {
          this.els.previewFreePlayBtn.classList.add('hidden');
        }
      } else {
        const prev = CAMPAIGN_MISSIONS.find((m) => m.order === mission.order - 1);
        this.els.previewStatus.textContent = '🔒 KİLİTLİ GÖREV';
        this.els.previewStatus.className = 'eyebrow-tag danger';
        this.els.previewHint.textContent = prev
          ? `Bu görevin kilidini açmak için önce ${prev.order}. Görevi (${prev.title}) tamamlamalısın.`
          : 'Bu görevi açmak için önceki aşamayı tamamla.';

        // Offer direct shortcut to Görev 1 if Görev 1 isn't done yet
        if (!this.store.isCompleted('diploma-kosusu')) {
          this.els.previewActionBtn.classList.remove('hidden');
        } else {
          this.els.previewActionBtn.classList.add('hidden');
        }

        // If this mission is already playable, offer quick preview play option
        if (this.els.previewFreePlayBtn) {
          this.els.previewFreePlayBtn.classList.toggle('hidden', !mission.playable);
        }
      }

      this.els.previewOverlay.classList.remove('hidden');
    }
  }

  window.CAMPAIGN_MISSIONS = CAMPAIGN_MISSIONS;
  window.CampaignHub = CampaignHub;
})();
