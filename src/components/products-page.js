window.DepoSaas = window.DepoSaas || {};

const escapeProductsHtml =
  window.DepoSaas.escapeHtml ||
  function escapeProductsHtmlFallback(value) {
    return value === null || value === undefined ? '' : String(value);
  };

function renderProductsRowsMarkup(items, selectedId) {
  const esc = escapeProductsHtml;
  return items
    .map(
      (item) => `
        <tr data-product-id="${esc(item.id)}" class="${item.id === selectedId ? 'is-selected' : ''}">
          <td><strong>${esc(item.name)}</strong></td>
          <td>${esc(item.code)}</td>
          <td>${esc(item.category)}</td>
          <td><span class="status-pill ${esc(item.statusTone)}">${esc(item.status)}</span></td>
        </tr>
      `,
    )
    .join('');
}

window.DepoSaas.renderProductsLayout = function renderProductsLayout() {
  return `
    <section class="panel panel-main-detail panel-products-main" aria-labelledby="products-title">
      <div class="panel-head panel-head--tight">
        <div>
          <h2 id="products-title">Urun listesi</h2>
          <p>Urun adi, kod, barkod, kategori, birim ve aktif/arsiv durumu</p>
        </div>
        <div class="panel-head-actions">
          <div class="panel-meta" id="products-total-meta">-</div>
          <button type="button" class="mini-action mini-action--strong" id="products-new">Yeni kart</button>
        </div>
      </div>

      <div class="products-toolbar">
        <input type="text" value="" placeholder="Urun adi, kod veya barkod ara" id="products-search-input" />
        <select id="products-status-filter" aria-label="Durum filtresi">
          <option value="active">Sadece aktif</option>
          <option value="archived">Sadece arsiv</option>
          <option value="all">Tum durumlar</option>
        </select>
      </div>

      <div class="table-wrap table-wrap--compact">
        <table>
          <thead>
            <tr>
              <th>Urun</th>
              <th>Kod</th>
              <th>Kategori</th>
              <th>Durum</th>
            </tr>
          </thead>
          <tbody id="products-body"></tbody>
        </table>
      </div>
    </section>

    <aside class="panel panel-side-detail panel-products-side" aria-labelledby="product-side-title">
      <div class="panel-head panel-head--tight panel-head--with-action">
        <div>
          <h2 id="product-side-title">Secili urun</h2>
          <p>Kart ozeti ve hizli duzenleme</p>
        </div>
        <button type="button" class="mini-action" data-detail-toggle>Detayi gizle</button>
      </div>
      <div class="detail-card" id="products-side-card"></div>
    </aside>
  `;
};

window.DepoSaas.renderProductsRows = function renderProductsRows(items, selectedId) {
  return renderProductsRowsMarkup(items, selectedId);
};

window.DepoSaas.renderProductSide = function renderProductSide(product, options) {
  const esc = escapeProductsHtml;
  const isCreate = Boolean(options && options.mode === 'create');
  const source = isCreate
    ? { name: '', code: '', barcode: '', rfidPolicyValue: 'optional', category: '', unit: 'adet' }
    : product;
  const productQuery = !isCreate && product && product.id ? '?productId=' + encodeURIComponent(product.id) : '';

  const header = isCreate
    ? '<h3>Yeni urun karti</h3>'
    : `
      <h3>${esc(product.name)}</h3>
      <div class="detail-grid detail-grid--single">
        <article class="detail-metric"><span>Urun kodu</span><strong>${esc(product.code)}</strong></article>
        <article class="detail-metric"><span>Barkod</span><strong>${esc(product.barcode || '-')}</strong></article>
        <article class="detail-metric"><span>RFID politikasi</span><strong>${esc(product.rfidPolicy)}</strong></article>
        <article class="detail-metric"><span>Kategori</span><strong>${esc(product.category || '-')}</strong></article>
        <article class="detail-metric"><span>Birim</span><strong>${esc(product.unit)}</strong></article>
      </div>
    `;

  function selected(value, expected) {
    return value === expected ? 'selected' : '';
  }

  return `
    <section class="detail-section detail-section--tight detail-section--first">
      ${header}
    </section>

    <section class="detail-section detail-section--tight">
      <h3>${isCreate ? 'Kart bilgileri' : 'Karti duzenle'}</h3>
      <div class="field-grid field-grid--dense">
        <label>
          Urun adi
          <input id="product-form-name" value="${esc(source.name)}" placeholder="Urun adi" maxlength="200" />
        </label>
        <label>
          Urun kodu
          <input id="product-form-code" value="${esc(source.code)}" placeholder="URN-001" maxlength="64" />
        </label>
      </div>
      <div class="field-grid field-grid--dense">
        <label>
          Barkod
          <input id="product-form-barcode" value="${esc(source.barcode || '')}" placeholder="869..." maxlength="64" />
        </label>
        <label>
          RFID politikasi
          <select id="product-form-rfid">
            <option value="optional" ${selected(source.rfidPolicyValue, 'optional')}>Opsiyonel</option>
            <option value="none" ${selected(source.rfidPolicyValue, 'none')}>Yok</option>
            <option value="required" ${selected(source.rfidPolicyValue, 'required')}>Zorunlu</option>
          </select>
        </label>
      </div>
      <div class="field-grid field-grid--dense">
        <label>
          Kategori
          <input id="product-form-category" value="${esc(source.category || '')}" placeholder="Kategori" maxlength="100" />
        </label>
        <label>
          Birim
          <input id="product-form-unit" value="${esc(source.unit)}" placeholder="adet" maxlength="30" />
        </label>
      </div>
      <div class="panel-meta" id="products-status-msg" role="status" style="min-height: 20px; margin-top: 8px;"></div>
    </section>

    <section class="detail-section detail-section--tight">
      <h3>Hizli aksiyon</h3>
      <div class="action-stack">
        <button type="button" class="row-action" id="product-save">${isCreate ? 'Karti olustur' : 'Degisiklikleri kaydet'}</button>
        ${
          isCreate
            ? ''
            : `
        <a class="row-action row-action--muted" href="./stock-trace.html${productQuery}">Stok detayini ac</a>
        <button type="button" class="row-action row-action--muted" id="product-archive">${product.statusValue === 'archived' ? 'Aktife al' : 'Arsive al'}</button>
        `
        }
      </div>
    </section>
  `;
};
