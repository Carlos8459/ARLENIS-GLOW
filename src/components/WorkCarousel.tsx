import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GALLERY_IMAGES, GalleryPhoto } from '../data/gallery';

function shufflePhotos(items: GalleryPhoto[]): GalleryPhoto[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const WorkCarousel: React.FC = () => {
  const [photos, setPhotos] = useState<GalleryPhoto[]>(() =>
    shufflePhotos(GALLERY_IMAGES)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const pointerStartX = useRef<number | null>(null);
  const total = photos.length;

  const goNext = useCallback(() => {
    if (currentIndex + 1 >= total) {
      setPhotos((current) => shufflePhotos(current));
      setCurrentIndex(0);
    } else {
      setCurrentIndex(currentIndex + 1);
    }
  }, [currentIndex, total]);

  const goPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Automatic slide every 3 seconds
  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      goNext();
    }, 3000);
    return () => window.clearInterval(timer);
  }, [isPaused, goNext]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStartX.current = e.clientX;
    setIsPaused(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const diff = e.clientX - pointerStartX.current;
    setDragOffset(diff);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) {
      setIsPaused(false);
      return;
    }
    const diff = e.clientX - pointerStartX.current;
    pointerStartX.current = null;
    setDragOffset(0);

    if (Math.abs(diff) > 42) {
      if (diff < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
    window.setTimeout(() => setIsPaused(false), 300);
  };

  const currentPhoto = photos[currentIndex];

  return (
    <div
      className="relative w-full overflow-hidden rounded-[2rem] bg-[#FCEEF2] shadow-[0_24px_60px_-24px_rgba(165,86,108,0.28)] select-none touch-pan-y"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        pointerStartX.current = null;
        setDragOffset(0);
        setIsPaused(false);
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      role="region"
      aria-roledescription="carrusel"
      aria-label="Trabajos realizados en Arlenis Glow"
    >
      {/* Slides track with smooth sliding */}
      <div className="relative aspect-[3/4] sm:aspect-[4/5] lg:h-[560px] lg:w-full lg:aspect-auto">
        <div
          className="flex h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{
            transform: `translate3d(calc(-${currentIndex * 100}% + ${dragOffset}px), 0, 0)`,
          }}
        >
          {photos.map((photo, idx) => (
            <div key={photo.src} className="relative h-full w-full shrink-0">
              <img
                src={photo.src}
                alt={photo.alt}
                referrerPolicy="no-referrer"
                draggable={false}
                loading={idx <= 2 ? 'eager' : 'lazy'}
                className="h-full w-full object-cover object-top"
              />
              {/* Measured gradient scrim for text legibility */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#3B1D27]/75 via-[#3B1D27]/10 to-transparent" />
            </div>
          ))}
        </div>

        {/* Invisible edge tap/click zones (NO visible buttons, preserving aesthetic) */}
        <div
          onClick={(e) => {
            if (Math.abs(dragOffset) < 6) {
              e.stopPropagation();
              goPrev();
            }
          }}
          className="absolute inset-y-0 left-0 z-10 w-1/4 cursor-w-resize"
          aria-label="Imagen anterior"
        />
        <div
          onClick={(e) => {
            if (Math.abs(dragOffset) < 6) {
              e.stopPropagation();
              goNext();
            }
          }}
          className="absolute inset-y-0 right-0 z-10 w-1/4 cursor-e-resize"
          aria-label="Siguiente imagen"
        />

        {/* Editorial caption overlay */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-5 sm:p-6">
          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium tracking-wide text-[#FDE4EC]">
                Portafolio Arlenis Glow · Desliza para explorar
              </p>
              <p className="mt-1 font-display text-lg sm:text-xl font-medium text-white">
                {currentPhoto.caption}
              </p>
            </div>
            <span className="font-mono-code text-xs text-white/90 tabular-nums whitespace-nowrap shrink-0">
              {String(currentIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
          </div>

          {/* Minimal aesthetic hairline progress indicator */}
          <div className="mt-3.5 flex gap-1">
            {photos.map((_, idx) => (
              <span
                key={idx}
                className={`h-0.5 flex-1 rounded-full transition-all duration-300 ${
                  idx === currentIndex ? 'bg-white' : 'bg-white/30'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
