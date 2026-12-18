import React, { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import {
  Banknote,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  HeartHandshake,
  Lock,
  MessageCircle,
} from 'lucide-react';
import {
  LAFISE_ACCOUNT_HOLDER,
  LAFISE_ACCOUNT_NUMBER,
  LAFISE_BANK_NAME,
  LAFISE_PAYMENT_URL,
  WHATSAPP_DISPLAY,
  WHATSAPP_FULL_NI,
} from '../data/gallery';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  BringsModelOption,
  CourseModality,
  CourseSettings,
  PaymentMethod,
} from '../types/course';
import {
  BlossomAccent,
  CreamJarIllustration,
  FloralCornerIllustration,
  LipstickIllustration,
  PowderCompactIllustration,
} from './PastelIllustrations';

interface RegistrationFormProps {
  settings: CourseSettings;
  selectedModality: CourseModality;
  onChangeModality: (m: CourseModality) => void;
}

export function cleanNicaraguaPhone(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (digits.startsWith('505') && digits.length >= 11) {
    return digits.slice(3, 11);
  }
  return digits.slice(0, 12);
}

export const RegistrationForm: React.FC<RegistrationFormProps> = ({
  settings,
  selectedModality,
  onChangeModality,
}) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('lafise');
  const [bringsModel, setBringsModel] = useState<BringsModelOption>('no');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [submittedSummary, setSubmittedSummary] = useState<{
    fullName: string;
    phone: string;
    modalityLabel: string;
    totalPrice: number;
    depositAmount: number;
    paymentMethod: PaymentMethod;
  } | null>(null);

  const currentPrice =
    selectedModality === 'sin_kit' ? settings.sinKitPrice : settings.conMaterialPrice;
  const modalityLabel =
    selectedModality === 'sin_kit' ? 'Sin kit (llevas tu maquillaje)' : 'Con uso de material en clase';
  const depositAmount = Math.round((currentPrice * settings.depositPercent) / 100);

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(LAFISE_ACCOUNT_NUMBER);
      setCopiedAccount(true);
      window.setTimeout(() => setCopiedAccount(false), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!settings.inscriptionsOpen) {
      setFormError('Las inscripciones están cerradas en este momento.');
      return;
    }

    const trimmedName = fullName.trim();
    const cleanedPhone = cleanNicaraguaPhone(phone);
    const trimmedEmail = email.trim();
    const trimmedNotes = notes.trim();

    if (trimmedName.length < 2 || trimmedName.length > 120) {
      setFormError('Por favor ingresa tu nombre completo (mínimo 2 caracteres).');
      return;
    }

    if (cleanedPhone.length < 8) {
      setFormError('Ingresa un número de WhatsApp válido de Nicaragua (8 dígitos, ej. 5719 4184).');
      return;
    }

    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('El correo electrónico no tiene un formato válido.');
      return;
    }

    setSubmitting(true);
    const path = 'registrations';
    try {
      await addDoc(collection(db, path), {
        fullName: trimmedName.slice(0, 120),
        phone: cleanedPhone.slice(0, 20),
        email: trimmedEmail.slice(0, 120),
        modality: selectedModality,
        modalityLabel: modalityLabel.slice(0, 80),
        courseName: settings.courseName.slice(0, 120),
        totalPrice: currentPrice,
        depositAmount,
        paymentMethod,
        bringsModel,
        notes: trimmedNotes.slice(0, 500),
        paymentStatus: 'pendiente',
        createdAt: serverTimestamp(),
      });

      setSubmittedSummary({
        fullName: trimmedName,
        phone: cleanedPhone,
        modalityLabel,
        totalPrice: currentPrice,
        depositAmount,
        paymentMethod,
      });

      setFullName('');
      setPhone('');
      setEmail('');
      setNotes('');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, path);
      } catch {
        setFormError(
          'Ocurrió un inconveniente al guardar tu inscripción. Intenta nuevamente o escríbenos por WhatsApp.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="inscripcion" className="relative py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="relative overflow-hidden rounded-[2.25rem] border border-[#F1D2DC] bg-white/95 p-6 sm:p-10 lg:p-12 shadow-[0_28px_70px_-34px_rgba(184,90,116,0.28)]">
          <FloralCornerIllustration className="pointer-events-none absolute -left-8 -bottom-8 h-44 w-44 rotate-180 opacity-60" />

          <div className="relative z-10">
            <div className="pointer-events-none absolute right-0 top-0 hidden sm:flex items-center gap-2 opacity-90">
              <PowderCompactIllustration className="h-14 w-14 animate-float-gentle" />
              <LipstickIllustration className="h-12 w-12 animate-float-reverse" />
            </div>
            <LipstickIllustration className="pointer-events-none absolute right-0 top-0 sm:hidden h-10 w-10 opacity-90" />

            <div className="max-w-2xl pr-12 sm:pr-32">
              <p className="flex items-center gap-1.5 text-sm font-medium text-[#B85A74]">
                <BlossomAccent className="h-4 w-4 shrink-0" />
                <span>Inscripción en línea · Arlenis Glow</span>
              </p>
              <h2
                className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#4A2B36]"
                style={{ textWrap: 'balance' }}
              >
                Reserva tu lugar en {settings.courseName}
              </h2>
              <p className="mt-2.5 text-[15px] text-[#76535F]">
                Completa tus datos para apartar tu cupo. Puedes realizar tu anticipo del{' '}
                {settings.depositPercent}% en línea por transferencia LAFISE o pagarlo en efectivo.
              </p>
            </div>

            {!settings.inscriptionsOpen ? (
              <div className="mt-8 rounded-[1.75rem] border border-[#F0CCD7] bg-[#FFF5F7] p-8 text-center animate-soft-scale">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FBE3EA] text-[#B85A74]">
                  <Lock className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-2xl font-semibold text-[#4A2B36]">
                  Inscripciones cerradas por el momento
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#76535F]">
                  Hemos completado el registro para esta edición. Escríbenos por WhatsApp si
                  deseas enterarte primero de las próximas fechas de cursos en Arlenis Glow.
                </p>
                <a
                  href={`https://wa.me/${WHATSAPP_FULL_NI}?text=${encodeURIComponent(
                    `Hola Arlenis Glow, vi que las inscripciones están cerradas. Me gustaría saber cuándo abrirán un nuevo curso.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#D1738B] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#BD5C75]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Consultar próximas fechas ({WHATSAPP_DISPLAY})
                </a>
              </div>
            ) : submittedSummary ? (
              <div className="mt-8 rounded-[1.75rem] border border-[#E7C7D2] bg-gradient-to-br from-[#FFF5F8] to-[#FAF4FC] p-7 sm:p-9 animate-soft-scale">
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FCE3EB] text-[#B85A74]">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-[#4A2B36]">
                      ¡Tu inscripción fue recibida con éxito!
                    </h3>
                    <p className="mt-1 text-sm text-[#76535F]">
                      Gracias, <strong className="text-[#4A2B36]">{submittedSummary.fullName}</strong>.
                      Ya registramos tus datos en el curso.
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid gap-3 rounded-2xl border border-[#F2DAE2] bg-white/85 p-5 sm:grid-cols-3 text-sm">
                  <div>
                    <span className="text-xs text-[#8E6A76]">Modalidad</span>
                    <p className="mt-0.5 font-semibold text-[#4A2B36]">
                      {submittedSummary.modalityLabel}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-[#8E6A76]">Anticipo ({settings.depositPercent}%)</span>
                    <p className="mt-0.5 font-semibold text-[#B85A74] tabular-nums">
                      ${submittedSummary.depositAmount} USD (Total ${submittedSummary.totalPrice})
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-[#8E6A76]">Método elegido</span>
                    <p className="mt-0.5 font-semibold text-[#4A2B36]">
                      {submittedSummary.paymentMethod === 'lafise'
                        ? 'Transferencia LAFISE en línea'
                        : 'Pago en efectivo'}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {submittedSummary.paymentMethod === 'lafise' && (
                    <a
                      href={LAFISE_PAYMENT_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#D1738B] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#BD5C75]"
                    >
                      Ir a transferir en Banco LAFISE
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                  <a
                    href={`https://wa.me/${WHATSAPP_FULL_NI}?text=${encodeURIComponent(
                      `¡Hola Arlenis Glow! Acabo de inscribirme al ${settings.courseName}.\nNombre: ${submittedSummary.fullName}\nModalidad: ${submittedSummary.modalityLabel}\nMétodo de pago: ${
                        submittedSummary.paymentMethod === 'lafise'
                          ? 'Transferencia LAFISE'
                          : 'Efectivo'
                      }`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#DFC0CA] bg-white px-5 py-3 text-sm font-semibold text-[#5C3A46] transition-colors hover:bg-[#FFF3F6]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#B85A74]" />
                    Confirmar por WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmittedSummary(null)}
                    className="rounded-xl px-4 py-3 text-sm font-medium text-[#8C6874] hover:text-[#4A2B36]"
                  >
                    Realizar otra inscripción
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-12">
                {/* Left Column: Form Inputs */}
                <div className="space-y-5 lg:col-span-7">
                  <div>
                    <label
                      htmlFor="fullName"
                      className="block text-sm font-semibold text-[#4A2B36]"
                    >
                      Nombre completo <span className="text-[#C25C77]">*</span>
                    </label>
                    <input
                      id="fullName"
                      type="text"
                      required
                      maxLength={120}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ej. María Fernanda Talavera"
                      className="mt-1.5 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-4 py-3 text-sm text-[#4A2B36] placeholder-[#B698A2] outline-none transition-colors focus:border-[#D1738B] focus:ring-2 focus:ring-[#D1738B]/20"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="phone"
                        className="block text-sm font-semibold text-[#4A2B36]"
                      >
                        WhatsApp / Teléfono (Nicaragua) <span className="text-[#C25C77]">*</span>
                      </label>
                      <div className="mt-1.5 flex items-center rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] focus-within:border-[#D1738B] focus-within:ring-2 focus-within:ring-[#D1738B]/20">
                        <span className="border-r border-[#F2DCE3] px-3 py-3 text-sm font-medium text-[#8C6874] tabular-nums">
                          +505
                        </span>
                        <input
                          id="phone"
                          type="tel"
                          required
                          maxLength={20}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="5719 4184"
                          className="w-full bg-transparent px-3.5 py-3 text-sm text-[#4A2B36] placeholder-[#B698A2] outline-none tabular-nums"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="block text-sm font-semibold text-[#4A2B36]"
                      >
                        Correo electrónico <span className="font-normal text-[#9E7C87]">(opcional)</span>
                      </label>
                      <input
                        id="email"
                        type="email"
                        maxLength={120}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="tucorreo@ejemplo.com"
                        className="mt-1.5 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-4 py-3 text-sm text-[#4A2B36] placeholder-[#B698A2] outline-none transition-colors focus:border-[#D1738B] focus:ring-2 focus:ring-[#D1738B]/20"
                      />
                    </div>
                  </div>

                  {/* Modality Selection */}
                  <div>
                    <span className="block text-sm font-semibold text-[#4A2B36]">
                      Modalidad del curso <span className="text-[#C25C77]">*</span>
                    </span>
                    <div className="mt-2 grid gap-3 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => onChangeModality('sin_kit')}
                        className={`rounded-2xl border p-4 text-left transition-all ${
                          selectedModality === 'sin_kit'
                            ? 'border-[#D1738B] bg-[#FFF2F6] ring-2 ring-[#D1738B]/20'
                            : 'border-[#EBD0D9] bg-white hover:border-[#DFB4C2]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#4A2B36]">Sin kit</span>
                          <span className="font-display text-lg font-semibold text-[#B85A74] tabular-nums">
                            ${settings.sinKitPrice}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#76535F]">
                          Llevas tu propio maquillaje
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => onChangeModality('con_material')}
                        className={`rounded-2xl border p-4 text-left transition-all ${
                          selectedModality === 'con_material'
                            ? 'border-[#D1738B] bg-[#FFF2F6] ring-2 ring-[#D1738B]/20'
                            : 'border-[#EBD0D9] bg-white hover:border-[#DFB4C2]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#4A2B36]">
                            Con uso de material
                          </span>
                          <span className="font-display text-lg font-semibold text-[#B85A74] tabular-nums">
                            ${settings.conMaterialPrice}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#76535F]">
                          Incluye uso de maquillaje en clase
                        </p>
                      </button>
                    </div>
                  </div>

                  {/* Model option */}
                  <div>
                    <span className="block text-sm font-semibold text-[#4A2B36]">
                      ¿Traerás modelo para practicar?{' '}
                      <span className="font-normal text-[#9E7C87]">(opcional)</span>
                    </span>
                    <div className="mt-2 grid grid-cols-3 gap-2.5">
                      {[
                        { value: 'no', label: 'No, solo yo' },
                        { value: 'si', label: 'Sí, llevaré' },
                        { value: 'por_confirmar', label: 'Por confirmar' },
                      ].map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setBringsModel(opt.value as BringsModelOption)}
                          className={`rounded-xl border px-3 py-2.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                            bringsModel === opt.value
                              ? 'border-[#D1738B] bg-[#FFF2F6] text-[#8C3D53]'
                              : 'border-[#EBD0D9] bg-white text-[#76535F] hover:bg-[#FFF9FA]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="notes"
                      className="block text-sm font-semibold text-[#4A2B36]"
                    >
                      Notas o dudas <span className="font-normal text-[#9E7C87]">(opcional)</span>
                    </label>
                    <textarea
                      id="notes"
                      rows={3}
                      maxLength={500}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Cuéntanos si tienes alguna consulta o preferencia..."
                      className="mt-1.5 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-4 py-3 text-sm text-[#4A2B36] placeholder-[#B698A2] outline-none transition-colors focus:border-[#D1738B] focus:ring-2 focus:ring-[#D1738B]/20"
                    />
                  </div>
                </div>

                {/* Right Column: Payment Options (LAFISE or Cash) */}
                <div className="flex flex-col justify-between rounded-[1.75rem] border border-[#F2D6DF] bg-[#FFF8FA] p-6 lg:col-span-5">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <CreamJarIllustration className="h-9 w-9 shrink-0" />
                      <h3 className="font-display text-xl font-semibold text-[#4A2B36]">
                        Forma de pago del anticipo
                      </h3>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#76535F]">
                      Puedes transferir tu anticipo del {settings.depositPercent}% en línea o
                      pagar en efectivo si lo prefieres.
                    </p>

                    {/* Deposit summary */}
                    <div className="mt-4 flex items-center justify-between rounded-2xl bg-white px-4 py-3.5 border border-[#F4DCE3]">
                      <div>
                        <span className="block text-xs text-[#8C6874]">
                          Anticipo para reservar ({settings.depositPercent}%)
                        </span>
                        <span className="text-sm font-semibold text-[#4A2B36]">
                          Total curso: ${currentPrice} USD
                        </span>
                      </div>
                      <span className="font-display text-2xl font-semibold text-[#B85A74] tabular-nums">
                        ${depositAmount}
                      </span>
                    </div>

                    {/* Payment method selector */}
                    <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-2.5">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('lafise')}
                        className={`flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs sm:text-sm font-semibold transition-all ${
                          paymentMethod === 'lafise'
                            ? 'border-[#D1738B] bg-white text-[#8C3D53] shadow-sm'
                            : 'border-[#EBD0D9] bg-transparent text-[#76535F] hover:bg-white/60'
                        }`}
                      >
                        <CreditCard className="h-4 w-4 shrink-0" />
                        <span>Transferencia LAFISE</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('efectivo')}
                        className={`flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs sm:text-sm font-semibold transition-all ${
                          paymentMethod === 'efectivo'
                            ? 'border-[#D1738B] bg-white text-[#8C3D53] shadow-sm'
                            : 'border-[#EBD0D9] bg-transparent text-[#76535F] hover:bg-white/60'
                        }`}
                      >
                        <Banknote className="h-4 w-4 shrink-0" />
                        <span>En efectivo</span>
                      </button>
                    </div>

                    {paymentMethod === 'lafise' ? (
                      <div className="mt-4 rounded-2xl border border-[#EED3DC] bg-white p-4 text-sm">
                        <p className="text-[11px] font-medium text-[#8E6A76]">
                          Titular de la cuenta
                        </p>
                        <p className="mt-0.5 font-display text-lg sm:text-xl font-semibold leading-snug text-[#4A2B36]">
                          {LAFISE_ACCOUNT_HOLDER}
                        </p>
                        <p className="mt-1 text-xs font-medium text-[#76535F]">
                          {LAFISE_BANK_NAME}
                        </p>
                        <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-[#FFF6F8] px-3 py-2">
                          <div>
                            <span className="block text-[11px] text-[#8E6A76]">Número de cuenta</span>
                            <span className="font-mono-code text-sm font-semibold text-[#4A2B36]">
                              {LAFISE_ACCOUNT_NUMBER}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={handleCopyAccount}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7C7D2] bg-white px-2.5 py-1.5 text-xs font-medium text-[#76535F] hover:text-[#4A2B36]"
                          >
                            {copiedAccount ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                Copiada
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                Copiar
                              </>
                            )}
                          </button>
                        </div>

                        <a
                          href={LAFISE_PAYMENT_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#D1738B] bg-[#FFF4F7] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#A1445E] transition-colors hover:bg-[#FCE6ED]"
                        >
                          <span>Transferencia a LAFISE</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        </a>
                        <p className="mt-2 text-[11px] text-[#8E6A76]">
                          También puedes optar por pagar en efectivo si no deseas usar transferencia.
                        </p>
                      </div>
                    ) : (
                      <div className="mt-4 rounded-2xl border border-[#EED3DC] bg-white p-4 text-sm">
                        <div className="flex items-start gap-2.5">
                          <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-[#B85A74]" />
                          <div>
                            <p className="font-semibold text-[#4A2B36]">
                              Pago en efectivo en salón
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-[#76535F]">
                              Si no utilizas transferencia bancaria, puedes entregar tu anticipo
                              en efectivo directamente en el salón o coordinar la entrega al{' '}
                              <span className="font-semibold text-[#4A2B36] tabular-nums">
                                {WHATSAPP_DISPLAY}
                              </span>
                              .
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-6">
                    {formError && (
                      <p
                        role="alert"
                        className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
                      >
                        {formError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full rounded-xl bg-[#D1738B] px-5 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_-10px_rgba(209,115,139,0.65)] transition-all hover:bg-[#BD5C75] disabled:opacity-60"
                    >
                      {submitting ? 'Guardando inscripción...' : 'Enviar inscripción'}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
