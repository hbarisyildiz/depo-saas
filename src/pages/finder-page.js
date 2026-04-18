window.DepoSaas = window.DepoSaas || {};

const finderFallbackModel = {
  searchText: 'Ates dusurucu surup',
  area: 'Tum alanlar',
  records: [
    {
      id: 'ilc-001',
      product: 'Ates dusurucu surup',
      lastSeenLocation: 'Ilac dolabi',
      seenAt: 'Bugun 10:42',
      freshnessLabel: 'Guncel',
      freshnessTone: 'ok',
      rfidState: 'Bagli',
      lastInboundAt: 'Bugun 08:20',
      lastOutboundAt: 'Kayit yok',
      note: 'Bu urun en son Ilac dolabi alaninda gorulmus.',
    },
  ],
};

const finderModel = window.DepoSaas.finderModel || finderFallbackModel;
const renderFinderLayout = window.DepoSaas.renderFinderLayout;
const renderFinderRows = window.DepoSaas.renderFinderRows;
const renderFinderSide = window.DepoSaas.renderFinderSide;

let selectedId = finderModel.records[0] ? finderModel.records[0].id : null;

function getSelectedRecord() {
  return finderModel.records.find((item) => item.id === selectedId) || finderModel.records[0];
}

function updateFinderRows() {
  const body = document.getElementById('finder-body-rows');
  if (!body) return;
  body.innerHTML = renderFinderRows(finderModel.records, selectedId);
}

function updateFinderSide() {
  const side = document.getElementById('finder-side-card');
  if (!side) return;
  side.innerHTML = renderFinderSide(getSelectedRecord());
}

function bindFinderEvents() {
  const body = document.getElementById('finder-body-rows');
  if (!body || body.dataset.bound === 'true') return;

  body.addEventListener('click', function (event) {
    const row = event.target.closest('[data-finder-id]');
    if (!row) return;
    selectedId = row.getAttribute('data-finder-id');
    updateFinderRows();
    updateFinderSide();
  });

  body.dataset.bound = 'true';
}

function initFinderPage() {
  const mount = document.getElementById('finder-page');
  if (!mount || !renderFinderLayout || !renderFinderRows || !renderFinderSide) return;

  mount.innerHTML = renderFinderLayout(finderModel);
  updateFinderRows();
  updateFinderSide();
  bindFinderEvents();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initFinderPage, { once: true });
} else {
  initFinderPage();
}
