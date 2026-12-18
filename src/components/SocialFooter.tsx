import React, { useEffect, useState } from 'react';
import { ExternalLink, Instagram, MessageCircle } from 'lucide-react';
import { LOGO_SRC, SOCIAL_LINKS, WHATSAPP_DISPLAY } from '../data/gallery';
import {
  BlossomAccent,
  FloralCornerIllustration,
  LipstickIllustration,
  MakeupBrushIllustration,
} from './PastelIllustrations';

interface SocialFooterProps {
  onLogoClick: () => void;
}

export const SocialFooter: React.FC<SocialFooterProps> = ({ onLogoClick }) => {
  const [currentYear, setCurrentYear] = useState<number>(() =>
    new Date().getFullYear()
  );

  useEffect(() => {
    const syncYear = () => {
      const yr = new Date().getFullYear();
      setCurrentYear((prev) => (prev === yr ? prev : yr));
    };
    const timer = window.setInterval(syncYear, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <footer
      id="redes"
      className="relative overflow-hidden border-t border-[#F3D8E0] bg-[#FFF4F7]/85 py-8 sm:py-12"
    >
      <FloralCornerIllustration className="pointer-events-none absolute -right-6 -bottom-6 h-28 w-28 sm:h-40 sm:w-40 opacity-45" />
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-5 sm:gap-8 md:flex-row md:items-center">
          <div className="max-w-md">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onLogoClick}
                aria-label="Arlenis Glow"
                className="h-10 w-10 sm:h-12 sm:w-12 shrink-0 overflow-hidden rounded-full border border-[#ECC6D1] bg-white shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D1738B]"
              >
                <img
                  src={LOGO_SRC}
                  alt="Logo Arlenis Glow"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </button>
              <div className="min-w-0">
                <h3 className="font-display text-lg sm:text-xl font-semibold text-[#4A2B36]">
                  Arlenis Glow Makeup
                </h3>
                <p className="text-[11px] sm:text-xs text-[#8C6874]">
                  Estudio y escuela de maquillaje · Nicaragua
                </p>
              </div>
            </div>
            <p className="mt-2.5 sm:mt-3 text-xs sm:text-sm leading-relaxed text-[#76535F]">
              ¿Quieres corroborar nuestros trabajos recientes, reseñas o resolver alguna duda?
              Visítanos en nuestras redes oficiales o escríbenos por WhatsApp.
            </p>
          </div>

          <div className="grid w-full grid-cols-2 gap-2 sm:gap-3 md:w-auto lg:grid-cols-4">
            <a
              href={SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 rounded-xl sm:rounded-2xl border border-[#F0D3DC] bg-white px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm font-medium text-[#4A2B36] transition-all hover:-translate-y-0.5 hover:border-[#D1738B]"
            >
              <span className="flex items-center gap-2 min-w-0">
                <Instagram className="h-4 w-4 shrink-0 text-[#C25C77]" />
                <span className="truncate">Instagram</span>
              </span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#A6838E]" />
            </a>

            <a
              href={SOCIAL_LINKS.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 rounded-xl sm:rounded-2xl border border-[#F0D3DC] bg-white px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm font-medium text-[#4A2B36] transition-all hover:-translate-y-0.5 hover:border-[#D1738B]"
            >
              <span className="flex items-center gap-2 min-w-0">
                <svg
                  className="h-4 w-4 shrink-0 text-[#C25C77]"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.4a6.33 6.33 0 0 0-.86-.06A6.34 6.34 0 0 0 3 15.68 6.34 6.34 0 0 0 9.34 22a6.34 6.34 0 0 0 6.34-6.34V8.78a8.26 8.26 0 0 0 4.82 1.54V6.87c-.31 0-.61-.06-.91-.18Z" />
                </svg>
                <span className="truncate">TikTok</span>
              </span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#A6838E]" />
            </a>

            <a
              href={SOCIAL_LINKS.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 rounded-xl sm:rounded-2xl border border-[#F0D3DC] bg-white px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm font-medium text-[#4A2B36] transition-all hover:-translate-y-0.5 hover:border-[#D1738B]"
            >
              <span className="flex items-center gap-2 min-w-0">
                <svg
                  className="h-4 w-4 shrink-0 text-[#C25C77]"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
                </svg>
                <span className="truncate">Facebook</span>
              </span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#A6838E]" />
            </a>

            <a
              href={SOCIAL_LINKS.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 rounded-xl sm:rounded-2xl border border-[#E6B3C2] bg-[#FFF0F4] px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm font-semibold text-[#8C3D53] transition-all hover:-translate-y-0.5 hover:bg-[#FCE2EA]"
            >
              <span className="flex items-center gap-2 tabular-nums min-w-0">
                <MessageCircle className="h-4 w-4 shrink-0 text-[#B85A74]" />
                <span className="truncate">{WHATSAPP_DISPLAY}</span>
              </span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#B85A74]" />
            </a>
          </div>
        </div>

        <div className="mt-6 sm:mt-8 space-y-1.5 border-t border-[#F2D8E0] pt-4 sm:pt-5 text-center text-[11px] sm:text-xs text-[#9E7C87]">
          <div className="flex items-center justify-center gap-1.5">
            <BlossomAccent className="h-3.5 w-3.5 shrink-0" />
            <MakeupBrushIllustration className="h-4 w-4 shrink-0" />
            <span>Arlenis Glow Makeup · Nicaragua</span>
            <LipstickIllustration className="h-4 w-4 shrink-0" />
            <BlossomAccent className="h-3.5 w-3.5 shrink-0" />
          </div>
          <p className="font-medium text-[#76535F]">
            © {currentYear} Arlenis Glow Makeup. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
};
