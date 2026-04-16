window.DepoSaas = window.DepoSaas || {};

function renderSummary(items) {
  return items.map((item) => `<article class="detail-metric"><span>${item.label}</span><strong>${item.value}</strong></article>`).join('');
}

function renderSignals(items) {
  return items.map((item) => `<tr><td>${item.signal}</td><td><span class="status-pill ${item.tone}">${item.status}</span></td><td>${item.note}</td></tr>`).join('');
}

function renderHistory(items) {
  return items.map((item) => `<div class="timeline-item"><strong>${item.time}</strong><p>${item.note}</p></div>`).join('');
}

function renderList(items) {
  return items.map((item) => `<li>${item}</li>`).join('');
}

window.DepoSaas.renderSupportHealthPage = function renderSupportHealthPage(model) {
  return `
    <section class="panel panel-main-detail" aria-labelledby="support-title">
      <div class="panel-head panel-head--tight">
        <div><h2 id="support-title">${model.customerName}</h2><p>${model.subtitle}</p></div>
        <div class="panel-head-actions">
          <div class="panel-meta">Durum: ${model.statusLabel}</div>
          <button type="button" class="mini-action mini-action--strong" data-demo-action="Yeni destek notu eklendi.">Destek notu ekle</button>
        </div>
      </div>
      <div class="detail-page-body">
        <section class="detail-strip detail-strip--support">${renderSummary(model.topSummary)}</section>
        <section class="detail-columns detail-columns--support">
          <article class="detail-block">
            <div class="block-head"><h3>Saglik sinyalleri</h3></div>
            <div class="signal-table-wrap"><table class="compact-table"><thead><tr><th>Sinyal</th><th>Durum</th><th>Not</th></tr></thead><tbody>${renderSignals(model.healthSignals)}</tbody></table></div>
          </article>
          <article class="detail-block"><div class="block-head"><h3>Owner yorumu</h3></div><ul class="compact-list">${renderList(model.ownerCommentary)}</ul></article>
        </section>
        <section class="detail-columns detail-columns--support">
          <article class="detail-block"><div class="block-head"><h3>Son destek gecmisi</h3></div><div class="timeline-list">${renderHistory(model.supportHistory)}</div></article>
          <article class="detail-block">
            <div class="block-head"><h3>Hizli owner aksiyonu</h3></div>
            <div class="action-stack">
              <button type="button" class="row-action" data-demo-action="Sayim hatirlatmasi planlandi.">Sayim hatirlatmasi planla</button>
              <button type="button" class="row-action" data-demo-action="Musteri arama notu olusturuldu.">Musteriyi ara</button>
              <a class="row-action row-action--muted" href="./customer-detail.html">Destek kaydini kapat</a>
            </div>
          </article>
        </section>
      </div>
    </section>
    <aside class="panel panel-side-detail" aria-labelledby="support-side-title">
      <div class="panel-head panel-head--tight"><div><h2 id="support-side-title">Ozet</h2><p>Tek bakista risk resmi</p></div></div>
      <div class="detail-card">
        <section class="detail-section detail-section--tight detail-section--first"><h3>Ana neden</h3><p>${model.rootCause}</p></section>
        <section class="detail-section detail-section--tight"><h3>Onerilen adim</h3><ul class="compact-list">${renderList(model.recommendedActions)}</ul></section>
        <section class="detail-section detail-section--tight"><h3>Ticari not</h3><p>${model.commercialNote}</p></section>
      </div>
    </aside>
  `;
};
