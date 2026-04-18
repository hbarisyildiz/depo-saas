window.DepoSaas = window.DepoSaas || {};

const fallbackProducts = [
  {
    id: 'ilc-001',
    name: 'Ates dusurucu surup',
    code: 'ILC-001',
    barcode: '8690001000011',
    rfidUsage: 'Kullaniliyor',
    taggedCount: '24',
    untaggedCount: '0',
    category: 'Ilac',
    unit: 'adet',
    status: 'Aktif',
    statusTone: 'ok',
  },
];

const products = window.DepoSaas.products || fallbackProducts;
const renderProductsLayout = window.DepoSaas.renderProductsLayout;
const renderProductsRows = window.DepoSaas.renderProductsRows;
const renderProductSide = window.DepoSaas.renderProductSide;

let selectedId = products[0] ? products[0].id : null;

function getSelectedProduct() {
  return products.find((item) => item.id === selectedId) || products[0];
}

function updateProductsRows() {
  const body = document.getElementById('products-body');
  if (!body) return;
  body.innerHTML = renderProductsRows(products, selectedId);
}

function updateProductSide() {
  const side = document.getElementById('products-side-card');
  if (!side) return;
  side.innerHTML = renderProductSide(getSelectedProduct());
}

function bindProductsEvents() {
  const body = document.getElementById('products-body');
  if (!body || body.dataset.bound === 'true') return;

  body.addEventListener('click', function (event) {
    const row = event.target.closest('[data-product-id]');
    if (!row) return;
    selectedId = row.getAttribute('data-product-id');
    updateProductsRows();
    updateProductSide();
  });

  body.dataset.bound = 'true';
}

function initProductsPage() {
  const mount = document.getElementById('products-page');
  if (!mount || !renderProductsLayout || !renderProductsRows || !renderProductSide) return;

  mount.innerHTML = renderProductsLayout();
  updateProductsRows();
  updateProductSide();
  bindProductsEvents();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initProductsPage, { once: true });
} else {
  initProductsPage();
}
