export const LOGO_SRC = '/assets/aistudio/IMG-20261216-WA0547_78db3e77.jpg';

export const INSTRUCTOR_PORTRAITS = {
  primary: '/assets/aistudio/IMG-20261217-WA0491_b7b50603.jpg',
  studio: '/assets/aistudio/IMG-20261217-WA0488_ad2035e4.jpg',
};

export const ADMIN_PIN = '251109';
export const ADMIN_UNLOCK_STORAGE_KEY = 'arlenis_glow_admin_unlocked_v1';

export const LAFISE_PAYMENT_URL =
  'https://digital.lafise.com/?BANK=BLNI&ACCOUNT_NUMBER=141055286';
export const LAFISE_ACCOUNT_NUMBER = '141055286';
export const LAFISE_ACCOUNT_HOLDER = 'Luz Arlenis Álvarez Arvizu';
export const LAFISE_BANK_NAME = 'Banco LAFISE (Cuenta en Córdobas)';

export const WHATSAPP_DISPLAY = '5787-2371';
export const WHATSAPP_RAW_NI = '57872371';
export const WHATSAPP_FULL_NI = '50557872371';

export const SOCIAL_LINKS = {
  facebook: 'https://www.facebook.com/share/1Bg9EqL5cQ/?mibextid=wwXIfr',
  tiktok: 'https://www.tiktok.com/@arlenis_glow6?_r=1&_t=ZS-9CJxb96ZlYX',
  instagram: 'https://www.instagram.com/arlenis_glow?cnvx=djlnNzMxdmpiaDA1&utm_source=qr',
  whatsapp: `https://wa.me/${WHATSAPP_FULL_NI}`,
};

export const STUDIO_LOCATION = {
  placeName: 'Toque Elegante Jireh',
  reference: 'Contiguo a la rotonda salida a Siuna, Waslala',
  mapsUrl: 'https://maps.app.goo.gl/ZX1nVW82pQjU2pam9?g_st=ac',
  coordinates: {
    lat: 13.3358063,
    lng: -85.3684358,
  },
};

export interface GalleryPhoto {
  src: string;
  alt: string;
  caption: string;
}

// 19 unique salon work photographs (excluding the Arlenis Glow logo and duplicate file)
export const GALLERY_IMAGES: GalleryPhoto[] = [
  {
    src: '/assets/aistudio/IMG-20261217-WA0478_e68fb6b0.jpg',
    alt: 'Maquillaje social luminoso realizado en Arlenis Glow',
    caption: 'Piel luminosa y labios satinados',
  },
  {
    src: '/assets/aistudio/IMG-20261217-WA0480_4535e702.jpg',
    alt: 'Maquillaje editorial con brillo sutil en Arlenis Glow',
    caption: 'Acabado editorial suave y radiante',
  },
  {
    src: '/assets/aistudio/IMG-20261217-WA0476_c972096d.jpg',
    alt: 'Look social glam en tonos cálidos por Arlenis Glow',
    caption: 'Difuminado cálido y pestañas definidas',
  },
  {
    src: '/assets/aistudio/IMG-20261217-WA0467_8edcfe21.jpg',
    alt: 'Maquillaje romántico en tonos rosados y tierra',
    caption: 'Tonos rosados y piel de porcelana',
  },
  {
    src: '/assets/aistudio/IMG-20261217-WA0466_d4a0e409.jpg',
    alt: 'Maquillaje artístico y delineado gráfico creativo',
    caption: 'Delineado creativo con detalle floral',
  },
  {
    src: '/assets/aistudio/IMG-20261217-WA0481_edee919f.jpg',
    alt: 'Maquillaje de ojos suaves y piel fresca',
    caption: 'Cejas orgánicas y mirada luminosa',
  },
  {
    src: '/assets/aistudio/IMG-20261217-WA0475_d044823d.jpg',
    alt: 'Maquillaje de gala con ondas y acabado glow',
    caption: 'Look de gala con iluminación natural',
  },
  {
    src: '/assets/aistudio/IMG-20261217-WA0482_3faf9d78.jpg',
    alt: 'Novia o quinceañera con maquillaje delicado en Arlenis Glow',
    caption: 'Preparación nupcial y eventos especiales',
  },
  {
    src: '/assets/aistudio/IMG-20261217-WA0471_fe91a03c.jpg',
    alt: 'Maquillaje de noche con destellos dorados y rosados',
    caption: 'Destellos suaves para eventos de noche',
  },
  {
    src: '/assets/aistudio/IMG-20261217-WA0474_5e283932.jpg',
    alt: 'Maquillaje en tonos pastel con detalles de pedrería',
    caption: 'Fantasía y pedrería sutil',
  },
  {
    src: '/assets/aistudio/IMG-20261217-WA0473_85c56c4a.jpg',
    alt: 'Maquillaje con destellos dorados y piel satinada',
    caption: 'Sombras satinadas con luz dorada',
  },
  {
    src: '/assets/aistudio/IMG-20261217-WA0470_e44d1a40.jpg',
    alt: 'Maquillaje elegante en tonos vino y delineado limpio',
    caption: 'Delineado limpio y labios en tono vino',
  },
  {
    src: '/assets/aistudio/IMG-20261217-WA0472_a3e5c351.jpg',
    alt: 'Maquillaje con delineado cat eye y acabado mate aterciopelado',
    caption: 'Cat eye preciso y piel aterciopelada',
  },
  {
    src: '/assets/aistudio/IMG-20261217-WA0479_d2310c1c.jpg',
    alt: 'Maquillaje especial para piel madura con destellos delicados',
    caption: 'Técnica especializada para piel madura',
  },
  {
    src: '/assets/aistudio/IMG-20261217-WA0465_934c9423.jpg',
    alt: 'Maquillaje dorado de alto impacto en Arlenis Glow',
    caption: 'Iluminación dorada y técnica de difuminado',
  },
  {
    src: '/assets/aistudio/IMG-20261217-WA0469_4083d0a1.jpg',
    alt: 'Párpado iluminado con glitter fino en Arlenis Glow',
    caption: 'Glitter fino y cejas definidas',
  },
  {
    src: '/assets/aistudio/IMG-20261217-WA0468_d407020c.jpg',
    alt: 'Maquillaje glam con pedrería en rostro y clavícula',
    caption: 'Detalle artístico con perlas y cristales',
  },
  {
    src: '/assets/aistudio/IMG-20261217-WA0477_e8e15025.jpg',
    alt: 'Maquillaje social con tonos terracota y brillo sutil',
    caption: 'Tonos terracota de alta duración',
  },
  {
    src: '/assets/aistudio/IMG-20261217-WA0464_27ce91c3.jpg',
    alt: 'Clase práctica guiada en estudio Arlenis Glow',
    caption: 'Práctica guiada paso a paso en clase',
  },
];
