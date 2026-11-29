import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { gsap } from '../lib/gsap.js';
import { FEATURE_GROUPS } from '../data.js';
import AccordionItem from './AccordionItem.jsx';

const TOTAL_FEATURES = FEATURE_GROUPS.reduce((sum, group) => sum + group.items.length, 0);

export default function FeatureCatalog() {
  const rootRef = useRef(null);
  const [query, setQuery] = useState('');
  const [openIds, setOpenIds] = useState(() => new Set());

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

  useEffect(() => {
    setOpenIds(query.trim() ? new Set(filtered.map((group) => group.id)) : new Set());
  }, [query]);

  const allOpen = filtered.length > 0 && filtered.every((group) => openIds.has(group.id));

  const toggle = (id) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    setOpenIds(allOpen ? new Set() : new Set(filtered.map((group) => group.id)));
  };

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

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="flex h-12 w-full max-w-[420px] items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4">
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

          <button
            type="button"
            onClick={toggleAll}
            disabled={filtered.length === 0}
            className="hilal-ghost h-12 shrink-0 rounded-2xl px-4 text-xs font-bold transition-transform hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-40"
          >
            {allOpen ? 'Tümünü kapat' : 'Tümünü aç'}
          </button>
        </div>

        {filtered.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-sm text-[var(--text-dim)]">
            Bu aramayla eşleşen özellik yok. “dua”, “vakit” veya “zekât” gibi bir kelime deneyin.
          </p>
        ) : (
          <div className="catalog-grid mt-8 grid gap-4 md:grid-cols-2">
            {filtered.map((group) => (
              <AccordionItem
                key={group.id}
                className="catalog-group"
                id={group.id}
                Icon={group.Icon}
                title={group.title}
                subtitle={`${group.items.length} özellik`}
                open={openIds.has(group.id)}
                onToggle={() => toggle(group.id)}
              >
                <ul className="grid gap-2 px-5 pb-5">
                  {group.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2.5">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--primary)]" strokeWidth={3} />
                      <span className="text-sm leading-relaxed text-[var(--text-dim)]">{item}</span>
                    </li>
                  ))}
                </ul>
              </AccordionItem>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
