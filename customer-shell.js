(function () {
  const shellRoot = document.querySelector('[data-customer-shell]');
  const activeNav = document.body ? document.body.getAttribute('data-customer-nav') : null;
  const customerContext = (window.DepoSaas && window.DepoSaas.customerContext) || {
    name: 'Nova Eczanesi',
    packageLabel: 'BASIC paket',
  };

  if (shellRoot) {
    const links = [
      { key: 'home', href: './customer-home.html', label: 'Mini dashboard' },
      { key: 'stocks', href: './stocks.html', label: 'Stoklar' },
      { key: 'units', href: './unique-stock.html', label: 'Tekil stok' },
      { key: 'products', href: './products.html', label: 'Urunler' },
      { key: 'entry', href: './entry-exit.html', label: 'Giris / cikis' },
      { key: 'count', href: './quick-count.html', label: 'Hizli sayim' },
      { key: 'trace', href: './finder.html', label: 'Son gorulme' },
    ];

    shellRoot.innerHTML = `
      <div class="customer-nav__head">
        <span class="customer-nav__eyebrow">Musteri paneli</span>
        <strong>${customerContext.name}</strong>
        <small>${customerContext.packageLabel}</small>
      </div>
      <nav class="customer-nav__links">
        ${links
          .map(
            (link) =>
              `<a class="nav-link ${activeNav === link.key ? 'is-active' : ''}" href="${link.href}">${link.label}</a>`,
          )
          .join('')}
      </nav>
    `;
  }

  const layout = document.querySelector('.customer-layout');
  const toggleButton = document.querySelector('[data-detail-toggle]');
  if (!layout || !toggleButton) {
    return;
  }

  function syncLabel() {
    toggleButton.textContent = layout.classList.contains('customer-layout--detail-collapsed')
      ? 'Detayi goster'
      : 'Detayi gizle';
  }

  toggleButton.addEventListener('click', function () {
    layout.classList.toggle('customer-layout--detail-collapsed');
    syncLabel();
  });

  document.addEventListener('click', function (event) {
    const row = event.target.closest('.panel-main-detail tbody tr');
    const explicitOpen = event.target.closest('[data-open-detail]');
    const explicitClose = event.target.closest('[data-close-detail]');

    if (explicitClose) {
      layout.classList.add('customer-layout--detail-collapsed');
      syncLabel();
      return;
    }

    if (row || explicitOpen) {
      layout.classList.remove('customer-layout--detail-collapsed');
      syncLabel();
    }
  });

  syncLabel();
})();
