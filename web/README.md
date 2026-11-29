# Hilal Web Sitesi

Mobil uygulamanın tanıtım sitesi. Uygulamanın tasarım dili (Grafen / Fildişi temaları, Türbe Yeşili vurgu, frosted glass yüzeyler ve yuvarlak kartlar) birebir kullanılmıştır.

## Yapı

```text
web/
├── index.html      # Tek sayfalık tanıtım sayfası
├── styles.css      # Uygulama renk token'larıyla CSS
├── app.js          # Tema değiştirme + scroll animasyonları
├── assets/
│   ├── icon.png
│   └── screenshots/
└── README.md
```

Harici kütüphane, font veya build adımı yoktur.

## Yerel çalıştırma

```bash
cd web
python3 -m http.server 8080
```

Ardından `http://localhost:8080` adresini açın.

## GitHub Pages

`web/` klasörünü `gh-pages` branch’inin kökü olarak yayınlayabilirsiniz. Örnek:

```bash
git subtree push --prefix web origin gh-pages
```

Veya repo ayarlarında **Pages → Deploy from a branch → gh-pages / root** seçeneğini kullanın.

## Notlar

- Tema tercihi `localStorage` içinde saklanır; seçenekler **Grafen** ve **Fildişi**'dir. Dinamik tema web sitesinde yer almaz.
- Hero girişi, yüzen kartlar, kayırma çubuğu, sayaçlar, aktif menü, bölüm geçişleri ve geri dön butonu animasyonları `app.js` içindedir; `prefers-reduced-motion` ayarına saygı gösterir.
- Sayfada GitHub deposu, APK, Play Store, detaylı özellikler, günlük akış, teknoloji ve SSS bölümleri vardır.
- Ekran görüntüleri `Screenshots/` klasöründen kopyalanmıştır; güncellenirse `assets/screenshots/` içindeki dosyaları da yenilemek gerekir.
- İndirme bağlantıları en güncel sürüm (`v1.0.1`) için ayarlıdır.
