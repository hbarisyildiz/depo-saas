window.DepoSaas = window.DepoSaas || {};

function renderEntryRowsMarkup(items) {
  return items
    .map(
      (item) => `
        <tr data-entry-row-id="${item.id}">
          <td>${item.product}</td>
          <td>${item.quantity}</td>
          <td>${item.area}</td>
          <td>${item.type}</td>
        </tr>
      `,
    )
    .join('');
}

window.DepoSaas.renderEntryExitLayout = function renderEntryExitLayout(model) {
  return `
    <section class="panel panel-form panel-entry-main" aria-labelledby="entry-title">
      <div class="panel-head panel-head--tight">
        <div>
          <h2 id="entry-title">Hizli islem</h2>
          <p>Kucuk pakette karmasik belge yerine hizli stok girisi ve cikisi</p>
        </div>
        <div class="panel-head-actions">
          <div class="panel-meta">${model.summaryCount}</div>
          <a class="mini-action mini-action--strong" href="./stocks.html">Islemi kaydet</a>
          <button type="button" class="mini-action" data-open-detail>Detayi goster</button>
        </div>
      </div>

      <div class="form-shell">
        <section class="form-section">
          <h3>Islem tipi</h3>
          <div class="segmented-row">
            <button type="button" class="segment ${model.operationType === 'Giris' ? 'is-active' : ''}">Giris</button>
            <button type="button" class="segment ${model.operationType === 'Cikis' ? 'is-active' : ''}">Cikis</button>
          </div>
        </section>

        <section class="form-section">
          <h3>Urun secimi</h3>
          <div class="field-grid field-grid--dense field-grid--triple">
            <label>
              Urun ara
              <input value="${model.productName}" />
            </label>
            <label>
              Barkod / kod
              <input value="${model.productCode}" />
            </label>
            <label>
              Adet
              <input value="${model.quantity}" />
            </label>
          </div>
        </section>

        <section class="form-section">
          <h3>Islem baglami</h3>
          <div class="field-grid field-grid--dense">
            <label>
              Alan
              <select>
                <option ${model.area === 'Ilac dolabi' ? 'selected' : ''}>Ilac dolabi</option>
                <option ${model.area === 'Ana raf' ? 'selected' : ''}>Ana raf</option>
                <option ${model.area === 'Arka oda' ? 'selected' : ''}>Arka oda</option>
              </select>
            </label>
            <label>
              Veri tipi
              <select>
                <option ${model.dataType === 'Urun bazli' ? 'selected' : ''}>Urun bazli</option>
                <option ${model.dataType === 'RFID bazli' ? 'selected' : ''}>RFID bazli</option>
                <option ${model.dataType === 'Barkod bazli' ? 'selected' : ''}>Barkod bazli</option>
              </select>
            </label>
          </div>
        </section>

        <section class="form-section">
          <h3>Satirlar</h3>
          <div class="signal-table-wrap">
            <table class="compact-table">
              <thead>
                <tr>
                  <th>Urun</th>
                  <th>Adet</th>
                  <th>Alan</th>
                  <th>Tip</th>
                </tr>
              </thead>
              <tbody id="entry-rows-body"></tbody>
            </table>
          </div>
        </section>
      </div>
    </section>

    <aside class="panel panel-side-detail panel-entry-side" aria-labelledby="entry-side-title">
      <div class="panel-head panel-head--tight panel-head--with-action">
        <div>
          <h2 id="entry-side-title">Islem ozeti</h2>
          <p>Kayit oncesi kisa kontrol</p>
        </div>
        <button type="button" class="mini-action" data-detail-toggle>Detayi gizle</button>
      </div>
      <div class="detail-card" id="entry-side-card"></div>
    </aside>
  `;
};

window.DepoSaas.renderEntryRows = function renderEntryRows(items) {
  return renderEntryRowsMarkup(items);
};

window.DepoSaas.renderEntrySide = function renderEntrySide(model) {
  return `
    <section class="detail-section detail-section--tight detail-section--first">
      <h3>Toplam satir</h3>
      <div class="detail-grid detail-grid--single">
        <article class="detail-metric">
          <span>Satir sayisi</span>
          <strong>${model.side.lineCount}</strong>
        </article>
        <article class="detail-metric">
          <span>Toplam adet</span>
          <strong>${model.side.totalQuantity}</strong>
        </article>
        <article class="detail-metric">
          <span>Islem tipi</span>
          <strong>${model.side.operationType}</strong>
        </article>
      </div>
    </section>

    <section class="detail-section detail-section--tight">
      <h3>Not</h3>
      <p>${model.side.note}</p>
    </section>

    <section class="detail-section detail-section--tight">
      <h3>Hizli aksiyon</h3>
      <div class="action-stack">
        <button type="button" class="row-action" data-demo-action="Yeni satir eklendi.">Satir ekle</button>
        <button type="button" class="row-action row-action--muted" data-demo-action="Form temizlendi.">Formu temizle</button>
      </div>
    </section>
  `;
};
