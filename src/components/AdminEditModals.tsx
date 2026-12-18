import React, { useMemo, useState } from 'react';
import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { Award, Check, Save, UserCheck, X } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  BringsModelOption,
  CourseModality,
  GraduateCertificate,
  PaymentMethod,
  PaymentStatus,
  StudentRegistration,
} from '../types/course';
import { cleanNicaraguaPhone } from './RegistrationForm';

function normalizeName(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function cleanCourseForDiploma(courseName: string): string {
  return (
    courseName.replace(/\s*[—–-]\s*Arlenis Glow\s*$/i, '').trim() ||
    courseName.trim()
  );
}

interface EditStudentModalProps {
  student: StudentRegistration;
  certificates: GraduateCertificate[];
  onClose: () => void;
}

export const EditStudentModal: React.FC<EditStudentModalProps> = ({
  student,
  certificates,
  onClose,
}) => {
  const [fullName, setFullName] = useState(student.fullName);
  const [phone, setPhone] = useState(student.phone);
  const [email, setEmail] = useState(student.email || '');
  const [courseName, setCourseName] = useState(student.courseName);
  const [modality, setModality] = useState<CourseModality>(student.modality);
  const [modalityLabel, setModalityLabel] = useState(student.modalityLabel);
  const [totalPrice, setTotalPrice] = useState(String(student.totalPrice));
  const [depositAmount, setDepositAmount] = useState(String(student.depositAmount));
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    student.paymentMethod
  );
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(
    student.paymentStatus
  );
  const [bringsModel, setBringsModel] = useState<BringsModelOption>(
    student.bringsModel
  );
  const [notes, setNotes] = useState(student.notes || '');

  const matchingCerts = useMemo(
    () =>
      certificates.filter(
        (c) => normalizeName(c.studentName) === normalizeName(student.fullName)
      ),
    [certificates, student.fullName]
  );

  const [syncCertificates, setSyncCertificates] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleModalityChange = (nextMod: CourseModality) => {
    setModality(nextMod);
    setModalityLabel(
      nextMod === 'sin_kit'
        ? 'Sin kit (llevas tu maquillaje)'
        : 'Con uso de material en clase'
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = fullName.trim().slice(0, 120);
    const cleanedPhone = cleanNicaraguaPhone(phone).slice(0, 20);
    const trimmedEmail = email.trim().slice(0, 120);
    const trimmedCourse = courseName.trim().slice(0, 120);
    const trimmedModLabel = modalityLabel.trim().slice(0, 80);
    const numTotal = Math.min(10000, Math.max(0, Number(totalPrice) || 0));
    const numDeposit = Math.min(10000, Math.max(0, Number(depositAmount) || 0));
    const trimmedNotes = notes.trim().slice(0, 500);

    if (trimmedName.length < 2) {
      setError('El nombre completo debe tener al menos 2 caracteres.');
      return;
    }
    if (cleanedPhone.length < 8) {
      setError('Ingresa un número de teléfono válido (mínimo 8 dígitos).');
      return;
    }
    if (trimmedCourse.length < 2) {
      setError('Ingresa el nombre del curso.');
      return;
    }
    if (trimmedModLabel.length < 2) {
      setError('Ingresa la descripción de la modalidad.');
      return;
    }

    setSaving(true);
    const regPath = `registrations/${student.id}`;
    try {
      await updateDoc(doc(db, 'registrations', student.id), {
        fullName: trimmedName,
        phone: cleanedPhone,
        email: trimmedEmail,
        courseName: trimmedCourse,
        modality,
        modalityLabel: trimmedModLabel,
        totalPrice: numTotal,
        depositAmount: numDeposit,
        paymentMethod,
        paymentStatus,
        bringsModel,
        notes: trimmedNotes,
      });

      if (syncCertificates && matchingCerts.length > 0) {
        const cleanCourse = cleanCourseForDiploma(trimmedCourse).slice(0, 120);
        await Promise.all(
          matchingCerts.map((cert) =>
            updateDoc(doc(db, 'certificates', cert.id), {
              studentName: trimmedName,
              courseName: cleanCourse,
              modalityLabel: trimmedModLabel,
            })
          )
        );
      }

      onClose();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, regPath);
      } catch {
        setError('No se pudieron guardar los cambios. Intenta nuevamente.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B1D27]/45 p-3 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-student-title"
    >
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[1.75rem] border border-[#F2D2DC] bg-white p-5 sm:p-6 shadow-2xl animate-soft-scale">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute right-4 top-4 rounded-full p-2 text-[#9E7C87] transition-colors hover:bg-[#FFF2F6] hover:text-[#4A2B36]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3 pr-8">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FCE6ED] text-[#B85A74]">
            <UserCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2
              id="edit-student-title"
              className="font-display text-lg sm:text-xl font-semibold text-[#4A2B36]"
            >
              Editar datos de estudiante
            </h2>
            <p className="truncate text-xs text-[#76535F]">
              Actualiza cualquier información del registro
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#4A2B36]">
              Nombre completo *
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-3.5 py-2.5 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#4A2B36]">
                WhatsApp / Teléfono *
              </label>
              <input
                type="tel"
                required
                maxLength={20}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-3.5 py-2.5 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A2B36]">
                Correo electrónico
              </label>
              <input
                type="email"
                maxLength={120}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-3.5 py-2.5 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A2B36]">
              Curso *
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-3.5 py-2.5 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#4A2B36]">
                Modalidad
              </label>
              <select
                value={modality}
                onChange={(e) =>
                  handleModalityChange(e.target.value as CourseModality)
                }
                className="mt-1 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-3 py-2.5 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
              >
                <option value="sin_kit">Sin kit</option>
                <option value="con_material">Con uso de material</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A2B36]">
                Etiqueta de modalidad *
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={modalityLabel}
                onChange={(e) => setModalityLabel(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-3.5 py-2.5 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-[#4A2B36]">
                Total ($)
              </label>
              <input
                type="number"
                min={0}
                max={10000}
                required
                value={totalPrice}
                onChange={(e) => setTotalPrice(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-3 py-2 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A2B36]">
                Anticipo ($)
              </label>
              <input
                type="number"
                min={0}
                max={10000}
                required
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-3 py-2 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A2B36]">
                Pago
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="mt-1 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-2.5 py-2 text-xs sm:text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
              >
                <option value="lafise">LAFISE</option>
                <option value="efectivo">Efectivo</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A2B36]">
                Modelo
              </label>
              <select
                value={bringsModel}
                onChange={(e) =>
                  setBringsModel(e.target.value as BringsModelOption)
                }
                className="mt-1 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-2.5 py-2 text-xs sm:text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
              >
                <option value="no">No</option>
                <option value="si">Sí</option>
                <option value="por_confirmar">Por confirmar</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A2B36]">
              Estado del pago
            </label>
            <select
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
              className="mt-1 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-3.5 py-2.5 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
            >
              <option value="pendiente">Pendiente</option>
              <option value="anticipo_recibido">Anticipo recibido</option>
              <option value="pagado_completo">Pagado completo</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A2B36]">
              Notas
            </label>
            <textarea
              rows={2}
              maxLength={500}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-3.5 py-2 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
            />
          </div>

          {matchingCerts.length > 0 && (
            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#E7C7D2] bg-[#FFF7F9] p-3 text-xs text-[#5C3A46]">
              <input
                type="checkbox"
                checked={syncCertificates}
                onChange={(e) => setSyncCertificates(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#D1738B]"
              />
              <span>
                Actualizar también su certificado emitido (
                <span className="font-mono-code font-semibold text-[#B85A74]">
                  {matchingCerts.map((c) => c.certificateCode).join(', ')}
                </span>
                ) para que la validación QR refleje los cambios.
              </span>
            </label>
          )}

          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}

          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#E7C7D2] bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#5C3A46] hover:bg-[#FFF2F6]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#D1738B] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#BD5C75] disabled:opacity-55"
            >
              <Save className="h-4 w-4 shrink-0" />
              <span>{saving ? 'Guardando...' : 'Guardar cambios'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface EditCertificateModalProps {
  certificate: GraduateCertificate;
  allCertificates: GraduateCertificate[];
  registrations: StudentRegistration[];
  onClose: () => void;
  onSaved: (newFolio: string) => void;
}

export const EditCertificateModal: React.FC<EditCertificateModalProps> = ({
  certificate,
  allCertificates,
  registrations,
  onClose,
  onSaved,
}) => {
  const [certificateCode, setCertificateCode] = useState(
    certificate.certificateCode
  );
  const [studentName, setStudentName] = useState(certificate.studentName);
  const [courseName, setCourseName] = useState(certificate.courseName);
  const [issuedDate, setIssuedDate] = useState(certificate.issuedDate);
  const [modalityLabel, setModalityLabel] = useState(certificate.modalityLabel);
  const [hoursCompleted, setHoursCompleted] = useState(
    certificate.hoursCompleted
  );
  const [instructorName, setInstructorName] = useState(
    certificate.instructorName
  );
  const [notes, setNotes] = useState(
    certificate.notes ===
      'Folio acreditado automáticamente como auténtico al emitir diploma.'
      ? ''
      : certificate.notes || ''
  );

  const matchingRegistrations = useMemo(
    () =>
      registrations.filter(
        (r) => normalizeName(r.fullName) === normalizeName(certificate.studentName)
      ),
    [registrations, certificate.studentName]
  );

  const [syncRegistration, setSyncRegistration] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanCode = certificateCode
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, '')
      .slice(0, 40);
    const trimmedStudent = studentName.trim().slice(0, 120);
    const trimmedCourse = courseName.trim().slice(0, 120);
    const trimmedDate = issuedDate.trim().slice(0, 40);
    const trimmedModality = modalityLabel.trim().slice(0, 80);
    const trimmedHours = hoursCompleted.trim().slice(0, 40);
    const trimmedInstructor = instructorName.trim().slice(0, 100);
    const trimmedNotes = notes.trim().slice(0, 300);

    if (cleanCode.length < 4 || !/^[A-Z0-9-]+$/.test(cleanCode)) {
      setError('El folio debe tener al menos 4 caracteres (letras mayúsculas, números o guiones).');
      return;
    }

    const folioChanged = cleanCode !== certificate.id;
    if (
      folioChanged &&
      allCertificates.some(
        (c) => c.id === cleanCode || c.certificateCode === cleanCode
      )
    ) {
      setError(`Ya existe otro certificado registrado con el folio ${cleanCode}.`);
      return;
    }

    if (trimmedStudent.length < 2) {
      setError('El nombre de la estudiante debe tener al menos 2 caracteres.');
      return;
    }
    if (trimmedCourse.length < 2) {
      setError('Ingresa el nombre del curso.');
      return;
    }
    if (trimmedDate.length < 4) {
      setError('Ingresa una fecha de emisión válida.');
      return;
    }
    if (trimmedModality.length < 2 || trimmedHours.length < 1 || trimmedInstructor.length < 2) {
      setError('Completa modalidad, duración e instructora.');
      return;
    }

    setSaving(true);
    const updatedFields = {
      certificateCode: cleanCode,
      studentName: trimmedStudent,
      courseName: trimmedCourse,
      issuedDate: trimmedDate,
      modalityLabel: trimmedModality,
      hoursCompleted: trimmedHours,
      instructorName: trimmedInstructor,
      notes: trimmedNotes,
    };

    try {
      if (!folioChanged) {
        await updateDoc(doc(db, 'certificates', certificate.id), updatedFields);
      } else {
        await setDoc(doc(db, 'certificates', cleanCode), {
          ...updatedFields,
          createdAt: serverTimestamp(),
        });
        await deleteDoc(doc(db, 'certificates', certificate.id));
      }

      if (syncRegistration && matchingRegistrations.length > 0) {
        await Promise.all(
          matchingRegistrations.map((reg) =>
            updateDoc(doc(db, 'registrations', reg.id), {
              fullName: trimmedStudent,
              courseName: trimmedCourse,
              modalityLabel: trimmedModality,
            })
          )
        );
      }

      onSaved(cleanCode);
      onClose();
    } catch (err) {
      try {
        handleFirestoreError(
          err,
          folioChanged ? OperationType.WRITE : OperationType.UPDATE,
          `certificates/${cleanCode}`
        );
      } catch {
        setError('No se pudo actualizar el certificado. Intenta nuevamente.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B1D27]/45 p-3 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-cert-title"
    >
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[1.75rem] border border-[#F2D2DC] bg-white p-5 sm:p-6 shadow-2xl animate-soft-scale">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute right-4 top-4 rounded-full p-2 text-[#9E7C87] transition-colors hover:bg-[#FFF2F6] hover:text-[#4A2B36]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3 pr-8">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FCE6ED] text-[#B85A74]">
            <Award className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2
              id="edit-cert-title"
              className="font-display text-lg sm:text-xl font-semibold text-[#4A2B36]"
            >
              Editar certificado y validación
            </h2>
            <p className="truncate text-xs text-[#76535F]">
              Los cambios se reflejan de inmediato en la verificación QR
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#4A2B36]">
                Número de folio *
              </label>
              <input
                type="text"
                required
                maxLength={40}
                value={certificateCode}
                onChange={(e) =>
                  setCertificateCode(e.target.value.toUpperCase())
                }
                placeholder="AGM-2026-0001"
                className="mt-1 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-3.5 py-2.5 font-mono-code text-sm font-semibold text-[#B85A74] outline-none focus:border-[#D1738B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A2B36]">
                Fecha de emisión *
              </label>
              <div className="mt-1 flex gap-1.5">
                <input
                  type="text"
                  required
                  maxLength={40}
                  value={issuedDate}
                  onChange={(e) => setIssuedDate(e.target.value)}
                  placeholder="YYYY-MM-DD"
                  className="min-w-0 flex-1 rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-3 py-2.5 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
                />
                <input
                  type="date"
                  aria-label="Elegir fecha en calendario"
                  value={/^\d{4}-\d{2}-\d{2}$/.test(issuedDate) ? issuedDate : ''}
                  onChange={(e) => {
                    if (e.target.value) setIssuedDate(e.target.value);
                  }}
                  className="w-10 shrink-0 rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-1.5 text-xs text-[#4A2B36] outline-none focus:border-[#D1738B]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A2B36]">
              Nombre completo de la estudiante *
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-3.5 py-2.5 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A2B36]">
              Curso completado *
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-3.5 py-2.5 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#4A2B36]">
                Modalidad *
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={modalityLabel}
                onChange={(e) => setModalityLabel(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-3.5 py-2.5 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A2B36]">
                Duración *
              </label>
              <input
                type="text"
                required
                maxLength={40}
                value={hoursCompleted}
                onChange={(e) => setHoursCompleted(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-3.5 py-2.5 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A2B36]">
              Instructora que acredita *
            </label>
            <input
              type="text"
              required
              maxLength={100}
              value={instructorName}
              onChange={(e) => setInstructorName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-3.5 py-2.5 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A2B36]">
              Mención o nota <span className="font-normal text-[#9E7C87]">(opcional)</span>
            </label>
            <input
              type="text"
              maxLength={300}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej. Mención honorífica en piel luminosa"
              className="mt-1 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-3.5 py-2.5 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
            />
          </div>

          {matchingRegistrations.length > 0 && (
            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#E7C7D2] bg-[#FFF7F9] p-3 text-xs text-[#5C3A46]">
              <input
                type="checkbox"
                checked={syncRegistration}
                onChange={(e) => setSyncRegistration(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#D1738B]"
              />
              <span>
                Sincronizar también el nombre y curso en su ficha de estudiante inscrita.
              </span>
            </label>
          )}

          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}

          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#E7C7D2] bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#5C3A46] hover:bg-[#FFF2F6]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#D1738B] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#BD5C75] disabled:opacity-55"
            >
              <Check className="h-4 w-4 shrink-0" />
              <span>{saving ? 'Guardando...' : 'Actualizar certificado'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
