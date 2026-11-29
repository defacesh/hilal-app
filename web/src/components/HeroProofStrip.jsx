import React from 'react';

// Gerçek ana ekrandan alınmış üç kısa gerçek; kart değil, ince bir bilgi çizgisi.
export default function HeroProofStrip() {
  return (
    <div className="hero-proof mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--border)] pt-5 text-xs text-[var(--text-muted)]">
      <span><strong className="font-bold text-[var(--text)]">Akşam 17:51</strong> · sıradaki vakit</span>
      <span className="hidden h-3 w-px bg-[var(--border)] sm:block" />
      <span><strong className="font-bold text-[var(--text)]">15 dk</strong> önce hatırlatma</span>
      <span className="hidden h-3 w-px bg-[var(--border)] sm:block" />
      <span><strong className="font-bold text-[var(--text)]">3 / 5</strong> vakit geçti</span>
    </div>
  );
}
