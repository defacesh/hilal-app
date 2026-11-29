import React, { useEffect, useRef } from 'react';
import { ArrowDown, ArrowUpRight, Github, Play } from 'lucide-react';
import { gsap } from '../lib/gsap.js';
import { LINKS } from '../data.js';
import PhoneMockup from './PhoneMockup.jsx';
import HeroProofStrip from './HeroProofStrip.jsx';

export default function HeroSection() {
  const rootRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.hero-line, .hero-title, .hero-lead, .hero-actions, .hero-proof', {
          y: 22,
          opacity: 0,
          duration: 0.9,
          stagger: 0.1,
          ease: 'power3.out',
        });

        gsap.from('.hero-phone-float', {
          y: 36,
          opacity: 0,
          duration: 1.1,
          delay: 0.25,
          ease: 'power3.out',
        });

        gsap.to('.hero-phone-float', {
          y: -8,
          duration: 3.2,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: 1.2,
        });
      }, rootRef);

      return () => ctx.revert();
    });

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
          .to('.hero-copy', { y: -60, opacity: 0.35, ease: 'none' }, 0)
          .to('.hero-phone-float', { y: -40, scale: 0.95, ease: 'none' }, 0);
      }, rootRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="ust"
      ref={rootRef}
      className="relative flex min-h-[100svh] items-center overflow-hidden pt-28 pb-24"
    >
      <div className="hero-aura pointer-events-none absolute left-1/2 top-1/3 h-[620px] w-[620px] -translate-x-1/2 rounded-full bg-[var(--glow)] blur-[130px]" aria-hidden="true" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--border)] to-transparent" aria-hidden="true" />

      <div className="relative z-10 mx-auto grid w-full max-w-[1120px] grid-cols-1 items-center gap-16 px-5 md:grid-cols-[1.05fr_0.95fr] md:gap-20 md:px-8">
        <div className="hero-copy">
          <div className="hero-line flex items-center gap-3">
            <img src="/assets/icon.png" alt="" className="h-9 w-9 rounded-xl border border-[var(--primary)]/40 bg-[var(--glow)] p-1 object-contain" />
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
              Hilal · Namaz Vakitleri
            </span>
          </div>

          <h1 className="hero-title mt-7 text-[clamp(3rem,7vw,5.6rem)] font-black leading-[1.02] tracking-[-0.06em]">
            Her vakit için
            <br />
            <span className="text-[var(--text-dim)]">sade bir rehber.</span>
          </h1>

          <p className="hero-lead mt-6 max-w-[520px] text-base leading-relaxed text-[var(--text-dim)] md:text-lg">
            Namaz vakitleri, hatırlatmalar, kıble, Kur’an ve dua. Hepsi tek bir yerde;
            reklamsız ve tamamen cihazınızda.
          </p>

          <div className="hero-actions mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a
              href={LINKS.play}
              target="_blank"
              rel="noreferrer"
              className="hilal-primary inline-flex h-12 items-center gap-2 rounded-2xl px-6 text-sm font-bold transition-transform hover:-translate-y-0.5"
            >
              <Play className="h-4 w-4 fill-white" />
              Google Play’den indir
            </a>
            <a
              href={LINKS.repo}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-dim)] transition-colors hover:text-[var(--primary)]"
            >
              <Github className="h-4 w-4" />
              Kaynak kodu incele
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>

          <HeroProofStrip />
        </div>

        <div className="relative flex justify-center">
          <div className="hero-pedestal pointer-events-none absolute inset-x-0 bottom-6 top-10 rounded-[50%] bg-[var(--surface)] opacity-40 blur-2xl" aria-hidden="true" />

          <div className="hero-phone-float relative">
            <PhoneMockup
              image="/assets/screenshots/home.jpeg"
              alt="Hilal ana sayfa ekranı: Darıca için namaz vakitleri ve sıradaki namaz kartı"
              className="w-[278px] md:w-[300px]"
            />
          </div>

          <p className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] font-semibold text-[var(--text-muted)]">
            Ana ekran · Darıca, Akşam 17:51
          </p>
        </div>
      </div>

      <a
        href="#hakkinda"
        className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-muted)]"
        aria-label="Sonraki bölüme kaydır"
      >
        Keşfet
        <ArrowDown className="h-4 w-4 animate-bounce" />
      </a>
    </section>
  );
}
