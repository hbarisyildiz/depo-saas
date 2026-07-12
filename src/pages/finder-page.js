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

// Oturum varken demo "son gorulme" verisi gosterilmez; bu ekran RFID izlerine dayanir
// ve o katman Faz 3'te geliyor. Canli ekranlarin yaninda sahte iz yaniltici olur.
const finderLiveMode = Boolean(
  window.DepoSaas.auth &&
    window.DepoSaas.auth.getToken &&
    window.DepoSaas.auth.getToken(),
);

const staticFinderModel = window.DepoSaas.finderModel || finderFallbackModel;
const finderModel = finderLiveMode
  ? { ...staticFinderModel, records: [] }
  : staticFinderModel;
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
  if (!finderModel.records.length) {
    body.innerHTML =
      '<tr><td colspan="5">Son gorulme izleri RFID katmaniyla birlikte gelecek. ' +
      'Cihazlar devreye alininca urunlerin son iz kayitlari burada listelenecek.</td></tr>';
    return;
  }
  body.innerHTML = renderFinderRows(finderModel.records, selectedId);
}

function updateFinderSide() {
  const side = document.getElementById('finder-side-card');
  if (!side) return;
  const record = getSelectedRecord();
  if (!record) {
    side.innerHTML =
      '<section class="detail-section detail-section--tight detail-section--first"><h3>Secili kayit</h3><p>Son gorulme takibi RFID katmaniyla aktiflesecek.</p></section>';
    return;
  }
  side.innerHTML = renderFinderSide(record);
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
