window.DepoSaas = window.DepoSaas || {};

window.DepoSaas.renderCustomerDetail = function renderCustomerDetail(customer) {
  return `
    <h3 class="detail-name">${customer.name}</h3>
    <p class="detail-subtitle">${customer.note}</p>

    <div class="detail-grid">
      <article class="detail-metric">
        <span>Paket</span>
        <strong>${customer.packageType}</strong>
      </article>
      <article class="detail-metric">
        <span>Profil</span>
        <strong>${customer.profile}</strong>
      </article>
      <article class="detail-metric">
        <span>Durum</span>
        <strong>${customer.status}</strong>
      </article>
      <article class="detail-metric">
        <span>Son aktivite</span>
        <strong>${customer.lastActivity}</strong>
      </article>
    </div>

    <section class="detail-section">
      <h3>Kisa ozet</h3>
      <ul>
        <li>${customer.users} kullanici</li>
        <li>${customer.stockMode}</li>
        <li>${customer.nextAction}</li>
      </ul>
    </section>

    <section class="detail-section">
      <h3>Dikkat gereken</h3>
      <ul>${customer.issues.slice(0, 2).map((issue) => `<li>${issue}</li>`).join('')}</ul>
    </section>

    <section class="detail-section">
      <h3>Gecisler</h3>
      <div class="action-stack">
        <a class="row-action" href="./customer-detail.html">Tam detayi ac</a>
      </div>
    </section>
  `;
};
