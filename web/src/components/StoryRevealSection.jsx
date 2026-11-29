import React, { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap.js';
import { STORY_LINES } from '../data.js';

export default function StoryRevealSection() {
  const rootRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          '.story-line',
          { opacity: 0.18, y: 18 },
          {
            opacity: 1,
            y: 0,
            ease: 'none',
            stagger: 0.6,
            scrollTrigger: {
              trigger: rootRef.current,
              start: 'top 72%',
              end: 'bottom 65%',
              scrub: 0.5,
            },
          },
        );
      }, rootRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="hakkinda"
      ref={rootRef}
      className="relative border-y border-[var(--border)] bg-[var(--surface)] py-24 md:py-36"
    >
      <div className="mx-auto w-full max-w-[980px] px-5 md:px-8">
        <p className="mb-12 text-xs font-bold uppercase tracking-[0.18em] text-[var(--primary)]">
          Hilal'in çözümü
        </p>
        <div className="space-y-5 md:space-y-7">
          {STORY_LINES.map((line, index) => (
            <p
              key={line}
              className="story-line text-[clamp(1.6rem,4.2vw,3.1rem)] font-extrabold leading-[1.22] tracking-[-0.035em] text-[var(--text)]"
            >
              <span className="mr-3 text-[var(--primary)]">0{index + 1}</span>
              {line}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
