import { apiFetch } from '../../lib/api';
import { getTenant } from '../../lib/auth';
import { formatDateTime } from '../../lib/format';

/** GET /customer/dashboard-summary son hareket kaydi (DASHBOARD-SUMMARY-CONTRACT.md). */
export interface DashboardMovement {
  occurredAt: string;
  type: string;
  productName: string;
  locationLabel: string | null;
}

/** GET /customer/dashboard-summary yanit govdesi (kontrattaki alanlarla birebir). */
export interface DashboardSummaryResponse {
  totalProducts: number;
  totalStock: number;
  rfidSummary: { taggedQuantity: number; manualQuantity: number };
  attention: { zeroStockCount: number };
  today: { inCount: number; outCount: number };
  lastMovement: DashboardMovement | null;
}

export interface HomeMetric {
  label: string;
  value: string;
}

export interface HomeQuickLink {
  label: string;
  href: string;
  note: string;
}

/** UI gorunum modeli: kontrattaki ozetin ekran diline cevrilmis hali. */
export interface CustomerHomeView {
  customerName: string;
  packageType: string;
  subtitle: string;
  metrics: HomeMetric[];
  quickLinks: HomeQuickLink[];
  warnings: string[];
  sideSummary: { lastMovement: string; note: string };
}

// Bu ekranin sabit metinleri (backend'den gelmez): baslik, hizli erisim ve kullanim notu.
const SUBTITLE = 'Kucuk paket musteri icin stok odakli sade acilis ekrani';

const QUICK_LINKS: HomeQuickLink[] = [
  { label: 'Stoklar', href: './stocks.html', note: 'Eldeki urunleri ac' },
  { label: 'Tekil stok', href: './unique-stock.html', note: 'Fiziksel birimleri ayri listele' },
  { label: 'Urunler', href: './products.html', note: 'Kartlari ve barkodu yonet' },
  { label: 'Giris / cikis', href: './entry-exit.html', note: 'Hizli islem kaydi ac' },
  { label: 'Hizli sayim', href: './quick-count.html', note: 'Alan dogrulamasi yap' },
  { label: 'Son gorulme', href: './finder.html', note: 'Son iz ve konumu kontrol et' },
];

const SIDE_NOTE =
  'Bu ekran alarm degil, ilk bakis karari verir. Detaya ihtiyac olursa soldaki akislara gecilir.';

function buildLastMovement(movement: DashboardMovement | null): string {
  if (!movement) return 'Henuz hareket kaydi yok.';
  const action = movement.type === 'in' ? ' girisi' : ' cikisi';
  const location = movement.locationLabel ? ` (${movement.locationLabel})` : '';
  return formatDateTime(movement.occurredAt) + ' - ' + movement.productName + action + location;
}

function buildWarnings(summary: DashboardSummaryResponse): string[] {
  const warnings: string[] = [];
  if (summary.attention.zeroStockCount > 0) {
    warnings.push('Stokta olmayan urun: ' + summary.attention.zeroStockCount + ' kayit.');
  }
  if (summary.today.inCount + summary.today.outCount === 0) {
    warnings.push('Bugun henuz stok hareketi kaydedilmedi.');
  }
  if (!warnings.length) {
    warnings.push('Kritik uyari bulunmuyor.');
  }
  return warnings;
}

export function mapDashboardSummary(summary: DashboardSummaryResponse): CustomerHomeView {
  const tenant = getTenant();
  return {
    customerName: tenant ? tenant.name : 'Demo isletme',
    packageType: tenant ? tenant.plan.toUpperCase() : 'BASIC',
    subtitle: SUBTITLE,
    metrics: [
      { label: 'Toplam urun', value: String(summary.totalProducts) },
      { label: 'Toplam stok', value: String(summary.totalStock) },
      {
        label: 'RFID kapsama',
        value:
          summary.rfidSummary.taggedQuantity +
          ' bagli / ' +
          summary.rfidSummary.manualQuantity +
          ' bagimsiz',
      },
      {
        label: 'Bugunku islemler',
        value: summary.today.inCount + ' giris / ' + summary.today.outCount + ' cikis',
      },
    ],
    quickLinks: QUICK_LINKS,
    warnings: buildWarnings(summary),
    sideSummary: {
      lastMovement: buildLastMovement(summary.lastMovement),
      note: SIDE_NOTE,
    },
  };
}

export function fetchDashboardSummary(signal?: AbortSignal): Promise<DashboardSummaryResponse> {
  return apiFetch<DashboardSummaryResponse>('/customer/dashboard-summary', { signal });
}
