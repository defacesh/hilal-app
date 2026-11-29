import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, Sparkles } from 'lucide-react';
import { gsap } from '../lib/gsap.js';
import { BENTO, DOWNLOADS, FAQS, LINKS } from '../data.js';
import AccordionItem from './AccordionItem.jsx';

export default function BentoAndFooter({ theme = 'grafen', onThemeChange }) {
  const rootRef = useRef(null);
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.bento-card', {
          opacity: 0,
          y: 36,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.bento-grid', start: 'top 82%' },
        });

        gsap.from('.final-cta', {
          opacity: 0,
          y: 32,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.final-cta', start: 'top 88%' },
        });
      }, rootRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section id="indirme" ref={rootRef} className="relative border-t border-[var(--border)] bg-[var(--surface)] py-24 md:py-32">
      <div className="mx-auto w-full max-w-[1180px] px-5 md:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--primary)]">Neden Hilal?</p>
        <h2 className="mt-3 max-w-[760px] text-[clamp(2rem,4.2vw,3.2rem)] font-black leading-tight tracking-[-0.04em] text-[var(--text)]">
          Detaylar bir araya gelince<br />deneyim bütünleşir
        </h2>

        <div className="bento-grid mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
          {BENTO.map((item) => (
            <article
              key={item.title}
              className={`bento-card rounded-3xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 ${item.span}`}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--glow)] text-[var(--primary)]">
                <item.Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-lg font-extrabold text-[var(--text)]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-dim)]">{item.desc}</p>
            </article>
          ))}
        </div>

        <div className="mt-16 grid gap-3 md:grid-cols-2">
          {FAQS.map((faq, index) => (
            <AccordionItem
              key={faq.q}
              id={`faq-${index}`}
              Icon={Sparkles}
              title={faq.q}
              subtitle={index === 0 ? 'En çok sorulan' : undefined}
              open={openFaq === index}
              onToggle={() => setOpenFaq(openFaq === index ? null : index)}
            >
              <p className="px-5 pb-5 pr-12 text-sm leading-relaxed text-[var(--text-dim)]">{faq.a}</p>
            </AccordionItem>
          ))}
        </div>

        <div className="final-cta mt-16 overflow-hidden rounded-[32px] border border-[var(--primary)]/40 bg-[var(--bg)] p-8 text-center md:p-14">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--primary)]">v1.0.1 · Kasım 2026</p>
          <h2 className="mt-4 text-[clamp(2rem,5vw,3.6rem)] font-black leading-tight tracking-[-0.045em] text-[var(--text)]">
            Hilal'i hemen<br />kullanmaya başlayın
          </h2>
          <p className="mx-auto mt-4 max-w-[620px] text-sm text-[var(--text-dim)] md:text-base">
            Google Play'den indir, konumunu seç, vakitler hazır olsun. Yeni sürümler otomatik gelir;
            APK yalnızca Play Store erişimi olmayan cihazlar için bir alternatiftir.
          </p>

          <div className="mx-auto mt-6 grid max-w-[640px] gap-2 text-left md:grid-cols-3">
            {[
              ['01', 'İndir', 'Play Store veya imzalı APK'],
              ['02', 'Konumu seç', 'Vakitler otomatik hesaplansın'],
              ['03', 'İlk vakti yakala', 'Hatırlatma ve kerahat hazır'],
            ].map(([n, title, desc]) => (
              <div key={n} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3">
                <p className="text-[10px] font-bold text-[var(--primary)]">{n}</p>
                <p className="mt-1 text-sm font-bold text-[var(--text)]">{title}</p>
                <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">{desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-3 md:grid-cols-3">
            {DOWNLOADS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-transform hover:-translate-y-0.5 ${
                  item.primary ? 'hilal-primary border-transparent' : 'hilal-ghost'
                }`}
              >
                <item.Icon className="h-5 w-5 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold">{item.label}</span>
                  <span className={`block text-xs ${item.primary ? 'text-white/75' : 'text-[var(--text-muted)]'}`}>
                    {item.desc}
                  </span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </a>
            ))}
          </div>
          <p className="mt-5 text-[11px] text-[var(--text-muted)]">
            Play Store sürümünü öneriyoruz. APK dosyasını yalnızca resmî GitHub Releases sayfasından indirin.
          </p>
          <p className="mt-2 text-[11px] font-bold text-[var(--primary)]">
            Allah rızası için geliştirildi.
          </p>
        </div>
      </div>

      <footer className="relative mt-24 overflow-hidden border-t border-[var(--border)] pt-14">
        <div className="pointer-events-none absolute -bottom-24 left-1/2 h-64 w-[780px] -translate-x-1/2 rounded-full bg-[var(--glow)] blur-[110px]" aria-hidden="true" />

        <div className="relative mx-auto w-full max-w-[1180px] px-5 md:px-8">
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <img src="/assets/icon.png" alt="" className="h-14 w-14 rounded-2xl border border-[var(--primary)]/40 bg-[var(--glow)] p-1.5 object-contain shadow-[0_0_24px_var(--glow)]" />
                <div>
                  <p className="text-base font-black tracking-tight text-[var(--text)]">Hilal</p>
                  <p className="text-xs text-[var(--text-muted)]">Namaz vakitleri · Kur’an · Dua · Kıble</p>
                </div>
              </div>
              <p className="mt-6 max-w-[620px] text-[clamp(1.5rem,3.2vw,2.4rem)] font-black leading-tight tracking-[-0.04em] text-[var(--text)]">
                İbadetini kolaylaştır.<br />
                <span className="text-[var(--primary)]">Verini cihazında tut.</span>
              </p>
            </div>

            <a
              href="#ust"
              className="hilal-ghost group inline-flex h-12 shrink-0 items-center gap-2 rounded-full px-5 text-sm font-bold transition-transform hover:-translate-y-1"
            >
              Yukarı dön
              <ArrowUp className="h-4 w-4 transition-transform group-hover:-translate-y-1" />
            </a>
          </div>

          <div className="mt-12 grid gap-8 border-t border-[var(--border)] pt-8 md:grid-cols-4">
            <div>
              <p className="text-sm font-extrabold text-[var(--text)]">Hilal</p>
              <p className="mt-2 max-w-[240px] text-xs leading-relaxed text-[var(--text-muted)]">
                Allah rızası için geliştirildi. Reklamsız, hesapsız ve gizlilik odaklı İslami yaşam uygulaması.
              </p>
            </div>

            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[var(--primary)]">Ürün</p>
              <nav className="flex flex-col gap-2 text-sm text-[var(--text-dim)]">
                <a href="#ust" className="hover:text-[var(--primary)]">Ana Sayfa</a>
                <a href="#gun" className="hover:text-[var(--primary)]">Bir Gün</a>
                <a href="#tum-ozellikler" className="hover:text-[var(--primary)]">Tüm Özellikler</a>
                <a href="#gelistirici" className="hover:text-[var(--primary)]">Geliştirici</a>
                <a href="#ozellikler" className="hover:text-[var(--primary)]">Vitrin & Ekranlar</a>
                <a href="#indirme" className="hover:text-[var(--primary)]">İndirme</a>
              </nav>
            </div>

            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[var(--primary)]">Kaynaklar</p>
              <nav className="flex flex-col gap-2 text-sm text-[var(--text-dim)]">
                <a href={LINKS.repo} target="_blank" rel="noreferrer" className="hover:text-[var(--primary)]">GitHub</a>
                <a href={LINKS.releases} target="_blank" rel="noreferrer" className="hover:text-[var(--primary)]">Releases</a>
                <a href={LINKS.privacy} target="_blank" rel="noreferrer" className="hover:text-[var(--primary)]">Gizlilik Politikası</a>
                <a href={LINKS.play} target="_blank" rel="noreferrer" className="hover:text-[var(--primary)]">Play Store</a>
              </nav>
            </div>

            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[var(--primary)]">Topluluk</p>
              <nav className="flex flex-col gap-2 text-sm text-[var(--text-dim)]">
                <a href={`${LINKS.repo}/issues`} target="_blank" rel="noreferrer" className="hover:text-[var(--primary)]">Geri Bildirim</a>
                <a href={`${LINKS.repo}/blob/main/README.md`} target="_blank" rel="noreferrer" className="hover:text-[var(--primary)]">Kaynak Kodu</a>
                <a href={`${LINKS.repo}/blob/main/PRIVACY.md`} target="_blank" rel="noreferrer" className="hover:text-[var(--primary)]">Veri Politikası</a>
              </nav>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-[var(--border)] pt-6 text-xs text-[var(--text-muted)] md:flex-row md:items-center md:justify-between">
            <p>© 2026 Hilal · MIT Lisansı · v1.0.1</p>
            <div className="flex items-center gap-3">
              <span className="text-[11px]">Görünüm</span>
              <div className="flex items-center gap-0.5 rounded-lg border border-[var(--border)] p-0.5" role="group" aria-label="Görünüm">
                {[
                  { id: 'grafen', label: 'Koyu' },
                  { id: 'fildisi', label: 'Açık' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onThemeChange?.(item.id)}
                    aria-pressed={theme === item.id}
                    className={`rounded-md px-2 py-1 text-[10px] font-bold transition-colors ${
                      theme === item.id
                        ? 'bg-[var(--glow)] text-[var(--primary)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <p>Reklamsız · Hesapsız · Yerel veri · Açık kaynak</p>
          </div>
        </div>
      </footer>
    </section>
  );
}
