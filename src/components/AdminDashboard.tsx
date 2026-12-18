import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  ArrowLeft,
  Award,
  Check,
  Download,
  ExternalLink,
  History,
  MessageCircle,
  Pencil,
  Phone,
  QrCode,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { LAFISE_ACCOUNT_HOLDER, LOGO_SRC } from '../data/gallery';
import {
  buildCertificateFilename,
  formatDiplomaDateDisplay,
  renderCertificateDataUrl,
} from '../lib/certificateGenerator';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  CourseSettings,
  GraduateCertificate,
  PaymentStatus,
  StudentRegistration,
} from '../types/course';
import { EditCertificateModal, EditStudentModal } from './AdminEditModals';
import { AdminHistoryTab } from './AdminHistoryTab';
import { CertificateBuilderTab } from './CertificateBuilderTab';
import { cleanNicaraguaPhone } from './RegistrationForm';

interface AdminDashboardProps {
  settings: CourseSettings;
  onBack: () => void;
  onOpenCertificatePreview: (certCode: string) => void;
}

type AdminTab =
  | 'estudiantes'
  | 'crear_certificado'
  | 'certificados'
  | 'historia'
  | 'configuracion';

function getVerificationUrl(certCode: string): string {
  return `${window.location.origin}/?cert=${encodeURIComponent(certCode)}`;
}

function formatCreatedAt(createdAt: StudentRegistration['createdAt']): string {
  if (!createdAt) return 'Reciente';
  if (createdAt instanceof Date) {
    return createdAt.toLocaleDateString('es-NI', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }
  if (typeof createdAt === 'object' && 'seconds' in createdAt) {
    return new Date(createdAt.seconds * 1000).toLocaleDateString('es-NI', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return 'Reciente';
}

function getFirstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || '';
}

function normalizeNameForCheck(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

type DeleteTarget =
  | { type: 'registration'; id: string; fullName: string }
  | { type: 'certificate'; id: string; fullName: string; code: string };

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  settings,
  onBack,
  onOpenCertificatePreview,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('estudiantes');
  const [preselectedStudentForCert, setPreselectedStudentForCert] = useState<
    string | null
  >(null);

  // Registrations live state
  const [registrations, setRegistrations] = useState<StudentRegistration[]>([]);
  const [loadingRegs, setLoadingRegs] = useState(true);
  const [regSearch, setRegSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todos' | PaymentStatus>('todos');

  // Safe deletion & editing state (students and QR certificates)
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState('');
  const [deletingRecord, setDeletingRecord] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [editingStudent, setEditingStudent] = useState<StudentRegistration | null>(null);
  const [editingCertificate, setEditingCertificate] =
    useState<GraduateCertificate | null>(null);

  // Certificates live state (permanent archive)
  const [certificates, setCertificates] = useState<GraduateCertificate[]>([]);
  const [loadingCerts, setLoadingCerts] = useState(true);
  const [certSearch, setCertSearch] = useState('');

  // Certificate generator form
  const [certStudentName, setCertStudentName] = useState('');
  const [certCourseName, setCertCourseName] = useState(settings.courseName);
  const [certModality, setCertModality] = useState('Curso Básico de Maquillaje');
  const [certIssuedDate, setCertIssuedDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [certInstructor, setCertInstructor] = useState(LAFISE_ACCOUNT_HOLDER);
  const [certHours, setCertHours] = useState('2 días · Teórico y Práctico');
  const [certNotes, setCertNotes] = useState('');
  const [creatingCert, setCreatingCert] = useState(false);
  const [certFeedback, setCertFeedback] = useState<string | null>(null);
  const [activeQrPreview, setActiveQrPreview] = useState<{
    cert: GraduateCertificate;
    dataUrl: string;
  } | null>(null);

  // Course settings form
  const [editCourseName, setEditCourseName] = useState(settings.courseName);
  const [editDatesText, setEditDatesText] = useState(settings.datesText);
  const [editSinKitPrice, setEditSinKitPrice] = useState(String(settings.sinKitPrice));
  const [editConMaterialPrice, setEditConMaterialPrice] = useState(
    String(settings.conMaterialPrice)
  );
  const [editDepositPercent, setEditDepositPercent] = useState(
    String(settings.depositPercent)
  );
  const [editInscriptionsOpen, setEditInscriptionsOpen] = useState(
    settings.inscriptionsOpen
  );
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState(false);

  // Sync settings form when Firestore settings update
  useEffect(() => {
    setEditCourseName(settings.courseName);
    setEditDatesText(settings.datesText);
    setEditSinKitPrice(String(settings.sinKitPrice));
    setEditConMaterialPrice(String(settings.conMaterialPrice));
    setEditDepositPercent(String(settings.depositPercent));
    setEditInscriptionsOpen(settings.inscriptionsOpen);
    setCertCourseName(settings.courseName);
  }, [settings]);

  // Real-time listener for student registrations
  useEffect(() => {
    const path = 'registrations';
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: StudentRegistration[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<StudentRegistration, 'id'>),
        }));
        setRegistrations(list);
        setLoadingRegs(false);
      },
      (err) => {
        setLoadingRegs(false);
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );
    return unsubscribe;
  }, []);

  // Real-time listener for permanent graduate certificates
  useEffect(() => {
    const path = 'certificates';
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(250));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: GraduateCertificate[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<GraduateCertificate, 'id'>),
        }));
        setCertificates(list);
        setLoadingCerts(false);
      },
      (err) => {
        setLoadingCerts(false);
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );
    return unsubscribe;
  }, []);

  // Keep activeQrPreview synced if the selected certificate is edited
  useEffect(() => {
    if (!activeQrPreview) return;
    const latest = certificates.find((c) => c.id === activeQrPreview.cert.id);
    if (latest && latest !== activeQrPreview.cert) {
      setActiveQrPreview((prev) => (prev ? { ...prev, cert: latest } : null));
    }
  }, [certificates, activeQrPreview]);

  const filteredRegistrations = useMemo(() => {
    const term = regSearch.trim().toLowerCase();
    return registrations.filter((reg) => {
      const matchesStatus =
        statusFilter === 'todos' || reg.paymentStatus === statusFilter;
      const matchesSearch =
        !term ||
        reg.fullName.toLowerCase().includes(term) ||
        reg.phone.toLowerCase().includes(term) ||
        reg.email.toLowerCase().includes(term);
      return matchesStatus && matchesSearch;
    });
  }, [registrations, regSearch, statusFilter]);

  const filteredCertificates = useMemo(() => {
    const term = certSearch.trim().toLowerCase();
    return certificates.filter(
      (c) =>
        !term ||
        c.studentName.toLowerCase().includes(term) ||
        c.certificateCode.toLowerCase().includes(term)
    );
  }, [certificates, certSearch]);

  const stats = useMemo(() => {
    const total = registrations.length;
    const pending = registrations.filter((r) => r.paymentStatus === 'pendiente').length;
    const paid = registrations.filter((r) => r.paymentStatus !== 'pendiente').length;
    return { total, pending, paid };
  }, [registrations]);

  const nextAvailableFolio = useMemo(() => {
    const year = new Date().getFullYear();
    const prefix = `AGM-${year}-`;
    const existingSet = new Set(certificates.map((c) => c.certificateCode));
    let maxNum = 0;
    for (const c of certificates) {
      if (c.certificateCode.startsWith(prefix)) {
        const tail = c.certificateCode.slice(prefix.length);
        if (/^\d+$/.test(tail)) {
          maxNum = Math.max(maxNum, parseInt(tail, 10));
        }
      }
    }
    let candidate = `${prefix}${String(maxNum + 1).padStart(4, '0')}`;
    let safety = maxNum + 2;
    while (existingSet.has(candidate)) {
      candidate = `${prefix}${String(safety).padStart(4, '0')}`;
      safety += 1;
    }
    return candidate;
  }, [certificates]);

  const handleUpdatePaymentStatus = async (
    regId: string,
    newStatus: PaymentStatus
  ) => {
    const path = `registrations/${regId}`;
    try {
      await updateDoc(doc(db, 'registrations', regId), {
        paymentStatus: newStatus,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleConfirmDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deleteTarget) return;

    const expectedFirstName = getFirstName(deleteTarget.fullName);
    if (
      normalizeNameForCheck(deleteConfirmInput) !==
      normalizeNameForCheck(expectedFirstName)
    ) {
      setDeleteError(`Escribe "${expectedFirstName}" para confirmar la eliminación.`);
      return;
    }

    setDeletingRecord(true);
    setDeleteError(null);
    const collectionName =
      deleteTarget.type === 'registration' ? 'registrations' : 'certificates';
    const path = `${collectionName}/${deleteTarget.id}`;

    try {
      await deleteDoc(doc(db, collectionName, deleteTarget.id));
      if (
        deleteTarget.type === 'certificate' &&
        activeQrPreview?.cert.id === deleteTarget.id
      ) {
        setActiveQrPreview(null);
      }
      setDeleteTarget(null);
      setDeleteConfirmInput('');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, path);
      } catch {
        setDeleteError('No se pudo eliminar el registro. Intenta nuevamente.');
      }
    } finally {
      setDeletingRecord(false);
    }
  };

  const generateQrDataUrl = async (certCode: string): Promise<string> => {
    const url = getVerificationUrl(certCode);
    return QRCode.toDataURL(url, {
      width: 900,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#3B1D27',
        light: '#FFFFFF',
      },
    });
  };

  const handleDownloadQrImage = async (cert: GraduateCertificate) => {
    const dataUrl = await generateQrDataUrl(cert.certificateCode);
    const link = document.createElement('a');
    const safeName = cert.studentName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-|-$/g, '');
    link.href = dataUrl;
    link.download = `QR-ArlenisGlow-${safeName || 'graduada'}-${cert.certificateCode}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadDiplomaFromArchive = async (cert: GraduateCertificate) => {
    const cleanCourse =
      cert.courseName.replace(/\s*[—–-]\s*Arlenis Glow\s*$/i, '').trim() ||
      'Curso Básico de Maquillaje';
    const dateDisplay =
      cert.issuedDate && /^\d{4}-\d{2}-\d{2}$/.test(cert.issuedDate)
        ? formatDiplomaDateDisplay(cert.issuedDate)
        : '____ / ____ / ____';
    const dataUrl = await renderCertificateDataUrl({
      folio: cert.certificateCode,
      studentName: cert.studentName,
      courseName: cleanCourse,
      issuedDateText: dateDisplay,
      verificationUrl: getVerificationUrl(cert.certificateCode),
    });
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = buildCertificateFilename(cert.studentName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSelectQrPreview = async (cert: GraduateCertificate) => {
    const dataUrl = await generateQrDataUrl(cert.certificateCode);
    setActiveQrPreview({ cert, dataUrl });
  };

  const handleCreateCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCertFeedback(null);

    const trimmedName = certStudentName.trim();
    if (trimmedName.length < 2) {
      setCertFeedback('Ingresa el nombre completo del estudiante.');
      return;
    }

    setCreatingCert(true);
    const code = nextAvailableFolio;
    const path = `certificates/${code}`;

    const newCertPayload = {
      certificateCode: code,
      studentName: trimmedName.slice(0, 120),
      courseName: certCourseName.trim().slice(0, 120) || settings.courseName,
      modalityLabel: certModality.trim().slice(0, 80) || 'Curso Básico de Maquillaje',
      issuedDate: certIssuedDate.trim().slice(0, 40) || new Date().toISOString().slice(0, 10),
      instructorName: certInstructor.trim().slice(0, 100) || LAFISE_ACCOUNT_HOLDER,
      hoursCompleted: certHours.trim().slice(0, 40) || '2 días · Teórico y Práctico',
      notes: certNotes.trim().slice(0, 300),
      createdAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'certificates', code), newCertPayload);
      const dataUrl = await generateQrDataUrl(code);
      setActiveQrPreview({
        cert: {
          id: code,
          ...newCertPayload,
          createdAt: new Date(),
        },
        dataUrl,
      });
      setCertStudentName('');
      setCertNotes('');
      setCertFeedback(`Folio ${code} acreditado como auténtico y guardado permanentemente.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    } finally {
      setCreatingCert(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsSavedMsg(false);

    const sinKit = Math.max(0, Number(editSinKitPrice) || 0);
    const conMaterial = Math.max(0, Number(editConMaterialPrice) || 0);
    const depositPct = Math.min(100, Math.max(1, Number(editDepositPercent) || 10));

    const path = 'settings/course';
    try {
      await setDoc(doc(db, 'settings', 'course'), {
        courseName: editCourseName.trim().slice(0, 120) || settings.courseName,
        datesText: editDatesText.trim().slice(0, 120) || settings.datesText,
        sinKitPrice: sinKit,
        conMaterialPrice: conMaterial,
        depositPercent: depositPct,
        inscriptionsOpen: editInscriptionsOpen,
        updatedAt: serverTimestamp(),
      });
      setSettingsSavedMsg(true);
      window.setTimeout(() => setSettingsSavedMsg(false), 3000);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    } finally {
      setSavingSettings(false);
    }
  };

  const handleQuickCreateCertFromStudent = (reg: StudentRegistration) => {
    setPreselectedStudentForCert(reg.id);
    setActiveTab('crear_certificado');
  };

  return (
    <div className="min-h-screen bg-[#FFF9FA] pb-16 overflow-x-hidden">
      {/* Compact Sticky Top Admin Bar */}
      <header className="sticky top-0 z-30 border-b border-[#F2D2DC] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-8 sm:py-3.5">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
            <img
              src={LOGO_SRC}
              alt="Logo Arlenis Glow"
              className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-full border border-[#ECC6D1] object-cover"
            />
            <div className="min-w-0">
              <h1 className="truncate font-display text-base sm:text-lg font-semibold text-[#4A2B36]">
                <span className="sm:hidden">Panel Admin · Arlenis Glow</span>
                <span className="hidden sm:inline">Panel Administrativo · Arlenis Glow</span>
              </h1>
              <p className="hidden sm:block text-xs text-[#8C6874]">
                Gestión en tiempo real, diplomas e historia
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7C7D2] bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-[#5C3A46] transition-colors hover:bg-[#FFF2F6] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span className="sm:hidden">Volver</span>
            <span className="hidden sm:inline">Volver a la página</span>
          </button>
        </div>
      </header>

      {/* Navigation Tabs — Clean mobile 2-col grid (scrollable on phone), single row on desktop */}
      <div className="border-b border-[#F4DCE3] bg-white/80">
        <div className="mx-auto max-w-6xl px-4 py-2.5 sm:px-8 sm:py-3">
          <div className="grid w-full grid-cols-2 gap-1.5 rounded-2xl bg-[#FDF0F4] p-1.5 sm:inline-flex sm:w-auto sm:flex-wrap sm:gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('estudiantes')}
              className={`inline-flex min-w-0 items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 sm:px-3.5 text-xs sm:text-sm font-semibold transition-all ${
                activeTab === 'estudiantes'
                  ? 'bg-white text-[#4A2B36] shadow-sm'
                  : 'text-[#76535F] hover:text-[#4A2B36]'
              }`}
            >
              <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-[#C25C77]" />
              <span className="truncate">Estudiantes ({registrations.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('crear_certificado')}
              className={`inline-flex min-w-0 items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 sm:px-3.5 text-xs sm:text-sm font-semibold transition-all ${
                activeTab === 'crear_certificado'
                  ? 'bg-white text-[#4A2B36] shadow-sm'
                  : 'text-[#76535F] hover:text-[#4A2B36]'
              }`}
            >
              <Award className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-[#C25C77]" />
              <span className="truncate">Crear Certificado</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('historia')}
              className={`inline-flex min-w-0 items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 sm:px-3.5 text-xs sm:text-sm font-semibold transition-all ${
                activeTab === 'historia'
                  ? 'bg-white text-[#4A2B36] shadow-sm'
                  : 'text-[#76535F] hover:text-[#4A2B36]'
              }`}
            >
              <History className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-[#C25C77]" />
              <span className="truncate">Historia</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('certificados')}
              className={`inline-flex min-w-0 items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 sm:px-3.5 text-xs sm:text-sm font-semibold transition-all ${
                activeTab === 'certificados'
                  ? 'bg-white text-[#4A2B36] shadow-sm'
                  : 'text-[#76535F] hover:text-[#4A2B36]'
              }`}
            >
              <QrCode className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-[#C25C77]" />
              <span className="truncate sm:hidden">Archivo QR ({certificates.length})</span>
              <span className="hidden sm:inline">Certificados QR ({certificates.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('configuracion')}
              className={`col-span-2 sm:col-span-1 inline-flex min-w-0 items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 sm:px-3.5 text-xs sm:text-sm font-semibold transition-all ${
                activeTab === 'configuracion'
                  ? 'bg-white text-[#4A2B36] shadow-sm'
                  : 'text-[#76535F] hover:text-[#4A2B36]'
              }`}
            >
              <Settings className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-[#C25C77]" />
              <span className="truncate sm:hidden">Configuración del Curso</span>
              <span className="hidden sm:inline">Configuración del Curso</span>
            </button>
          </div>
        </div>
      </div>

      <main className="mx-auto mt-4 sm:mt-8 w-full min-w-0 max-w-6xl px-3.5 sm:px-8">
        {/* TAB 1: REAL-TIME REGISTRATIONS */}
        {activeTab === 'estudiantes' && (
          <div className="space-y-4 sm:space-y-6 animate-fade-up">
            {/* Summary Cards — Compact 3-column strip on mobile & desktop */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
              <div className="rounded-2xl border border-[#F2D5DF] bg-white p-3 sm:p-5">
                <p className="text-[11px] sm:text-xs font-medium text-[#8C6874] truncate">
                  <span className="sm:hidden">Inscritas</span>
                  <span className="hidden sm:inline">Total de inscritas</span>
                </p>
                <p className="mt-0.5 sm:mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#4A2B36] tabular-nums">
                  {stats.total}
                </p>
              </div>
              <div className="rounded-2xl border border-[#F2D5DF] bg-white p-3 sm:p-5">
                <p className="text-[11px] sm:text-xs font-medium text-[#8C6874] truncate">
                  <span className="sm:hidden">Pendientes</span>
                  <span className="hidden sm:inline">Pagos por confirmar</span>
                </p>
                <p className="mt-0.5 sm:mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#B85A74] tabular-nums">
                  {stats.pending}
                </p>
              </div>
              <div className="rounded-2xl border border-[#F2D5DF] bg-white p-3 sm:p-5">
                <p className="text-[11px] sm:text-xs font-medium text-[#8C6874] truncate">
                  <span className="sm:hidden">Pagadas</span>
                  <span className="hidden sm:inline">Con anticipo / pagadas</span>
                </p>
                <p className="mt-0.5 sm:mt-1 font-display text-2xl sm:text-3xl font-semibold text-emerald-700 tabular-nums">
                  {stats.paid}
                </p>
              </div>
            </div>

            {/* Search & Filters */}
            <div className="flex flex-col gap-3 rounded-2xl border border-[#F2D5DF] bg-white p-3.5 sm:p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E7C87]" />
                <input
                  type="text"
                  value={regSearch}
                  onChange={(e) => setRegSearch(e.target.value)}
                  placeholder="Buscar por nombre o teléfono..."
                  className="w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] py-2.5 pl-10 pr-4 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
                />
              </div>

              <div className="grid grid-cols-4 gap-1.5 sm:flex sm:flex-wrap">
                {[
                  { id: 'todos', label: 'Todas' },
                  { id: 'pendiente', label: 'Pendiente' },
                  { id: 'anticipo_recibido', label: 'Anticipo' },
                  { id: 'pagado_completo', label: 'Pagado' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setStatusFilter(f.id as 'todos' | PaymentStatus)}
                    className={`rounded-xl px-2 py-2 sm:px-3 sm:py-1.5 text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap text-center ${
                      statusFilter === f.id
                        ? 'bg-[#D1738B] text-white'
                        : 'bg-[#FFF3F6] text-[#76535F] hover:bg-[#FCE6ED]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Students List */}
            {loadingRegs ? (
              <div className="rounded-2xl border border-[#F2D5DF] bg-white p-10 text-center text-sm text-[#8C6874]">
                Cargando inscripciones en tiempo real...
              </div>
            ) : filteredRegistrations.length === 0 ? (
              <div className="rounded-2xl border border-[#F2D5DF] bg-white p-10 text-center text-sm text-[#8C6874]">
                Aún no hay inscripciones que coincidan con tu búsqueda.
              </div>
            ) : (
              <div className="grid gap-4">
                {filteredRegistrations.map((reg) => {
                  const niPhone = cleanNicaraguaPhone(reg.phone);
                  const waHref = `https://wa.me/505${niPhone}?text=${encodeURIComponent(
                    `¡Hola ${reg.fullName}! Te saludamos de Arlenis Glow sobre tu inscripción al ${reg.courseName}.`
                  )}`;
                  const telHref = `tel:+505${niPhone}`;

                  return (
                    <article
                      key={reg.id}
                      className="rounded-2xl border border-[#F2D5DF] bg-white p-4 sm:p-6 transition-shadow hover:shadow-md"
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                            <h3 className="font-display text-lg sm:text-xl font-semibold text-[#4A2B36]">
                              {reg.fullName}
                            </h3>
                            <span className="text-xs text-[#8C6874]">
                              · {formatCreatedAt(reg.createdAt)}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-[#63424D]">
                            <span className="font-mono-code font-medium tabular-nums">
                              +505 {niPhone}
                            </span>
                            {reg.email && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="break-all">{reg.email}</span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-[#B85A74]">
                              {reg.modalityLabel} (${reg.totalPrice} · Anticipo ${reg.depositAmount})
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#76535F]">
                            <span>
                              Pago:{' '}
                              <strong className="text-[#4A2B36]">
                                {reg.paymentMethod === 'lafise'
                                  ? 'Transferencia LAFISE'
                                  : 'Efectivo'}
                              </strong>
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              Modelo:{' '}
                              <strong className="text-[#4A2B36]">
                                {reg.bringsModel === 'si'
                                  ? 'Sí llevará'
                                  : reg.bringsModel === 'por_confirmar'
                                  ? 'Por confirmar'
                                  : 'No'}
                              </strong>
                            </span>
                            {reg.notes && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>Nota: “{reg.notes}”</span>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Actions: Clean Mobile Grid (44px touch targets) */}
                        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
                          <select
                            aria-label={`Estado de pago de ${reg.fullName}`}
                            value={reg.paymentStatus}
                            onChange={(e) =>
                              handleUpdatePaymentStatus(
                                reg.id,
                                e.target.value as PaymentStatus
                              )
                            }
                            className="col-span-2 sm:col-span-1 rounded-xl border border-[#EBD0D9] bg-[#FFF8FA] px-3 py-2.5 text-xs font-semibold text-[#4A2B36] outline-none focus:border-[#D1738B]"
                          >
                            <option value="pendiente">Pendiente</option>
                            <option value="anticipo_recibido">Anticipo recibido</option>
                            <option value="pagado_completo">Pagado completo</option>
                          </select>

                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-2.5 py-2.5 sm:px-3.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 whitespace-nowrap"
                          >
                            <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                            WhatsApp
                          </a>

                          <a
                            href={telHref}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E7C7D2] bg-white px-2.5 py-2.5 sm:px-3.5 text-xs font-semibold text-[#4A2B36] transition-colors hover:bg-[#FFF2F6] whitespace-nowrap"
                          >
                            <Phone className="h-3.5 w-3.5 shrink-0 text-[#B85A74]" />
                            Llamar
                          </a>

                          <button
                            type="button"
                            onClick={() => handleQuickCreateCertFromStudent(reg)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E7C7D2] bg-[#FFF5F8] px-2.5 py-2.5 sm:px-3.5 text-xs font-semibold text-[#9E415B] transition-colors hover:bg-[#FCE6ED] whitespace-nowrap"
                          >
                            <Award className="h-3.5 w-3.5 shrink-0" />
                            <span>Certificado</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setEditingStudent(reg)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E7C7D2] bg-white px-2.5 py-2.5 sm:px-3.5 text-xs font-semibold text-[#5C3A46] transition-colors hover:bg-[#FFF2F6] whitespace-nowrap"
                          >
                            <Pencil className="h-3.5 w-3.5 shrink-0 text-[#B85A74]" />
                            <span>Editar</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setDeleteTarget({
                                type: 'registration',
                                id: reg.id,
                                fullName: reg.fullName,
                              });
                              setDeleteConfirmInput('');
                              setDeleteError(null);
                            }}
                            className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 px-2.5 py-2.5 sm:px-3.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 whitespace-nowrap"
                          >
                            <Trash2 className="h-3.5 w-3.5 shrink-0" />
                            Eliminar
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: AUTOMATIC DIPLOMA CERTIFICATE BUILDER */}
        {activeTab === 'crear_certificado' && (
          <CertificateBuilderTab
            registrations={registrations}
            certificates={certificates}
            settings={settings}
            preselectedStudentId={preselectedStudentForCert}
            nextAvailableFolio={nextAvailableFolio}
            onOpenCertificatePreview={onOpenCertificatePreview}
            onEditCertificate={setEditingCertificate}
          />
        )}

        {/* TAB 3: UNIFIED HISTORY */}
        {activeTab === 'historia' && (
          <AdminHistoryTab
            registrations={registrations}
            certificates={certificates}
            onDownloadDiploma={handleDownloadDiplomaFromArchive}
            onOpenCertificatePreview={onOpenCertificatePreview}
            onCreateCertificateForStudent={handleQuickCreateCertFromStudent}
            onEditStudent={setEditingStudent}
            onEditCertificate={setEditingCertificate}
          />
        )}

        {/* TAB 4: PERMANENT GRADUATE CERTIFICATES & QR GENERATOR */}
        {activeTab === 'certificados' && (
          <div className="w-full min-w-0 space-y-6 sm:space-y-8 animate-fade-up">
            <div className="grid w-full min-w-0 gap-6 lg:grid-cols-12">
              {/* Generator Form */}
              <form
                onSubmit={handleCreateCertificate}
                className="w-full min-w-0 space-y-4 overflow-hidden rounded-[1.5rem] sm:rounded-[1.75rem] border border-[#F2D5DF] bg-white p-4 sm:p-7 lg:col-span-7"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FCE6ED] text-[#B85A74]">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#4A2B36]">
                      Generar Certificado QR Único
                    </h2>
                    <p className="text-xs text-[#76535F]">
                      Cada estudiante recibe un código único verificable para su diploma.
                    </p>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="certStudentName"
                    className="block text-sm font-semibold text-[#4A2B36]"
                  >
                    Nombre completo del estudiante graduado *
                  </label>
                  <input
                    id="certStudentName"
                    type="text"
                    required
                    maxLength={120}
                    value={certStudentName}
                    onChange={(e) => setCertStudentName(e.target.value)}
                    placeholder="Ej. Valeria Sofía Martínez"
                    className="mt-1.5 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-4 py-2.5 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="certCourseName"
                      className="block text-sm font-semibold text-[#4A2B36]"
                    >
                      Nombre del curso
                    </label>
                    <input
                      id="certCourseName"
                      type="text"
                      required
                      maxLength={120}
                      value={certCourseName}
                      onChange={(e) => setCertCourseName(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-4 py-2.5 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="certIssuedDate"
                      className="block text-sm font-semibold text-[#4A2B36]"
                    >
                      Fecha de emisión
                    </label>
                    <input
                      id="certIssuedDate"
                      type="date"
                      required
                      value={certIssuedDate}
                      onChange={(e) => setCertIssuedDate(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-4 py-2.5 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="certModality"
                      className="block text-sm font-semibold text-[#4A2B36]"
                    >
                      Modalidad / Categoría
                    </label>
                    <input
                      id="certModality"
                      type="text"
                      required
                      maxLength={80}
                      value={certModality}
                      onChange={(e) => setCertModality(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-4 py-2.5 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="certHours"
                      className="block text-sm font-semibold text-[#4A2B36]"
                    >
                      Duración / Intensidad
                    </label>
                    <input
                      id="certHours"
                      type="text"
                      required
                      maxLength={40}
                      value={certHours}
                      onChange={(e) => setCertHours(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-4 py-2.5 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="certInstructor"
                    className="block text-sm font-semibold text-[#4A2B36]"
                  >
                    Titular / Instructora que acredita
                  </label>
                  <input
                    id="certInstructor"
                    type="text"
                    required
                    maxLength={100}
                    value={certInstructor}
                    onChange={(e) => setCertInstructor(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-4 py-2.5 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="certNotes"
                    className="block text-sm font-semibold text-[#4A2B36]"
                  >
                    Mención o comentario{' '}
                    <span className="font-normal text-[#9E7C87]">(opcional)</span>
                  </label>
                  <input
                    id="certNotes"
                    type="text"
                    maxLength={300}
                    value={certNotes}
                    onChange={(e) => setCertNotes(e.target.value)}
                    placeholder="Ej. Participación destacada en práctica de piel luminosa"
                    className="mt-1.5 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-4 py-2.5 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
                  />
                </div>

                {certFeedback && (
                  <p className="rounded-xl bg-[#FFF3F6] px-4 py-2.5 text-xs font-medium text-[#8C3D53]">
                    {certFeedback}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={creatingCert}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D1738B] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#BD5C75] disabled:opacity-60"
                >
                  <QrCode className="h-4 w-4" />
                  {creatingCert
                    ? 'Generando código QR único...'
                    : 'Crear certificado y generar QR'}
                </button>
              </form>

              {/* QR Preview & Download Card */}
              <div className="flex w-full min-w-0 flex-col items-center justify-center overflow-hidden rounded-[1.5rem] sm:rounded-[1.75rem] border border-[#F2D5DF] bg-white p-5 sm:p-6 text-center lg:col-span-5">
                {activeQrPreview ? (
                  <div className="w-full space-y-4 animate-soft-scale">
                    <p className="text-xs font-medium text-[#B85A74]">
                      Código QR listo para diploma
                    </p>
                    <h3 className="font-display text-2xl font-semibold text-[#4A2B36]">
                      {activeQrPreview.cert.studentName}
                    </h3>
                    <p className="font-mono-code text-xs font-semibold text-[#76535F]">
                      Folio: {activeQrPreview.cert.certificateCode}
                    </p>

                    <div className="mx-auto w-56 overflow-hidden rounded-2xl border border-[#F2D5DF] bg-white p-3 shadow-sm">
                      <img
                        src={activeQrPreview.dataUrl}
                        alt={`QR de ${activeQrPreview.cert.studentName}`}
                        className="h-full w-full"
                      />
                    </div>

                    <div className="flex flex-col gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => handleDownloadQrImage(activeQrPreview.cert)}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D1738B] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#BD5C75]"
                      >
                        <Download className="h-4 w-4" />
                        Descargar QR como imagen (PNG)
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenCertificatePreview(activeQrPreview.cert.certificateCode)
                        }
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#E7C7D2] bg-white px-4 py-2.5 text-xs font-semibold text-[#5C3A46] transition-colors hover:bg-[#FFF2F6]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Ver página pública del certificado
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="max-w-xs space-y-2 py-8">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FFF2F6] text-[#C25C77]">
                      <QrCode className="h-6 w-6" />
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[#4A2B36]">
                      Vista previa del QR
                    </h3>
                    <p className="text-xs leading-relaxed text-[#76535F]">
                      Crea un nuevo certificado o selecciona uno del archivo permanente para
                      descargar su código QR en alta resolución.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Graduate Certificates Archive */}
            <div className="rounded-[1.75rem] border border-[#F2D5DF] bg-white p-4 sm:p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#4A2B36]">
                    Registro de Graduadas y QR
                  </h3>
                  <p className="text-xs text-[#76535F]">
                    Consulta, descarga o elimina códigos QR emitidos con confirmación de
                    seguridad.
                  </p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E7C87]" />
                  <input
                    type="text"
                    value={certSearch}
                    onChange={(e) => setCertSearch(e.target.value)}
                    placeholder="Buscar estudiante o folio..."
                    className="w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] py-2.5 pl-9 pr-3 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
                  />
                </div>
              </div>

              {loadingCerts ? (
                <p className="py-8 text-center text-sm text-[#8C6874]">
                  Cargando certificados emitidos...
                </p>
              ) : filteredCertificates.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#8C6874]">
                  Aún no has emitido certificados QR.
                </p>
              ) : (
                <div className="mt-5 divide-y divide-[#F6E3E9]">
                  {filteredCertificates.map((cert) => (
                    <div
                      key={cert.id}
                      className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="font-display text-lg font-semibold text-[#4A2B36]">
                          {cert.studentName}
                        </p>
                        <p className="mt-0.5 text-xs text-[#76535F]">
                          <span className="font-mono-code font-semibold text-[#B85A74]">
                            {cert.certificateCode}
                          </span>{' '}
                          · {cert.courseName} · Emitido: {cert.issuedDate}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
                        <button
                          type="button"
                          onClick={() => handleDownloadDiplomaFromArchive(cert)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#D1738B] px-2.5 py-2.5 sm:px-3 sm:py-1.5 text-xs font-semibold text-white hover:bg-[#BD5C75] whitespace-nowrap"
                        >
                          <Award className="h-3.5 w-3.5 shrink-0" />
                          <span>Diploma</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectQrPreview(cert)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E7C7D2] bg-white px-2.5 py-2.5 sm:px-3 sm:py-1.5 text-xs font-semibold text-[#5C3A46] hover:bg-[#FFF2F6] whitespace-nowrap"
                        >
                          <QrCode className="h-3.5 w-3.5 shrink-0 text-[#B85A74]" />
                          Ver QR
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadQrImage(cert)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E7C7D2] bg-white px-2.5 py-2.5 sm:px-3 sm:py-1.5 text-xs font-semibold text-[#5C3A46] hover:bg-[#FFF2F6] whitespace-nowrap"
                        >
                          <Download className="h-3.5 w-3.5 shrink-0 text-[#B85A74]" />
                          <span className="sm:hidden">QR PNG</span>
                          <span className="hidden sm:inline">Descargar QR</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenCertificatePreview(cert.certificateCode)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E7C7D2] bg-[#FFF8FA] px-2.5 py-2.5 sm:px-3 sm:py-1.5 text-xs font-semibold text-[#76535F] hover:text-[#4A2B36] whitespace-nowrap"
                        >
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                          Validar
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCertificate(cert)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E7C7D2] bg-white px-2.5 py-2.5 sm:px-3 sm:py-1.5 text-xs font-semibold text-[#5C3A46] hover:bg-[#FFF2F6] whitespace-nowrap"
                        >
                          <Pencil className="h-3.5 w-3.5 shrink-0 text-[#B85A74]" />
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteTarget({
                              type: 'certificate',
                              id: cert.id,
                              fullName: cert.studentName,
                              code: cert.certificateCode,
                            });
                            setDeleteConfirmInput('');
                            setDeleteError(null);
                          }}
                          className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 px-2.5 py-2.5 sm:px-3 sm:py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 whitespace-nowrap"
                        >
                          <Trash2 className="h-3.5 w-3.5 shrink-0" />
                          Eliminar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: COURSE CONFIGURATION */}
        {activeTab === 'configuracion' && (
          <form
            onSubmit={handleSaveSettings}
            className="mx-auto max-w-2xl space-y-5 rounded-[1.75rem] border border-[#F2D5DF] bg-white p-4 sm:p-8 animate-fade-up"
          >
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#4A2B36]">
                Configuración del Curso y Precios
              </h2>
              <p className="mt-1 text-xs text-[#76535F]">
                Los cambios que guardes aquí se reflejarán inmediatamente en la página
                pública de inscripciones.
              </p>
            </div>

            <div>
              <label
                htmlFor="editCourseName"
                className="block text-sm font-semibold text-[#4A2B36]"
              >
                Nombre del curso
              </label>
              <input
                id="editCourseName"
                type="text"
                required
                minLength={3}
                maxLength={120}
                value={editCourseName}
                onChange={(e) => setEditCourseName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-4 py-3 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
              />
            </div>

            <div>
              <label
                htmlFor="editDatesText"
                className="block text-sm font-semibold text-[#4A2B36]"
              >
                Fechas y descripción de duración
              </label>
              <input
                id="editDatesText"
                type="text"
                required
                minLength={3}
                maxLength={120}
                value={editDatesText}
                onChange={(e) => setEditDatesText(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-4 py-3 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
              <div>
                <label
                  htmlFor="editSinKitPrice"
                  className="block text-xs sm:text-sm font-semibold text-[#4A2B36]"
                >
                  Precio Sin Kit ($)
                </label>
                <input
                  id="editSinKitPrice"
                  type="number"
                  min={0}
                  max={10000}
                  required
                  value={editSinKitPrice}
                  onChange={(e) => setEditSinKitPrice(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B] tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="editConMaterialPrice"
                  className="block text-xs sm:text-sm font-semibold text-[#4A2B36]"
                >
                  Con Material ($)
                </label>
                <input
                  id="editConMaterialPrice"
                  type="number"
                  min={0}
                  max={10000}
                  required
                  value={editConMaterialPrice}
                  onChange={(e) => setEditConMaterialPrice(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B] tabular-nums"
                />
              </div>

              <div className="col-span-2 sm:col-span-1">
                <label
                  htmlFor="editDepositPercent"
                  className="block text-xs sm:text-sm font-semibold text-[#4A2B36]"
                >
                  Anticipo (%)
                </label>
                <input
                  id="editDepositPercent"
                  type="number"
                  min={1}
                  max={100}
                  required
                  value={editDepositPercent}
                  onChange={(e) => setEditDepositPercent(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm text-[#4A2B36] outline-none focus:border-[#D1738B] tabular-nums"
                />
              </div>
            </div>

            {/* Inscriptions Open/Closed Toggle */}
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#F0D3DC] bg-[#FFF7F9] p-4">
              <div>
                <p className="text-sm font-semibold text-[#4A2B36]">
                  Estado de las inscripciones
                </p>
                <p className="text-xs text-[#76535F]">
                  {editInscriptionsOpen
                    ? 'Actualmente abiertas: nuevas estudiantes pueden inscribirse.'
                    : 'Actualmente cerradas: el formulario público muestra aviso de cierre.'}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={editInscriptionsOpen}
                onClick={() => setEditInscriptionsOpen((prev) => !prev)}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                  editInscriptionsOpen ? 'bg-[#D1738B]' : 'bg-[#D8C5CC]'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                    editInscriptionsOpen ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#D1738B] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#BD5C75] disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {savingSettings ? 'Guardando cambios...' : 'Guardar configuración'}
              </button>

              {settingsSavedMsg && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <Check className="h-4 w-4" />
                  Cambios publicados en vivo
                </span>
              )}
            </div>
          </form>
        )}
      </main>

      {/* Confirmation modal for safe deletion (students & QR certificates) */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B1D27]/45 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-record-title"
        >
          <div className="relative w-full max-w-sm rounded-[1.75rem] border border-[#F2D2DC] bg-white p-6 shadow-2xl animate-soft-scale">
            <button
              type="button"
              onClick={() => {
                setDeleteTarget(null);
                setDeleteConfirmInput('');
                setDeleteError(null);
              }}
              aria-label="Cerrar"
              className="absolute right-4 top-4 rounded-full p-2 text-[#9E7C87] transition-colors hover:bg-[#FFF2F6] hover:text-[#4A2B36]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <Trash2 className="h-5 w-5" />
            </div>

            <h2
              id="delete-record-title"
              className="mt-4 text-center font-display text-xl font-semibold text-[#4A2B36]"
            >
              {deleteTarget.type === 'certificate'
                ? 'Eliminar código QR'
                : 'Eliminar inscripción'}
            </h2>
            <p className="mt-1.5 text-center text-xs leading-relaxed text-[#76535F]">
              {deleteTarget.type === 'certificate' ? (
                <>
                  Vas a eliminar el certificado{' '}
                  <span className="font-mono-code font-semibold text-[#4A2B36]">
                    {deleteTarget.code}
                  </span>{' '}
                  de <strong className="text-[#4A2B36]">{deleteTarget.fullName}</strong>.
                </>
              ) : (
                <>
                  Vas a eliminar el registro de{' '}
                  <strong className="text-[#4A2B36]">{deleteTarget.fullName}</strong>.
                </>
              )}{' '}
              Para evitar eliminaciones accidentales, escribe su primer nombre:{' '}
              <strong className="text-rose-700">
                {getFirstName(deleteTarget.fullName)}
              </strong>
            </p>

            <form onSubmit={handleConfirmDelete} className="mt-5 space-y-4">
              <div>
                <input
                  type="text"
                  autoFocus
                  value={deleteConfirmInput}
                  onChange={(e) => {
                    setDeleteConfirmInput(e.target.value);
                    if (deleteError) setDeleteError(null);
                  }}
                  placeholder={`Escribe "${getFirstName(deleteTarget.fullName)}"`}
                  className="w-full rounded-xl border border-[#EBD0D9] bg-[#FFFDFE] px-4 py-2.5 text-center text-sm text-[#4A2B36] outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-200"
                />
                {deleteError && (
                  <p className="mt-2 text-center text-xs font-medium text-rose-700">
                    {deleteError}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setDeleteTarget(null);
                    setDeleteConfirmInput('');
                    setDeleteError(null);
                  }}
                  className="rounded-xl border border-[#E7C7D2] bg-white px-4 py-2.5 text-xs font-semibold text-[#5C3A46] hover:bg-[#FFF2F6]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={
                    deletingRecord ||
                    normalizeNameForCheck(deleteConfirmInput) !==
                      normalizeNameForCheck(getFirstName(deleteTarget.fullName))
                  }
                  className="rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-45"
                >
                  {deletingRecord ? 'Eliminando...' : 'Confirmar eliminación'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Edit Student Modal */}
      {editingStudent && (
        <EditStudentModal
          student={editingStudent}
          certificates={certificates}
          onClose={() => setEditingStudent(null)}
        />
      )}

      {/* Edit Certificate Modal */}
      {editingCertificate && (
        <EditCertificateModal
          certificate={editingCertificate}
          allCertificates={certificates}
          registrations={registrations}
          onClose={() => setEditingCertificate(null)}
          onSaved={async (newFolio) => {
            if (activeQrPreview?.cert.id === editingCertificate.id) {
              const newDataUrl = await generateQrDataUrl(newFolio);
              setActiveQrPreview((prev) =>
                prev
                  ? {
                      cert: {
                        ...prev.cert,
                        id: newFolio,
                        certificateCode: newFolio,
                      },
                      dataUrl: newDataUrl,
                    }
                  : null
              );
            }
          }}
        />
      )}
    </div>
  );
};
