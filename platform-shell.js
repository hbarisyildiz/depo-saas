(function () {
  const shellRoot = document.querySelector('[data-platform-shell]');
  const activeNav = document.body ? document.body.getAttribute('data-platform-nav') : null;
  const platformContext = (window.DepoSaas && window.DepoSaas.platformContext) || {
    workspaceLabel: 'Platform akisi',
  };

  if (!shellRoot) {
    return;
  }

  const links = [
    { key: 'customers', href: './index.html', label: 'Musteriler' },
    { key: 'onboarding', href: './onboarding.html', label: 'Yeni musteri' },
    { key: 'detail', href: './customer-detail.html', label: 'Musteri detayi' },
    { key: 'package', href: './package-features.html', label: 'Paket / yetenek' },
    { key: 'support', href: './support-health.html', label: 'Destek / saglik' },
  ];

  shellRoot.innerHTML = `
    <div class="platform-shell__label">${platformContext.workspaceLabel}</div>
    <nav class="platform-shell__links">
      ${links
        .map(
          (link) =>
            `<a class="platform-shell__link ${activeNav === link.key ? 'is-active' : ''}" href="${link.href}">${link.label}</a>`,
        )
        .join('')}
    </nav>
  `;
})();
