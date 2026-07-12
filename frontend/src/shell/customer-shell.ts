import { escapeHtml } from '../lib/html';
import { getTenant } from '../lib/auth';

// migrated=false olan ekranlar Vite'a tasinana kadar menude pasif gosterilir;
// tasinan her ekranda bayrak true yapilir (vite.config.ts girisiyle birlikte).
const NAV_LINKS = [
  { key: 'home', href: './customer-home.html', label: 'Mini dashboard', migrated: false },
  { key: 'stocks', href: './stocks.html', label: 'Stoklar', migrated: true },
  { key: 'units', href: './unique-stock.html', label: 'Tekil stok', migrated: false },
  { key: 'products', href: './products.html', label: 'Urunler', migrated: false },
  { key: 'entry', href: './entry-exit.html', label: 'Giris / cikis', migrated: false },
  { key: 'count', href: './quick-count.html', label: 'Hizli sayim', migrated: false },
  { key: 'trace', href: './finder.html', label: 'Son gorulme', migrated: false },
];

export function initCustomerShell(): void {
  const shellRoot = document.querySelector('[data-customer-shell]');
  const activeNav = document.body.getAttribute('data-customer-nav');
  const tenant = getTenant();
  const name = tenant ? tenant.name : 'Demo isletme';
  const packageLabel = tenant ? tenant.plan.toUpperCase() + ' paket' : 'Oturum yok';

  if (shellRoot) {
    shellRoot.innerHTML = `
      <div class="customer-nav__head">
        <span class="customer-nav__eyebrow">Musteri paneli</span>
        <strong>${escapeHtml(name)}</strong>
        <small>${escapeHtml(packageLabel)}</small>
      </div>
      <nav class="customer-nav__links">
        ${NAV_LINKS.map((link) =>
          link.migrated
            ? `<a class="nav-link ${activeNav === link.key ? 'is-active' : ''}" href="${link.href}">${link.label}</a>`
            : `<span class="nav-link" style="opacity: 0.45; cursor: default;" title="Bu ekran yeni arayuze tasiniyor">${link.label} <small>(yakinda)</small></span>`,
        ).join('')}
      </nav>
    `;
  }

  const layout = document.querySelector('.customer-layout');
  const toggleButton = document.querySelector('[data-detail-toggle]');
  if (!layout || !toggleButton) return;

  function syncLabel(): void {
    toggleButton!.textContent = layout!.classList.contains('customer-layout--detail-collapsed')
      ? 'Detayi goster'
      : 'Detayi gizle';
  }

  toggleButton.addEventListener('click', () => {
    layout.classList.toggle('customer-layout--detail-collapsed');
    syncLabel();
  });

  document.addEventListener('click', (event) => {
    const target = event.target as Element | null;
    if (!target) return;
    if (target.closest('[data-close-detail]')) {
      layout.classList.add('customer-layout--detail-collapsed');
      syncLabel();
      return;
    }
    if (target.closest('.panel-main-detail tbody tr') || target.closest('[data-open-detail]')) {
      layout.classList.remove('customer-layout--detail-collapsed');
      syncLabel();
    }
  });

  syncLabel();
}
