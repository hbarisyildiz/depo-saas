(function () {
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
