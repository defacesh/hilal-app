import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Github } from 'lucide-react';
import { gsap, ScrollTrigger } from '../lib/gsap.js';
import { LINKS } from '../data.js';

const NAV_ITEMS = [
  { href: '#hakkinda', label: 'Hakkında' },
  { href: '#gun', label: 'Bir Gün' },
  { href: '#vakitler', label: 'Vakitler' },
  { href: '#ozellikler', label: 'Özellikler' },
  { href: '#tum-ozellikler', label: 'Tümü' },
  { href: '#indirme', label: 'İndirme' },
];

export default function Navbar() {
  const progressRef = useRef(null);
  const headerRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('hakkinda');
  const activeRef = useRef('hakkinda');

  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          if (progressRef.current) {
            progressRef.current.style.transform = `scaleX(${self.progress})`;
          }
        },
      });
    }, headerRef);

    const ids = NAV_ITEMS.map((item) => item.href.slice(1));

    const onScroll = () => {
      setScrolled(window.scrollY > 24);

      const y = window.scrollY + 140;
      let current = 'hakkinda';
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (top <= y) current = id;
      });

      if (activeRef.current !== current) {
        activeRef.current = current;
        setActiveSection(current);
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      ctx.revert();
    };
  }, []);

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? 'hilal-glass border-b shadow-lg' : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div
        ref={progressRef}
        className="absolute left-0 top-0 h-[2px] w-full origin-left bg-[var(--primary)]"
        style={{ transform: 'scaleX(0)' }}
        aria-hidden="true"
      />

      <nav className="mx-auto flex h-[68px] w-full max-w-[1180px] items-center justify-between gap-4 px-5 md:px-8">
        <a href="#ust" className="flex items-center gap-2.5" aria-label="Hilal ana sayfa">
          <img src="/assets/icon.png" alt="" className="h-11 w-11 rounded-2xl border border-[var(--primary)]/40 bg-[var(--glow)] p-1 object-contain shadow-[0_0_20px_var(--glow)]" />
          <span className="text-xl font-black tracking-tight text-[var(--text)]">Hilal</span>
        </a>

        <div className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`nav-link text-sm font-semibold transition-colors ${
                activeSection === item.href.slice(1)
                  ? 'is-active text-[var(--primary)]'
                  : 'text-[var(--text-dim)] hover:text-[var(--primary)]'
              }`}
            >
              <span className="nav-dot" aria-hidden="true" />
              {item.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <a
            href={LINKS.repo}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub deposu"
            className="hidden h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-dim)] transition-colors hover:text-[var(--primary)] sm:flex"
          >
            <Github className="h-4 w-4" />
          </a>

          <a
            href="#indirme"
            className="hilal-primary inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-transform hover:-translate-y-0.5"
          >
            Uygulamayı İndir
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </nav>
    </header>
  );
}
