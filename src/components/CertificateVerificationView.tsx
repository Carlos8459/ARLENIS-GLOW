import React, { useEffect, useState } from 'react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { ArrowLeft, Calendar, CheckCircle2, ShieldAlert, UserCheck } from 'lucide-react';
import { LOGO_SRC } from '../data/gallery';
import { formatDiplomaDateDisplay } from '../lib/certificateGenerator';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { GraduateCertificate } from '../types/course';
import { FloralCornerIllustration, RibbonSealIllustration } from './PastelIllustrations';
import { SocialFooter } from './SocialFooter';

interface CertificateVerificationViewProps {
  certCode: string;
  onGoHome: () => void;
  onLogoClick: () => void;
}

const LEGACY_AUTO_NOTE =
  'Folio acreditado automáticamente como auténtico al emitir diploma.';

function formatPublicDate(raw: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) {
    return formatDiplomaDateDisplay(raw);
  }
  return raw;
}

export const CertificateVerificationView: React.FC<CertificateVerificationViewProps> = ({
  certCode,
  onGoHome,
  onLogoClick,
}) => {
  const [certificate, setCertificate] = useState<GraduateCertificate | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const cleanCode = certCode.trim();
    const path = `certificates/${cleanCode}`;
    setLoading(true);
    setNotFound(false);

    let fallbackUnsubscribe: (() => void) | null = null;

    const unsubscribeDoc = onSnapshot(
      doc(db, 'certificates', cleanCode),
      (snap) => {
        if (snap.exists()) {
          if (fallbackUnsubscribe) {
            fallbackUnsubscribe();
            fallbackUnsubscribe = null;
          }
          setCertificate({
            id: snap.id,
            ...(snap.data() as Omit<GraduateCertificate, 'id'>),
          });
          setNotFound(false);
          setLoading(false);
          return;
        }

        // Fallback query by certificateCode field in case folio was updated cleanly
        if (!fallbackUnsubscribe) {
          const q = query(
            collection(db, 'certificates'),
            where('certificateCode', '==', cleanCode),
            limit(1)
          );
          fallbackUnsubscribe = onSnapshot(
            q,
            (qSnap) => {
              if (!qSnap.empty) {
                const found = qSnap.docs[0];
                setCertificate({
                  id: found.id,
                  ...(found.data() as Omit<GraduateCertificate, 'id'>),
                });
                setNotFound(false);
              } else {
                setCertificate(null);
                setNotFound(true);
              }
              setLoading(false);
            },
            (err) => {
              setLoading(false);
              try {
                handleFirestoreError(err, OperationType.GET, path);
              } catch {
                setNotFound(true);
              }
            }
          );
        }
      },
      (err) => {
        setLoading(false);
        try {
          handleFirestoreError(err, OperationType.GET, path);
        } catch {
          setNotFound(true);
        }
      }
    );

    return () => {
      unsubscribeDoc();
      if (fallbackUnsubscribe) {
        fallbackUnsubscribe();
      }
    };
  }, [certCode]);

  const customNote =
    certificate?.notes && certificate.notes.trim() !== LEGACY_AUTO_NOTE
      ? certificate.notes.trim()
      : '';

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#FFF9FA]">
      <header className="sticky top-0 z-30 border-b border-[#F2D5DF] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-8 sm:py-4">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onLogoClick}
              aria-label="Arlenis Glow"
              className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 overflow-hidden rounded-full border border-[#ECC6D1] bg-white shadow-sm"
            >
              <img
                src={LOGO_SRC}
                alt="Logo Arlenis Glow"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </button>
            <div className="min-w-0">
              <p className="truncate font-display text-base sm:text-lg font-semibold text-[#4A2B36]">
                <span className="sm:hidden">Arlenis Glow</span>
                <span className="hidden sm:inline">Arlenis Glow · Validación Oficial</span>
              </p>
              <p className="sm:hidden text-[11px] font-medium text-[#8C6874] truncate">
                Validación Oficial
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#E7C7D2] bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-[#5C3A46] transition-colors hover:bg-[#FFF2F6] whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span>Ir al curso</span>
          </button>
        </div>
      </header>

      <main className="mx-auto my-5 sm:my-10 w-full max-w-2xl px-4 sm:px-8">
        {loading ? (
          <div className="rounded-[1.75rem] sm:rounded-[2.25rem] border border-[#F2D5DF] bg-white/95 p-8 sm:p-10 text-center shadow-lg">
            <div className="mx-auto h-12 w-12 animate-pulse rounded-full bg-[#FCE6ED]" />
            <p className="mt-4 font-display text-lg sm:text-xl text-[#4A2B36]">
              Verificando autenticidad del certificado...
            </p>
          </div>
        ) : notFound || !certificate ? (
          <div className="rounded-[1.75rem] sm:rounded-[2.25rem] border border-rose-200 bg-white p-6 sm:p-10 text-center shadow-lg animate-soft-scale">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <ShieldAlert className="h-7 w-7" />
            </div>
            <h1 className="mt-4 font-display text-2xl sm:text-3xl font-semibold text-[#4A2B36]">
              Certificado no encontrado
            </h1>
            <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#76535F]">
              El código <span className="font-mono-code font-semibold">{certCode}</span> no
              corresponde a ningún diploma registrado en Arlenis Glow.
            </p>
            <button
              type="button"
              onClick={onGoHome}
              className="mt-6 rounded-xl bg-[#D1738B] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#BD5C75]"
            >
              Volver a Arlenis Glow
            </button>
          </div>
        ) : (
          <article className="relative overflow-hidden rounded-[1.75rem] sm:rounded-[2.25rem] border border-[#EBBBC9] bg-white/95 p-5 sm:p-10 shadow-[0_24px_60px_-28px_rgba(184,90,116,0.3)] animate-fade-up">
            <FloralCornerIllustration className="pointer-events-none absolute -right-4 -top-4 h-24 w-24 sm:-right-5 sm:-top-5 sm:h-40 sm:w-40 opacity-55 sm:opacity-75" />
            <FloralCornerIllustration className="pointer-events-none absolute -bottom-5 -left-5 h-24 w-24 sm:-bottom-6 sm:-left-6 sm:h-40 sm:w-40 rotate-180 opacity-45 sm:opacity-60" />

            <div className="relative z-10 text-center">
              <RibbonSealIllustration className="mx-auto h-14 w-14 sm:h-20 sm:w-20 animate-float-gentle" />

              <div className="mt-2.5 flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Certificado Auténtico Verificado</span>
              </div>

              <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-[#8C6874]">
                La academia y estudio de maquillaje Arlenis Glow acredita que
              </p>

              <h1
                className="mt-1.5 font-display text-2xl sm:text-4xl font-semibold leading-tight text-[#4A2B36] break-words"
                style={{ textWrap: 'balance' }}
              >
                {certificate.studentName}
              </h1>

              <p className="mt-2 text-xs sm:text-base text-[#63424D]">
                completó satisfactoriamente el programa
              </p>
              <p className="mt-0.5 font-display text-lg sm:text-xl font-semibold text-[#B85A74] break-words">
                {certificate.courseName}
              </p>

              <dl className="mt-5 sm:mt-7 grid grid-cols-2 gap-3 sm:gap-4 rounded-2xl border border-[#F3D8E0] bg-[#FFF8FA] p-4 sm:p-5 text-left">
                <div className="min-w-0">
                  <dt className="flex items-center gap-1.5 text-[11px] sm:text-xs text-[#8C6874]">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-[#C25C77]" />
                    <span>Fecha de emisión</span>
                  </dt>
                  <dd className="mt-1 text-xs sm:text-sm font-semibold text-[#4A2B36] tabular-nums">
                    {formatPublicDate(certificate.issuedDate)}
                  </dd>
                </div>

                <div className="min-w-0">
                  <dt className="text-[11px] sm:text-xs text-[#8C6874]">Duración</dt>
                  <dd className="mt-1 text-xs sm:text-sm font-semibold text-[#4A2B36] break-words">
                    {certificate.hoursCompleted}
                  </dd>
                </div>

                <div className="min-w-0">
                  <dt className="text-[11px] sm:text-xs text-[#8C6874]">Modalidad</dt>
                  <dd className="mt-1 text-xs sm:text-sm font-semibold text-[#4A2B36] break-words">
                    {certificate.modalityLabel}
                  </dd>
                </div>

                <div className="min-w-0">
                  <dt className="text-[11px] sm:text-xs text-[#8C6874]">Folio de registro</dt>
                  <dd className="mt-1 font-mono-code text-xs sm:text-sm font-semibold text-[#B85A74] break-all">
                    {certificate.certificateCode}
                  </dd>
                </div>

                <div className="col-span-2 border-t border-[#F3D8E0] pt-3">
                  <dt className="flex items-center gap-1.5 text-[11px] sm:text-xs text-[#8C6874]">
                    <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#C25C77]" />
                    <span>Acreditado por</span>
                  </dt>
                  <dd className="mt-0.5 text-xs sm:text-sm font-semibold text-[#4A2B36] break-words">
                    {certificate.instructorName}
                  </dd>
                </div>

                {customNote && (
                  <div className="col-span-2 border-t border-[#F3D8E0] pt-3">
                    <dt className="text-[11px] sm:text-xs text-[#8C6874]">
                      Reconocimiento adicional
                    </dt>
                    <dd className="mt-0.5 text-xs sm:text-sm text-[#4A2B36] break-words">
                      {customNote}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </article>
        )}
      </main>

      <SocialFooter onLogoClick={onLogoClick} />
    </div>
  );
};
