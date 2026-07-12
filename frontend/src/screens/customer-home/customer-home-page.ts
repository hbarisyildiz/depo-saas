import { requireSession } from '../../lib/auth';
import { escapeHtml } from '../../lib/html';
import { initCustomerShell } from '../../shell/customer-shell';
import {
  fetchDashboardSummary,
  mapDashboardSummary,
  type CustomerHomeView,
} from './customer-home-api';
import { renderCustomerHomePage } from './customer-home-view';

interface CustomerHomeState {
  view: CustomerHomeView | null;
  isLoading: boolean;
  error: string;
}

const state: CustomerHomeState = {
  view: null,
  isLoading: false,
  error: '',
};

let activeRequest: AbortController | null = null;

function getMount(): HTMLElement | null {
  return document.getElementById('customer-home-page');
}

function renderStatusPanel(subtitle: string): string {
  return `
    <section class="panel panel-main-detail" aria-labelledby="customer-home-title">
      <div class="panel-head panel-head--tight">
        <div><h2 id="customer-home-title">Mini dashboard</h2><p>${escapeHtml(subtitle)}</p></div>
      </div>
    </section>
  `;
}

function renderPage(): void {
  const mount = getMount();
  if (!mount) return;

  if (state.view) {
    mount.innerHTML = renderCustomerHomePage(state.view);
    return;
  }

  if (state.error) {
    mount.innerHTML = renderStatusPanel(state.error);
    return;
  }

  mount.innerHTML = renderStatusPanel('Ozet yukleniyor...');
}

async function loadDashboard(): Promise<void> {
  activeRequest?.abort();
  const request = new AbortController();
  activeRequest = request;

  state.isLoading = true;
  state.error = '';
  renderPage();

  try {
    const summary = await fetchDashboardSummary(request.signal);
    if (activeRequest !== request) return;
    state.view = mapDashboardSummary(summary);
    state.isLoading = false;
  } catch (error) {
    if (
      activeRequest !== request ||
      (error instanceof DOMException && error.name === 'AbortError')
    ) {
      return;
    }
    state.view = null;
    state.isLoading = false;
    state.error = error instanceof Error ? error.message : 'Ozet alinamadi.';
  } finally {
    if (activeRequest === request) {
      activeRequest = null;
      renderPage();
    }
  }
}

export function initCustomerHomePage(): void {
  requireSession();
  initCustomerShell();

  const mount = getMount();
  if (!mount) return;
  renderPage();
  void loadDashboard();
}

initCustomerHomePage();
