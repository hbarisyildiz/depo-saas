window.DepoSaas = window.DepoSaas || {};

const stockTraceFallbackModel = {
  productId: 'ilc-001',
  productName: 'Ates dusurucu surup',
  productCode: 'ILC-001',
  subtitle: 'Stok karti, son gorulme izi ve kritik tarih ozeti',
  summary: [{ label: 'Mevcut adet', value: '124' }],
  criticalDates: [{ label: 'Son giris', value: 'Bugun 08:20' }],
  notes: ['Urun depoda ve son gorulme kaydi guncel.'],
  timeline: [{ time: 'Bugun 10:42', note: 'Ilac dolabi alaninda son gorulme kaydi alindi.' }],
  side: { bullets: ['Son gorulen yer'], note: 'Canli sinyal ile urun arama bu ekranda degil.' },
};

const renderStockTracePage = window.DepoSaas.renderStockTracePage;
const stockTraceModels = window.DepoSaas.stockTraceModels || {};

function getRequestedProductId() {
  const params = new URLSearchParams(window.location.search);
  return params.get('productId') || '';
}

function getStockTraceModel() {
  const requestedProductId = getRequestedProductId();
  if (requestedProductId) {
    // Bilinmeyen urun icin baska urunun ozetine dusmek yaniltici olur; bos-state gosterilir.
    return stockTraceModels[requestedProductId] || null;
  }

  return window.DepoSaas.stockTraceModel || stockTraceFallbackModel;
}

function renderStockTraceEmptyState(message, actionHref, actionLabel) {
  const text = message || 'Bu urun icin stok ozeti kaydi bulunamadi.';
  const href = actionHref || './stocks.html';
  const label = actionLabel || 'Stoklara don';
  return `
    <section class="panel panel-main-detail" aria-labelledby="stock-trace-title">
      <div class="panel-head panel-head--tight">
        <div><h2 id="stock-trace-title">Stok detayi</h2><p>${text}</p></div>
        <div class="panel-head-actions"><a class="mini-action" href="${href}">${label}</a></div>
      </div>
    </section>
  `;
}

function hasAuthToken() {
  const auth = window.DepoSaas.auth;
  return Boolean(auth && auth.getToken && auth.getToken());
}

function formatTraceDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('tr-TR', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(date);
}

function mapDetailToTraceModel(detail) {
  const trace = detail.traceSummary || {};
  const rfid = detail.rfidSummary || {};
  return {
    productId: detail.productId,
    productName: detail.productName,
    productCode: detail.productCode,
    subtitle: 'Stok karti, alan ozeti ve son hareket ozeti',
    summary: [
      { label: 'Mevcut adet', value: String(detail.quantity) },
      { label: 'Alan ozeti', value: trace.areaLabel || '-' },
      { label: 'Son iz ozeti', value: formatTraceDate(trace.lastMovementAt) },
      { label: 'RFID dagilimi', value: (rfid.taggedQuantity || 0) + ' / ' + (rfid.manualQuantity || 0) },
    ],
    criticalDates: [
      { label: 'Son giris', value: formatTraceDate(trace.lastInboundAt) },
      { label: 'Son cikis', value: formatTraceDate(trace.lastOutboundAt) },
      { label: 'Ilk kayit', value: formatTraceDate(detail.firstMovementAt) },
      { label: 'Bulunamama suresi', value: '-' },
    ],
    notes: [
      'Bu ekran tek bir birimi degil, secili urunun stok ozetini gosterir.',
      'Alan ozeti son hareket baglamidir; tum stokun tek yerde oldugu anlamina gelmez.',
    ],
    timeline: !(detail.recentMovements || []).length
      ? [{ time: '-', note: 'Bu urun icin henuz hareket kaydi bulunmuyor. Giris / cikis ekranindan ilk hareketi olusturabilirsiniz.' }]
      : (detail.recentMovements || []).map(function (m) {
      const direction = m.type === 'in' ? 'Giris' : 'Cikis';
      const location = m.locationLabel ? ' (' + m.locationLabel + ')' : '';
      return {
        time: formatTraceDate(m.occurredAt),
        note: direction + ': ' + m.quantity + ' adet' + location + (m.note ? ' - ' + m.note : ''),
      };
    }),
    side: {
      bullets: ['Urun seviyesi ozet', 'Son hareketler', 'Tekil stok gecisi'],
      note: 'Bu ekran urun bazli stok ozetidir. Tek tek RFID/EPC takibi Tekil stok ekraninda calisir.',
    },
  };
}

async function fetchTraceDetail(productId) {
  const config = window.DepoSaas.apiConfig;
  const auth = window.DepoSaas.auth;
  const token = auth && auth.getToken ? auth.getToken() : null;
  if (!config || !token) return null;

  const response = await fetch(config.baseUrl + '/inventory/stock-summary/' + encodeURIComponent(productId), {
    headers: { Accept: 'application/json', Authorization: 'Bearer ' + token },
  });
  if (!response.ok) return null;
  return mapDetailToTraceModel(await response.json());
}

async function initStockTracePage() {
  const mount = document.getElementById('stock-trace-page');
  if (!mount || !renderStockTracePage) return;

  const requestedProductId = getRequestedProductId();
  if (requestedProductId) {
    try {
      const liveModel = await fetchTraceDetail(requestedProductId);
      if (liveModel) {
        mount.innerHTML = renderStockTracePage(liveModel);
        return;
      }
    } catch {
      // endpoint yoksa statik modele dusulur (gecis stratejisi)
    }
  }

  const model = getStockTraceModel();
  if (model) {
    mount.innerHTML = renderStockTracePage(model);
    return;
  }

  // UUID'li gercek urun ama oturum yok: yaniltici "kayit yok" yerine girise yonlendir.
  mount.innerHTML = !hasAuthToken()
    ? renderStockTraceEmptyState(
        'Bu urunun detayini gormek icin giris yapmalisiniz.',
        './login.html',
        'Giris yap',
      )
    : renderStockTraceEmptyState();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initStockTracePage, { once: true });
} else {
  initStockTracePage();
}
