import { requireSession } from '../../lib/auth';
import { initCustomerShell } from '../../shell/customer-shell';
import {
  renderUniqueStockEmptyRow,
  renderUniqueStockEmptySide,
  renderUniqueStockLayout,
} from './unique-stock-view';

// Tekil (EPC) katmaninin canli API'si Faz 3'te gelecek. Bu ekran su an sadece
// prototip yerlesimini + durust bir bos-state gosterir; sahte demo veri yoktur.
function getRequestedProductId(): string {
  const params = new URLSearchParams(window.location.search);
  return params.get('productId') ?? '';
}

function buildStockSummaryHref(productId: string): string {
  return productId
    ? './stocks.html?productId=' + encodeURIComponent(productId)
    : './stocks.html';
}

export function initUniqueStockPage(): void {
  requireSession();
  initCustomerShell();

  const mount = document.getElementById('unique-stock-page');
  if (!mount) return;

  const productId = getRequestedProductId();
  mount.innerHTML = renderUniqueStockLayout({
    stockSummaryHref: buildStockSummaryHref(productId),
  });

  const body = document.getElementById('unique-stock-body');
  if (body) body.innerHTML = renderUniqueStockEmptyRow();

  const side = document.getElementById('unique-stock-side-card');
  if (side) side.innerHTML = renderUniqueStockEmptySide();
}

initUniqueStockPage();
