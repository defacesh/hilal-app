import React, { useEffect, useRef } from 'react';
import { Bell, Check, CloudSun, Moon, Sun, Sunset } from 'lucide-react';
import { gsap } from '../lib/gsap.js';

// Ana ekran görüntüsündeki gerçek değerler.
const FLOW = [
  {
    id: 'imsak',
    name: 'İmsak',
    time: '06:16',
    note: 'Yarın · gün başlarken',
    Icon: Moon,
  },
  {
    id: 'dhuhr',
    name: 'Öğle',
    time: '12:52',
    note: 'Zeval kerahatı sonrası',
    Icon: Sun,
  },
  {
    id: 'asr',
    name: 'İkindi',
    time: '15:27',
    note: 'Günlük ilerleme 3 / 5',
    Icon: CloudSun,
  },
  {
    id: 'maghrib',
    name: 'Akşam',
    time: '17:51',
    note: 'Sıradaki vakit · 15 dk önce hatırlatma',
    Icon: Sunset,
    active: true,
  },
  {
    id: 'isha',
    name: 'Yatsı',
    time: '19:14',
    note: 'Günü tamamlayın',
    Icon: Moon,
  },
];

export default function DayFlowSection() {
  const rootRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.flow-item', {
          opacity: 0,
          y: 24,
          duration: 0.7,
          stagger: 0.12,
          ease: 'power2.out',
          scrollTrigger: { trigger: '.flow-list', start: 'top 82%' },
        });
      }, rootRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section id="gun" ref={rootRef} className="border-t border-[var(--border)] py-24 md:py-28">
      <div className="mx-auto w-full max-w-[1180px] px-5 md:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--primary)]">
          Bir gün Hilal ile
        </p>
        <h2 className="mt-3 max-w-[760px] text-[clamp(2rem,4.2vw,3.2rem)] font-black leading-tight tracking-[-0.04em] text-[var(--text)]">
          Sabahdan yatsıya<br />tek bir ekran, tek bir ritim.
        </h2>
        <p className="mt-4 max-w-[700px] text-sm leading-relaxed text-[var(--text-dim)] md:text-base">
          Aşağıdaki değerler uygulamanın gerçek ana ekranından alınmıştır. Hangi vaktin geçtiğini,
          hangisinin kaldığını ve hatırlatmanın ne zaman geleceğini bir bakışta görürsün.
        </p>

        <div className="flow-list relative mt-12">
          <div className="absolute left-3 top-4 bottom-4 w-px bg-[var(--border)] md:left-0 md:right-0 md:top-5 md:bottom-auto md:h-px md:w-auto" aria-hidden="true" />

          <ol className="grid gap-5 md:grid-cols-5 md:gap-3">
            {FLOW.map((item, index) => (
              <li key={item.id} className="flow-item relative pl-10 md:pl-0 md:pt-10">
                <span
                  className={`absolute left-0 top-3 z-10 flex h-6 w-6 items-center justify-center rounded-full border md:left-0 md:top-0 ${
                    item.active
                      ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--primary)]'
                  }`}
                >
                  {index < 3 ? (
                    <Check className="h-3 w-3" strokeWidth={3} />
                  ) : (
                    <item.Icon className="h-3.5 w-3.5" />
                  )}
                </span>

                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                    {item.name}
                  </p>
                  <p className={`mt-1 text-2xl font-black tracking-tight ${item.active ? 'text-[var(--primary)]' : 'text-[var(--text)]'}`}>
                    {item.time}
                  </p>
                  <p className="mt-2 text-[11px] leading-relaxed text-[var(--text-muted)]">{item.note}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <p className="mt-8 flex items-center gap-2 text-xs font-semibold text-[var(--primary)]">
          <Bell className="h-4 w-4" />
          Akşam vakti için 15 dakika önce hatırlatma hazır.
        </p>
      </div>
    </section>
  );
}
