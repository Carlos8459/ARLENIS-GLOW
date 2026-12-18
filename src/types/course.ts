export type CourseModality = 'sin_kit' | 'con_material';
export type PaymentMethod = 'lafise' | 'efectivo';
export type BringsModelOption = 'no' | 'si' | 'por_confirmar';
export type PaymentStatus = 'pendiente' | 'anticipo_recibido' | 'pagado_completo';

export interface CourseSettings {
  courseName: string;
  datesText: string;
  sinKitPrice: number;
  conMaterialPrice: number;
  depositPercent: number;
  inscriptionsOpen: boolean;
  updatedAt?: unknown;
}

export const DEFAULT_COURSE_SETTINGS: CourseSettings = {
  courseName: 'Curso Básico de Maquillaje — Arlenis Glow',
  datesText: 'Dos días de aprendizaje teórico y práctico (27 y 28 de diciembre)',
  sinKitPrice: 120,
  conMaterialPrice: 150,
  depositPercent: 10,
  inscriptionsOpen: true,
};

export interface StudentRegistration {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  modality: CourseModality;
  modalityLabel: string;
  courseName: string;
  totalPrice: number;
  depositAmount: number;
  paymentMethod: PaymentMethod;
  bringsModel: BringsModelOption;
  notes: string;
  paymentStatus: PaymentStatus;
  createdAt?: { seconds: number; nanoseconds: number } | Date | null;
}

export interface GraduateCertificate {
  id: string;
  certificateCode: string;
  studentName: string;
  courseName: string;
  modalityLabel: string;
  issuedDate: string;
  instructorName: string;
  hoursCompleted: string;
  notes: string;
  createdAt?: { seconds: number; nanoseconds: number } | Date | null;
}
