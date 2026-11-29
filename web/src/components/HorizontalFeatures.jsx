import React, { useEffect, useRef } from 'react';
import { Check } from 'lucide-react';
import { gsap } from '../lib/gsap.js';
import { HORIZONTAL_CARDS } from '../data.js';

export default function HorizontalFeatures() {
  const rootRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const distance = () => Math.max(0, trackRef.current.scrollWidth - window.innerWidth + 64);

        gsap.to(trackRef.current, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: () => '+=' + distance(),
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });
      }, rootRef);

      return () => ctx.revert();
    });

    mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.feature-card', {
          opacity: 0,
          y: 40,
          duration: 0.7,
          stagger: 0.12,
          ease: 'power2.out',
          scrollTrigger: { trigger: rootRef.current, start: 'top 78%' },
        });
      }, rootRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section id="ozellikler" ref={rootRef} className="relative flex min-h-screen flex-col justify-center overflow-hidden py-20 md:py-0">
      <div className="mx-auto w-full max-w-[1180px] px-5 md:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--primary)]">Öne çıkan detaylar</p>
        <h2 className="mt-3 max-w-[720px] text-[clamp(2rem,4.2vw,3.2rem)] font-black leading-tight tracking-[-0.04em] text-[var(--text)]">
          Kaydırınca açılan<br />dört güçlü yön
        </h2>
      </div>

      <div className="mt-10 w-full overflow-hidden md:overflow-visible">
        <div
          ref={trackRef}
          className="hilal-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 md:snap-none md:overflow-visible md:px-8"
        >
          {HORIZONTAL_CARDS.map((card) => (
            <article key={card.id} className="feature-card snap-center">
              <div className="relative h-52 overflow-hidden bg-[var(--surface-elevated)]">
                <img src={card.image} alt={card.title} className="h-full w-full object-cover object-top" />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--surface)] via-transparent to-transparent" />
                <span className="absolute bottom-4 left-5 flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--primary)] text-white">
                  <card.Icon className="h-5 w-5" />
                </span>
              </div>
              <div className="p-6">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--primary)]">{card.kicker}</p>
                <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-[var(--text)]">{card.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-dim)]">{card.text}</p>
                <p className="mt-3 border-l-2 border-[var(--primary)] pl-3 text-xs font-semibold leading-relaxed text-[var(--primary)]">
                  {card.outcome}
                </p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {card.points.map((point) => (
                    <li key={point} className="flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1.5 text-[11px] font-semibold text-[var(--text-dim)]">
                      <Check className="h-3 w-3 text-[var(--primary)]" /> {point}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
