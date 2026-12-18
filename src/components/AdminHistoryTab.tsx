import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  History,
  MessageCircle,
  Pencil,
  Search,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import {
  GraduateCertificate,
  PaymentStatus,
  StudentRegistration,
} from '../types/course';
import { cleanNicaraguaPhone } from './RegistrationForm';

interface AdminHistoryTabProps {
  registrations: StudentRegistration[];
  certificates: GraduateCertificate[];
  onDownloadDiploma: (cert: GraduateCertificate) => void;
  onOpenCertificatePreview: (certCode: string) => void;
  onCreateCertificateForStudent: (reg: StudentRegistration) => void;
  onEditStudent: (reg: StudentRegistration) => void;
  onEditCertificate: (cert: GraduateCertificate) => void;
}

type HistoryFilter = 'todos' | 'estudiantes' | 'certificados';

type HistoryEntry =
  | {
      kind: 'student';
      sortMs: number;
      registration: StudentRegistration;
      linkedCertificate?: GraduateCertificate;
    }
  | {
      kind: 'certificate';
      sortMs: number;
      certificate: GraduateCertificate;
    };

function normalizeText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function getTimestampMs(
  ts: StudentRegistration['createdAt'] | GraduateCertificate['createdAt']
): number {
  if (!ts) return 0;
  if (ts instanceof Date) return ts.getTime();
  if (typeof ts === 'object' && 'seconds' in ts) {
    return ts.seconds * 1000;
  }
  return 0;
}

function formatDateTime(
  ts: StudentRegistration['createdAt'] | GraduateCertificate['createdAt']
): string {
  const ms = getTimestampMs(ts);
  if (!ms) return 'Reciente';
  return new Date(ms).toLocaleDateString('es-NI', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getPaymentStatusLabel(status: PaymentStatus): {
  label: string;
  classes: string;
} {
  if (status === 'pagado_completo') {
    return {
      label: 'Pagado completo',
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    };
  }
  if (status === 'anticipo_recibido') {
    return {
      label: 'Anticipo recibido',
      classes: 'bg-amber-50 text-amber-800 border-amber-200',
    };
  }
  return {
    label: 'Pago pendiente',
    classes: 'bg-[#FFF2F6] text-[#B85A74] border-[#F0CAD5]',
  };
}

export const AdminHistoryTab: React.FC<AdminHistoryTabProps> = ({
  registrations,
  certificates,
  onDownloadDiploma,
  onOpenCertificatePreview,
  onCreateCertificateForStudent,
  onEditStudent,
  onEditCertificate,
}) => {
  const [filter, setFilter] = useState<HistoryFilter>('todos');
  const [searchTerm, setSearchTerm] = useState('');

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

  const allEntries = useMemo<HistoryEntry[]>(() => {
    const items: HistoryEntry[] = [];

    for (const reg of registrations) {
      items.push({
        kind: 'student',
        sortMs: getTimestampMs(reg.createdAt),
        registration: reg,
        linkedCertificate: certByStudentName.get(normalizeText(reg.fullName)),
      });
    }

    for (const cert of certificates) {
      items.push({
        kind: 'certificate',
        sortMs: getTimestampMs(cert.createdAt),
        certificate: cert,
      });
    }

    return items.sort((a, b) => b.sortMs - a.sortMs);
  }, [registrations, certificates, certByStudentName]);

  const filteredEntries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    return allEntries.filter((entry) => {
      if (filter === 'estudiantes' && entry.kind !== 'student') return false;
      if (filter === 'certificados' && entry.kind !== 'certificate') return false;

      if (!q) return true;

      if (entry.kind === 'student') {
        const r = entry.registration;
        return (
          r.fullName.toLowerCase().includes(q) ||
          r.phone.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          r.courseName.toLowerCase().includes(q) ||
          r.modalityLabel.toLowerCase().includes(q) ||
          (entry.linkedCertificate?.certificateCode.toLowerCase().includes(q) ?? false)
        );
      }

      const c = entry.certificate;
      return (
        c.studentName.toLowerCase().includes(q) ||
        c.certificateCode.toLowerCase().includes(q) ||
        c.courseName.toLowerCase().includes(q) ||
        c.modalityLabel.toLowerCase().includes(q) ||
        c.instructorName.toLowerCase().includes(q)
      );
    });
  }, [allEntries, filter, searchTerm]);

  return (
    <div className="w-full min-w-0 space-y-4 sm:space-y-6 animate-fade-up">
      {/* Header + KPIs */}
      <div className="rounded-[1.5rem] sm:rounded-[1.75rem] border border-[#F2D5DF] bg-white p-4 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FCE6ED] text-[#B85A74]">
            <History className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#4A2B36]">
              Historia General de Academia
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-[#76535F]">
              Registro unificado de estudiantes inscritas, pagos, certificados acreditados,
              folios y datos completos de cada participante.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-4">
          <div className="rounded-xl sm:rounded-2xl border border-[#F4DCE3] bg-[#FFF9FA] p-2.5 sm:p-4">
            <p className="text-[11px] font-medium text-[#8C6874] truncate">Estudiantes</p>
            <p className="mt-0.5 font-display text-xl sm:text-2xl font-semibold text-[#4A2B36] tabular-nums">
              {registrations.length}
            </p>
          </div>
          <div className="rounded-xl sm:rounded-2xl border border-[#F4DCE3] bg-[#FFF9FA] p-2.5 sm:p-4">
            <p className="text-[11px] font-medium text-[#8C6874] truncate">Certificados</p>
            <p className="mt-0.5 font-display text-xl sm:text-2xl font-semibold text-emerald-700 tabular-nums">
              {certificates.length}
            </p>
          </div>
          <div className="rounded-xl sm:rounded-2xl border border-[#F4DCE3] bg-[#FFF9FA] p-2.5 sm:p-4">
            <p className="text-[11px] font-medium text-[#8C6874] truncate">Total registros</p>
            <p className="mt-0.5 font-display text-xl sm:text-2xl font-semibold text-[#B85A74] tabular-nums">
              {allEntries.length}
            </p>
          </div>
        </div>
      </div>

      {/* Search & Filter Strip */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#F2D5DF] bg-white p-3.5 sm:p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 min-w-0">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E7C87]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nombre, folio, teléfono o curso..."
            className="w-full min-w-0 rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] py-2.5 pl-10 pr-4 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
          />
        </div>

        <div className="grid grid-cols-3 gap-1.5 sm:flex sm:shrink-0">
          {[
            { id: 'todos', label: `Todo (${allEntries.length})` },
            { id: 'estudiantes', label: `Alumnas (${registrations.length})` },
            { id: 'certificados', label: `Diplomas (${certificates.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as HistoryFilter)}
              className={`rounded-xl px-2 py-2 sm:px-3.5 text-[11px] sm:text-xs font-semibold transition-colors text-center ${
                filter === tab.id
                  ? 'bg-[#D1738B] text-white'
                  : 'bg-[#FFF3F6] text-[#76535F] hover:bg-[#FCE6ED]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* History Timeline Cards */}
      {filteredEntries.length === 0 ? (
        <div className="rounded-2xl border border-[#F2D5DF] bg-white p-8 text-center text-sm text-[#8C6874]">
          No hay registros en la historia que coincidan con tu búsqueda.
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredEntries.map((entry) => {
            if (entry.kind === 'student') {
              const reg = entry.registration;
              const niPhone = cleanNicaraguaPhone(reg.phone);
              const paymentBadge = getPaymentStatusLabel(reg.paymentStatus);
              const linkedCert = entry.linkedCertificate;
              const waHref = `https://wa.me/505${niPhone}?text=${encodeURIComponent(
                `¡Hola ${reg.fullName}! Te escribimos de Arlenis Glow.`
              )}`;

              return (
                <article
                  key={`student-${reg.id}`}
                  className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#F2D5DF] bg-white p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-[#B85A74]">
                        <UserCheck className="h-3.5 w-3.5 shrink-0" />
                        <span>Estudiante inscrita</span>
                        <span className="text-[#C79EAD]">·</span>
                        <span className="inline-flex items-center gap-1 font-normal text-[#8C6874]">
                          <Clock className="h-3 w-3 shrink-0" />
                          {formatDateTime(reg.createdAt)}
                        </span>
                      </div>
                      <h3 className="mt-1 font-display text-lg sm:text-xl font-semibold text-[#4A2B36] break-words">
                        {reg.fullName}
                      </h3>
                    </div>

                    <span
                      className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-[11px] font-semibold shrink-0 ${paymentBadge.classes}`}
                    >
                      {paymentBadge.label}
                    </span>
                  </div>

                  <dl className="mt-3.5 grid gap-2.5 rounded-xl bg-[#FFF9FA] p-3.5 text-xs sm:grid-cols-2 lg:grid-cols-3">
                    <div className="min-w-0">
                      <dt className="text-[#8C6874]">WhatsApp / Correo</dt>
                      <dd className="mt-0.5 font-semibold text-[#4A2B36] break-all">
                        +505 {niPhone}
                        {reg.email ? ` · ${reg.email}` : ''}
                      </dd>
                    </div>

                    <div className="min-w-0">
                      <dt className="text-[#8C6874]">Curso y modalidad</dt>
                      <dd className="mt-0.5 font-semibold text-[#4A2B36] break-words">
                        {reg.courseName} · {reg.modalityLabel}
                      </dd>
                    </div>

                    <div className="min-w-0">
                      <dt className="text-[#8C6874]">Inversión y método de pago</dt>
                      <dd className="mt-0.5 font-semibold text-[#4A2B36]">
                        Total ${reg.totalPrice} USD (Anticipo ${reg.depositAmount}) ·{' '}
                        {reg.paymentMethod === 'lafise' ? 'LAFISE' : 'Efectivo'}
                      </dd>
                    </div>

                    <div className="min-w-0">
                      <dt className="text-[#8C6874]">¿Lleva modelo?</dt>
                      <dd className="mt-0.5 font-semibold text-[#4A2B36]">
                        {reg.bringsModel === 'si'
                          ? 'Sí llevará modelo'
                          : reg.bringsModel === 'por_confirmar'
                          ? 'Por confirmar'
                          : 'No, práctica personal'}
                      </dd>
                    </div>

                    <div className="min-w-0 sm:col-span-2 lg:col-span-2">
                      <dt className="text-[#8C6874]">Estado de certificado</dt>
                      <dd className="mt-0.5">
                        {linkedCert ? (
                          <span className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                            <span>Acreditado</span>
                            <span className="font-mono-code">
                              ({linkedCert.certificateCode})
                            </span>
                          </span>
                        ) : (
                          <span className="font-medium text-[#8C6874]">
                            Aún sin certificado emitido
                          </span>
                        )}
                      </dd>
                    </div>

                    {reg.notes && (
                      <div className="min-w-0 sm:col-span-2 lg:col-span-3 border-t border-[#F4DCE3] pt-2">
                        <dt className="text-[#8C6874]">Notas de inscripción</dt>
                        <dd className="mt-0.5 text-[#4A2B36] break-words">
                          “{reg.notes}”
                        </dd>
                      </div>
                    )}
                  </dl>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>WhatsApp</span>
                    </a>

                    {linkedCert ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onDownloadDiploma(linkedCert)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#D1738B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#BD5C75]"
                        >
                          <Download className="h-3.5 w-3.5 shrink-0" />
                          <span>Descargar Diploma</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenCertificatePreview(linkedCert.certificateCode)
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7C7D2] bg-white px-3 py-2 text-xs font-semibold text-[#5C3A46] hover:bg-[#FFF2F6]"
                        >
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#B85A74]" />
                          <span>Validar QR</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onCreateCertificateForStudent(reg)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7C7D2] bg-[#FFF5F8] px-3 py-2 text-xs font-semibold text-[#9E415B] hover:bg-[#FCE6ED]"
                      >
                        <Award className="h-3.5 w-3.5 shrink-0" />
                        <span>Crear su certificado</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onEditStudent(reg)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7C7D2] bg-white px-3 py-2 text-xs font-semibold text-[#5C3A46] hover:bg-[#FFF2F6]"
                    >
                      <Pencil className="h-3.5 w-3.5 shrink-0 text-[#B85A74]" />
                      <span>Editar datos</span>
                    </button>
                  </div>
                </article>
              );
            }

            // Certificate entry
            const cert = entry.certificate;
            return (
              <article
                key={`cert-${cert.id}`}
                className="w-full min-w-0 overflow-hidden rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-white to-[#FAFFFC] p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                      <span>Certificado acreditado como auténtico</span>
                      <span className="text-emerald-400">·</span>
                      <span className="inline-flex items-center gap-1 font-normal text-[#76535F]">
                        <Clock className="h-3 w-3 shrink-0" />
                        {formatDateTime(cert.createdAt)}
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-lg sm:text-xl font-semibold text-[#4A2B36] break-words">
                      {cert.studentName}
                    </h3>
                  </div>

                  <span className="inline-flex items-center rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono-code text-xs font-semibold text-emerald-800 shrink-0">
                    {cert.certificateCode}
                  </span>
                </div>

                <dl className="mt-3.5 grid gap-2.5 rounded-xl border border-[#EEF5F1] bg-white/90 p-3.5 text-xs sm:grid-cols-2 lg:grid-cols-3">
                  <div className="min-w-0">
                    <dt className="text-[#8C6874]">Folio oficial</dt>
                    <dd className="mt-0.5 font-mono-code font-semibold text-[#B85A74]">
                      {cert.certificateCode}
                    </dd>
                  </div>

                  <div className="min-w-0">
                    <dt className="text-[#8C6874]">Programa completado</dt>
                    <dd className="mt-0.5 font-semibold text-[#4A2B36] break-words">
                      {cert.courseName}
                    </dd>
                  </div>

                  <div className="min-w-0">
                    <dt className="text-[#8C6874]">Fecha de emisión</dt>
                    <dd className="mt-0.5 font-semibold text-[#4A2B36]">
                      {cert.issuedDate}
                    </dd>
                  </div>

                  <div className="min-w-0">
                    <dt className="text-[#8C6874]">Modalidad y duración</dt>
                    <dd className="mt-0.5 font-semibold text-[#4A2B36] break-words">
                      {cert.modalityLabel} · {cert.hoursCompleted}
                    </dd>
                  </div>

                  <div className="min-w-0 sm:col-span-2">
                    <dt className="text-[#8C6874]">Instructora que acredita</dt>
                    <dd className="mt-0.5 font-semibold text-[#4A2B36] break-words">
                      {cert.instructorName}
                    </dd>
                  </div>

                  {cert.notes &&
                    cert.notes !==
                      'Folio acreditado automáticamente como auténtico al emitir diploma.' && (
                      <div className="min-w-0 sm:col-span-2 lg:col-span-3 border-t border-[#F0F4F1] pt-2">
                        <dt className="text-[#8C6874]">Detalle / Mención</dt>
                        <dd className="mt-0.5 text-[#4A2B36] break-words">{cert.notes}</dd>
                      </div>
                    )}
                </dl>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onDownloadDiploma(cert)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#D1738B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#BD5C75]"
                  >
                    <Download className="h-3.5 w-3.5 shrink-0" />
                    <span>Descargar Diploma (PNG)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenCertificatePreview(cert.certificateCode)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7C7D2] bg-white px-3 py-2 text-xs font-semibold text-[#5C3A46] hover:bg-[#FFF2F6]"
                  >
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#B85A74]" />
                    <span>Ver acreditación pública</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditCertificate(cert)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7C7D2] bg-white px-3 py-2 text-xs font-semibold text-[#5C3A46] hover:bg-[#FFF2F6]"
                  >
                    <Pencil className="h-3.5 w-3.5 shrink-0 text-[#B85A74]" />
                    <span>Editar certificado</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
