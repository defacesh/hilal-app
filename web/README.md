# Hilal Web — Scrollytelling

Hilal mobil uygulamasının tasarım DNA'sını (Grafen `#0F1115`, Fildişi `#F7F3E8`, Türbe Yeşili `#059669`, Lexend font, buzlu cam ve 22–34px radius) birebir kullanan sinematik tanıtım sitesi.

## Teknoloji

- React 19 + Vite
- Tailwind CSS 4 (`@tailwindcss/vite`)
- GSAP + ScrollTrigger (pin, scrub, timeline, stagger)
- Lenis (smooth scroll, GSAP ticker senkronizasyonu)
- lucide-react (mobil uygulamadaki Ionicon/MCI çizgi ikon diliyle uyumlu)

## Komutlar

```bash
cd web
npm install
npm run dev
```

Üretim çıktısı için:

```bash
npm run build
npm run preview
```

## Sahneler

1. `Navbar.jsx` — şeffaftan buzlu cama geçen üst bar, kaydırma ilerlemesi ve indirme CTA'sı. Site varsayılan Grafen temasında sabittir; ayrı tema anahtarı yoktur.
2. `HeroSection.jsx` + `HeroProofStrip.jsx` — 100vh açılış, canlı telefon maketi, gerçek vakit akışı şeridi ve scrub ile parallax geçiş.
3. `StoryRevealSection.jsx` — kaydırmaya kilitli (`scrub: 0.5`) tipografik manifesto.
4. `DayFlowSection.jsx` — “Bir gün Hilal ile” başlıklı, gerçek ekran değerlerinden oluşan gün akışı zaman çizelgesi.
5. `PinnedAppStage.jsx` — sabitlenen telefon + 4 adımlı hikaye, aktif adıma göre canlı arayüz değişimi.
6. `HorizontalFeatures.jsx` — dikey kaydırmayla yatay akan 4 vitrin kartı.
7. `FeatureCatalog.jsx` — uygulamanın gerçek modüllerinden derlenen 9 kategori / 67 özellik; aranabilir tam liste ve toplu aç/kapat.
8. `DeveloperSection.jsx` — gerçek geliştirici bilgileriyle “Hilal’i geliştiren” bölümü.
9. `BentoAndFooter.jsx` — stagger ile açılan bento ızgarası, SSS, indirme finali ve footer.
10. `AccordionItem.jsx` — katalog ve SSS için ortak, erişilebilir (`aria-expanded` / `aria-controls`) ve yumuşak açılan akordiyon satırı.

## Responsive & erişilebilirlik

- `gsap.matchMedia()` ile 768px üzeri pin/yatay akış; altında dikey dokunmatik akış.
- Tüm animasyonlar `gsap.context()` ile temizlenir.
- `prefers-reduced-motion: reduce` aktifse yoğun hareket sadeleştirilir.
- Birincil indirme eylemi Google Play’dir; APK yalnızca alternatif olarak sunulur.
- Tüm telefon vitrinleri `Screenshots/` klasöründen alınmış **gerçek uygulama ekranlarıdır**; üretilmiş mockup arayüz veya uydurma saat/konum verisi kullanılmaz.
- Kart başlıkları yanındaki ekranla birebir eşleşir: Ana Sayfa, Araçlar, Kur'an, Dualar, Kıble.
