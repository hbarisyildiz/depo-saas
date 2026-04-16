window.DepoSaas = window.DepoSaas || {};

function renderInfoGrid(items) {
  return items
    .map(
      (item) => `
        <div>
          <span>${item.label}</span>
          <strong>${item.value}</strong>
        </div>
      `,
    )
    .join('');
}

function renderList(items) {
  return items.map((item) => `<li>${item}</li>`).join('');
}

window.DepoSaas.renderCustomerDetailPage = function renderCustomerDetailPage(model) {
  return `
    <section class="panel panel-main-detail" aria-labelledby="customer-detail-title">
      <div class="panel-head panel-head--tight">
        <div>
          <h2 id="customer-detail-title">${model.name}</h2>
          <p>${model.subtitle}</p>
        </div>
        <div class="panel-head-actions">
          <div class="panel-meta">Tenant: ${model.tenant}</div>
          <a class="mini-action mini-action--strong" href="./package-features.html">Paketi duzenle</a>
        </div>
      </div>
      <div class="detail-page-body">
        <section class="detail-strip">
          <article class="detail-metric"><span>Paket</span><strong>${model.packageType}</strong></article>
          <article class="detail-metric"><span>Kurulum profili</span><strong>${model.deploymentProfile}</strong></article>
          <article class="detail-metric"><span>Durum</span><strong>${model.status}</strong></article>
          <article class="detail-metric"><span>Son aktivite</span><strong>${model.lastActivity}</strong></article>
        </section>
        <section class="detail-columns">
          <article class="detail-block"><div class="block-head"><h3>Kurulum ozeti</h3></div><div class="info-grid">${renderInfoGrid(model.setupSummary)}</div></article>
          <article class="detail-block"><div class="block-head"><h3>Kullanim ozeti</h3></div><div class="info-grid">${renderInfoGrid(model.usageSummary)}</div></article>
        </section>
        <section class="detail-columns">
          <article class="detail-block"><div class="block-head"><h3>Owner notlari</h3></div><ul class="compact-list">${renderList(model.ownerNotes)}</ul></article>
          <article class="detail-block">
            <div class="block-head"><h3>Siradaki aksiyonlar</h3></div>
            <div class="action-stack">
              <a class="row-action" href="./package-features.html">Paketi yukselmeyi gorus</a>
              <a class="row-action" href="./support-health.html">Destek ekranini ac</a>
              <button type="button" class="row-action row-action--muted" data-demo-action="Musteri pasif listeye alindi.">Musteriyi pasife al</button>
            </div>
          </article>
        </section>
      </div>
    </section>
    <aside class="panel panel-side-detail" aria-labelledby="side-title">
      <div class="panel-head panel-head--tight">
        <div><h2 id="side-title">Kisa akis</h2><p>Owner icin hizli kontrol paneli</p></div>
      </div>
      <div class="detail-card">
        <section class="detail-section detail-section--tight">
          <h3>Acik yetenekler</h3>
          <ul class="compact-list compact-list--badges">${renderList(model.enabledFeatures)}</ul>
        </section>
        <section class="detail-section detail-section--tight"><h3>Risk sinyali</h3><p>${model.riskSummary}</p></section>
        <section class="detail-section detail-section--tight"><h3>Son olay</h3><p>${model.lastEvent}</p></section>
        <section class="detail-section detail-section--tight"><h3>Gecis</h3><div class="action-stack"><a class="row-action" href="./customer-home.html">Musteri ekranini ac</a></div></section>
      </div>
    </aside>
  `;
};
