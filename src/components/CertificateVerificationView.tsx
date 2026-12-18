import React, { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { ArrowLeft, Calendar, CheckCircle2, ShieldAlert, UserCheck } from 'lucide-react';
import { LOGO_SRC } from '../data/gallery';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { GraduateCertificate } from '../types/course';
import { FloralCornerIllustration, RibbonSealIllustration } from './PastelIllustrations';
import { SocialFooter } from './SocialFooter';

interface CertificateVerificationViewProps {
  certCode: string;
  onGoHome: () => void;
  onLogoClick: () => void;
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
    let active = true;
    async function loadCertificate() {
      setLoading(true);
      setNotFound(false);
      const cleanCode = certCode.trim();
      const path = `certificates/${cleanCode}`;
      try {
        const snap = await getDoc(doc(db, 'certificates', cleanCode));
        if (!active) return;
        if (snap.exists()) {
          setCertificate({
            id: snap.id,
            ...(snap.data() as Omit<GraduateCertificate, 'id'>),
          });
        } else {
          setNotFound(true);
        }
      } catch (err) {
        if (!active) return;
        try {
          handleFirestoreError(err, OperationType.GET, path);
        } catch {
          setNotFound(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadCertificate();
    return () => {
      active = false;
    };
  }, [certCode]);

  return (
    <div className="flex min-h-screen flex-col justify-between">
      <header className="border-b border-[#F2D5DF] bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onLogoClick}
              aria-label="Arlenis Glow"
              className="h-10 w-10 overflow-hidden rounded-full border border-[#ECC6D1] bg-white"
            >
              <img
                src={LOGO_SRC}
                alt="Logo Arlenis Glow"
                className="h-full w-full object-cover"
              />
            </button>
            <span className="font-display text-lg font-semibold text-[#4A2B36]">
              Arlenis Glow · Validación Oficial
            </span>
          </div>

          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7C7D2] bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#5C3A46] transition-colors hover:bg-[#FFF2F6] whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" />
            Ir al curso
          </button>
        </div>
      </header>

      <main className="mx-auto my-10 w-full max-w-2xl px-5 sm:px-8">
        {loading ? (
          <div className="rounded-[2.25rem] border border-[#F2D5DF] bg-white/90 p-10 text-center shadow-lg">
            <div className="mx-auto h-12 w-12 animate-pulse rounded-full bg-[#FCE6ED]" />
            <p className="mt-4 font-display text-xl text-[#4A2B36]">
              Verificando autenticidad del certificado...
            </p>
          </div>
        ) : notFound || !certificate ? (
          <div className="rounded-[2.25rem] border border-rose-200 bg-white p-8 sm:p-10 text-center shadow-lg animate-soft-scale">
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
          <article className="relative overflow-hidden rounded-[2.25rem] border border-[#EBBBC9] bg-white/95 p-7 sm:p-11 shadow-[0_28px_70px_-30px_rgba(184,90,116,0.32)] animate-fade-up">
            <FloralCornerIllustration className="pointer-events-none absolute -right-5 -top-5 h-40 w-40 opacity-80" />
            <FloralCornerIllustration className="pointer-events-none absolute -bottom-6 -left-6 h-40 w-40 rotate-180 opacity-65" />

            <div className="relative z-10 text-center">
              <RibbonSealIllustration className="mx-auto h-20 w-20 animate-float-gentle" />

              <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                <span>Certificado Auténtico Verificado · Arlenis Glow</span>
              </div>

              <p className="mt-5 text-sm text-[#8C6874]">
                La academia y estudio de maquillaje Arlenis Glow acredita que
              </p>

              <h1
                className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#4A2B36]"
                style={{ textWrap: 'balance' }}
              >
                {certificate.studentName}
              </h1>

              <p className="mt-3 text-base text-[#63424D]">
                completó satisfactoriamente el programa
              </p>
              <p className="mt-1 font-display text-xl font-semibold text-[#B85A74]">
                {certificate.courseName}
              </p>

              <dl className="mt-8 grid gap-4 rounded-[1.5rem] border border-[#F3D8E0] bg-[#FFF8FA] p-5 text-left sm:grid-cols-2">
                <div>
                  <dt className="flex items-center gap-1.5 text-xs text-[#8C6874]">
                    <Calendar className="h-3.5 w-3.5 text-[#C25C77]" />
                    Fecha de emisión
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-[#4A2B36]">
                    {certificate.issuedDate}
                  </dd>
                </div>

                <div>
                  <dt className="flex items-center gap-1.5 text-xs text-[#8C6874]">
                    <UserCheck className="h-3.5 w-3.5 text-[#C25C77]" />
                    Acreditado por
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-[#4A2B36]">
                    {certificate.instructorName}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-[#8C6874]">Modalidad</dt>
                  <dd className="mt-1 text-sm font-semibold text-[#4A2B36]">
                    {certificate.modalityLabel}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-[#8C6874]">Duración</dt>
                  <dd className="mt-1 text-sm font-semibold text-[#4A2B36]">
                    {certificate.hoursCompleted}
                  </dd>
                </div>

                <div className="sm:col-span-2 border-t border-[#F3D8E0] pt-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-[#8C6874]">Folio único de registro</span>
                  <span className="font-mono-code text-sm font-semibold text-[#B85A74]">
                    {certificate.certificateCode}
                  </span>
                </div>

                {certificate.notes && (
                  <div className="sm:col-span-2 border-t border-[#F3D8E0] pt-3">
                    <dt className="text-xs text-[#8C6874]">Reconocimiento adicional</dt>
                    <dd className="mt-1 text-sm text-[#4A2B36]">{certificate.notes}</dd>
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
