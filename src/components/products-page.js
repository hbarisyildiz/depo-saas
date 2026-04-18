window.DepoSaas = window.DepoSaas || {};

function renderProductsRowsMarkup(items, selectedId) {
  return items
    .map(
      (item) => `
        <tr data-product-id="${item.id}" class="${item.id === selectedId ? 'is-selected' : ''}">
          <td><strong>${item.name}</strong></td>
          <td>${item.code}</td>
          <td>${item.category}</td>
          <td><span class="status-pill ${item.statusTone}">${item.status}</span></td>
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
          <p>Urun adi, kod, barkod, kategori, birim ve aktif/pasif durumu</p>
        </div>
        <div class="panel-head-actions">
          <div class="panel-meta">684 urun</div>
          <button type="button" class="mini-action mini-action--strong" data-demo-action="Yeni urun karti girisi acildi.">Yeni kart</button>
        </div>
      </div>

      <div class="products-toolbar">
        <input type="text" value="" placeholder="Urun adi, kod veya barkod ara" />
        <select>
          <option>Tum durumlar</option>
          <option>Sadece aktif</option>
          <option>Sadece pasif</option>
        </select>
        <select>
          <option>Tum kategoriler</option>
          <option>Ilac</option>
          <option>Bakim</option>
          <option>Sarf</option>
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

window.DepoSaas.renderProductSide = function renderProductSide(product) {
  return `
    <section class="detail-section detail-section--tight detail-section--first">
      <h3>${product.name}</h3>
      <div class="detail-grid detail-grid--single">
        <article class="detail-metric">
          <span>Urun kodu</span>
          <strong>${product.code}</strong>
        </article>
        <article class="detail-metric">
          <span>Barkod</span>
          <strong>${product.barcode}</strong>
        </article>
        <article class="detail-metric">
          <span>RFID kullanimi</span>
          <strong>${product.rfidUsage}</strong>
        </article>
        <article class="detail-metric">
          <span>RFID'li stok</span>
          <strong>${product.taggedCount}</strong>
        </article>
        <article class="detail-metric">
          <span>RFID'siz stok</span>
          <strong>${product.untaggedCount}</strong>
        </article>
        <article class="detail-metric">
          <span>Kategori</span>
          <strong>${product.category}</strong>
        </article>
        <article class="detail-metric">
          <span>Birim</span>
          <strong>${product.unit}</strong>
        </article>
      </div>
    </section>

    <section class="detail-section detail-section--tight">
      <h3>Hizli kart girisi</h3>
      <div class="field-grid field-grid--dense">
        <label>
          Urun adi
          <input value="" placeholder="Yeni urun adi" />
        </label>
        <label>
          Urun kodu
          <input value="" placeholder="URN-001" />
        </label>
      </div>
      <div class="field-grid field-grid--dense">
        <label>
          Barkod
          <input value="" placeholder="869..." />
        </label>
        <label>
          RFID kullanimi
          <select>
            <option>Kullaniliyor</option>
            <option>Kismi</option>
            <option>Yok</option>
          </select>
        </label>
      </div>
      <div class="field-grid field-grid--dense">
        <label>
          Kategori
          <input value="" placeholder="Kategori" />
        </label>
        <label>
          RFID'li stok
          <input value="" placeholder="0" />
        </label>
      </div>
      <div class="field-grid field-grid--dense">
        <label>
          Birim
          <select>
            <option>adet</option>
            <option>kutu</option>
            <option>paket</option>
            <option>gram</option>
          </select>
        </label>
        <label>
          RFID'siz stok
          <input value="" placeholder="0" />
        </label>
      </div>
      <div class="field-grid field-grid--dense">
        <label>
          Durum
          <select>
            <option>Aktif</option>
            <option>Pasif</option>
          </select>
        </label>
      </div>
    </section>

    <section class="detail-section detail-section--tight">
      <h3>Hizli aksiyon</h3>
      <div class="action-stack">
        <button type="button" class="row-action" data-demo-action="Urun karti kaydedildi.">Karti kaydet</button>
        <button type="button" class="row-action row-action--muted" data-demo-action="Urun pasif duruma alindi.">Pasife al</button>
      </div>
    </section>
  `;
};
