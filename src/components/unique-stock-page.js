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

window.DepoSaas.renderUniqueStockLayout = function renderUniqueStockLayout(model) {
  return `
    <section class="panel panel-main-detail panel-units-main" aria-labelledby="units-title">
      <div class="panel-head panel-head--tight">
        <div>
          <h2 id="units-title">Tekil birim listesi</h2>
          <p>Her fiziksel stok birimini ayri satirda gor, filtrele ve secili birimin detayina in</p>
        </div>
        <div class="panel-head-actions">
          <div class="panel-meta">${model.summaryLabel}</div>
          <a class="mini-action mini-action--strong" href="./stocks.html">Stok ozetine don</a>
        </div>
      </div>

      <div class="products-toolbar units-toolbar">
        <select>
          <option ${model.filters.product === 'Tum urunler' ? 'selected' : ''}>Tum urunler</option>
          <option>Serum seti</option>
          <option>Ates dusurucu surup</option>
          <option>Kedi vitamin damlasi</option>
        </select>
        <select>
          <option ${model.filters.rfidMode === 'Tumu' ? 'selected' : ''}>RFID ve manuel</option>
          <option>Sadece RFID</option>
          <option>Sadece RFID'siz</option>
        </select>
        <select>
          <option ${model.filters.area === 'Tum alanlar' ? 'selected' : ''}>Tum alanlar</option>
          <option>Ilac dolabi</option>
          <option>Ana raf</option>
          <option>Arka oda</option>
        </select>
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
        <a class="row-action" href="./stock-trace.html">Stok detayini ac</a>
        <a class="row-action row-action--muted" href="./entry-exit.html">Giris / cikis ac</a>
      </div>
    </section>
  `;
};
