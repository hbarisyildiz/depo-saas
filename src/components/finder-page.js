window.DepoSaas = window.DepoSaas || {};

function renderFinderRowsMarkup(items, selectedId) {
  return items
    .map(
      (item) => `
        <tr data-finder-id="${item.id}" class="${item.id === selectedId ? 'is-selected' : ''}">
          <td>${item.product}</td>
          <td>${item.lastSeenLocation}</td>
          <td>${item.seenAt}</td>
          <td><span class="status-pill ${item.freshnessTone}">${item.freshnessLabel}</span></td>
        </tr>
      `,
    )
    .join('');
}

window.DepoSaas.renderFinderLayout = function renderFinderLayout(model) {
  return `
    <section class="panel panel-main-detail panel-finder-main" aria-labelledby="finder-title">
      <div class="panel-head panel-head--tight">
        <div>
          <h2 id="finder-title">Urun izi</h2>
          <p>Urun bazli son iz ozetini goster; tek tek fiziksel birimler Tekil stok ekraninda izlenir</p>
        </div>
        <div class="panel-meta">Son iz kayitlari</div>
      </div>

      <div class="products-toolbar finder-toolbar">
        <input type="text" value="${model.searchText}" placeholder="Urun adi, kod veya barkod ara" />
        <select>
          <option ${model.area === 'Tum alanlar' ? 'selected' : ''}>Tum alanlar</option>
          <option ${model.area === 'Ilac dolabi' ? 'selected' : ''}>Ilac dolabi</option>
          <option ${model.area === 'Ana raf' ? 'selected' : ''}>Ana raf</option>
          <option ${model.area === 'Arka oda' ? 'selected' : ''}>Arka oda</option>
        </select>
        <button type="button" class="toolbar-button" data-demo-action="Arama filtresi uygulandi.">Ara</button>
      </div>

      <div class="detail-page-body finder-body">
        <section class="detail-block">
          <div class="block-head">
            <h3>Son gorulen kayitlar</h3>
          </div>
          <div class="signal-table-wrap">
            <table class="compact-table">
              <thead>
                <tr>
                  <th>Urun</th>
                  <th>Son gorulen yer</th>
                  <th>Zaman</th>
                  <th>Durum</th>
                </tr>
              </thead>
              <tbody id="finder-body-rows"></tbody>
            </table>
          </div>
        </section>
      </div>
    </section>

    <aside class="panel panel-side-detail panel-finder-side" aria-labelledby="finder-side-title">
      <div class="panel-head panel-head--tight panel-head--with-action">
        <div>
          <h2 id="finder-side-title">Secili urun</h2>
          <p>Yorum ve yonlendirme</p>
        </div>
        <button type="button" class="mini-action" data-detail-toggle>Detayi gizle</button>
      </div>
      <div class="detail-card" id="finder-side-card"></div>
    </aside>
  `;
};

window.DepoSaas.renderFinderRows = function renderFinderRows(items, selectedId) {
  return renderFinderRowsMarkup(items, selectedId);
};

window.DepoSaas.renderFinderSide = function renderFinderSide(item) {
  const productQuery = item && item.id ? '?productId=' + encodeURIComponent(item.id) : '';
  return `
    <section class="detail-section detail-section--tight detail-section--first">
      <h3>${item.product}</h3>
      <div class="detail-grid detail-grid--single">
        <article class="detail-metric">
          <span>Son gorulen yer</span>
          <strong>${item.lastSeenLocation}</strong>
        </article>
        <article class="detail-metric">
          <span>Son gorulme</span>
          <strong>${item.seenAt}</strong>
        </article>
        <article class="detail-metric">
          <span>RFID politikasi</span>
          <strong>${item.rfidState}</strong>
        </article>
        <article class="detail-metric">
          <span>Son giris</span>
          <strong>${item.lastInboundAt}</strong>
        </article>
        <article class="detail-metric">
          <span>Son cikis</span>
          <strong>${item.lastOutboundAt}</strong>
        </article>
      </div>
    </section>

    <section class="detail-section detail-section--tight">
      <h3>Web yorumu</h3>
      <p>${item.note}</p>
    </section>

    <section class="detail-section detail-section--tight">
      <h3>Hizli aksiyon</h3>
      <div class="action-stack">
        <a class="row-action" href="./stock-trace.html${productQuery}">Stok kartini ac</a>
        <a class="row-action row-action--muted" href="./unique-stock.html${productQuery}">Tekil stoklari ac</a>
        <a class="row-action row-action--muted" href="./quick-count.html">Hizli sayimi ac</a>
      </div>
    </section>
  `;
};
