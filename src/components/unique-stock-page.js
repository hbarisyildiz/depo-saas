window.DepoSaas = window.DepoSaas || {};

function renderUniqueStockRowsMarkup(items, selectedId) {
  return items
    .map(
      (item) => `
        <tr data-unit-id="${item.id}" class="${item.id === selectedId ? 'is-selected' : ''}">
          <td><strong>${item.productName}</strong></td>
          <td>${item.unitCode}</td>
          <td>${item.trackingType}</td>
          <td>${item.area}</td>
          <td>${item.seenAt}</td>
          <td><span class="status-pill ${item.statusTone}">${item.statusLabel}</span></td>
        </tr>
      `,
    )
    .join('');
}

function renderProductSearchOptions(items) {
  const seen = {};

  return items
    .map(function (item) {
      const label = item.productName;
      if (!label || seen[label]) return '';
      seen[label] = true;
      return `<option value="${label}"></option>`;
    })
    .join('');
}

function renderTrackingSearchOptions(items) {
  const seen = {};

  return items
    .map(function (item) {
      const label = item.trackingType;
      if (!label || seen[label]) return '';
      seen[label] = true;
      return `<option value="${label}"></option>`;
    })
    .join('');
}

function renderAreaSearchOptions(items) {
  const seen = {};

  return items
    .map(function (item) {
      const label = item.area;
      if (!label || seen[label]) return '';
      seen[label] = true;
      return `<option value="${label}"></option>`;
    })
    .join('');
}

window.DepoSaas.renderUniqueStockLayout = function renderUniqueStockLayout(model) {
  const stockSummaryHref = model.productId ? './stocks.html?productId=' + encodeURIComponent(model.productId) : './stocks.html';
  const sourceItems = model.allRows || model.rows;
  return `
    <section class="panel panel-main-detail panel-units-main" aria-labelledby="units-title">
      <div class="panel-head panel-head--tight">
        <div>
          <h2 id="units-title">Tekil birim listesi</h2>
          <p>Her fiziksel stok birimini ayri satirda gor, filtrele ve secili birimin detayina in</p>
        </div>
        <div class="panel-head-actions">
          <div class="panel-meta">${model.summaryLabel}</div>
          <a class="mini-action mini-action--strong" href="${stockSummaryHref}">Stok ozetine don</a>
        </div>
      </div>

      <div class="products-toolbar units-toolbar">
        <input
          type="text"
          id="unique-stock-product-search"
          list="unique-stock-product-options"
          value="${model.filters.product === 'Tum urunler' ? '' : model.filters.product}"
          placeholder="Urun ara veya yaz"
        />
        <datalist id="unique-stock-product-options">${renderProductSearchOptions(sourceItems)}</datalist>
        <input
          type="text"
          id="unique-stock-rfid-filter"
          list="unique-stock-rfid-options"
          value="${model.filters.rfidMode === 'Tumu' ? '' : model.filters.rfidMode}"
          placeholder="Izleme tipi ara"
        />
        <datalist id="unique-stock-rfid-options">
          <option value="RFID"></option>
          <option value="RFID yok"></option>
          ${renderTrackingSearchOptions(sourceItems)}
        </datalist>
        <input
          type="text"
          id="unique-stock-area-filter"
          list="unique-stock-area-options"
          value="${model.filters.area === 'Tum alanlar' ? '' : model.filters.area}"
          placeholder="Alan ara"
        />
        <datalist id="unique-stock-area-options">${renderAreaSearchOptions(sourceItems)}</datalist>
      </div>

      <div class="table-wrap table-wrap--compact">
        <table>
          <thead>
            <tr>
              <th>Urun</th>
              <th>Birim kodu</th>
              <th>Izleme</th>
              <th>Alan</th>
              <th>Son gorulme</th>
              <th>Durum</th>
            </tr>
          </thead>
          <tbody id="unique-stock-body"></tbody>
        </table>
      </div>
    </section>

    <aside class="panel panel-side-detail panel-units-side" aria-labelledby="units-side-title">
      <div class="panel-head panel-head--tight panel-head--with-action">
        <div>
          <h2 id="units-side-title">Secili birim</h2>
          <p>Tekil stok birimi detayi</p>
        </div>
        <button type="button" class="mini-action" data-detail-toggle>Detayi gizle</button>
      </div>
      <div class="detail-card" id="unique-stock-side-card"></div>
    </aside>
  `;
};

window.DepoSaas.renderUniqueStockRows = function renderUniqueStockRows(items, selectedId) {
  return renderUniqueStockRowsMarkup(items, selectedId);
};

window.DepoSaas.renderUniqueStockSide = function renderUniqueStockSide(item) {
  const productQuery = item && item.productId ? '?productId=' + encodeURIComponent(item.productId) : '';
  return `
    <section class="detail-section detail-section--tight detail-section--first">
      <h3>${item.productName}</h3>
      <div class="detail-grid detail-grid--single">
        <article class="detail-metric"><span>Birim kodu</span><strong>${item.unitCode}</strong></article>
        <article class="detail-metric"><span>EPC / Tekil kimlik</span><strong>${item.epc}</strong></article>
        <article class="detail-metric"><span>Barkod</span><strong>${item.barcode}</strong></article>
        <article class="detail-metric"><span>Izleme tipi</span><strong>${item.trackingType}</strong></article>
        <article class="detail-metric"><span>Son gorulen yer</span><strong>${item.area}</strong></article>
        <article class="detail-metric"><span>Son gorulme</span><strong>${item.seenAt}</strong></article>
        <article class="detail-metric"><span>Son giris</span><strong>${item.inboundAt}</strong></article>
        <article class="detail-metric"><span>Son cikis</span><strong>${item.outboundAt}</strong></article>
      </div>
    </section>
    <section class="detail-section detail-section--tight">
      <h3>Durum notu</h3>
      <p>${item.movementNote}</p>
    </section>
    <section class="detail-section detail-section--tight">
      <h3>Hizli aksiyon</h3>
      <div class="action-stack">
        <a class="row-action" href="./stock-trace.html${productQuery}">Stok detayini ac</a>
        <a class="row-action row-action--muted" href="./entry-exit.html">Giris / cikis ac</a>
      </div>
    </section>
  `;
};
