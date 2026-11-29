import React, { useEffect, useRef } from 'react';
import { BatteryFull, Wifi } from 'lucide-react';
import { gsap } from '../lib/gsap.js';

/**
 * Gerçek uygulama ekran görüntüsünü Hilal'in cam/metal telefon çerçevesinde gösterir.
 * Ekran içeriği değiştirilmez; yalnızca üstte kendi küçük durum çubuğumuz eklenir.
 */
export default function PhoneMockup({
  image = '/assets/screenshots/home.jpeg',
  alt = 'Hilal uygulaması ana ekranı',
  className = '',
}) {
  const shellRef = useRef(null);

  useEffect(() => {
    const el = shellRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.set(el, { transformPerspective: 1000, transformOrigin: 'center center' });
    }, shellRef);

    const rotateX = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power2.out' });
    const rotateY = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power2.out' });

    const onMove = (event) => {
      const rect = el.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      rotateX(-py * 8);
      rotateY(px * 10);
    };

    const onLeave = () => {
      rotateX(0);
      rotateY(0);
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);

    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      ctx.revert();
      gsap.set(el, { clearProps: 'rotationX,rotationY,transformPerspective' });
    };
  }, []);

  return (
    <div ref={shellRef} className={`phone-shell mx-auto w-full max-w-[290px] ${className}`}>
      <span className="phone-camera" aria-hidden="true" />
      <span className="phone-speaker" aria-hidden="true" />
      <span className="phone-side phone-side-power" aria-hidden="true" />
      <span className="phone-side phone-side-volume" aria-hidden="true" />

      <div className="phone-screen">
        <div className="phone-statusbar" aria-hidden="true">
          <span>17:51</span>
          <span className="phone-status-icons">
            <span className="phone-signal"><i /><i /><i /><i /></span>
            <Wifi className="h-2.5 w-2.5" strokeWidth={2.6} />
            <BatteryFull className="h-3 w-3" strokeWidth={2.2} />
          </span>
        </div>
        <img src={image} alt={alt} className="phone-image" draggable="false" />
        <span className="phone-glass" aria-hidden="true" />
      </div>
    </div>
  );
}
