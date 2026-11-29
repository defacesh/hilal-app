import React, { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { gsap, ScrollTrigger } from '../lib/gsap.js';
import { STAGES } from '../data.js';
import PhoneMockup from './PhoneMockup.jsx';

export default function PinnedAppStage() {
  const rootRef = useRef(null);
  const stepRefs = useRef([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        let tl;

        tl = gsap.timeline({
          onUpdate: () => {
            if (!tl) return;
            const index = Math.min(STAGES.length - 1, Math.floor(tl.time() + 0.25));
            setActive(index);
          },
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: () => '+=' + STAGES.length * window.innerHeight * 0.85,
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        stepRefs.current.forEach((el, index) => {
          if (!el) return;
          if (index > 0) {
            tl.fromTo(el, { opacity: 0.32, y: 64 }, { opacity: 1, y: 0, duration: 0.55, ease: 'none' }, index);
          }
          if (index < STAGES.length - 1) {
            tl.to(el, { opacity: 0.32, y: -56, duration: 0.55, ease: 'none' }, index + 0.75);
          }
        });

        tl.to({}, { duration: 0.5 });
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
        <div className="flex justify-center md:justify-start">
          <PhoneMockup
            image={current.image}
            alt={`${current.label} ekran görüntüsü`}
            className="w-[270px] md:w-[300px]"
          />
        </div>

        <div className="space-y-12 md:space-y-0 md:min-h-[420px]">
          {STAGES.map((stage, index) => (
            <article
              key={stage.id}
              ref={(el) => { stepRefs.current[index] = el; }}
              className="rounded-3xl border border-[var(--border)] bg-[var(--surface)]/80 p-6 backdrop-blur-sm md:max-w-[480px]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--glow)] text-[var(--primary)]">
                  <stage.Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--primary)]">
                    Adım 0{index + 1}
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
      </div>
    </section>
  );
}
