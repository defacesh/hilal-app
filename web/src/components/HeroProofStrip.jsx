import React from 'react';
import { Bell, Clock3, TrendingUp } from 'lucide-react';

// Ana ekran görüntüsündeki gerçek değerlerden alınmış kısa gün akışı.
const ITEMS = [
  { Icon: Clock3, label: 'Sıradaki vakit', value: 'Akşam · 17:51' },
  { Icon: Bell, label: 'Hatırlatma', value: '15 dk önce' },
  { Icon: TrendingUp, label: 'Bugün', value: '3 / 5 vakit' },
];

export default function HeroProofStrip() {
  return (
    <div className="mt-8 grid max-w-[470px] grid-cols-3 gap-2">
      {ITEMS.map(({ Icon, label, value }) => (
        <div key={label} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-2 py-3 text-left">
          <Icon className="h-4 w-4 text-[var(--primary)]" />
          <p className="mt-2 text-[10px] font-semibold text-[var(--text-muted)]">{label}</p>
          <p className="mt-0.5 text-xs font-extrabold leading-tight text-[var(--text)]">{value}</p>
        </div>
      ))}
    </div>
  );
}
