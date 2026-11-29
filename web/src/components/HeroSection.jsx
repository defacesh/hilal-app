import React, { useEffect, useRef } from 'react';
import { ArrowDown, Download, Github, Play, Sparkles } from 'lucide-react';
import { gsap } from '../lib/gsap.js';
import { LINKS } from '../data.js';
import PhoneMockup from './PhoneMockup.jsx';

export default function HeroSection() {
  const rootRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.timeline({
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        })
          .to('.hero-copy-inner', { y: -90, scale: 0.96, opacity: 0.25, ease: 'none' }, 0)
          .to('.hero-phone-wrap', { y: -50, scale: 0.9, rotate: -2, opacity: 0.45, ease: 'none' }, 0)
          .to('.hero-glow', { scale: 1.4, opacity: 0.2, ease: 'none' }, 0);
      }, rootRef);

      return () => ctx.revert();
    });

    mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.hero-stagger > *', {
          y: 26,
          opacity: 0,
          duration: 0.8,
          stagger: 0.09,
          ease: 'power3.out',
        });
        gsap.from('.hero-phone-wrap', { y: 40, opacity: 0, duration: 1, delay: 0.25, ease: 'power3.out' });
      }, rootRef);

      return () => ctx.revert();
    });

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.utils.toArray('[data-count]').forEach((el) => {
          const target = Number(el.dataset.count || 0);
          const suffix = el.dataset.suffix || '';
          const counter = { value: 0 };

          gsap.to(counter, {
            value: target,
            duration: 1.2,
            ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 92%' },
            onUpdate: () => {
              el.textContent = Math.round(counter.value) + suffix;
            },
          });
        });
      }, rootRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="ust"
      ref={rootRef}
      className="relative flex min-h-screen items-center overflow-hidden pt-28 pb-20 md:pt-32"
    >
      <div className="hero-glow pointer-events-none absolute left-1/2 top-1/4 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-[var(--glow)] blur-[120px]" />

      <div className="relative z-10 mx-auto grid w-full max-w-[1180px] grid-cols-1 items-center gap-14 px-5 md:grid-cols-[1.05fr_0.95fr] md:gap-10 md:px-8">
        <div className="hero-copy-inner hero-stagger">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--primary)]">
            <Sparkles className="h-3.5 w-3.5" />
            Açık kaynak · Reklamsız · Gizlilik odaklı
          </span>

          <h1 className="mt-6 text-[clamp(2.8rem,6.6vw,5.4rem)] font-black leading-[1.04] tracking-[-0.055em]">
            İbadetiniz,
            <br />
            <span className="hilal-gradient-text">her an yanınızda.</span>
          </h1>

          <p className="mt-6 max-w-[580px] text-base leading-relaxed text-[var(--text-dim)] md:text-lg">
            Namazı yetiştirmek, kıbleyi bulmak, Kur'an açmak ve günün duasına ulaşmak için on ayrı uygulama aramayın.
            Hilal hepsini reklamsız, sade ve tamamen cihazınızda bir araya getirir.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a href={LINKS.play} target="_blank" rel="noreferrer" className="hilal-primary inline-flex h-12 items-center gap-2 rounded-2xl px-5 text-sm font-bold transition-transform hover:-translate-y-0.5">
              <Play className="h-4 w-4 fill-white" /> Google Play
            </a>
            <a href={LINKS.apk} target="_blank" rel="noreferrer" className="hilal-ghost inline-flex h-12 items-center gap-2 rounded-2xl px-5 text-sm font-bold transition-transform hover:-translate-y-0.5">
              <Download className="h-4 w-4 text-[var(--primary)]" /> APK indir
            </a>
            <a href={LINKS.repo} target="_blank" rel="noreferrer" className="hilal-ghost inline-flex h-12 items-center gap-2 rounded-2xl px-5 text-sm font-bold transition-transform hover:-translate-y-0.5">
              <Github className="h-4 w-4" /> GitHub'da incele
            </a>
          </div>

          <div className="mt-8 grid max-w-[470px] grid-cols-4 gap-2">
            {[
              { value: '5', label: 'vakit', count: 5 },
              { value: '67', label: 'özellik', count: 67 },
              { value: '9', label: 'kategori', count: 9 },
              { value: '0', label: 'reklam', count: 0 },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-2 py-3 text-center">
                <p
                  className="text-xl font-black leading-none text-[var(--primary)]"
                  data-count={item.count}
                  data-suffix={item.suffix || ''}
                >
                  {item.value}
                </p>
                <p className="mt-1 text-[10px] font-semibold text-[var(--text-muted)]">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="hero-phone-wrap relative flex justify-center">
          <span className="hero-orbit hero-orbit-one" aria-hidden="true" />
          <span className="hero-orbit hero-orbit-two" aria-hidden="true" />
          <span className="hero-orbit hero-orbit-three" aria-hidden="true" />

          <div className="absolute -top-2 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[var(--primary)]/40 bg-[var(--glass)] px-3 py-1.5 backdrop-blur-xl">
            <span className="hero-live-dot" />
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--primary)]">
              Gerçek ekran · Darıca
            </span>
          </div>

          <PhoneMockup
            image="/assets/screenshots/home.jpeg"
            alt="Hilal ana sayfa ekranı: Darıca için namaz vakitleri ve sıradaki namaz kartı"
            className="w-[280px] md:w-[310px]"
          />
          <div className="absolute -left-2 top-24 hidden rounded-2xl border border-[var(--border)] bg-[var(--glass)] px-3 py-2 backdrop-blur-xl md:block">
            <p className="text-[11px] font-bold text-[var(--text)]">Vakit hatırlatmaları</p>
            <p className="text-[10px] text-[var(--text-muted)]">Kerahat uyarısı dahil</p>
          </div>
          <div className="absolute -right-3 bottom-24 hidden rounded-2xl border border-[var(--border)] bg-[var(--glass)] px-3 py-2 backdrop-blur-xl md:block">
            <p className="text-[11px] font-bold text-[var(--text)]">Çevrimdışı hazır</p>
            <p className="text-[10px] text-[var(--text-muted)]">Kur’an cihazında</p>
          </div>
        </div>
      </div>

      <div className="hero-ticker" aria-hidden="true">
        <div className="hero-ticker-track">
          <span>Namaz Vakitleri ✦ Kerahat Uyarıları ✦ Kıble Pusulası ✦ Kur’an ✦ Dualar ✦ Zikirmatik ✦ Ramazan ✦ Zekât ✦ 67 Özellik ✦ Reklamsız ✦</span>
          <span>Namaz Vakitleri ✦ Kerahat Uyarıları ✦ Kıble Pusulası ✦ Kur’an ✦ Dualar ✦ Zikirmatik ✦ Ramazan ✦ Zekât ✦ 67 Özellik ✦ Reklamsız ✦</span>
        </div>
      </div>

      <a href="#hakkinda" className="absolute bottom-24 left-1/2 z-10 -translate-x-1/2 text-[var(--text-muted)]" aria-label="Sonraki bölüme kaydır">
        <ArrowDown className="h-5 w-5 animate-bounce" />
      </a>
    </section>
  );
}
