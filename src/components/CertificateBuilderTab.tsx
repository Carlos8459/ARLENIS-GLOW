import React, { useEffect, useMemo, useState } from 'react';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  Award,
  CheckCircle2,
  Download,
  ExternalLink,
  Pencil,
  PenLine,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { LAFISE_ACCOUNT_HOLDER } from '../data/gallery';
import {
  buildCertificateFilename,
  formatDiplomaDateDisplay,
  renderCertificateDataUrl,
} from '../lib/certificateGenerator';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  CourseSettings,
  GraduateCertificate,
  StudentRegistration,
} from '../types/course';

interface CertificateBuilderTabProps {
  registrations: StudentRegistration[];
  certificates: GraduateCertificate[];
  settings: CourseSettings;
  preselectedStudentId: string | null;
  nextAvailableFolio: string;
  onOpenCertificatePreview: (certCode: string) => void;
  onEditCertificate?: (cert: GraduateCertificate) => void;
}

function normalizeText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function cleanCourseTitleForDiploma(courseName: string): string {
  return (
    courseName.replace(/\s*[—–-]\s*Arlenis Glow\s*$/i, '').trim() ||
    'Curso Básico de Maquillaje'
  );
}

function getVerificationUrl(certCode: string): string {
  return `${window.location.origin}/?cert=${encodeURIComponent(certCode)}`;
}

export const CertificateBuilderTab: React.FC<CertificateBuilderTabProps> = ({
  registrations,
  certificates,
  settings,
  preselectedStudentId,
  nextAvailableFolio,
  onOpenCertificatePreview,
  onEditCertificate,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(
    preselectedStudentId
  );
  const [manualMode, setManualMode] = useState(false);

  // Editable/auto-populated fields for the diploma
  const [studentName, setStudentName] = useState('');
  const [courseTitle, setCourseTitle] = useState(
    cleanCourseTitleForDiploma(settings.courseName)
  );
  const [modalityLabel, setModalityLabel] = useState('Curso Básico de Maquillaje');
  const [issuedDate, setIssuedDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [leaveDateBlank, setLeaveDateBlank] = useState(false);
  const [forceNewFolio, setForceNewFolio] = useState(false);

  // Live preview, accreditation & download state
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [renderingPreview, setRenderingPreview] = useState(false);
  const [savingAndDownloading, setSavingAndDownloading] = useState(false);
  const [accreditedFolioVerified, setAccreditedFolioVerified] = useState<string | null>(
    null
  );
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Map existing certificates by normalized student name for automatic matching
  const certByStudentName = useMemo(() => {
    const map = new Map<string, GraduateCertificate>();
    for (const cert of certificates) {
      const key = normalizeText(cert.studentName);
      if (key && !map.has(key)) {
        map.set(key, cert);
      }
    }
    return map;
  }, [certificates]);

  // Auto-select preselected student or first student when registrations load
  useEffect(() => {
    if (preselectedStudentId) {
      setManualMode(false);
      setSelectedStudentId(preselectedStudentId);
      setForceNewFolio(false);
    } else if (!selectedStudentId && !manualMode && registrations.length > 0) {
      setSelectedStudentId(registrations[0].id);
    }
  }, [preselectedStudentId, registrations, selectedStudentId, manualMode]);

  const selectedRegistration = useMemo(
    () => registrations.find((r) => r.id === selectedStudentId) || null,
    [registrations, selectedStudentId]
  );

  // Populate fields automatically whenever a registered student is picked
  useEffect(() => {
    if (!manualMode && selectedRegistration) {
      const existing = certByStudentName.get(
        normalizeText(selectedRegistration.fullName)
      );
      setStudentName(existing?.studentName || selectedRegistration.fullName);
      setCourseTitle(
        cleanCourseTitleForDiploma(
          existing?.courseName ||
            selectedRegistration.courseName ||
            settings.courseName
        )
      );
      setModalityLabel(existing?.modalityLabel || selectedRegistration.modalityLabel);
      if (existing?.issuedDate === 'Por confirmar') {
        setLeaveDateBlank(true);
      } else if (existing?.issuedDate && /^\d{4}-\d{2}-\d{2}$/.test(existing.issuedDate)) {
        setLeaveDateBlank(false);
        setIssuedDate(existing.issuedDate);
      }
      setAccreditedFolioVerified(existing ? existing.certificateCode : null);
    }
  }, [manualMode, selectedRegistration, certByStudentName, settings.courseName]);

  // Determine active certificate & folio
  const existingCertificate = useMemo(() => {
    if (forceNewFolio) return null;
    if (!manualMode && selectedRegistration) {
      const regKey = normalizeText(selectedRegistration.fullName);
      if (regKey && certByStudentName.has(regKey)) {
        return certByStudentName.get(regKey) || null;
      }
    }
    const key = normalizeText(studentName);
    if (!key) return null;
    return certByStudentName.get(key) || null;
  }, [certByStudentName, studentName, forceNewFolio, manualMode, selectedRegistration]);

  const activeFolio = existingCertificate
    ? existingCertificate.certificateCode
    : nextAvailableFolio;

  const isAlreadySavedInDb =
    Boolean(existingCertificate) || accreditedFolioVerified === activeFolio;

  const targetIssuedDateValue = leaveDateBlank
    ? 'Por confirmar'
    : issuedDate.trim().slice(0, 40) || new Date().toISOString().slice(0, 10);

  const hasUnsavedChanges = useMemo(() => {
    if (!existingCertificate) return false;
    const cleanTargetCourse =
      courseTitle.trim().slice(0, 120) ||
      cleanCourseTitleForDiploma(settings.courseName);
    return (
      studentName.trim() !== existingCertificate.studentName ||
      cleanTargetCourse !== existingCertificate.courseName ||
      targetIssuedDateValue !== existingCertificate.issuedDate
    );
  }, [
    existingCertificate,
    studentName,
    courseTitle,
    targetIssuedDateValue,
    settings.courseName,
  ]);

  const filteredStudents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return registrations.filter(
      (r) =>
        !q ||
        r.fullName.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q)
    );
  }, [registrations, searchTerm]);

  const issuedDateDisplay = leaveDateBlank
    ? '____ / ____ / ____'
    : formatDiplomaDateDisplay(issuedDate);

  // Re-render live high-res certificate preview whenever fields change
  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setRenderingPreview(true);
      try {
        const url = await renderCertificateDataUrl({
          folio: activeFolio,
          studentName: studentName.trim() || 'Nombre de la estudiante',
          courseName: courseTitle.trim() || 'CURSO BÁSICO DE MAQUILLAJE',
          issuedDateText: issuedDateDisplay,
          verificationUrl: getVerificationUrl(activeFolio),
        });
        if (!cancelled) {
          setPreviewDataUrl(url);
        }
      } catch {
        // Ignore transient render error
      } finally {
        if (!cancelled) {
          setRenderingPreview(false);
        }
      }
    }, 120);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [activeFolio, studentName, courseTitle, issuedDateDisplay]);

  const triggerDownload = (dataUrl: string, targetName: string) => {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = buildCertificateFilename(targetName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleGenerateAndDownload = async () => {
    const trimmedStudent = studentName.trim();
    if (trimmedStudent.length < 2) {
      setFeedbackMsg('Selecciona una estudiante o escribe su nombre completo.');
      return;
    }

    setSavingAndDownloading(true);
    setFeedbackMsg(null);

    try {
      const folioToUse = activeFolio;

      // Save or update accreditation in Firestore so public QR stays synchronized
      const path = `certificates/${folioToUse}`;
      const cleanCourse =
        courseTitle.trim().slice(0, 120) ||
        cleanCourseTitleForDiploma(settings.courseName);

      if (!isAlreadySavedInDb) {
        const payload = {
          certificateCode: folioToUse,
          studentName: trimmedStudent.slice(0, 120),
          courseName: cleanCourse,
          modalityLabel:
            modalityLabel.trim().slice(0, 80) || 'Curso Básico de Maquillaje',
          issuedDate: targetIssuedDateValue,
          instructorName: LAFISE_ACCOUNT_HOLDER,
          hoursCompleted: '2 días · Teórico y Práctico',
          notes: '',
          createdAt: serverTimestamp(),
        };

        try {
          const certRef = doc(db, 'certificates', folioToUse);
          await setDoc(certRef, payload);
          const confirmedSnap = await getDoc(certRef);
          if (confirmedSnap.exists()) {
            setAccreditedFolioVerified(folioToUse);
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
          return;
        }
      } else if (existingCertificate && hasUnsavedChanges) {
        try {
          await updateDoc(doc(db, 'certificates', existingCertificate.id), {
            studentName: trimmedStudent.slice(0, 120),
            courseName: cleanCourse,
            issuedDate: targetIssuedDateValue,
          });
          setAccreditedFolioVerified(folioToUse);
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
          return;
        }
      } else {
        setAccreditedFolioVerified(folioToUse);
      }

      // Render crisp 2400x1650 image and download with student's name
      const finalDataUrl = await renderCertificateDataUrl({
        folio: folioToUse,
        studentName: trimmedStudent,
        courseName: courseTitle.trim() || 'CURSO BÁSICO DE MAQUILLAJE',
        issuedDateText: issuedDateDisplay,
        verificationUrl: getVerificationUrl(folioToUse),
      });

      setPreviewDataUrl(finalDataUrl);
      triggerDownload(finalDataUrl, trimmedStudent);
      setForceNewFolio(false);
      setFeedbackMsg(
        hasUnsavedChanges
          ? `Datos actualizados en folio ${folioToUse} y certificado descargado (${buildCertificateFilename(
              trimmedStudent
            )}).`
          : `Folio ${folioToUse} acreditado como auténtico y certificado descargado (${buildCertificateFilename(
              trimmedStudent
            )}).`
      );
    } finally {
      setSavingAndDownloading(false);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-5 animate-fade-up">
      <div className="grid w-full min-w-0 gap-5 lg:grid-cols-12 lg:items-start">
        {/* LEFT COLUMN: Automatic Student Roster & Options */}
        <div className="w-full min-w-0 space-y-4 overflow-hidden rounded-[1.5rem] sm:rounded-[1.75rem] border border-[#F2D5DF] bg-white p-4 sm:p-6 lg:col-span-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FCE6ED] text-[#B85A74]">
                <Award className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#4A2B36]">
                  Crear Certificado
                </h2>
                <p className="text-xs text-[#76535F]">
                  Elige una estudiante y el diploma se genera automáticamente.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setManualMode((prev) => {
                  const next = !prev;
                  if (next) {
                    setSelectedStudentId(null);
                    setStudentName('');
                    setCourseTitle(cleanCourseTitleForDiploma(settings.courseName));
                    setModalityLabel('Curso Básico de Maquillaje');
                    setForceNewFolio(false);
                    setAccreditedFolioVerified(null);
                  } else if (registrations.length > 0) {
                    setSelectedStudentId(registrations[0].id);
                  }
                  return next;
                });
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors shrink-0 ${
                manualMode
                  ? 'border-[#D1738B] bg-[#FFF2F6] text-[#8C3D53]'
                  : 'border-[#E7C7D2] bg-white text-[#5C3A46] hover:bg-[#FFF8FA]'
              }`}
            >
              <UserPlus className="h-3.5 w-3.5 shrink-0" />
              <span>{manualMode ? 'Ver lista' : 'Manual'}</span>
            </button>
          </div>

          {!manualMode ? (
            <>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E7C87]" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar estudiante inscrita..."
                  className="w-full min-w-0 rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] py-2.5 pl-9 pr-3 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
                />
              </div>

              <div className="max-h-64 sm:max-h-72 space-y-2 overflow-y-auto pr-0.5">
                {filteredStudents.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[#EBD0D9] p-5 text-center text-xs text-[#8C6874]">
                    No hay estudiantes registradas con ese filtro. Puedes usar el botón
                    &ldquo;Manual&rdquo; arriba.
                  </p>
                ) : (
                  filteredStudents.map((reg) => {
                    const isSelected = selectedStudentId === reg.id;
                    const existing = certByStudentName.get(
                      normalizeText(reg.fullName)
                    );

                    return (
                      <button
                        key={reg.id}
                        type="button"
                        onClick={() => {
                          setSelectedStudentId(reg.id);
                          setForceNewFolio(false);
                          setFeedbackMsg(null);
                        }}
                        className={`flex w-full min-w-0 items-center justify-between gap-2.5 rounded-2xl border p-3 text-left transition-all ${
                          isSelected
                            ? 'border-[#D1738B] bg-[#FFF2F6] shadow-sm'
                            : 'border-[#F2D5DF] bg-[#FFFDFE] hover:border-[#E2B0BF]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-sm sm:text-base font-semibold text-[#4A2B36]">
                            {reg.fullName}
                          </p>
                          <p className="truncate text-[11px] text-[#76535F]">
                            {cleanCourseTitleForDiploma(reg.courseName)} ·{' '}
                            {reg.modalityLabel}
                          </p>
                        </div>

                        {existing ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700 shrink-0">
                            <CheckCircle2 className="h-3 w-3 shrink-0" />
                            <span className="font-mono-code">{existing.certificateCode}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#FDF0F4] px-2 py-1 text-[10px] font-semibold text-[#B85A74] shrink-0">
                            <Sparkles className="h-3 w-3 shrink-0" />
                            Listo
                          </span>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </>
          ) : null}

          {/* Automatic Fields */}
          <div className="space-y-3 border-t border-[#F4DCE3] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFF7F9] px-3.5 py-2.5 text-xs">
              <span className="text-[#76535F]">Folio formal asignado</span>
              <div className="flex items-center gap-2">
                <span className="font-mono-code font-semibold text-[#B85A74]">
                  {activeFolio}
                </span>
                {isAlreadySavedInDb && (
                  <button
                    type="button"
                    onClick={() => {
                      setForceNewFolio(true);
                      setAccreditedFolioVerified(null);
                    }}
                    title="Generar un nuevo folio distinto"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E7C7D2] bg-white px-2 py-1 text-[10px] font-semibold text-[#5C3A46] hover:bg-[#FFF2F6]"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Nuevo
                  </button>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="builderStudentName"
                className="block text-xs font-semibold text-[#4A2B36]"
              >
                Nombre completo en el certificado
              </label>
              <input
                id="builderStudentName"
                type="text"
                maxLength={120}
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Nombre de la estudiante"
                className="mt-1 w-full min-w-0 rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-3.5 py-2 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
              />
            </div>

            <div>
              <label
                htmlFor="builderCourseTitle"
                className="block text-xs font-semibold text-[#4A2B36]"
              >
                Curso completado
              </label>
              <input
                id="builderCourseTitle"
                type="text"
                maxLength={120}
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                className="mt-1 w-full min-w-0 rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-3.5 py-2 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2 sm:items-end">
              <div className="min-w-0">
                <label
                  htmlFor="builderIssuedDate"
                  className="block text-xs font-semibold text-[#4A2B36]"
                >
                  Fecha de emisión
                </label>
                <input
                  id="builderIssuedDate"
                  type="date"
                  disabled={leaveDateBlank}
                  value={issuedDate}
                  onChange={(e) => setIssuedDate(e.target.value)}
                  className="mt-1 w-full min-w-0 rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-3 py-2 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B] disabled:opacity-50"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#F0D3DC] bg-[#FFF9FA] px-3 py-2.5 text-xs font-medium text-[#5C3A46]">
                <input
                  type="checkbox"
                  checked={leaveDateBlank}
                  onChange={(e) => setLeaveDateBlank(e.target.checked)}
                  className="h-4 w-4 shrink-0 rounded accent-[#D1738B]"
                />
                <span>Fecha en blanco</span>
              </label>
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-[#F0D3DC] bg-[#FFF9FA] px-3.5 py-2.5 text-xs text-[#63424D]">
              <PenLine className="mt-0.5 h-4 w-4 shrink-0 text-[#B85A74]" />
              <span className="min-w-0 leading-relaxed">
                La línea de <strong>Firma de la instructora</strong> queda en blanco lista
                para firmar a mano.
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Official Certificate Live Preview & High-Res Download */}
        <div className="w-full min-w-0 space-y-4 overflow-hidden rounded-[1.5rem] sm:rounded-[1.75rem] border border-[#F2D5DF] bg-white p-4 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-lg sm:text-xl font-semibold text-[#4A2B36]">
                Vista previa en alta calidad
              </h3>
              <p className="mt-0.5 text-xs leading-relaxed text-[#76535F]">
                Incluye folio <span className="font-mono-code font-semibold">{activeFolio}</span>, QR único verificable y espacio en blanco para firma.
              </p>
            </div>

            <div className="shrink-0">
              {isAlreadySavedInDb ? (
                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                  Acreditado auténtico
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#FFF2F6] px-2.5 py-1 text-[11px] font-medium text-[#B85A74]">
                  {renderingPreview ? 'Actualizando...' : 'Se acredita al crear'}
                </span>
              )}
            </div>
          </div>

          <div className="relative aspect-[2400/1650] w-full overflow-hidden rounded-xl sm:rounded-2xl border border-[#E7C7D2] bg-[#FCF5F3] shadow-md">
            {previewDataUrl ? (
              <img
                src={previewDataUrl}
                alt={`Vista previa certificado de ${studentName || 'estudiante'}`}
                className="block h-full w-full object-contain"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center p-4 text-center text-xs text-[#8C6874]">
                Preparando diseño del certificado...
              </div>
            )}
          </div>

          {feedbackMsg && (
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs leading-relaxed font-medium text-emerald-800 break-words">
              {feedbackMsg}
            </p>
          )}

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              disabled={savingAndDownloading || studentName.trim().length < 2}
              onClick={handleGenerateAndDownload}
              className="inline-flex w-full sm:flex-1 items-center justify-center gap-2 rounded-xl bg-[#D1738B] px-4 py-3.5 text-center text-xs sm:text-sm font-semibold text-white shadow-[0_12px_28px_-10px_rgba(209,115,139,0.65)] transition-all hover:bg-[#BD5C75] disabled:opacity-55"
            >
              <Download className="h-4 w-4 shrink-0" />
              <span>
                {savingAndDownloading
                  ? 'Guardando y descargando...'
                  : hasUnsavedChanges
                  ? 'Guardar cambios y Descargar'
                  : isAlreadySavedInDb
                  ? 'Descargar Alta Calidad (PNG)'
                  : 'Crear y Descargar Certificado'}
              </span>
            </button>

            {isAlreadySavedInDb && (
              <div className="flex flex-col gap-2 sm:flex-row">
                {existingCertificate && onEditCertificate && (
                  <button
                    type="button"
                    onClick={() => onEditCertificate(existingCertificate)}
                    className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-[#E7C7D2] bg-white px-4 py-3 text-xs sm:text-sm font-semibold text-[#5C3A46] transition-colors hover:bg-[#FFF2F6]"
                  >
                    <Pencil className="h-4 w-4 shrink-0 text-[#B85A74]" />
                    <span>Editar todo</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onOpenCertificatePreview(activeFolio)}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-[#E7C7D2] bg-white px-4 py-3 text-xs sm:text-sm font-semibold text-[#5C3A46] transition-colors hover:bg-[#FFF2F6]"
                >
                  <ExternalLink className="h-4 w-4 shrink-0 text-[#B85A74]" />
                  <span>Validar QR público</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
