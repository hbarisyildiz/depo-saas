window.DepoSaas = window.DepoSaas || {};

function renderQuickCountMetrics(items) {
  return items.map((item) => `<article class="detail-metric"><span>${item.label}</span><strong>${item.value}</strong></article>`).join('');
}

function renderQuickCountRows(items) {
  return items
    .map(
      (item) => `
        <tr>
          <td><span class="status-pill ${item.tone}">${item.status}</span></td>
          <td>${item.product}</td>
          <td>${item.quantity}</td>
          <td>${item.note}</td>
        </tr>
      `,
    )
    .join('');
}

function renderQuickCountList(items) {
  return items.map((item) => `<li>${item}</li>`).join('');
}

window.DepoSaas.renderQuickCountMetrics = renderQuickCountMetrics;
window.DepoSaas.renderQuickCountRows = renderQuickCountRows;

window.DepoSaas.renderQuickCountPage = function renderQuickCountPage(model) {
  return `
    <section class="panel panel-main-detail panel-count-main" aria-labelledby="count-title">
      <div class="panel-head panel-head--tight">
        <div>
          <h2 id="count-title">Sayim oturumu</h2>
          <p>Detayli denetim degil, sahadaki mevcut stok resmini hizlica dogrulama akisi</p>
        </div>
        <div class="panel-head-actions">
          <div class="panel-meta" id="count-session-label">${model.sessionLabel}</div>
          <button type="button" class="mini-action mini-action--strong" id="count-complete">Sayimi tamamla</button>
          <button type="button" class="mini-action" id="count-cancel">Iptal et</button>
          <button type="button" class="mini-action" data-open-detail>Detayi goster</button>
        </div>
      </div>

      <div class="detail-page-body count-body">
        <section class="detail-strip detail-strip--count" id="count-metrics">${renderQuickCountMetrics(model.metrics)}</section>

        <section class="detail-columns detail-columns--count">
          <article class="detail-block">
            <div class="block-head">
              <h3>Sayim ayari</h3>
            </div>
            <div class="field-grid field-grid--dense">
              <label>
                Alan
                <select id="count-area">
                  <option value="">Alan secilmedi</option>
                  <option>Ilac dolabi</option>
                  <option>Ana raf</option>
                  <option>Arka oda</option>
                </select>
              </label>
              <label>
                Oturum
                <button type="button" class="row-action" id="count-start" style="margin-top: 2px;">Sayimi baslat</button>
              </label>
            </div>
            <div class="field-grid field-grid--dense field-grid--triple" style="margin-top: 10px;">
              <label>
                Urun
                <select id="count-product-select"><option value="">Once sayimi baslat</option></select>
              </label>
              <label>
                Sayilan adet
                <input id="count-quantity" type="number" min="0" step="1" value="0" />
              </label>
              <label>
                Kayit
                <button type="button" class="row-action" id="count-entry-submit" style="margin-top: 2px;">Sayimi kaydet</button>
              </label>
            </div>
            <div class="panel-meta" id="count-status" role="status" style="min-height: 20px; margin-top: 8px;"></div>
          </article>

          <article class="detail-block">
            <div class="block-head">
              <h3>Anlik sonuc</h3>
            </div>
            <div class="signal-table-wrap">
              <table class="compact-table">
                <thead>
                  <tr>
                    <th>Durum</th>
                    <th>Urun</th>
                    <th>Adet</th>
                    <th>Not</th>
                  </tr>
                </thead>
                <tbody id="count-rows-body">${renderQuickCountRows(model.rows)}</tbody>
              </table>
            </div>
          </article>
        </section>
      </div>
    </section>

    <aside class="panel panel-side-detail panel-count-side" aria-labelledby="count-side-title">
      <div class="panel-head panel-head--tight panel-head--with-action">
        <div>
          <h2 id="count-side-title">Sayim ozeti</h2>
          <p>Kisa karar paneli</p>
        </div>
        <button type="button" class="mini-action" data-detail-toggle>Detayi gizle</button>
      </div>

      <div class="detail-card">
        <section class="detail-section detail-section--tight detail-section--first">
          <h3>Bu sayim ne verir?</h3>
          <ul class="compact-list">${renderQuickCountList(model.side.bullets)}</ul>
        </section>

        <section class="detail-section detail-section--tight">
          <h3>Operator notu</h3>
          <p>${model.side.note}</p>
        </section>

        <section class="detail-section detail-section--tight">
          <h3>Hizli aksiyon</h3>
          <div class="action-stack">
            <a class="row-action" href="./finder.html">Eksikleri incele</a>
            <a class="row-action row-action--muted" href="./stocks.html">Stoklara don</a>
          </div>
        </section>
      </div>
    </aside>
  `;
};
