import React, { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { gsap, ScrollTrigger } from '../lib/gsap.js';
import { STAGES } from '../data.js';
import PhoneMockup from './PhoneMockup.jsx';

export default function PinnedAppStage() {
  const rootRef = useRef(null);
  const cardRef = useRef(null);
  const stepRefs = useRef([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.timeline({
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: () => '+=' + STAGES.length * window.innerHeight * 0.85,
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const index = Math.min(STAGES.length - 1, Math.floor(self.progress * STAGES.length));
              setActive((prev) => (prev === index ? prev : index));
            },
          },
        }).to({}, { duration: 1 });
      }, rootRef);

      return () => ctx.revert();
    });

    mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        stepRefs.current.forEach((el, index) => {
          if (!el) return;

          ScrollTrigger.create({
            trigger: el,
            start: 'top 78%',
            end: 'bottom 45%',
            onEnter: () => setActive(index),
            onEnterBack: () => setActive(index),
          });

          gsap.from(el, {
            opacity: 0,
            y: 28,
            duration: 0.7,
            ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 88%' },
          });
        });
      }, rootRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const tween = gsap.fromTo(
      el,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' },
    );

    return () => tween.kill();
  }, [active]);

  const current = STAGES[active];

  return (
    <section
      id="vakitler"
      ref={rootRef}
      className="relative flex min-h-screen items-center overflow-hidden py-20 md:py-0"
    >
      <div
        className="pointer-events-none absolute inset-0 transition-all duration-700"
        style={{ background: `radial-gradient(700px 500px at 28% 50%, ${current.glow}, transparent 72%)` }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-[1180px] grid-cols-1 items-center gap-12 px-5 md:grid-cols-2 md:gap-16 md:px-8">
        <div className="relative flex justify-center">
          <PhoneMockup
            image={current.image}
            alt={`${current.label} ekran görüntüsü`}
            className="w-[270px] md:w-[300px]"
          />
          <p className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] font-semibold text-[var(--text-muted)]">
            {current.label} · gerçek ekran
          </p>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--primary)]">
            Vakitler & deneyim
          </p>
          <h2 className="mt-3 text-[clamp(1.9rem,3.6vw,2.8rem)] font-black leading-tight tracking-[-0.04em] text-[var(--text)]">
            Bir gün Hilal ile
          </h2>

          <div ref={cardRef} className="mt-8">
            {STAGES.map((stage, index) => (
              <article
                key={stage.id}
                ref={(el) => { stepRefs.current[index] = el; }}
                className={`stage-card rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 backdrop-blur-sm md:max-w-[480px] ${index === active ? 'is-active' : ''}`}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--glow)] text-[var(--primary)]">
                    <stage.Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--primary)]">
                      Adım 0{index + 1} / 0{STAGES.length}
                    </p>
                    <p className="text-sm font-bold text-[var(--text)]">{stage.label}</p>
                  </div>
                </div>

                <h3 className="mt-5 text-2xl font-extrabold leading-tight tracking-tight text-[var(--text)] md:text-3xl">
                  {stage.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-dim)]">{stage.text}</p>

                <p className="mt-3 rounded-xl border border-[var(--primary)]/30 bg-[var(--glow)] px-3 py-2 text-[11px] font-semibold text-[var(--primary)]">
                  {stage.proof}
                </p>

                <ul className="mt-5 flex flex-wrap gap-2">
                  {stage.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-1.5 text-[11px] font-semibold text-[var(--text-dim)]">
                      <Check className="h-3 w-3 text-[var(--primary)]" /> {bullet}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-2" aria-hidden="true">
            {STAGES.map((stage, index) => (
              <span
                key={stage.id}
                className={`h-1 rounded-full transition-all duration-500 ${
                  index === active ? 'w-8 bg-[var(--primary)]' : 'w-3 bg-[var(--border)]'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
