import React from 'react';
import { ArrowUpRight, Github, Mail } from 'lucide-react';
import { DEVELOPER, LINKS } from '../data.js';

const LINKS_LIST = [
  { Icon: Github, label: 'GitHub profili', href: DEVELOPER.profile },
  { Icon: Mail, label: 'E-posta', href: `mailto:${DEVELOPER.email}` },
  { Icon: Github, label: 'Proje deposu', href: LINKS.repo },
  { Icon: ArrowUpRight, label: 'Play Store', href: LINKS.play },
];

export default function DeveloperSection() {
  return (
    <section id="gelistirici" className="border-t border-[var(--border)] bg-[var(--surface)] py-24 md:py-28">
      <div className="mx-auto w-full max-w-[1180px] px-5 md:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--primary)]">
          Geliştirici
        </p>
        <h2 className="mt-3 text-[clamp(2rem,4.2vw,3.2rem)] font-black leading-tight tracking-[-0.04em] text-[var(--text)]">
          Hilal’i geliştiren
        </h2>

        <div className="mt-10 grid items-center gap-8 rounded-3xl border border-[var(--border)] bg-[var(--bg)] p-7 md:grid-cols-[auto_1fr] md:gap-12 md:p-10">
          <div className="flex justify-center md:justify-start">
            <div className="flex h-28 w-28 items-center justify-center rounded-3xl border border-[var(--primary)]/40 bg-[var(--glow)] text-3xl font-black tracking-tight text-[var(--primary)] shadow-[0_0_40px_var(--glow)]">
              HK
            </div>
          </div>

          <div>
            <h3 className="text-2xl font-black tracking-tight text-[var(--text)] md:text-3xl">
              {DEVELOPER.name}
            </h3>
            <p className="mt-1 text-sm font-bold text-[var(--primary)]">{DEVELOPER.handle}</p>
            <p className="mt-5 max-w-[680px] text-sm leading-relaxed text-[var(--text-dim)] md:text-base">
              Hilal, Allah rızası için geliştirildi. Reklamsız, gizlilik odaklı ve açık kaynak.
              Görüş, öneri ve katkılarınız için iletişime geçebilirsiniz.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              {LINKS_LIST.map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel={href.startsWith('http') ? 'noreferrer' : undefined}
                  className="hilal-ghost inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-bold transition-transform hover:-translate-y-0.5"
                >
                  <Icon className="h-4 w-4 text-[var(--primary)]" />
                  {label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
