import { generateJobOrderPdf, generateServiceRequestPdf } from './pdf.js';
import './style.css';

const requestForm = document.querySelector('#request-form');
const billingForm = document.querySelector('#billing-form');
const requestStatus = document.querySelector('#request-status');
const billingStatus = document.querySelector('#billing-status');
const itemsBody = document.querySelector('#billing-items');
const overallTotal = document.querySelector('#overall-total');
const addItemButton = document.querySelector('#add-item');

function setDefaultDates(form) {
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 10);
  form.querySelectorAll('input[type="date"]').forEach((input) => {
    input.value = localToday;
  });
}

function dateForPdf(value) {
  if (!value) return '';
  const [year, month, day] = value.split('-');
  return `${month}/${day}/${year}`;
}

function fieldValue(form, name) {
  return form.elements.namedItem(name)?.value?.trim() ?? '';
}

function checked(form, name) {
  return Boolean(form.elements.namedItem(name)?.checked);
}

function selected(form, name) {
  return form.querySelector(`input[name="${name}"]:checked`)?.value ?? '';
}

function readRequestForm() {
  const data = {};
  requestForm.querySelectorAll('input[type="checkbox"]').forEach((input) => {
    data[input.name] = input.checked;
  });
  requestForm.querySelectorAll('input[type="radio"]').forEach((input) => {
    if (input.checked) data[input.name] = input.value;
  });
  requestForm.querySelectorAll('input:not([type="checkbox"]):not([type="radio"]), textarea').forEach((input) => {
    data[input.name] = input.type === 'date' ? dateForPdf(input.value) : input.value.trim();
  });
  data.gender = selected(requestForm, 'gender');
  data.position = selected(requestForm, 'position');
  return data;
}

function addItemRow(values = {}) {
  const row = document.createElement('tr');
  const currentCount = itemsBody.querySelectorAll('tr').length;
  const fields = [
    { name: 'item', label: 'Item', type: 'text' },
    { name: 'unit', label: 'Unit', type: 'text' },
    { name: 'rate', label: 'Rate', type: 'number' },
    { name: 'total', label: 'Total', type: 'number' },
  ];

  for (const field of fields) {
    const cell = document.createElement('td');
    const input = document.createElement('input');
    input.type = field.type;
    input.name = field.name;
    input.setAttribute('aria-label', field.label);
    input.autocomplete = 'off';
    if (field.type === 'number') {
      input.min = '0';
      input.step = '0.01';
      input.inputMode = 'decimal';
    }
    input.value = values[field.name] ?? '';
    input.addEventListener('input', updateOverallTotal);
    cell.append(input);
    row.append(cell);
  }

  const actionCell = document.createElement('td');
  if (currentCount > 0) {
    const removeButton = document.createElement('button');
    removeButton.className = 'remove-item';
    removeButton.type = 'button';
    removeButton.setAttribute('aria-label', `Remove item ${currentCount + 1}`);
    removeButton.textContent = '×';
    removeButton.addEventListener('click', () => {
      row.remove();
      updateItemControls();
      updateOverallTotal();
    });
    actionCell.append(removeButton);
  }
  row.append(actionCell);
  itemsBody.append(row);
  updateItemControls();
  updateOverallTotal();
}

function updateItemControls() {
  const count = itemsBody.querySelectorAll('tr').length;
  addItemButton.disabled = count >= 4;
  addItemButton.textContent = count >= 4 ? 'Maximum of 4 items' : '+ Add item';
}

function updateOverallTotal() {
  const sum = [...itemsBody.querySelectorAll('input[name="total"]')]
    .reduce((total, input) => total + (Number(input.value) || 0), 0);
  overallTotal.value = sum.toFixed(2);
}

function readBillingForm() {
  return {
    client_name: fieldValue(billingForm, 'client_name'),
    address: fieldValue(billingForm, 'address'),
    contact_number: fieldValue(billingForm, 'contact_number'),
    number: fieldValue(billingForm, 'number'),
    date: dateForPdf(fieldValue(billingForm, 'date')),
    service_description: fieldValue(billingForm, 'service_description'),
    items: [...itemsBody.querySelectorAll('tr')].map((row) => ({
      item: row.querySelector('[name="item"]').value.trim(),
      unit: row.querySelector('[name="unit"]').value.trim(),
      rate: row.querySelector('[name="rate"]').value,
      total: row.querySelector('[name="total"]').value,
    })),
    overall_total: overallTotal.value,
    is_student: checked(billingForm, 'is_student'),
    is_msme: checked(billingForm, 'is_msme'),
    is_other: checked(billingForm, 'is_other'),
    other_text: fieldValue(billingForm, 'other_text'),
  };
}

async function getTemplate(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error('Could not load the blank PDF template. Please try again later.');
  return response.arrayBuffer();
}

function downloadPdf(bytes, filename) {
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function showStatus(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle('is-error', isError);
}

async function handleSubmit(event, form, status, template, generate, filename, readData) {
  event.preventDefault();
  showStatus(status, 'Preparing your PDF…');
  const submitButton = form.querySelector('[type="submit"]');
  submitButton.disabled = true;

  try {
    const templateBytes = await getTemplate(template);
    const pdfBytes = await generate(templateBytes, readData());
    downloadPdf(pdfBytes, filename);
    showStatus(status, 'Your PDF is ready and has been downloaded.');
  } catch (error) {
    showStatus(status, error instanceof Error ? error.message : 'PDF generation failed. Please try again.', true);
  } finally {
    submitButton.disabled = false;
  }
}

document.querySelectorAll('.tab-button').forEach((button) => {
  button.addEventListener('click', () => {
    const target = button.getAttribute('aria-controls');
    document.querySelectorAll('.tab-button').forEach((tab) => {
      const active = tab === button;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('.form-panel').forEach((panel) => {
      panel.hidden = panel.id !== target;
    });
  });
});

requestForm.addEventListener('submit', (event) => {
  handleSubmit(
    event,
    requestForm,
    requestStatus,
    '/templates/request.pdf',
    generateServiceRequestPdf,
    'service-request-demo.pdf',
    readRequestForm,
  );
});

billingForm.addEventListener('submit', (event) => {
  handleSubmit(
    event,
    billingForm,
    billingStatus,
    '/templates/billing.pdf',
    generateJobOrderPdf,
    'job-order-demo.pdf',
    readBillingForm,
  );
});

addItemButton.addEventListener('click', () => addItemRow());

document.querySelector('#reset-request').addEventListener('click', () => {
  requestForm.reset();
  setDefaultDates(requestForm);
  showStatus(requestStatus, '');
});

document.querySelector('#reset-billing').addEventListener('click', () => {
  billingForm.reset();
  itemsBody.replaceChildren();
  addItemRow();
  showStatus(billingStatus, '');
});

document.querySelector('#sample-request').addEventListener('click', () => {
  requestForm.reset();
  const values = {
    name: 'Demo User',
    address: '123 Sample Street',
    contact_no: '000-0000',
    age: '30',
    company: 'Demo Organization',
    position_other: 'Maker',
    schedule: 'Weekdays',
    equipment_schedule: 'Sample schedule',
    work_description: 'A short sample project description for the demo.',
    client_name: 'Demo User',
    hand_tools_specify: 'Sample tools',
  };
  for (const [name, value] of Object.entries(values)) {
    requestForm.elements.namedItem(name).value = value;
  }
  requestForm.querySelector('[name="gender"][value="Prefer not to say"]').checked = true;
  requestForm.querySelector('[name="position"][value="Other"]').checked = true;
  ['training', 'equipment', '3d_printer', 'hand_tools', 'consultation_virtual'].forEach((name) => {
    requestForm.elements.namedItem(name).checked = true;
  });
  setDefaultDates(requestForm);
  showStatus(requestStatus, 'Sample information added. No data will be submitted.');
});

document.querySelector('#sample-billing').addEventListener('click', () => {
  billingForm.reset();
  itemsBody.replaceChildren();
  const values = {
    client_name: 'Demo User',
    address: '123 Sample Street',
    contact_number: '000-0000',
    number: 'DEMO-001',
    service_description: 'Sample workshop service',
  };
  for (const [name, value] of Object.entries(values)) {
    billingForm.elements.namedItem(name).value = value;
  }
  billingForm.elements.namedItem('is_student').checked = true;
  setDefaultDates(billingForm);
  addItemRow({ item: 'Sample item', unit: 'pcs', rate: '10.00', total: '20.00' });
  addItemRow({ item: 'Workshop time', unit: 'hours', rate: '15.00', total: '30.00' });
  showStatus(billingStatus, 'Sample information added. No data will be submitted.');
});

setDefaultDates(requestForm);
setDefaultDates(billingForm);
addItemRow();

