import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

const ink = rgb(0.08, 0.1, 0.11);

function fitText(page, font, value, x, y, maxWidth, fontSize = 10) {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim();
  if (!text) return;

  let size = fontSize;
  while (font.widthOfTextAtSize(text, size) > maxWidth && size > 6) {
    size -= 0.5;
  }

  if (font.widthOfTextAtSize(text, size) > maxWidth) {
    throw new Error('Some text is too long to fit on the PDF. Please shorten it and try again.');
  }

  page.drawText(text, { x, y, size, font, color: ink });
}

function drawCheck(page, x, y) {
  page.drawLine({
    start: { x, y: y + 3 },
    end: { x: x + 3, y },
    thickness: 1.4,
    color: ink,
  });
  page.drawLine({
    start: { x: x + 3, y },
    end: { x: x + 9, y: y + 8 },
    thickness: 1.4,
    color: ink,
  });
}

function checkIf(page, condition, x, y) {
  if (condition) drawCheck(page, x, y);
}

function drawWrapped(page, font, value, x, y, maxWidth, maxLines, lineHeight = 12) {
  const words = String(value ?? '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return;

  const lines = [];
  let line = '';
  for (const word of words) {
    if (font.widthOfTextAtSize(word, 9) > maxWidth) {
      throw new Error('A word in the work description is too long to fit on the PDF. Please shorten it and try again.');
    }
    const candidate = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, 9) > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);

  if (lines.length > maxLines) {
    throw new Error('The work description is too long to fit on the PDF. Please shorten it and try again.');
  }

  lines.forEach((text, index) => {
    page.drawText(text, { x, y: y - index * lineHeight, size: 9, font, color: ink });
  });
}

async function loadTemplate(templateBytes) {
  const pdf = await PDFDocument.load(templateBytes);
  const page = pdf.getPages()[0];
  if (!page) throw new Error('The PDF template does not contain a page.');
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  return { pdf, page, font };
}

export async function generateJobOrderPdf(templateBytes, data) {
  const { pdf, page, font } = await loadTemplate(templateBytes);

  fitText(page, font, data.client_name, 140, 650, 310);
  fitText(page, font, data.address, 140, 638, 310);
  fitText(page, font, data.contact_number, 140, 626, 245);
  fitText(page, font, data.number, 420, 661, 150);
  fitText(page, font, data.date, 400, 650, 170);
  fitText(page, font, data.service_description, 340, 570, 245);

  data.items.slice(0, 4).forEach((item, index) => {
    const y = 500 - index * 12;
    fitText(page, font, item.item, 100, y, 150);
    fitText(page, font, item.unit, 256, y, 45);
    fitText(page, font, item.rate, 310, y, 80);
    fitText(page, font, item.total, 410, y, 100);
  });
  fitText(page, font, data.overall_total, 410, 452, 130);

  checkIf(page, data.is_student, 131, 581);
  checkIf(page, data.is_msme, 131, 566);
  checkIf(page, data.is_other, 131, 551);
  if (data.is_other) fitText(page, font, data.other_text, 180, 540, 200);

  return pdf.save();
}

export async function generateServiceRequestPdf(templateBytes, data) {
  const { pdf, page, font } = await loadTemplate(templateBytes);

  fitText(page, font, data.date_requested, 210, 795, 180);
  checkIf(page, data.consent, 134, 740);
  fitText(page, font, data.name, 205, 703, 350);
  fitText(page, font, data.address, 205, 691, 350);
  fitText(page, font, data.contact_no, 205, 679, 180);

  const genderPositions = {
    Male: [206, 666],
    Female: [206, 652],
    'Prefer not to say': [206, 640],
  };
  if (genderPositions[data.gender]) checkIf(page, true, ...genderPositions[data.gender]);
  fitText(page, font, data.age, 380, 650, 80);

  const positionPositions = {
    Student: [206, 620],
    'MSME/Entrepreneur': [206, 600],
    Teacher: [206, 580],
    Hobbyist: [206, 560],
    Other: [206, 540],
  };
  if (positionPositions[data.position]) checkIf(page, true, ...positionPositions[data.position]);
  if (data.position === 'Other') fitText(page, font, data.position_other, 240, 532, 280);
  fitText(page, font, data.company, 360, 610, 210);

  const servicePositions = {
    training: [206, 520],
    product_design: [206, 509],
    equipment: [206, 497],
  };
  for (const [field, [x, y]] of Object.entries(servicePositions)) {
    checkIf(page, data[field], x, y);
  }

  const equipmentPositions = {
    '3d_printer': [219, 482],
    '3d_scanner': [219, 469],
    laser_cutting: [219, 456],
    print_cut: [219, 444],
    cnc_big: [219, 432],
    cnc_small: [219, 420],
    vinyl_cutter: [219, 407],
    embroidery_one: [219, 395],
    embroidery_four: [219, 383],
    flatbed_cutter: [219, 371],
    vacuum_forming: [219, 358],
    water_jet: [219, 346],
    hand_tools: [219, 334],
    other_equipment: [219, 322],
  };
  for (const [field, [x, y]] of Object.entries(equipmentPositions)) {
    checkIf(page, data[field], x, y);
  }

  if (data.hand_tools) fitText(page, font, data.hand_tools_specify, 370, 334, 190);
  if (data.other_equipment) fitText(page, font, data.other_equipment_specify, 370, 322, 190);
  checkIf(page, data.consultation_virtual, 340, 310);
  checkIf(page, data.consultation_face, 340, 298);
  fitText(page, font, data.schedule, 370, 272, 190);
  fitText(page, font, data.equipment_schedule, 340, 250, 220);
  drawWrapped(page, font, data.work_description, 220, 210, 340, 3);
  fitText(page, font, data.signature_date, 100, 160, 100);
  fitText(page, font, data.client_name, 210, 160, 300);

  return pdf.save();
}
