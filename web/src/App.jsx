import React, { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './lib/gsap.js';
import Navbar from './components/Navbar.jsx';
import HeroSection from './components/HeroSection.jsx';
import StoryRevealSection from './components/StoryRevealSection.jsx';
import DayFlowSection from './components/DayFlowSection.jsx';
import PinnedAppStage from './components/PinnedAppStage.jsx';
import HorizontalFeatures from './components/HorizontalFeatures.jsx';
import FeatureCatalog from './components/FeatureCatalog.jsx';
import DeveloperSection from './components/DeveloperSection.jsx';
import BentoAndFooter from './components/BentoAndFooter.jsx';

function getInitialTheme() {
  try {
    return localStorage.getItem('hilal-web-theme') === 'fildisi' ? 'fildisi' : 'grafen';
  } catch {
    return 'grafen';
  }
}

export default function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const lenisRef = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'fildisi' ? '#F7F3E8' : '#0F1115');
    try {
      localStorage.setItem('hilal-web-theme', theme);
    } catch {}
  }, [theme]);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return undefined;

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.35,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const onAnchorClick = (event) => {
      const link = event.target.closest?.('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (!target) return;
      event.preventDefault();
      lenis.scrollTo(target, { offset: -80 });
    };

    document.addEventListener('click', onAnchorClick);

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);
    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 600);

    return () => {
      window.clearTimeout(refreshTimer);
      window.removeEventListener('load', onLoad);
      document.removeEventListener('click', onAnchorClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <div className="ambient-layer" aria-hidden="true" />
      <Navbar />
      <main className="relative z-10">
        <HeroSection />
        <StoryRevealSection />
        <DayFlowSection />
        <PinnedAppStage />
        <HorizontalFeatures />
        <FeatureCatalog />
        <DeveloperSection />
        <BentoAndFooter theme={theme} onThemeChange={setTheme} />
      </main>
    </div>
  );
}
