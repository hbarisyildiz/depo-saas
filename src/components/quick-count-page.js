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

window.DepoSaas.renderQuickCountPage = function renderQuickCountPage(model) {
  return `
    <section class="panel panel-main-detail panel-count-main" aria-labelledby="count-title">
      <div class="panel-head panel-head--tight">
        <div>
          <h2 id="count-title">Sayim oturumu</h2>
          <p>Detayli denetim degil, sahadaki mevcut stok resmini hizlica dogrulama akisi</p>
        </div>
        <div class="panel-head-actions">
          <div class="panel-meta">${model.sessionLabel}</div>
          <a class="mini-action mini-action--strong" href="./customer-home.html">Sayimi kapat</a>
          <button type="button" class="mini-action" data-open-detail>Detayi goster</button>
        </div>
      </div>

      <div class="detail-page-body count-body">
        <section class="detail-strip detail-strip--count">${renderQuickCountMetrics(model.metrics)}</section>

        <section class="detail-columns detail-columns--count">
          <article class="detail-block">
            <div class="block-head">
              <h3>Sayim ayari</h3>
            </div>
            <div class="field-grid field-grid--dense field-grid--triple">
              <label>
                Alan
                <select>
                  <option ${model.settings.area === 'Ilac dolabi' ? 'selected' : ''}>Ilac dolabi</option>
                  <option ${model.settings.area === 'Ana raf' ? 'selected' : ''}>Ana raf</option>
                  <option ${model.settings.area === 'Arka oda' ? 'selected' : ''}>Arka oda</option>
                </select>
              </label>
              <label>
                Mod
                <select>
                  <option ${model.settings.mode === 'Hizli kontrol' ? 'selected' : ''}>Hizli kontrol</option>
                  <option ${model.settings.mode === 'Raf kontrolu' ? 'selected' : ''}>Raf kontrolu</option>
                </select>
              </label>
              <label>
                Kaynak
                <select>
                  <option ${model.settings.source === 'Terminal' ? 'selected' : ''}>Terminal</option>
                  <option ${model.settings.source === 'Web + barkod' ? 'selected' : ''}>Web + barkod</option>
                </select>
              </label>
            </div>
            <div class="action-stack action-stack--inline">
              <button type="button" class="row-action" data-demo-action="Sayim oturumu baslatildi.">Sayimi baslat</button>
              <button type="button" class="row-action row-action--muted" data-demo-action="Alan secimi sifirlandi.">Yeni alan sec</button>
            </div>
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
                <tbody>${renderQuickCountRows(model.rows)}</tbody>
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
