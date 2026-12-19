import React, { useEffect, useRef, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { AdminDashboard } from './components/AdminDashboard';
import { CertificateVerificationView } from './components/CertificateVerificationView';
import { CourseDetails } from './components/CourseDetails';
import {
  BlossomAccent,
  CreamJarIllustration,
  FloralCornerIllustration,
  FloralDivider,
  LipstickIllustration,
  PowderCompactIllustration,
} from './components/PastelIllustrations';
import { LocationSection } from './components/LocationSection';
import { PinModal } from './components/PinModal';
import { RegistrationForm } from './components/RegistrationForm';
import { SocialFooter } from './components/SocialFooter';
import { WorkCarousel } from './components/WorkCarousel';
import { ADMIN_UNLOCK_STORAGE_KEY, LOGO_SRC } from './data/gallery';
import { db, handleFirestoreError, OperationType } from './lib/firebase';
import {
  CourseModality,
  CourseSettings,
  DEFAULT_COURSE_SETTINGS,
} from './types/course';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FFF9FA] p-6 text-center">
          <div className="max-w-md rounded-[2rem] border border-[#F2D5DF] bg-white p-8 shadow-sm">
            <h1 className="font-display text-2xl font-semibold text-[#4A2B36]">
              Algo salió inesperado
            </h1>
            <p className="mt-2 text-sm text-[#76535F]">
              Por favor recarga la página para continuar navegando en Arlenis Glow.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-xl bg-[#D1738B] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Recargar página
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function getCertCodeFromUrl(): string | null {
  const params = new URLSearchParams(window.location.search);
  const cert = params.get('cert');
  return cert && cert.trim().length > 0 ? cert.trim() : null;
}

export default function App() {
  const [courseSettings, setCourseSettings] = useState<CourseSettings>(
    DEFAULT_COURSE_SETTINGS
  );
  const [selectedModality, setSelectedModality] =
    useState<CourseModality>('con_material');
  const [viewMode, setViewMode] = useState<'public' | 'admin' | 'certificate'>(() =>
    getCertCodeFromUrl() ? 'certificate' : 'public'
  );
  const [activeCertCode, setActiveCertCode] = useState<string | null>(() =>
    getCertCodeFromUrl()
  );
  const [showPinModal, setShowPinModal] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  // Listen to global Google Maps quota / auth events
  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  // Triple-tap logo detection (within 1.8s window)
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  // Listen to browser back/forward navigation for ?cert= URLs
  useEffect(() => {
    const onPopState = () => {
      const code = getCertCodeFromUrl();
      if (code) {
        setActiveCertCode(code);
        setViewMode('certificate');
      } else {
        setActiveCertCode(null);
        setViewMode('public');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Real-time course settings subscription
  useEffect(() => {
    const path = 'settings/course';
    const unsubscribe = onSnapshot(
      doc(db, 'settings', 'course'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<CourseSettings>;
          setCourseSettings({
            courseName: data.courseName || DEFAULT_COURSE_SETTINGS.courseName,
            datesText: data.datesText || DEFAULT_COURSE_SETTINGS.datesText,
            sinKitPrice:
              typeof data.sinKitPrice === 'number'
                ? data.sinKitPrice
                : DEFAULT_COURSE_SETTINGS.sinKitPrice,
            conMaterialPrice:
              typeof data.conMaterialPrice === 'number'
                ? data.conMaterialPrice
                : DEFAULT_COURSE_SETTINGS.conMaterialPrice,
            depositPercent:
              typeof data.depositPercent === 'number'
                ? data.depositPercent
                : DEFAULT_COURSE_SETTINGS.depositPercent,
            inscriptionsOpen:
              typeof data.inscriptionsOpen === 'boolean'
                ? data.inscriptionsOpen
                : DEFAULT_COURSE_SETTINGS.inscriptionsOpen,
          });
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, path);
      }
    );
    return unsubscribe;
  }, []);

  const handleSecretLogoTap = () => {
    tapCountRef.current += 1;
    if (tapTimerRef.current) {
      window.clearTimeout(tapTimerRef.current);
    }

    if (tapCountRef.current >= 3) {
      tapCountRef.current = 0;
      let alreadyUnlocked = false;
      try {
        alreadyUnlocked = localStorage.getItem(ADMIN_UNLOCK_STORAGE_KEY) === 'true';
      } catch {
        alreadyUnlocked = false;
      }

      if (alreadyUnlocked) {
        setViewMode('admin');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setShowPinModal(true);
      }
      return;
    }

    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 1800);
  };

  const handleSelectModalityAndScroll = (modality: CourseModality) => {
    setSelectedModality(modality);
    const el = document.getElementById('inscripcion');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenCertificatePreview = (code: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set('cert', code);
    window.history.pushState({}, '', url.toString());
    setActiveCertCode(code);
    setViewMode('certificate');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHome = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('cert');
    window.history.pushState({}, '', url.toString());
    setActiveCertCode(null);
    setViewMode('public');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AppErrorBoundary>
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      {viewMode === 'certificate' && activeCertCode ? (
        <CertificateVerificationView
          certCode={activeCertCode}
          onGoHome={handleGoHome}
          onLogoClick={handleSecretLogoTap}
        />
      ) : viewMode === 'admin' ? (
        <AdminDashboard
          settings={courseSettings}
          onBack={handleGoHome}
          onOpenCertificatePreview={handleOpenCertificatePreview}
        />
      ) : (
        <div className="min-h-screen">
          {/* Clean 3-Zone Top Bar (NO visible Admin button) */}
          <header className="sticky top-0 z-30 border-b border-[#F4DCE3] bg-[#FFF9FA]/90 backdrop-blur-md">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-2.5 sm:px-8 sm:py-3.5">
              {/* Zone 1: Brand mark with secret triple-tap trigger */}
              <button
                type="button"
                onClick={handleSecretLogoTap}
                className="flex items-center gap-2.5 sm:gap-3 text-left whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D1738B] rounded-full pr-2"
                aria-label="Arlenis Glow"
              >
                <img
                  src={LOGO_SRC}
                  alt="Logo Arlenis Glow"
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 sm:h-10 sm:w-10 rounded-full border border-[#ECC6D1] object-cover shadow-sm"
                />
                <span className="font-display text-base sm:text-xl font-semibold tracking-tight text-[#4A2B36]">
                  ARLENIS GLOW
                </span>
              </button>

              {/* Zone 2: Clean single-line nav links (desktop) */}
              <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#76535F]">
                <a
                  href="#galeria"
                  className="transition-colors hover:text-[#4A2B36] whitespace-nowrap shrink-0"
                >
                  Galería
                </a>
                <a
                  href="#curso"
                  className="transition-colors hover:text-[#4A2B36] whitespace-nowrap shrink-0"
                >
                  El Curso
                </a>
                <a
                  href="#inscripcion"
                  className="transition-colors hover:text-[#4A2B36] whitespace-nowrap shrink-0"
                >
                  Inscripción
                </a>
                <a
                  href="#ubicacion"
                  className="transition-colors hover:text-[#4A2B36] whitespace-nowrap shrink-0"
                >
                  Ubicación
                </a>
                <a
                  href="#redes"
                  className="transition-colors hover:text-[#4A2B36] whitespace-nowrap shrink-0"
                >
                  Redes
                </a>
              </nav>

              {/* Zone 3: 1 Primary CTA */}
              <div className="shrink-0">
                <a
                  href="#inscripcion"
                  className="inline-block rounded-xl bg-[#D1738B] px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-[#BD5C75] whitespace-nowrap shrink-0"
                >
                  Inscribirme
                </a>
              </div>
            </div>
          </header>

          {/* Hero Section: Framed Carousel FIRST */}
          <main>
            <section id="galeria" className="relative overflow-hidden pt-5 pb-12 sm:pt-10 sm:pb-16">
              <FloralCornerIllustration className="pointer-events-none absolute -left-10 top-6 h-52 w-52 rotate-90 opacity-45 animate-float-reverse" />
              <FloralCornerIllustration className="pointer-events-none absolute -right-10 bottom-6 h-48 w-48 -rotate-90 opacity-40 hidden sm:block" />

              <div className="mx-auto max-w-6xl px-5 sm:px-8">
                <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
                  {/* First thing seen on mobile & desktop left/focal carrier: Framed Automatic 3s Photo Carousel */}
                  <div className="relative lg:col-span-6 animate-fade-up">
                    <div className="relative rounded-[2.35rem] border border-[#F1CAD6] bg-white/85 p-2 sm:p-2.5 shadow-[0_24px_60px_-24px_rgba(184,90,116,0.24)]">
                      <BlossomAccent className="pointer-events-none absolute -left-2 -top-3 z-20 h-8 w-8 sm:h-9 sm:w-9 opacity-95" />
                      <LipstickIllustration className="pointer-events-none absolute -right-2 -top-4 z-20 h-11 w-11 sm:-right-4 sm:-top-5 sm:h-14 sm:w-14 animate-float-gentle drop-shadow-sm" />
                      <CreamJarIllustration className="pointer-events-none absolute -bottom-4 -left-2 z-20 h-11 w-11 sm:-bottom-5 sm:-left-4 sm:h-14 sm:w-14 animate-float-reverse drop-shadow-sm" />
                      <WorkCarousel />
                    </div>
                  </div>

                  {/* Course Invitation & Summary */}
                  <div className="relative z-10 lg:col-span-6 lg:pl-6 animate-fade-up">
                    <PowderCompactIllustration className="pointer-events-none absolute -right-2 -top-6 hidden sm:block h-16 w-16 opacity-80 animate-float-gentle" />
                    <p className="flex items-center gap-1.5 text-sm font-medium text-[#B85A74]">
                      <BlossomAccent className="h-4 w-4 shrink-0" />
                      <span>Academia de Maquillaje · Nicaragua</span>
                    </p>
                    <h1
                      className="mt-2 font-display text-4xl sm:text-5xl font-semibold leading-[1.12] tracking-tight text-[#4A2B36]"
                      style={{ textWrap: 'balance' }}
                    >
                      {courseSettings.courseName}
                    </h1>
                    <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#76535F]">
                      {courseSettings.datesText}. Aprende técnicas reales de piel luminosa,
                      ojos definidos y práctica guiada en un ambiente cálido, tierno y
                      profesional.
                    </p>

                    <div className="mt-7 grid grid-cols-2 gap-3.5 max-w-md">
                      <div className="rounded-2xl border border-[#F2D5DF] bg-white/90 p-4">
                        <span className="text-xs text-[#8C6874]">Sin kit</span>
                        <p className="mt-0.5 font-display text-2xl font-semibold text-[#4A2B36] tabular-nums">
                          ${courseSettings.sinKitPrice}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[#EBBBC9] bg-[#FFF2F6] p-4">
                        <span className="text-xs text-[#8C6874]">Con material</span>
                        <p className="mt-0.5 font-display text-2xl font-semibold text-[#B85A74] tabular-nums">
                          ${courseSettings.conMaterialPrice}
                        </p>
                      </div>
                    </div>

                    <div className="mt-7 flex flex-wrap items-center gap-4">
                      <a
                        href="#inscripcion"
                        className="rounded-xl bg-[#D1738B] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(209,115,139,0.6)] transition-all hover:bg-[#BD5C75] whitespace-nowrap"
                      >
                        {courseSettings.inscriptionsOpen
                          ? `Reservar con ${courseSettings.depositPercent}% de anticipo`
                          : 'Ver estado de inscripciones'}
                      </a>
                      <a
                        href="#curso"
                        className="text-sm font-semibold text-[#76535F] underline-offset-4 hover:text-[#4A2B36] hover:underline whitespace-nowrap"
                      >
                        Ver detalles del curso
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <FloralDivider className="my-2 sm:my-4" />

            {/* Course Details & Modalities */}
            <CourseDetails
              settings={courseSettings}
              onSelectModality={handleSelectModalityAndScroll}
            />

            <FloralDivider className="my-2 sm:my-4" />

            {/* Enrollment Form & Payment Details */}
            <RegistrationForm
              settings={courseSettings}
              selectedModality={selectedModality}
              onChangeModality={setSelectedModality}
            />

            <FloralDivider className="my-2 sm:my-4" />

            {/* Studio Location & Interactive Map Preview */}
            <LocationSection />
          </main>

          {/* Social Proof Footer */}
          <SocialFooter onLogoClick={handleSecretLogoTap} />
        </div>
      )}

      <PinModal
        isOpen={showPinModal}
        onClose={() => setShowPinModal(false)}
        onSuccess={() => {
          setShowPinModal(false);
          setViewMode('admin');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </AppErrorBoundary>
  );
}
