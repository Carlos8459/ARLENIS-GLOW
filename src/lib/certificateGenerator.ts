import QRCode from 'qrcode';

export interface CertificateRenderParams {
  folio: string;
  studentName: string;
  courseName: string;
  issuedDateText: string; // e.g. "17 / 12 / 2026" or "____ / ____ / ____"
  verificationUrl: string;
}

const CERT_WIDTH = 2400;
const CERT_HEIGHT = 1650;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

async function ensureDiplomaFontsLoaded(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  try {
    await Promise.allSettled([
      document.fonts.load('600 40px "Cinzel"'),
      document.fonts.load('600 28px "Cinzel"'),
      document.fonts.load('700 100px "Cormorant Garamond"'),
      document.fonts.load('600 48px "Cormorant Garamond"'),
      document.fonts.load('italic 42px "Cormorant Garamond"'),
      document.fonts.load('400 120px "Great Vibes"'),
    ]);
    await document.fonts.ready;
  } catch {
    // Proceed gracefully if font loading rejects
  }
}

function createGoldGradient(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): CanvasGradient {
  const grad = ctx.createLinearGradient(x0, y0, x1, y1);
  grad.addColorStop(0, '#A97E3E');
  grad.addColorStop(0.32, '#DFBE7E');
  grad.addColorStop(0.55, '#B78B48');
  grad.addColorStop(0.82, '#E6CA90');
  grad.addColorStop(1, '#9E7336');
  return grad;
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  fill: string | CanvasGradient
) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

function drawSilkWaves(ctx: CanvasRenderingContext2D) {
  // Top-left sweeping rose silk ribbons with gold edge
  ctx.save();
  const tlSilk = ctx.createLinearGradient(0, 0, 900, 620);
  tlSilk.addColorStop(0, '#DCA0AF');
  tlSilk.addColorStop(0.45, '#ECC2CC');
  tlSilk.addColorStop(1, 'rgba(248, 224, 230, 0.15)');

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(960, 0);
  ctx.bezierCurveTo(690, 145, 360, 290, 0, 640);
  ctx.closePath();
  ctx.fillStyle = tlSilk;
  ctx.fill();

  const tlSilkInner = ctx.createLinearGradient(0, 0, 720, 480);
  tlSilkInner.addColorStop(0, 'rgba(196, 126, 145, 0.45)');
  tlSilkInner.addColorStop(0.6, 'rgba(237, 193, 204, 0.55)');
  tlSilkInner.addColorStop(1, 'rgba(252, 240, 243, 0)');

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(740, 0);
  ctx.bezierCurveTo(500, 130, 230, 240, 0, 500);
  ctx.closePath();
  ctx.fillStyle = tlSilkInner;
  ctx.fill();

  // Gold ribbon strokes top-left
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.bezierCurveTo(220, 250, 510, 145, 810, 0);
  ctx.strokeStyle = createGoldGradient(ctx, 0, 560, 810, 0);
  ctx.lineWidth = 7;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, 465);
  ctx.bezierCurveTo(185, 210, 395, 115, 650, 0);
  ctx.strokeStyle = 'rgba(218, 179, 112, 0.65)';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.restore();

  // Bottom-right sweeping rose silk ribbons with gold edge
  ctx.save();
  const brSilk = ctx.createLinearGradient(
    CERT_WIDTH,
    CERT_HEIGHT,
    CERT_WIDTH - 980,
    CERT_HEIGHT - 760
  );
  brSilk.addColorStop(0, '#D491A2');
  brSilk.addColorStop(0.48, '#E7B8C5');
  brSilk.addColorStop(1, 'rgba(249, 230, 235, 0.12)');

  ctx.beginPath();
  ctx.moveTo(CERT_WIDTH, CERT_HEIGHT);
  ctx.lineTo(CERT_WIDTH - 1140, CERT_HEIGHT);
  ctx.bezierCurveTo(
    CERT_WIDTH - 740,
    CERT_HEIGHT - 220,
    CERT_WIDTH - 420,
    CERT_HEIGHT - 410,
    CERT_WIDTH,
    CERT_HEIGHT - 840
  );
  ctx.closePath();
  ctx.fillStyle = brSilk;
  ctx.fill();

  const brSilkInner = ctx.createLinearGradient(
    CERT_WIDTH,
    CERT_HEIGHT,
    CERT_WIDTH - 720,
    CERT_HEIGHT - 560
  );
  brSilkInner.addColorStop(0, 'rgba(186, 112, 134, 0.45)');
  brSilkInner.addColorStop(0.6, 'rgba(232, 180, 194, 0.48)');
  brSilkInner.addColorStop(1, 'rgba(252, 240, 243, 0)');

  ctx.beginPath();
  ctx.moveTo(CERT_WIDTH, CERT_HEIGHT);
  ctx.lineTo(CERT_WIDTH - 830, CERT_HEIGHT);
  ctx.bezierCurveTo(
    CERT_WIDTH - 520,
    CERT_HEIGHT - 160,
    CERT_WIDTH - 250,
    CERT_HEIGHT - 290,
    CERT_WIDTH,
    CERT_HEIGHT - 610
  );
  ctx.closePath();
  ctx.fillStyle = brSilkInner;
  ctx.fill();

  // Gold ribbon strokes bottom-right
  ctx.beginPath();
  ctx.moveTo(CERT_WIDTH - 860, CERT_HEIGHT);
  ctx.bezierCurveTo(
    CERT_WIDTH - 540,
    CERT_HEIGHT - 190,
    CERT_WIDTH - 270,
    CERT_HEIGHT - 360,
    CERT_WIDTH,
    CERT_HEIGHT - 700
  );
  ctx.strokeStyle = createGoldGradient(
    ctx,
    CERT_WIDTH - 860,
    CERT_HEIGHT,
    CERT_WIDTH,
    CERT_HEIGHT - 700
  );
  ctx.lineWidth = 7.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(CERT_WIDTH - 710, CERT_HEIGHT);
  ctx.bezierCurveTo(
    CERT_WIDTH - 450,
    CERT_HEIGHT - 140,
    CERT_WIDTH - 210,
    CERT_HEIGHT - 260,
    CERT_WIDTH,
    CERT_HEIGHT - 530
  );
  ctx.strokeStyle = 'rgba(218, 179, 112, 0.65)';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.restore();
}

function drawLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  width: number,
  angleRad: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);

  const grad = ctx.createLinearGradient(0, 0, length, 0);
  grad.addColorStop(0, 'rgba(219, 168, 180, 0.42)');
  grad.addColorStop(1, 'rgba(245, 214, 222, 0.52)');

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.45, -width, length, 0);
  ctx.quadraticCurveTo(length * 0.45, width, 0, 0);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(188, 134, 148, 0.45)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Center vein
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(length * 0.88, 0);
  ctx.strokeStyle = 'rgba(188, 134, 148, 0.35)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

function drawBotanicalBranches(ctx: CanvasRenderingContext2D) {
  // Bottom-left branch
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(95, 1410);
  ctx.bezierCurveTo(135, 1270, 145, 1105, 128, 915);
  ctx.strokeStyle = 'rgba(188, 136, 150, 0.52)';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  drawLeaf(ctx, 110, 1355, 130, 32, -2.55);
  drawLeaf(ctx, 122, 1310, 145, 34, -0.58);
  drawLeaf(ctx, 130, 1210, 138, 33, -2.38);
  drawLeaf(ctx, 136, 1150, 150, 35, -0.46);
  drawLeaf(ctx, 136, 1055, 135, 32, -2.28);
  drawLeaf(ctx, 132, 995, 126, 29, -0.52);
  drawLeaf(ctx, 128, 915, 122, 28, -1.55);
  ctx.restore();

  // Top-right branch
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(2340, 500);
  ctx.bezierCurveTo(2275, 320, 2145, 190, 1980, 115);
  ctx.strokeStyle = 'rgba(188, 136, 150, 0.52)';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  drawLeaf(ctx, 2295, 405, 135, 32, 2.75);
  drawLeaf(ctx, 2265, 340, 132, 31, -1.95);
  drawLeaf(ctx, 2205, 275, 145, 34, 2.95);
  drawLeaf(ctx, 2155, 225, 136, 32, -2.25);
  drawLeaf(ctx, 2080, 175, 138, 32, 3.05);
  drawLeaf(ctx, 2025, 145, 125, 29, -2.42);
  drawLeaf(ctx, 1980, 115, 122, 27, -2.95);
  ctx.restore();
}

function drawGoldBorders(ctx: CanvasRenderingContext2D) {
  const m = 48; // outer margin
  const r = 56; // inward corner arc radius
  const goldStroke = createGoldGradient(ctx, 0, 0, CERT_WIDTH, CERT_HEIGHT);

  ctx.save();
  // Outer ornate frame with notched corners
  ctx.beginPath();
  ctx.moveTo(m + r, m);
  ctx.lineTo(CERT_WIDTH - m - r, m);
  ctx.arc(CERT_WIDTH - m, m, r, Math.PI, Math.PI * 0.5, true);
  ctx.lineTo(CERT_WIDTH - m, CERT_HEIGHT - m - r);
  ctx.arc(CERT_WIDTH - m, CERT_HEIGHT - m, r, Math.PI * 1.5, Math.PI, true);
  ctx.lineTo(m + r, CERT_HEIGHT - m);
  ctx.arc(m, CERT_HEIGHT - m, r, 0, Math.PI * 1.5, true);
  ctx.lineTo(m, m + r);
  ctx.arc(m, m, r, Math.PI * 0.5, 0, true);
  ctx.closePath();

  ctx.strokeStyle = goldStroke;
  ctx.lineWidth = 4.5;
  ctx.stroke();

  // Inner subtle hairline frame
  const m2 = 64;
  ctx.beginPath();
  ctx.rect(m2, m2, CERT_WIDTH - m2 * 2, CERT_HEIGHT - m2 * 2);
  ctx.strokeStyle = 'rgba(185, 142, 76, 0.35)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

function drawTopBrandEmblem(ctx: CanvasRenderingContext2D) {
  const cx = CERT_WIDTH / 2;

  ctx.save();

  // Left makeup brush behind "A"
  ctx.save();
  ctx.translate(cx - 118, 178);
  ctx.rotate(-0.46);
  // Handle
  ctx.fillStyle = '#8F5965';
  ctx.beginPath();
  ctx.roundRect(-8, 8, 16, 84, 7);
  ctx.fill();
  // Gold ferrule
  ctx.fillStyle = createGoldGradient(ctx, -10, -24, 10, 10);
  ctx.beginPath();
  ctx.roundRect(-10, -24, 20, 34, 3);
  ctx.fill();
  // Fluffy bristles
  const brushGrad = ctx.createLinearGradient(0, -82, 0, -24);
  brushGrad.addColorStop(0, '#E9C1AE');
  brushGrad.addColorStop(1, '#BA8064');
  ctx.fillStyle = brushGrad;
  ctx.beginPath();
  ctx.moveTo(-11, -24);
  ctx.bezierCurveTo(-24, -52, -20, -82, 0, -84);
  ctx.bezierCurveTo(20, -82, 24, -52, 11, -24);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Soft pastel blush cushion behind right side
  ctx.save();
  ctx.translate(cx - 102, 214);
  ctx.rotate(-0.28);
  ctx.fillStyle = '#E8A5B5';
  ctx.beginPath();
  ctx.ellipse(0, 0, 42, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Daisy flower on the right of "A"
  ctx.save();
  ctx.translate(cx + 82, 168);
  const petalAngles = [-1.2, -0.5, 0.2, 0.9, 1.6, 2.3];
  for (const ang of petalAngles) {
    ctx.save();
    ctx.rotate(ang);
    ctx.fillStyle = '#FAF0EC';
    ctx.strokeStyle = '#C998A3';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(32, 0, 26, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#DFAC69';
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Lipstick tilted on right of "A"
  ctx.save();
  ctx.translate(cx + 126, 198);
  ctx.rotate(0.45);
  // Tube
  ctx.fillStyle = '#7E4152';
  ctx.beginPath();
  ctx.roundRect(-10, -4, 20, 52, 4);
  ctx.fill();
  // Gold collar
  ctx.fillStyle = createGoldGradient(ctx, -9, -22, 9, -4);
  ctx.fillRect(-9, -22, 18, 18);
  // Lip bullet
  ctx.fillStyle = '#C95A72';
  ctx.beginPath();
  ctx.moveTo(-7, -22);
  ctx.lineTo(-7, -46);
  ctx.quadraticCurveTo(-2, -58, 7, -44);
  ctx.lineTo(7, -22);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Center giant pink serif "A"
  ctx.font = '700 205px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const aGrad = ctx.createLinearGradient(cx, 80, cx, 240);
  aGrad.addColorStop(0, '#F7CBD6');
  aGrad.addColorStop(0.55, '#E99EB0');
  aGrad.addColorStop(1, '#CE7990');
  ctx.fillStyle = aGrad;
  ctx.strokeStyle = '#B8697E';
  ctx.lineWidth = 2.2;
  ctx.fillText('A', cx, 232);
  ctx.strokeText('A', cx, 232);

  // Subtle ribbon cradle under A
  ctx.beginPath();
  ctx.moveTo(cx - 120, 224);
  ctx.quadraticCurveTo(cx, 250, cx + 120, 224);
  ctx.strokeStyle = 'rgba(182, 118, 134, 0.55)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Sparkle stars flanking the emblem
  drawFourPointStar(ctx, cx - 186, 178, 13, 4, '#C89B54');
  drawFourPointStar(ctx, cx + 178, 152, 11, 3.5, '#C89B54');
  drawFourPointStar(ctx, cx + 194, 212, 8, 2.5, '#C89B54');

  // "ARLENIS"
  ctx.font = '700 68px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = '#8F4D5E';
  ctx.fillText('A R L E N I S', cx, 304);

  // "— GLOW —"
  ctx.font = '600 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#8F4D5E';
  ctx.fillText('G L O W', cx, 346);
  const glowGold = createGoldGradient(ctx, cx - 170, 336, cx + 170, 336);
  ctx.strokeStyle = glowGold;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx - 172, 336);
  ctx.lineTo(cx - 88, 336);
  ctx.moveTo(cx + 88, 336);
  ctx.lineTo(cx + 172, 336);
  ctx.stroke();

  // "Makeup" script
  ctx.font = '400 54px "Great Vibes", cursive';
  ctx.fillStyle = '#C97B8F';
  ctx.fillText('Makeup', cx, 400);

  ctx.restore();
}

function drawFolioCartouche(ctx: CanvasRenderingContext2D, folio: string) {
  const x = 148;
  const y = 1356;
  const w = 532;
  const h = 172;
  const r = 34;

  ctx.save();
  const gold = createGoldGradient(ctx, x, y, x + w, y + h);

  // Subtle cream fill
  ctx.fillStyle = 'rgba(255, 251, 249, 0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();

  // Outer notched frame
  ctx.strokeStyle = gold;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.stroke();

  // Inner scalloped/rounded frame
  ctx.strokeStyle = 'rgba(176, 134, 68, 0.65)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(x + 12, y + 12, w - 24, h - 24, r - 10);
  ctx.stroke();

  // Label "F O L I O"
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 24px "Cinzel", Georgia, serif';
  ctx.fillStyle = '#6B4652';
  ctx.fillText('F   O   L   I   O', x + w / 2, y + 48);

  // Subtle gold hairline inside cartouche
  ctx.strokeStyle = 'rgba(185, 142, 76, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + 92, y + 74);
  ctx.lineTo(x + w - 92, y + 74);
  ctx.stroke();

  // Formal uniform-height folio code value
  ctx.font = '600 36px "Cinzel", Georgia, serif';
  ctx.fillStyle = '#2B161D';
  ctx.fillText(folio, x + w / 2, y + 118);
  ctx.restore();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [text];
}

export async function renderCertificateDataUrl(
  params: CertificateRenderParams
): Promise<string> {
  await ensureDiplomaFontsLoaded();

  const canvas = document.createElement('canvas');
  canvas.width = CERT_WIDTH;
  canvas.height = CERT_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('No se pudo inicializar el lienzo del certificado.');
  }

  // 1. Warm ivory-blush paper base
  const bgGrad = ctx.createRadialGradient(
    CERT_WIDTH / 2,
    CERT_HEIGHT / 2,
    120,
    CERT_WIDTH / 2,
    CERT_HEIGHT / 2,
    1500
  );
  bgGrad.addColorStop(0, '#FFFDFC');
  bgGrad.addColorStop(0.55, '#FCF5F3');
  bgGrad.addColorStop(1, '#F6E7E5');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, CERT_WIDTH, CERT_HEIGHT);

  // Soft translucent blush glow washes
  ctx.save();
  const topRightGlow = ctx.createRadialGradient(1960, 260, 20, 1960, 260, 520);
  topRightGlow.addColorStop(0, 'rgba(244, 211, 219, 0.32)');
  topRightGlow.addColorStop(1, 'rgba(244, 211, 219, 0)');
  ctx.fillStyle = topRightGlow;
  ctx.fillRect(1300, 0, 1100, 820);

  const bottomLeftGlow = ctx.createRadialGradient(340, 1360, 20, 340, 1360, 540);
  bottomLeftGlow.addColorStop(0, 'rgba(245, 215, 223, 0.32)');
  bottomLeftGlow.addColorStop(1, 'rgba(245, 215, 223, 0)');
  ctx.fillStyle = bottomLeftGlow;
  ctx.fillRect(0, 820, 950, 830);
  ctx.restore();

  // 2. Silk ribbons, botanicals, and gold border
  drawSilkWaves(ctx);
  drawBotanicalBranches(ctx);
  drawGoldBorders(ctx);

  // 3. Top brand emblem ("A" + Arlenis Glow Makeup)
  drawTopBrandEmblem(ctx);

  const cx = CERT_WIDTH / 2;
  const goldLine = createGoldGradient(ctx, cx - 820, 520, cx + 820, 520);

  // 4. "CERTIFICADO" + stars + rules
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '700 132px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = '#B85D74';
  ctx.fillText('C E R T I F I C A D O', cx, 558);

  // Flanking gold stars & rules
  drawFourPointStar(ctx, cx - 725, 514, 28, 8, goldLine);
  drawFourPointStar(ctx, cx + 725, 514, 28, 8, goldLine);
  ctx.strokeStyle = goldLine;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 910, 514);
  ctx.lineTo(cx - 765, 514);
  ctx.moveTo(cx + 765, 514);
  ctx.lineTo(cx + 910, 514);
  ctx.stroke();

  // "DE FINALIZACIÓN" + flanking rules
  ctx.font = '600 48px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = '#3B2029';
  ctx.fillText('D E   F I N A L I Z A C I Ó N', cx, 636);
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(cx - 790, 622);
  ctx.lineTo(cx - 430, 622);
  ctx.moveTo(cx + 430, 622);
  ctx.lineTo(cx + 790, 622);
  ctx.stroke();
  ctx.restore();

  // 5. "Se otorga el presente certificado a:"
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '500 44px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = '#3B2029';
  ctx.fillText('Se otorga el presente certificado a:', cx, 738);

  // 6. Student Full Name in calligraphy script (auto-fit width)
  const displayName = params.studentName.trim() || 'Nombre de la estudiante';
  let nameFontSize = 148;
  const maxNameWidth = 1720;
  ctx.font = `400 ${nameFontSize}px "Great Vibes", cursive`;
  while (ctx.measureText(displayName).width > maxNameWidth && nameFontSize > 84) {
    nameFontSize -= 6;
    ctx.font = `400 ${nameFontSize}px "Great Vibes", cursive`;
  }
  ctx.fillStyle = '#211116';
  ctx.fillText(displayName, cx, 896);

  // Gold underline with center star below name
  const nameRuleY = 936;
  ctx.strokeStyle = createGoldGradient(ctx, cx - 760, nameRuleY, cx + 760, nameRuleY);
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(cx - 770, nameRuleY);
  ctx.lineTo(cx - 28, nameRuleY);
  ctx.moveTo(cx + 28, nameRuleY);
  ctx.lineTo(cx + 770, nameRuleY);
  ctx.stroke();
  drawFourPointStar(ctx, cx, nameRuleY, 18, 5.5, '#BA8E4A');
  ctx.restore();

  // 7. Program completion copy & Course Name
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '500 41px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = '#3B2029';
  ctx.fillText(
    'Por haber completado satisfactoriamente los requisitos del programa:',
    cx,
    1024
  );

  const upperCourse = (params.courseName.trim() || 'CURSO BÁSICO DE MAQUILLAJE').toUpperCase();
  let courseFontSize = 68;
  ctx.font = `700 ${courseFontSize}px "Cormorant Garamond", Georgia, serif`;
  let courseLines = wrapTextLines(ctx, upperCourse, 1780);
  if (courseLines.length > 1) {
    courseFontSize = 56;
    ctx.font = `700 ${courseFontSize}px "Cormorant Garamond", Georgia, serif`;
    courseLines = wrapTextLines(ctx, upperCourse, 1780).slice(0, 2);
  }
  ctx.fillStyle = '#B85D74';
  const courseStartY = courseLines.length === 1 ? 1114 : 1094;
  courseLines.forEach((line, idx) => {
    ctx.fillText(line, cx, courseStartY + idx * 62);
  });

  const recognitionY = courseLines.length === 1 ? 1190 : 1222;
  ctx.font = 'italic 500 40px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = '#3B2029';
  ctx.fillText('En reconocimiento a su dedicación y aprendizaje.', cx, recognitionY);
  ctx.restore();

  // 8. Issue date + Blank Instructor Signature line (left empty for physical signing)
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  const dateLabel = 'Fecha de emisión:  ';
  const dateVal = params.issuedDateText;
  ctx.font = '500 34px "Cormorant Garamond", Georgia, serif';
  const labelW = ctx.measureText(dateLabel).width;
  ctx.font = dateVal.includes('_')
    ? '500 34px "Cormorant Garamond", Georgia, serif'
    : '500 27px "Cinzel", Georgia, serif';
  const valW = ctx.measureText(dateVal).width;
  const totalDateW = labelW + valW;
  const startDateX = cx - totalDateW / 2;

  ctx.textAlign = 'left';
  ctx.font = '500 34px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = '#3B2029';
  ctx.fillText(dateLabel, startDateX, 1296);

  ctx.font = dateVal.includes('_')
    ? '500 34px "Cormorant Garamond", Georgia, serif'
    : '500 27px "Cinzel", Georgia, serif';
  ctx.fillStyle = '#3B2029';
  ctx.fillText(dateVal, startDateX + labelW, 1296);

  // Blank signature line (no printed scribble so the instructor signs by hand)
  const sigY = 1442;
  ctx.strokeStyle = '#3B2029';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(cx - 335, sigY);
  ctx.lineTo(cx + 335, sigY);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.font = '500 34px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = '#3B2029';
  ctx.fillText('Firma de la instructora', cx, 1496);
  ctx.restore();

  // 9. Bottom-left Folio Cartouche
  drawFolioCartouche(ctx, params.folio);

  // 10. Bottom-right Unique QR Card
  const qrCardSize = 270;
  const qrX = CERT_WIDTH - 118 - qrCardSize;
  const qrY = CERT_HEIGHT - 102 - qrCardSize;

  // Vertical champagne-gold divider to the left of QR card
  ctx.save();
  ctx.strokeStyle = createGoldGradient(ctx, qrX - 58, qrY + 24, qrX - 58, qrY + qrCardSize - 24);
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(qrX - 58, qrY + 24);
  ctx.lineTo(qrX - 58, qrY + qrCardSize - 24);
  ctx.stroke();

  // White QR container with gold border
  ctx.shadowColor = 'rgba(74, 43, 54, 0.14)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(qrX, qrY, qrCardSize, qrCardSize, 24);
  ctx.fill();
  ctx.shadowColor = 'transparent';

  ctx.strokeStyle = createGoldGradient(ctx, qrX, qrY, qrX + qrCardSize, qrY + qrCardSize);
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(qrX, qrY, qrCardSize, qrCardSize, 24);
  ctx.stroke();

  const qrDataUrl = await QRCode.toDataURL(params.verificationUrl, {
    width: 600,
    margin: 1,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#1C1014',
      light: '#FFFFFF',
    },
  });
  const qrImg = await loadImage(qrDataUrl);
  const pad = 18;
  ctx.drawImage(qrImg, qrX + pad, qrY + pad, qrCardSize - pad * 2, qrCardSize - pad * 2);
  ctx.restore();

  return canvas.toDataURL('image/png', 1.0);
}

export function buildCertificateFilename(studentName: string): string {
  const cleaned = studentName
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '')
    .replace(/\s+/g, ' ');
  return `Certificado - ${cleaned || 'Estudiante'}.png`;
}

export function formatDiplomaDateDisplay(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate || '____ / ____ / ____';
  return `${match[3]} / ${match[2]} / ${match[1]}`;
}
