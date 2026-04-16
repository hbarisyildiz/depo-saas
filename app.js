const customers = [
  {
    id: 'mavi-eczanesi',
    name: 'Mavi Eczanesi',
    packageType: 'BASIC',
    profile: 'Basit tek alan',
    status: 'Aktif',
    statusTone: 'ok',
    lastActivity: 'Bugun 11:24',
    users: 2,
    stockMode: 'Web + USB okuyucu',
    note: 'Kucuk paket, sade stok takibi',
    nextAction: 'Aylik kullanim gozden gecir',
    issues: ['Son 7 gunde kritik sorun yok.'],
  },
  {
    id: 'atlas-veteriner',
    name: 'Atlas Veteriner',
    packageType: 'BASIC',
    profile: 'Basit tek alan',
    status: 'Dikkat',
    statusTone: 'warn',
    lastActivity: 'Dun 18:40',
    users: 1,
    stockMode: 'Terminal agirlikli',
    note: 'Son sayim zamani eski',
    nextAction: 'Musteriye sayim hatirlatmasi gec',
    issues: ['Son sayimdan beri 48 saat gecti.', 'Bulunamayan urun uyarilari artmis.'],
  },
  {
    id: 'narin-kuyumculuk',
    name: 'Narin Kuyumculuk',
    packageType: 'STANDARD',
    profile: 'Lokasyonlu kucuk depo',
    status: 'Aktif',
    statusTone: 'ok',
    lastActivity: 'Bugun 13:05',
    users: 4,
    stockMode: 'Terminal + barkod + RFID',
    note: 'Urun bulma akisi yogun kullaniliyor',
    nextAction: 'Ust paket limitleri icin teklif hazirla',
    issues: ['Yeni cihaz talebi icin ticari gorusme acik.'],
  },
  {
    id: 'kuzey-medikal',
    name: 'Kuzey Medikal',
    packageType: 'BASIC',
    profile: 'Basit tek alan',
    status: 'Kurulum',
    statusTone: 'soft',
    lastActivity: 'Bugun 09:10',
    users: 1,
    stockMode: 'Web agirlikli',
    note: 'Ilk urun importu bekliyor',
    nextAction: 'Onboarding cagrisi planla',
    issues: ['Kurulum tamamlandi, veri girisi bekleniyor.'],
  },
];

const body = document.getElementById('customers-body');
const detailCard = document.getElementById('detail-card');
const customerCount = document.getElementById('customer-count');
let selectedId = customers[0]?.id ?? null;

customerCount.textContent = `${customers.length} musteri`;

function renderDetail(customer) {
  detailCard.innerHTML = `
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
        <a class="row-action" href="./customer-home.html">Musteri ekranini ac</a>
        <a class="row-action row-action--muted" href="./customer-detail.html">Tam detayi ac</a>
      </div>
    </section>
  `;
}

function renderRows() {
  body.innerHTML = '';

  customers.forEach((customer) => {
    const row = document.createElement('tr');
    if (customer.id === selectedId) {
      row.classList.add('is-selected');
    }
    row.innerHTML = `
      <td><a href="./customer-detail.html"><strong>${customer.name}</strong></a></td>
      <td>${customer.packageType}</td>
      <td>${customer.profile}</td>
      <td><span class="status-pill ${customer.statusTone}">${customer.status}</span></td>
      <td>${customer.lastActivity}</td>
    `;
    row.addEventListener('click', () => {
      selectedId = customer.id;
      renderRows();
      renderDetail(customer);
    });
    body.appendChild(row);
  });
}

renderRows();
if (customers[0]) {
  renderDetail(customers[0]);
}

