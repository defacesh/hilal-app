import React, { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap.js';

/**
 * Gerçek uygulama ekran görüntüsünü, Hilal'in koyu cam/metal dilinde
 * hazırlanmış bir telefon çerçevesinde gösterir. Ekran içeriği değiştirilmez;
 * yalnızca çerçeve, yansıma ve hafif 3D etkileşim eklenir.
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
        <img src={image} alt={alt} className="phone-image" draggable="false" />
        <span className="phone-glass" aria-hidden="true" />
      </div>
    </div>
  );
}
