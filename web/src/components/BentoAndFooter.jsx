import React, { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { gsap } from '../lib/gsap.js';
import { BENTO, DOWNLOADS, LINKS } from '../data.js';

export default function BentoAndFooter() {
  const rootRef = useRef(null);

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

        <div className="final-cta mt-16 overflow-hidden rounded-[32px] border border-[var(--primary)]/40 bg-[var(--bg)] p-8 text-center md:p-14">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--primary)]">v1.0.1 · Kasım 2026</p>
          <h2 className="mt-4 text-[clamp(2rem,5vw,3.6rem)] font-black leading-tight tracking-[-0.045em] text-[var(--text)]">
            Hilal'i hemen<br />kullanmaya başlayın
          </h2>
          <p className="mx-auto mt-4 max-w-[560px] text-sm text-[var(--text-dim)] md:text-base">
            Reklamsız, gizlilik odaklı ve açık kaynak. Play Store'dan otomatik güncellemelerle veya GitHub'dan imzalı APK olarak indirin.
          </p>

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
        </div>
      </div>

      <footer className="mt-20 border-t border-[var(--border)] pt-8">
        <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-6 px-5 md:flex-row md:items-center md:justify-between md:px-8">
          <div className="flex items-center gap-3">
            <img src="/assets/icon.png" alt="" className="h-9 w-9 rounded-xl border border-[var(--border)] object-contain" />
            <div>
              <p className="text-sm font-extrabold text-[var(--text)]">Hilal</p>
              <p className="text-xs text-[var(--text-muted)]">İslami Yaşam ve Namaz Vakitleri</p>
            </div>
          </div>
          <nav className="flex flex-wrap gap-5 text-xs font-semibold text-[var(--text-dim)]">
            <a href={LINKS.repo} target="_blank" rel="noreferrer" className="hover:text-[var(--primary)]">GitHub</a>
            <a href={LINKS.releases} target="_blank" rel="noreferrer" className="hover:text-[var(--primary)]">Releases</a>
            <a href={LINKS.privacy} target="_blank" rel="noreferrer" className="hover:text-[var(--primary)]">Gizlilik</a>
            <a href={LINKS.play} target="_blank" rel="noreferrer" className="hover:text-[var(--primary)]">Play Store</a>
          </nav>
          <p className="text-xs text-[var(--text-muted)]">© 2026 Hilal · Açık kaynak & reklamsız.</p>
        </div>
      </footer>
    </section>
  );
}
