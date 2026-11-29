import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { gsap } from '../lib/gsap.js';
import { FEATURE_GROUPS } from '../data.js';

const TOTAL_FEATURES = FEATURE_GROUPS.reduce((sum, group) => sum + group.items.length, 0);

export default function FeatureCatalog() {
  const rootRef = useRef(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.catalog-group', {
          opacity: 0,
          y: 28,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: { trigger: '.catalog-grid', start: 'top 82%' },
        });
      }, rootRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('tr-TR');
    if (!term) return FEATURE_GROUPS;

    return FEATURE_GROUPS
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => item.toLocaleLowerCase('tr-TR').includes(term)),
      }))
      .filter((group) => group.items.length > 0);
  }, [query]);

  return (
    <section id="tum-ozellikler" ref={rootRef} className="border-t border-[var(--border)] py-24 md:py-28">
      <div className="mx-auto w-full max-w-[1180px] px-5 md:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--primary)]">
          Tam özellik listesi
        </p>
        <h2 className="mt-3 max-w-[820px] text-[clamp(2rem,4.2vw,3.2rem)] font-black leading-tight tracking-[-0.04em] text-[var(--text)]">
          Tek uygulama, tüm ihtiyaçlar
        </h2>
        <p className="mt-4 max-w-[760px] text-sm leading-relaxed text-[var(--text-dim)] md:text-base">
          Namaz vakitlerinden zekât hesabına, Kur’an’dan rüya tabirine kadar {TOTAL_FEATURES} gerçek özellik
          {FEATURE_GROUPS.length} kategoride bir araya gelir. Reklam yok, abonelik yok, dağınık uygulama yok.
        </p>

        <label className="mt-8 flex h-12 max-w-[420px] items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4">
          <Search className="h-4 w-4 shrink-0 text-[var(--primary)]" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Özellik ara: zekât, kerahat, Arapça…"
            aria-label="Özelliklerde ara"
            className="h-full w-full bg-transparent text-sm text-[var(--text)] outline-none placeholder:text-[var(--text-muted)]"
          />
        </label>

        {filtered.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-sm text-[var(--text-dim)]">
            Bu aramayla eşleşen özellik yok. “dua”, “vakit” veya “zekât” gibi bir kelime deneyin.
          </p>
        ) : (
          <div className="catalog-grid mt-8 grid gap-4 md:grid-cols-2">
            {filtered.map((group) => (
              <details
                key={group.id}
                open={query.trim().length > 0}
                className="catalog-group rounded-3xl border border-[var(--border)] bg-[var(--surface)]"
              >
                <summary className="flex cursor-pointer list-none items-center gap-3 p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--glow)] text-[var(--primary)]">
                    <group.Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-extrabold text-[var(--text)]">{group.title}</span>
                    <span className="block text-xs text-[var(--text-muted)]">{group.items.length} özellik</span>
                  </span>
                  <span className="text-xl font-bold text-[var(--primary)]">+</span>
                </summary>

                <ul className="grid gap-2 px-5 pb-5">
                  {group.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2.5">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--primary)]" strokeWidth={3} />
                      <span className="text-sm leading-relaxed text-[var(--text-dim)]">{item}</span>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
