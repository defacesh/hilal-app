import React from 'react';

/**
 * Gerçek uygulama ekran görüntüsünü telefon maketi içinde gösterir.
 * Tüm görseller /public/assets/screenshots altındaki orijinal
 * Screenshots/ dosyalarından kopyalanmıştır; üretilmiş arayüz yoktur.
 */
export default function PhoneMockup({
  image = '/assets/screenshots/home.jpeg',
  alt = 'Hilal uygulaması ana ekranı',
  className = '',
}) {
  return (
    <div className={`phone-shell mx-auto w-full max-w-[290px] ${className}`}>
      <div className="phone-notch" />
      <img
        src={image}
        alt={alt}
        className="h-full w-full rounded-[27px] object-cover object-top"
        draggable="false"
      />
      <div className="phone-home-indicator" />
    </div>
  );
}
