import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { PDFDocument } from 'pdf-lib';
import { generateJobOrderPdf, generateServiceRequestPdf } from './pdf.js';

const requestTemplate = await readFile(new URL('../public/templates/request.pdf', import.meta.url));
const billingTemplate = await readFile(new URL('../public/templates/billing.pdf', import.meta.url));

test('service request demo generates a one-page PDF from its template', async () => {
  const bytes = await generateServiceRequestPdf(requestTemplate, {
    date_requested: '12/08/2026',
    consent: true,
    name: 'Demo User',
    address: 'Sample address',
    contact_no: '000-0000',
    gender: 'Prefer not to say',
    age: '30',
    position: 'Other',
    position_other: 'Maker',
    company: 'Demo Organization',
    training: true,
    product_design: false,
    equipment: true,
    '3d_printer': true,
    hand_tools: true,
    hand_tools_specify: 'Sample tools',
    other_equipment: false,
    other_equipment_specify: '',
    consultation_virtual: true,
    consultation_face: false,
    schedule: 'Weekdays',
    equipment_schedule: 'Sample schedule',
    work_description: 'A short sample project description.',
    signature_date: '12/08/2026',
    client_name: 'Demo User',
  });
  const pdf = await PDFDocument.load(bytes);
  const source = await PDFDocument.load(requestTemplate);
  assert.equal(pdf.getPageCount(), 1);
  assert.deepEqual(pdf.getPages()[0].getSize(), source.getPages()[0].getSize());
});

test('job order demo generates a one-page PDF with the selected line items', async () => {
  const bytes = await generateJobOrderPdf(billingTemplate, {
    client_name: 'Demo User',
    address: 'Sample address',
    contact_number: '000-0000',
    number: 'DEMO-001',
    date: '12/08/2026',
    service_description: 'Sample service',
    items: [
      { item: 'Sample item', unit: 'pcs', rate: '10.00', total: '20.00' },
      { item: 'Another item', unit: 'hours', rate: '15.00', total: '30.00' },
    ],
    overall_total: '50.00',
    is_student: true,
    is_msme: false,
    is_other: false,
    other_text: '',
  });
  const pdf = await PDFDocument.load(bytes);
  const source = await PDFDocument.load(billingTemplate);
  assert.equal(pdf.getPageCount(), 1);
  assert.deepEqual(pdf.getPages()[0].getSize(), source.getPages()[0].getSize());
});

test('work descriptions that exceed the template area fail explicitly', async () => {
  const tooLong = 'word '.repeat(100);
  await assert.rejects(
    generateServiceRequestPdf(requestTemplate, { work_description: tooLong }),
    /work description is too long/i,
  );
});
