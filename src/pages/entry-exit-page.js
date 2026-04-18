window.DepoSaas = window.DepoSaas || {};

const entryExitFallbackModel = {
  summaryCount: 'Bugun 18 islem',
  operationType: 'Giris',
  productName: 'Ates dusurucu surup',
  productCode: 'ILC-001',
  quantity: '24',
  area: 'Ilac dolabi',
  dataType: 'Urun bazli',
  rows: [{ id: 'row-1', product: 'Ates dusurucu surup', quantity: '24', area: 'Ilac dolabi', type: 'Urun bazli' }],
  side: { lineCount: '1', totalQuantity: '24', operationType: 'Giris', note: 'Bu akista kullanici yorulmaz.' },
};

const entryExitModel = window.DepoSaas.entryExitModel || entryExitFallbackModel;
const renderEntryExitLayout = window.DepoSaas.renderEntryExitLayout;
const renderEntryRows = window.DepoSaas.renderEntryRows;
const renderEntrySide = window.DepoSaas.renderEntrySide;

function updateEntryRows() {
  const body = document.getElementById('entry-rows-body');
  if (!body) return;
  body.innerHTML = renderEntryRows(entryExitModel.rows);
}

function updateEntrySide() {
  const side = document.getElementById('entry-side-card');
  if (!side) return;
  side.innerHTML = renderEntrySide(entryExitModel);
}

function initEntryExitPage() {
  const mount = document.getElementById('entry-page');
  if (!mount || !renderEntryExitLayout || !renderEntryRows || !renderEntrySide) return;

  mount.innerHTML = renderEntryExitLayout(entryExitModel);
  updateEntryRows();
  updateEntrySide();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initEntryExitPage, { once: true });
} else {
  initEntryExitPage();
}
