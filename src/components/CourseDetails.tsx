import React from 'react';
import { Calendar, Check, Heart, Sparkles } from 'lucide-react';
import { INSTRUCTOR_PORTRAITS, LAFISE_ACCOUNT_HOLDER } from '../data/gallery';
import { CourseSettings } from '../types/course';
import {
  BlossomAccent,
  CreamJarIllustration,
  FloralCornerIllustration,
  LipstickIllustration,
  MakeupBrushIllustration,
  PowderCompactIllustration,
} from './PastelIllustrations';

interface CourseDetailsProps {
  settings: CourseSettings;
  onSelectModality: (modality: 'sin_kit' | 'con_material') => void;
}

const INCLUDED_ITEMS = [
  'Bases teóricas y práctica guiada paso a paso',
  'Folleto de estudio impreso para tus repasos',
  'Coffee break acogedor durante ambas jornadas',
  'Regalías especiales de bienvenida',
  'Certificado de participación con código QR verificable',
];

export const CourseDetails: React.FC<CourseDetailsProps> = ({
  settings,
  onSelectModality,
}) => {
  const depositSinKit = Math.round((settings.sinKitPrice * settings.depositPercent) / 100);
  const depositConMaterial = Math.round(
    (settings.conMaterialPrice * settings.depositPercent) / 100
  );

  return (
    <section id="curso" className="relative py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Section header */}
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="flex items-center gap-1.5 text-sm font-medium text-[#B85A74]">
              <BlossomAccent className="h-4 w-4 shrink-0" />
              <span>Experiencia formativa · Cupos limitados</span>
            </p>
            <h2
              className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#4A2B36]"
              style={{ textWrap: 'balance' }}
            >
              Todo lo que aprenderás en nuestros dos días de clase
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#76535F]">
              {settings.datesText}. Pensado con cariño para que domines las bases del
              maquillaje desde cero en un ambiente cálido, práctico y guiado.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-[#F2D2DC] bg-white/80 px-4 py-3 text-sm text-[#5C3A46]">
            <Calendar className="h-4 w-4 shrink-0 text-[#D1738B]" />
            <span>{settings.datesText}</span>
          </div>
        </div>

        {/* Main 2-column editorial grid */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Left: Qué incluye + Notas importantes */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-[2rem] border border-[#F3D7DF] bg-white/90 p-7 sm:p-9 lg:col-span-7">
            <FloralCornerIllustration className="pointer-events-none absolute -right-4 -top-4 h-36 w-36 opacity-75" />

            <div>
              <div className="flex items-center gap-4">
                <MakeupBrushIllustration className="h-16 w-16 shrink-0 animate-float-gentle" />
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#4A2B36]">
                    El curso incluye
                  </h3>
                  <p className="text-sm text-[#8B6773]">
                    Acompañamiento cercano y materiales de apoyo
                  </p>
                </div>
              </div>

              <ul className="mt-7 space-y-3.5">
                {INCLUDED_ITEMS.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[15px] text-[#5B3A45]">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FCE6ED] text-[#C25C77]">
                      <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Important notes with clean hairline divider */}
            <div className="mt-8 border-t border-[#F4DCE3] pt-6">
              <h4 className="flex items-center gap-2 font-display text-lg font-semibold text-[#4A2B36]">
                <Heart className="h-4 w-4 text-[#D1738B]" />
                Detalles importantes para asistir
              </h4>
              <dl className="mt-4 grid gap-3.5 sm:grid-cols-2 text-sm">
                <div className="rounded-2xl bg-[#FFF7F9] p-4">
                  <dt className="font-semibold text-[#4A2B36]">Reserva de cupo</dt>
                  <dd className="mt-1 text-[#76535F]">
                    Asegura tu lugar con el{' '}
                    <span className="font-semibold text-[#B85A74] tabular-nums">
                      {settings.depositPercent}% de anticipo
                    </span>{' '}
                    en línea o en efectivo.
                  </dd>
                </div>
                <div className="rounded-2xl bg-[#FAF4FD] p-4">
                  <dt className="font-semibold text-[#4A2B36]">Rostro y modelo</dt>
                  <dd className="mt-1 text-[#76535F]">
                    Ven con tu rostro listo y limpio. Traer modelo es completamente opcional.
                  </dd>
                </div>
                <div className="rounded-2xl bg-[#FFF6F0] p-4 sm:col-span-2">
                  <dt className="font-semibold text-[#4A2B36]">Código de vestimenta</dt>
                  <dd className="mt-1 text-[#76535F]">
                    Ropa cómoda y práctica · Cabello recogido (opcional: tonos neutros o negro).
                  </dd>
                </div>
              </dl>
            </div>

            <BlossomAccent className="pointer-events-none absolute bottom-3 right-3 h-9 w-9 opacity-75" />
          </div>

          {/* Right: Modalidades y Precios */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            <div className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-[2rem] border border-[#F3D7DF] bg-[#FFFDFD] p-7 transition-transform duration-200 hover:-translate-y-0.5">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <LipstickIllustration className="h-10 w-10 shrink-0" />
                    <h3 className="font-display text-2xl font-semibold text-[#4A2B36]">
                      Modalidad Sin Kit
                    </h3>
                  </div>
                  <span className="font-display text-3xl font-semibold text-[#B85A74] tabular-nums shrink-0">
                    ${settings.sinKitPrice}
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#76535F]">
                  Ideal si ya cuentas con tu maquillaje y brochas personales para practicar
                  durante las clases.
                </p>
                <p className="mt-4 text-xs text-[#8C6874] tabular-nums">
                  Anticipo del {settings.depositPercent}%: ${depositSinKit} USD · Incluye certificado y folleto
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectModality('sin_kit')}
                className="mt-6 w-full rounded-xl border border-[#E7B6C4] bg-[#FFF4F7] px-4 py-2.5 text-sm font-semibold text-[#8C3D53] transition-colors hover:bg-[#FCE4EC] whitespace-nowrap"
              >
                Elegir modalidad Sin Kit
              </button>
            </div>

            <div className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-[2rem] border border-[#E5A7B8] bg-gradient-to-br from-[#FFF1F5] via-[#FFF8FA] to-[#F9F1FC] p-7 transition-transform duration-200 hover:-translate-y-0.5">
              <BlossomAccent className="pointer-events-none absolute -right-2 -top-2 h-12 w-12 opacity-65" />
              <div>
                <div className="flex items-center gap-1.5 text-xs font-medium text-[#B85A74]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Más elegida · Todo listo en clase</span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <CreamJarIllustration className="h-10 w-10 shrink-0" />
                    <h3 className="font-display text-2xl font-semibold text-[#4A2B36]">
                      Con Uso de Material
                    </h3>
                  </div>
                  <span className="font-display text-3xl font-semibold text-[#B85A74] tabular-nums shrink-0">
                    ${settings.conMaterialPrice}
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#76535F]">
                  Incluye el uso completo de maquillaje y herramientas profesionales durante
                  ambos días de clase.
                </p>
                <p className="mt-4 text-xs text-[#8C6874] tabular-nums">
                  Anticipo del {settings.depositPercent}%: ${depositConMaterial} USD · Incluye certificado y folleto
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectModality('con_material')}
                className="mt-6 w-full rounded-xl bg-[#D1738B] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#BD5C75] whitespace-nowrap"
              >
                Elegir Con Uso de Material
              </button>
            </div>
          </div>
        </div>

        {/* Instructor Spotlight — unobstructed portrait with natural bottom fade for text */}
        <div className="relative mt-12 mx-auto max-w-xl">
          <MakeupBrushIllustration className="pointer-events-none absolute -left-3 -top-5 z-20 h-12 w-12 sm:-left-5 sm:h-14 sm:w-14 animate-float-reverse drop-shadow-sm" />
          <PowderCompactIllustration className="pointer-events-none absolute -right-3 -top-5 z-20 h-12 w-12 sm:-right-5 sm:h-14 sm:w-14 animate-float-gentle drop-shadow-sm" />

          <div className="overflow-hidden rounded-[2rem] border border-[#F3D7DF] bg-[#2C151E] shadow-[0_20px_50px_-24px_rgba(165,86,108,0.28)]">
            <div className="relative aspect-[4/5] sm:aspect-square w-full">
              <img
                src={INSTRUCTOR_PORTRAITS.primary}
                alt="Luz Arlenis Álvarez Arvizu, maestra del curso"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-top"
              />
              {/* Natural fade strictly along the bottom edge */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-32 sm:h-36"
                style={{
                  background:
                    'linear-gradient(to top, #2C151E 0%, rgba(44, 21, 30, 0.85) 42%, rgba(44, 21, 30, 0) 100%)',
                }}
              />
            </div>

            {/* Text nestled in the natural bottom fade without covering the portrait */}
            <div className="relative z-10 -mt-12 px-5 pb-6 pt-1 sm:-mt-14 sm:px-8 sm:pb-7">
              <p className="text-xs font-medium tracking-wide text-[#F9CFD9]">
                Tu instructora · Maquillaje Profesional
              </p>
              <h3 className="mt-1 font-display text-xl sm:text-2xl font-semibold text-white">
                {LAFISE_ACCOUNT_HOLDER}
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#F5E4E9]">
                Fundadora de Arlenis Glow. Te guiará paso a paso con técnica práctica en piel
                luminosa, difuminado y acabados duraderos desde tu primera clase.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
