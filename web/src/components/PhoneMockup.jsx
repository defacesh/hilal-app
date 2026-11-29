import React from 'react';
import {
  Bell,
  BookOpen,
  Check,
  ChevronDown,
  Compass,
  Grid2X2,
  Heart,
  Home,
  Moon,
  Settings2,
  Sparkles,
  Sun,
} from 'lucide-react';
import { PRAYERS } from '../data.js';

const PRAYER_ICON_CLASS = 'h-3.5 w-3.5 text-[#10B981]';

function PrayerIcon({ Icon }) {
  return <Icon className={PRAYER_ICON_CLASS} strokeWidth={2.2} />;
}

function BottomNav() {
  return (
    <div className="absolute bottom-0 left-0 right-0 z-10 border-t border-white/10 bg-[#101318]/85 px-4 pb-4 pt-2 backdrop-blur-xl">
      <div className="flex items-center justify-around">
        <div className="flex items-center gap-1.5 rounded-full border border-[#10B981]/40 bg-[#10B981]/12 px-3 py-1.5">
          <Home className="h-3.5 w-3.5 text-[#10B981]" />
          <span className="text-[9px] font-semibold text-[#10B981]">Ana Sayfa</span>
        </div>
        <Grid2X2 className="h-4 w-4 text-[#71717A]" />
        <Settings2 className="h-4 w-4 text-[#71717A]" />
      </div>
    </div>
  );
}

function PhoneHeader() {
  return (
    <div className="mb-3 flex items-center justify-between">
      <div className="flex items-center gap-1.5">
        <span className="text-[13px] font-bold text-white">İstanbul</span>
        <ChevronDown className="h-3 w-3 text-[#71717A]" />
      </div>
      <div className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[8px] font-bold text-[#10B981]">
        Aa
      </div>
    </div>
  );
}

function HomeScreen() {
  return (
    <>
      <PhoneHeader />
      <div className="rounded-2xl border border-white/10 bg-[#181A20] p-3">
        <p className="text-[8px] font-bold tracking-[0.12em] text-[#10B981]">SIRADAKİ NAMAZ</p>
        <div className="mt-2 flex items-center gap-2">
          <Moon className="h-5 w-5 text-[#10B981]" />
          <span className="text-2xl font-extrabold leading-none text-white">Akşam</span>
        </div>
        <p className="mt-1 text-lg font-black text-[#10B981]">17:44</p>
        <div className="mt-3 flex items-center justify-center gap-1 rounded-xl border border-[#10B981]/25 bg-[#10B981]/10 py-2">
          <span className="text-lg font-black text-white">00</span>
          <span className="text-sm text-[#71717A]">:</span>
          <span className="rounded-md border border-[#10B981]/30 px-2 py-0.5 text-lg font-black text-[#10B981]">20</span>
          <span className="text-sm text-[#71717A]">:</span>
          <span className="rounded-md border border-[#10B981]/30 px-2 py-0.5 text-lg font-black text-[#10B981]">45</span>
        </div>
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-[82%] rounded-full bg-[#10B981]" />
        </div>
        <p className="mt-2 flex items-center gap-1 text-[8px] text-[#A1A1AA]">
          <Sparkles className="h-2.5 w-2.5 text-[#10B981]" /> Kerahat yaklaşıyor · Diyanet
        </p>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-1.5">
        {PRAYERS.map((prayer, index) => (
          <div
            key={prayer.id}
            className={`relative rounded-xl border p-2 text-center ${
              index === 4
                ? 'border-[#10B981] bg-[#10B981]'
                : 'border-[#10B981]/35 bg-[#10B981]/8'
            }`}
          >
            {index < 4 ? (
              <span className="absolute right-1 top-1 flex h-3 w-3 items-center justify-center rounded-full bg-[#10B981]">
                <Check className="h-2 w-2 text-black" strokeWidth={3} />
              </span>
            ) : null}
            <div
              className={`mx-auto flex h-6 w-6 items-center justify-center rounded-lg ${
                index === 4 ? 'bg-white/20' : 'bg-[#10B981]/18'
              }`}
            >
              <PrayerIcon Icon={prayer.Icon} />
            </div>
            <p className={`mt-1 text-[8px] font-bold ${index === 4 ? 'text-white' : 'text-[#A1A1AA]'}`}>
              {prayer.name}
            </p>
            <p className={`text-[10px] font-extrabold ${index === 4 ? 'text-white' : 'text-white'}`}>
              {prayer.time}
            </p>
          </div>
        ))}
      </div>
    </>
  );
}

function NotificationsScreen() {
  return (
    <>
      <PhoneHeader />
      <h3 className="mb-2 text-sm font-bold text-white">Bildirimler</h3>
      <div className="rounded-2xl border border-[#B88A32]/40 bg-[#B88A32]/12 p-3">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-[#FBBF24]" />
          <p className="text-[10px] font-bold text-[#FBBF24]">KERAHAT VAKTİ · YAKLAŞIYOR</p>
        </div>
        <p className="mt-2 text-sm font-extrabold text-white">Güneş batışı kerahatı</p>
        <p className="mt-1 text-[9px] text-[#A1A1AA]">17:44 – 18:29 · Akşam ezanını bekleyin.</p>
        <div className="mt-2 flex gap-2 text-[9px] font-bold text-[#FBBF24]">
          <span>Vaktine 12 dk</span><span>·</span><span>Çıkmasına 45 dk</span>
        </div>
      </div>
      <div className="mt-2 space-y-2">
        {[
          { title: 'Akşam vakti yaklaşıyor', desc: '15 dakika önce hatırlatma', icon: Bell },
          { title: 'Cuma hatırlatması', desc: '45 dakika önce · Hayırlı Cumalar', icon: Sparkles },
          { title: 'İmsak vakti', desc: 'Vakit girdiğinde bildirim', icon: Moon },
        ].map((item) => (
          <div key={item.title} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-2.5">
            <item.icon className="h-3.5 w-3.5 text-[#10B981]" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[9px] font-bold text-white">{item.title}</p>
              <p className="truncate text-[8px] text-[#71717A]">{item.desc}</p>
            </div>
            <span className="h-3 w-5 rounded-full bg-[#10B981]/60" />
          </div>
        ))}
      </div>
    </>
  );
}

function QiblaScreen() {
  return (
    <>
      <PhoneHeader />
      <h3 className="mb-2 text-sm font-bold text-white">Kıble Pusulası</h3>
      <div className="relative mx-auto mt-3 flex h-44 w-44 items-center justify-center rounded-full border border-[#10B981]/35 bg-[#10B981]/8">
        <span className="absolute top-2 text-[9px] font-bold text-[#10B981]">K</span>
        <span className="absolute bottom-2 text-[9px] text-[#71717A]">G</span>
        <span className="absolute left-2 text-[9px] text-[#71717A]">B</span>
        <span className="absolute right-2 text-[9px] text-[#71717A]">D</span>
        <div className="h-24 w-0.5 -rotate-12 bg-gradient-to-b from-[#10B981] to-transparent" />
        <Compass className="absolute h-8 w-8 text-[#10B981]" />
      </div>
      <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-3 text-center">
        <p className="text-2xl font-black text-white">147°</p>
        <p className="text-[9px] text-[#A1A1AA]">Kıble yönü · İstanbul</p>
      </div>
      <p className="mt-2 text-center text-[8px] text-[#71717A]">Pusula ve hareket sensörleriyle hassas yön</p>
    </>
  );
}

function QuranScreen() {
  return (
    <>
      <PhoneHeader />
      <h3 className="mb-2 text-sm font-bold text-white">Kur'an-ı Kerim</h3>
      <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-center">
        <p className="text-sm font-arabic text-[#10B981]" dir="rtl">
          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
        </p>
        <p className="mt-1 text-[8px] text-[#71717A]">Rahman ve Rahim olan Allah'ın adıyla</p>
      </div>
      <div className="mt-2 space-y-1.5">
        {['Fatiha', 'Bakara', 'Yasin', 'Rahman'].map((surah, index) => (
          <div key={surah} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-2.5">
            <BookOpen className="h-3.5 w-3.5 text-[#10B981]" />
            <span className="flex-1 text-[10px] font-semibold text-white">{surah}</span>
            <span className="text-[8px] text-[#71717A]">{index + 1}. sure</span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center gap-2 rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 p-2.5">
        <Heart className="h-3.5 w-3.5 text-[#10B981]" />
        <span className="text-[9px] font-semibold text-white">Günün duası · Esmaül Hüsna</span>
        <Sun className="ml-auto h-3.5 w-3.5 text-[#10B981]" />
      </div>
    </>
  );
}

const SCREENS = {
  home: HomeScreen,
  notifications: NotificationsScreen,
  qibla: QiblaScreen,
  quran: QuranScreen,
};

export default function PhoneMockup({ screen = 'home', className = '' }) {
  const Screen = SCREENS[screen] || HomeScreen;

  return (
    <div className={`phone-shell mx-auto w-full max-w-[290px] ${className}`}>
      <div className="phone-notch" />
      <div className="h-full w-full overflow-hidden rounded-[27px] bg-[#0F1115] px-3.5 pb-16 pt-9">
        <p className="mb-2 text-center text-[8px] text-[#71717A]">
          28 Kasım Cumartesi · 19 Cemaziyelehir 1448
        </p>
        <Screen />
      </div>
      <BottomNav />
      <div className="phone-home-indicator" />
    </div>
  );
}
