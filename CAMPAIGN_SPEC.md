# EKREM İMAMOĞLU: BÜYÜK YOLCULUK — OYUN KAMPANYASI SPEK DOSYASI

> **Vizyon:** İstanbul Üniversitesi Beyazıt Kapısı'ndan başlayıp Cumhurbaşkanlığı Yemin Töreni'ne uzanan, 10 aşamalı, her bölümü farklı bir arcade/aksiyon/ritim/yönetim mekaniğine sahip, ortak görsel tasarım dilinde birleştirilmiş tarayıcı oyunu serisi.

---

## 1. Sabit Tasarım Dili (Design System)

Tüm 10 bölüm ve Genel Açılış Ekranı aşağıdaki sabit görsel ve teknik kurallara bağlı kalır:

### 1.1 Renk Paleti
- **Ana Arka Plan (Obsidyen Gece):** `#0b101d` / `#0d1322`
- **Cam Yüzeyler (Glassmorphism):** `rgba(12, 18, 33, 0.72)` + `backdrop-filter: blur(14px)` + kenarlık `rgba(242, 209, 134, 0.24)`
- **Birincil Vurgu (Fırçalanmış Altın):** `#e7be62`, parlak `#ffe08a`, koyu `#b8882c`
- **Tehlike / İptal / Uyarı (Kızıl):** `#d9383a`
- **Başarı / Onay / Destek (Zümrüt):** `#20b476`
- **Resmi Belge Parşömeni:** `#fbf6e6` → `#f1e6c9` → `#dfc896`, mürekkep `#1d2330`
- **Metin:** Ana `#f5f2e8`, ikincil `#b6bfd1`

### 1.2 Tipografi
- **Başlıklar & Resmi Kurumlar:** `'Cinzel', Georgia, serif` (700–800)
- **Belge / Editoryal Vurgular:** `'Playfair Display', Georgia, serif`
- **HUD, Skor & Gövde Metni:** `'Inter', -apple-system, BlinkMacSystemFont, sans-serif` (`font-variant-numeric: tabular-nums`)

### 1.3 Ortak Arayüz & Teknik Kurallar
- **Mobil Öncelikli Tam Ekran:** `100dvh`, `viewport-fit=cover`, `env(safe-area-inset-*)`, dokunmatik gecikmesiz (`touch-action: manipulation`), aksiyon butonları mobilde her zaman erişilebilir.
- **Standart HUD Şeması:** Sol üstte Can / Dayanıklılık mühürleri, üst ortada Bölüm İlerleme Çubuğu, sağ üstte Puan + Özel Metrik + Kombo + Ses/Duraklat butonları.
- **Standart Karakter & Sahne Sanatı:** Yüksek DPI 2D Canvas, çok katmanlı paralaks, atmosferik gün ışığı / gölgeler, eklemli karakter çizimi, parçacık efektleri (konfeti, uçuşan kağıtlar, şok dalgaları).
- **Ortak Web Audio Motoru (`js/audio.js`):** Harici ses dosyası gerektirmeden prosedürel ses efektleri ve dinamik tempo/müzik.
- **İlerleme ve Kilit Sistemi (`js/campaign.js`):**
  - Kayıt anahtarı: `ekrem_campaign_v1` (`localStorage`).
  - Görev 1 her zaman açıktır; `Görev N` tamamlandığında `Görev N + 1` otomatik açılır.
  - Her görev tamamlandığında özel bir **"Resmi Belge / Zafer Sertifikası"** (Diploma, Tahliye Belgesi, Tur Haritası, Mazbata vb.) ve bir sonraki görevin kilit açma bildirimi gösterilir.

---

## 2. Ortak Yazılım Mimarisi (Gelecek Bölümler İçin Sözleşme)

```text
ekrem/
├── index.html              # Genel Açılış Ekranı + Paylaşımlı HUD + Bölüm Modalları
├── css/styles.css          # Sabit Tasarım Dili (Design Tokens + Hub + Responsive)
├── js/
│   ├── audio.js            # Paylaşımlı Web Audio prosedürel ses motoru
│   ├── campaign.js         # 10 görev tanımı, ilerleme kaydı, kilit/açılış yöneticisi
│   ├── renderer.js         # Bölüm 1 (Diploma Koşusu) sahne ve karakter çizici
│   ├── game.js             # Bölüm 1 (Diploma Koşusu) oyun döngüsü
│   └── missions/           # (Gelecek fazlarda eklenecek modüler bölüm dosyaları)
│       ├── m02_prison.js
│       ├── m03_bus_tour.js
│       ├── m04_mosque_row.js
│       ├── m05_dance.js
│       ├── m06_retirees.js
│       ├── m07_students.js
│       ├── m08_tv_debate.js
│       ├── m09_ballot_watch.js
│       └── m10_presidency_finale.js
└── CAMPAIGN_SPEC.md        # Bu spek dosyası
```

Her yeni görev modülü `window.CampaignMissions.register(missionId, controller)` sözleşmesiyle sisteme bağlanır:
- `mount(canvas, audio, onComplete, onExit)` — Bölümü başlatır.
- `unmount()` — Event listener ve döngüyü temizler.
- `onComplete({ score, grade, stats })` — `CampaignStore` üzerinden görevi tamamlandı işaretler ve sonraki görevin kilidini açar.

---

## 3. Adım Adım 10 Görevlik Yolculuk Speki

### Görev 1 — Diploma Koşusu: Beyazıt Yolu `✅ TAMAMLANDI (OYNANABİLİR)`
- **Tür:** Yüksek Tempolu Yandan Kaydırmalı Aksiyon Koşusu (*Action Runner*)
- **Konum:** Sahil Yolu → Vezneciler → Beyazıt Meydanı → İstanbul Üniversitesi Ana Kapısı
- **Hikâye:** Diplomasını iptal etmeye çalışan bürokrasi dalgası peşindeyken Beyazıt Kapısı'na kadar koşup resmi lisans diplomasını al.
- **Kontroller:** `Space/↑` Zıpla & Çift Zıpla, `↓/S` Eğil & Kay, `F/→/Tık` Tokat At (mobilde 3 dokunmatik buton).
- **Mekanikler:** Sınav puanları (`100`, `AA`, `Transkript`), GANO hesaplama, dosya yığınları, barikatlar, uçan "İPTAL DAMGASI", önünü kesen engelleyicilere tokat atma, giderek hızlanan 4 alt bölüm.
- **Kazanma Ödülü:** Resmi İstanbul Üniversitesi Lisans Diploması + **Görev 2 kilidi açılır.**

---

### Görev 2 — Hapishanede Ayakta Kal `✅ TAMAMLANDI (OYNANABİLİR)`
- **Tür:** Hayatta Kalma, Moral & Zaman Yönetimi (*Survival / Rhythm Defense*)
- **Konum:** Silivri Cezaevi Koğuşu & Avlu
- **Hikâye:** Zorlu süreçte dimdik ayakta kal! Günler ilerledikçe artan baskıya, izolasyona ve olumsuz haber dalgalarına karşı moralini, sağlığını ve halkla bağını koru.
- **Temel Oynanış Döngüsü:**
  - Ekranın merkezinde hücre/avlu görünümü; üstte 3 hayati gösterge: **Moral**, **Sağlık**, **Destek Bağlantısı**.
  - Zaman akarken 4 istasyona görev/olaylar düşer:
    1. **Kitaplık & Not Defteri:** Çalışma/yazma zamanlayıcısını doğru yeşil bölgede durdurarak strateji puanı kazan.
    2. **Avukat & Mektup Penceresi:** Dışarıdan gelen destek mektuplarını topla, moralini doldur.
    3. **Avlu Egzersizi:** Kısa ritmik nefes/tempolu yürüyüş barıyla sağlığı yüksek tut.
    4. **Gürültü / Baskı Dalgaları:** Ekranda beliren "Yıpratma Manşetleri" ve "Kısıtlama" uyarılarını hızlıca tıklayarak / kaydırarak savuştur.
  - Günler (`1. Gün → 30. Gün`) ilerledikçe olaylar hızlanır ve eşzamanlı gelir.
- **Kontroller:** Masaüstünde `1-4` tuşları / tıklama + zamanlama çubuğu için `Space`; mobilde doğrudan istasyonlara dokunma.
- **Kazanma Koşulu:** 30 günü Moral veya Sağlık sıfırlanmadan tamamlamak.
- **Kazanma Ödülü:** "Direnç & Tahliye Tutanağı" belgesi + **Görev 3 kilidi açılır.**

---

### Görev 3 — Seçim Otobüsüyle Türkiye Turu `✅ TAMAMLANDI (OYNANABİLİR)`
- **Tür:** 3 Şeritli Yol & Miting Arcade Sürüşü (*Top-Down / Isometric Highway Runner*)
- **Konum:** İstanbul → Trabzon → Ankara → İzmir → Adana → Diyarbakır → Van (Anadolu Otoyolu)
- **Hikâye:** Seçim otobüsünün direksiyonuna ve üst platformuna geç! Yollardaki engelleri aşarak şehir şehir Türkiye'yi dolaş ve meydanlara ulaş.
- **Temel Oynanış Döngüsü:**
  - 3 şeritli dinamik otoyolda otobüs ilerler; hız şehir geçtikçe artar.
  - **Engeller:** Yol daralmaları, ani trafik barikatları, sisli dağ geçitleri, rakip konvoy sıkıştırmaları.
  - **Toplanabilirler:** Mazot/yakıt bidonları, miting mikrofonları, coşkulu kalabalık durakları (yol kenarındaki halka `Space` / `SELAMLA` ile el sallayıp karanfil atınca ekstra destek puanı ve turbo barı dolar!).
  - Her 1500m'de bir **Büyük Şehir Meydanı** kontrol noktası geçilir ve arka plan iklimi değişir (Karadeniz yağmuru → İç Anadolu bozkırı → Ege güneşi).
- **Kontroller:** `←/→` veya `A/D` şerit değiştirme, `Space` Selamla & Karanfil At, `↑` Turbo (mobilde sola/sağa kaydırma + Selamla butonu).
- **Kazanma Koşulu:** 7 bölge kontrol noktasını yakıt bitmeden ve otobüs hasar almadan tamamlamak.
- **Kazanma Ödülü:** "81 İl Tur Haritası Mührü" + **Görev 4 kilidi açılır.**

---

### Görev 4 — Camide Saf Tut `✅ TAMAMLANDI (OYNANABİLİR)`
- **Tür:** Hassas Senkronizasyon & Hiza Ritim Oyunu (*Precision Timing / Harmony*)
- **Konum:** Tarihi Selatin Camii Avlusu ve İç Mekânı (Sıcak altın güneş ışıkları, hat süslemeleri)
- **Hikâye:** Cuma ve bayram buluşmasında cemaatle kusursuz uyum içinde saf tut, ne erken ne geç hareket et; ardından cami avlusunda vatandaşla selamlaş.
- **Temel Oynanış Döngüsü:**
  - **Aşama A — Saf Hizası:** Cemaat safı arasında hafifçe kayan hiza çizgisine otur (`←/→` ile omuz hizası).
  - **Aşama B — Uyum Ritim Çemberi:** İmamın tekbir ve yönlendirmesiyle ekranda daralan altın zamanlama halkaları belirir (Kıyam → Rüku → Secde → Oturuş). Halka tam altın çizgiye değdiğinde doğru tuşa basarak *"Kusursuz Uyum"* kombosu yakala.
  - **Aşama C — Avlu Selamlaşması:** Çıkışta sıralanan vatandaşlarla sıcak selamlaşma ve lokum/çay ikramı serisi.
  - Sakin başlayan tempo, cemaatin kalabalıklaşması ve kamera açısının genişlemesiyle dikkat gerektiren bir uyum sınavına dönüşür.
- **Kontroller:** `↑` Kıyam, `→` Rüku, `↓` Secde, `Space` Saf Hizala / Selamla (mobilde 4 büyük simge butonu).
- **Kazanma Koşulu:** %80 üzeri Uyum Oranı ile töreni tamamlamak.
- **Kazanma Ödülü:** "Birlik ve Beraberlik Nişanı" + **Görev 5 kilidi açılır.**

---

### Görev 5 — Dans Etme Oyunu: Horon, Zeybek & Halay `✅ TAMAMLANDI (OYNANABİLİR)`
- **Tür:** Müzikli Ritim & Kombo Dans Oyunu (*Arcade Rhythm*)
- **Konum:** Trabzon Meydanı (Horon) → İzmir Kordon (Zeybek) → Anadolu Festival Sahnesi (Halay)
- **Hikâye:** Meydanlarda halkla omuz omuza! Karadeniz'in hızlı horonundan Ege'nin vakur zeybeğine kadar ritmi tuttur, meydanı coştur.
- **Temel Oynanış Döngüsü:**
  - 4 kanallı altın ritim şeridi (`←`, `↓`, `↑`, `→`) üstten/sağdan hedef çizgisine akar.
  - Her doğru vuruş (`MÜKEMMEL!`, `HARİKA!`) Ekrem'in sahnedeki akıcı dans figürünü tetikler (omuz titretme, diz çökme, kolları açma, alkış).
  - Kombo barı dolduğunda **"COŞKU MODU"** açılır; sahneye konfetiler, kemençe/davul ışıkları ve x3 puan çarpanı gelir.
  - 3 ardışık ritim bölümü: **Zeybek** (ağır, vurgulu) → **Halay** (orta tempo, senkop) → **Horon** (çok hızlı final!).
- **Kontroller:** Yön tuşları / `WASD` (mobilde 4 renkli/altın ritim pedi).
- **Kazanma Koşulu:** Meydan Coşku Barını en az %75 seviyesinde tutarak 3 dansı tamamlamak.
- **Kazanma Ödülü:** "Halkın Ritmi Altın Plaketi" + **Görev 6 kilidi açılır.**

---

### Görev 6 — Emeklilere Yardım Et `✅ TAMAMLANDI (OYNANABİLİR)`
- **Tür:** Hızlı Servis & Destek Koordinasyonu (*Time-Management / Arcade Dispatch*)
- **Konum:** Halk Pazarı, Kent Lokantası & Emekli Dayanışma Meydanı
- **Hikâye:** Geçim sıkıntısı çeken emeklilerin yanında ol! Meydana gelen emeklilerin ihtiyaçlarını (Pazar Çantası, Fatura Desteği, Kent Lokantası Menüsü, Bayram İkramiyesi) sabırları tükenmeden doğru şekilde ulaştır.
- **Temel Oynanış Döngüsü:**
  - 4 destek masası / tezgâhı ve ekrana sırayla gelen emekli karakterler.
  - Her emeklinin başının üstünde net simge balonu bulunur (ör. 🛒 Pazar, 💡 Fatura, 🍲 Sıcak Yemek, 💳 İkramiye).
  - Oyuncu hızlıca ilgili paketi seçip emekliye ulaştırır; arka arkaya hatasız teslimatlar **"Dayanışma Zinciri"** kombosu ve tüm sıranın sabrını tazeleyen "Gönüllü Desteği" gücü açar.
  - Süre ilerledikçe kalabalık artar, çift ihtiyaçlı (ör. hem Yemek hem Fatura) emekliler gelir ve "Zam Dalgası" zamanı hızlandırır.
- **Kontroller:** `1-4` paket seçimi + `Space` veya doğrudan tıklama/sürükleme (mobilde tek dokunuşla eşleştirme).
- **Kazanma Koşulu:** 90 saniye içinde en az 35 emekliye destek ulaştırmak ve memnuniyet barını korumak.
- **Kazanma Ödülü:** "Emekli Dayanışma Madalyası" + **Görev 7 kilidi açılır.**

---

### Görev 7 — Öğrencilere Yardım Et `✅ TAMAMLANDI (OYNANABİLİR)`
- **Tür:** Dinamik Dağıtım & Yakalama Aksiyonu (*Lane Toss & Catch Arcade*)
- **Konum:** Üniversite Kampüsü, Yurtlar Bölgesi & Metro İstasyonu
- **Hikâye:** Gençlerin geleceğine omuz ver! Kampüs koridorunda koşan öğrencilere burs zarfları, yurt anahtarları, ücretsiz ulaşım kartları ve ders kitapları ulaştır; bürokrasi engellerini aş.
- **Temel Oynanış Döngüsü:**
  - Ekranın altından/solundan hareket eden Ekrem, 4 kampüs şeridinde ilerleyen öğrencilerin ihtiyaç ikonlarına göre doğru destek paketini fırlatır (**Burs**, **Yurt**, **Ulaşım Kartı**, **Kitap**).
  - Arada şeritlere giren "Yüksek Kira" ve "Kontenjan Dolu" engellerini ekstra hızlı pasla aşman gerekir.
  - Özel **Altın Kütüphane Bonusu** yakalandığında 5 saniye boyunca tüm öğrencilere otomatik çift destek verilir.
- **Kontroller:** `↑/↓` şerit değiştir, `1-4` veya `Z/X/C/V` ile doğru paketi at (mobilde şerit + alt ikon butonları).
- **Kazanma Koşulu:** Hedef 40 öğrenci desteğini tamamlamak (en fazla 3 kaçırma hakkı).
- **Kazanma Ödülü:** "Gençlik ve Eğitim Beratı" + **Görev 8 kilidi açılır.**

---

### Görev 8 — Canlı Yayın & Tartışma Arenası `✅ TAMAMLANDI (OYNANABİLİR)` *(Yeni Aşama)*
- **Tür:** Taktiksel Refleks & Argüman Düellosu (*Active Response Duel*)
- **Konum:** Ulusal Televizyon Stüdyosu (Kameralar, canlı yayın ışıkları, alt bant haber akışı)
- **Hikâye:** Milyonların izlediği büyük seçim canlı yayınında! Zorlu sorulara, söz kesmelere ve manipülatif alt bantlara en doğru proje ve kanıt kartıyla zamanında yanıt vererek kamuoyu ibresini kazan.
- **Temel Oynanış Döngüsü:**
  - Stüdyoda karşıdan gelen soru/iddia dalgaları (Ekonomi, Eğitim, Adalet, Altyapı) renk kodlu kartlar halinde ekrana yaklaşır.
  - Doğru zamanlama penceresinde eşleşen **Proje / Kanıt Yanıtını** seçerek *"Net Cevap!"* kritik vuruşu yap ve stüdyo + izleyici güven ibresini %50'den %100'e taşı.
  - Arada çıkan "Söz Kesme" ve "Yanıltıcı KJ" ataklarını `Space` (**"Sakin & Net Karşılık"**) ile bloke et!
- **Kontroller:** `1-4` yanıt kartları, `Space` Blok / Söz Hakkı Al (mobilde 4 yanıt kartı + Blok butonu).
- **Kazanma Koşulu:** Canlı yayın sonunda Kamuoyu Güven İbresini %75'in üzerinde tutmak.
- **Kazanma Ödülü:** "Halkın Güveni Stüdyo Kupası" + **Görev 9 kilidi açılır.**

---

### Görev 9 — Sandık Başında Nöbet (Seçim Gecesi) `✅ TAMAMLANDI (OYNANABİLİR)` *(Yeni Aşama)*
- **Tür:** Stratejik Harita Savunması (*Real-Time Map Defense*)
- **Konum:** Seçim Koordinasyon Merkezi & Işıklı Türkiye Haritası
- **Hikâye:** Seçim akşamı geldi! 7 bölgedeki sandıklardan gelen ıslak imzalı tutanakları topla, elektrik kesintilerini ve veri akışı gecikmelerini anında müşahit göndererek çöz, oylara sahip çık.
- **Temel Oynanış Döngüsü:**
  - Stilize koyu lacivert-altın Türkiye haritası üzerinde şehirlerde canlı simgeler belirir:
    - **Yeşil Zarf (Islak İmzalı Tutanak):** Hızla toplayıp sayım sayacını `%0 → %100` ilerlet.
    - **Kırmızı Şimşek (Kesinti / Arıza):** Müşahit/jeneratör yönlendirerek durdur.
    - **Sarı Ünlem (Yeniden Sayım Talebi):** İtiraz ekibini zamanında gönder.
  - Sayım `%80`i geçtikçe ülke genelinde tempo tırmanır; son 20 saniye nefes kesen "Son Sandıklar" finali yaşanır.
- **Kontroller:** Harita noktalarına tıklama/dokunma + hızlı bölge kısayolları `1-7`.
- **Kazanma Koşulu:** Sandıkların %100'ünü Güvenlik Barı düşmeden saydırmak ve seçimi önde tamamlamak.
- **Kazanma Ödülü:** "YSK Resmi Mazbatası" + **Görev 10 (Büyük Final) kilidi açılır.**

---

### Görev 10 (FİNAL) — Büyük Final: Cumhurbaşkanlığı Yürüyüşü & Yemin Töreni `✅ TAMAMLANDI (OYNANABİLİR)` *(Yeni Aşama)*
- **Tür:** Epik Çok Aşamalı Final Koşusu & Tören (*Grand Finale Showcase*)
- **Konum:** Ankara Bulvarları → TBMM Genel Kurulu → Çankaya / Cumhurbaşkanlığı Köşkü
- **Hikâye:** Tüm yolculuğun zirvesi! Beyazıt'ta başlayan serüven Ankara'da sona eriyor. Önceki 9 görevden kazandığın tüm destekle (öğrenciler, emekliler, seçmen konvoyu, diplomadan gelen ivme) son büyük engelleri aş ve Cumhurbaşkanlığı yeminini et!
- **Temel Oynanış Döngüsü:**
  - 1. Bölümdeki dinamik koşu mekaniğinin epik final versiyonu: Yolda arkanda büyüyen halk korteji, gökyüzünde kırmızı-beyaz konfetiler ve havai fişekler.
  - Önceki bölümlerden gelen 3 özel destek gücü aktif olur: **Diploma Kalkanı**, **Otobüs Hız Dalgası**, **Halkın Coşkusu Kombo x4**.
  - Son 200 metrede TBMM & Köşk kapısından ağır çekimde geçiş ve etkileşimli **Cumhurbaşkanlığı Yemin Töreni** final sahnesi!
- **Kazanma Ödülü:** **T.C. Cumhurbaşkanlığı Mazbatası & Büyük Yolculuk Zafer Ekranı** (Tüm görev istatistikleri, toplam puan, unvan: *Cumhurbaşkanı* ve tüm bölümlerde Serbest/Zor Mod kilidi açılır!).

---

## 4. Adım Adım Geliştirme Yol Haritası

| Faz | Kapsam | Durum |
|---|---|---|
| **Faz 0** | Sabit Tasarım Dili, Kampanya Speki (`CAMPAIGN_SPEC.md`), Genel Açılış Ekranı (`CampaignHub`), Sıralı Kilit/Açılış Sistemi (`CampaignStore`) | ✅ Tamamlandı |
| **Faz 1** | Görev 1: Diploma Koşusu (Beyazıt Yolu) + Görev 2 Kilit Açma Entegrasyonu | ✅ Tamamlandı |
| **Faz 2** | Görev 2: Hapishanede Ayakta Kal (`js/missions/m02_prison.js`) + Görev 3 Kilit Açma Entegrasyonu | ✅ Tamamlandı |
| **Faz 3** | Görev 3: Seçim Otobüsüyle Türkiye Turu (`js/missions/m03_bus_tour.js`) + Görev 4 Kilit Açma Entegrasyonu | ✅ Tamamlandı |
| **Faz 4** | Görev 4: Camide Saf Tut (`js/missions/m04_mosque_row.js`) + Görev 5 Kilit Açma Entegrasyonu | ✅ Tamamlandı |
| **Faz 5** | Görev 5: Dans Etme Oyunu — Horon, Zeybek & Halay (`js/missions/m05_dance.js`) + Görev 6 Kilit Açma Entegrasyonu | ✅ Tamamlandı |
| **Faz 6** | Görev 6: Emeklilere Yardım Et (`js/missions/m06_retirees.js`) + Görev 7 Kilit Açma Entegrasyonu | ✅ Tamamlandı |
| **Faz 7** | Görev 7: Öğrencilere Yardım Et (`js/missions/m07_students.js`) + Görev 8 Kilit Açma Entegrasyonu | ✅ Tamamlandı |
| **Faz 8** | Görev 8: Canlı Yayın & Tartışma Arenası (`js/missions/m08_tv_debate.js`) + Görev 9 Kilit Açma Entegrasyonu | ✅ Tamamlandı |
| **Faz 9** | Görev 9: Sandık Başında Nöbet (`js/missions/m09_ballot_watch.js`) + Büyük Final Kilit Açma Entegrasyonu | ✅ Tamamlandı |
| **Faz 10** | Görev 10: Büyük Final — Cumhurbaşkanlığı Yürüyüşü & Yemin Töreni (`js/missions/m10_presidency_finale.js`) + Cumhurbaşkanlığı Mazbatası | ✅ Tamamlandı |
