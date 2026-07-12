import { apiFetch } from '../../lib/api';
import { formatDateTime } from '../../lib/format';

export interface StockSummaryFilters {
  search: string;
  status: 'all' | 'active' | 'attention';
  location: string;
  rfid: 'all' | 'tagged' | 'manual' | 'mixed';
  limit: number;
  offset: number;
}

export interface StockSummaryApiRow {
  productId: string;
  productName: string;
  productCode: string;
  barcode: string | null;
  category: string | null;
  unit: string;
  quantity: number;
  status: string;
  rfidPolicy: string;
  rfidSummary: { taggedQuantity: number; manualQuantity: number; mode: string };
  traceSummary: {
    areaLabel: string | null;
    lastMovementAt: string | null;
    lastInboundAt: string | null;
    lastOutboundAt: string | null;
  };
  attention: { level: string; label: string };
}

export interface PageInfo {
  limit: number;
  offset: number;
  hasMore: boolean;
  total: number;
}

export interface StockSummaryResponse {
  items: StockSummaryApiRow[];
  page: PageInfo;
}

/** UI satiri: kontrattaki alanlarin ekran diline cevrilmis hali. */
export interface StockRow {
  productId: string;
  productName: string;
  productCode: string;
  barcode: string;
  quantity: number;
  status: string;
  statusTone: 'ok' | 'warn' | 'soft';
  areaLabel: string;
  rfidDistribution: string;
  lastMovementAt: string;
  lastInboundAt: string;
  lastOutboundAt: string;
  warnings: string[];
}

function mapAttentionTone(level: string, quantity: number): StockRow['statusTone'] {
  if (quantity === 0) return 'soft';
  if (level === 'review') return 'warn';
  return 'ok';
}

export function mapStockSummaryRow(row: StockSummaryApiRow): StockRow {
  const warnings: string[] = [];
  if (row.attention.level === 'review') {
    warnings.push(row.attention.label + ' durumunda kontrol onerilir.');
  }
  if (row.rfidSummary.taggedQuantity > 0 && row.rfidSummary.manualQuantity > 0) {
    warnings.push("Mevcut stokta RFID'li ve RFID'siz birimler birlikte bulunuyor.");
  }
  if (!warnings.length) {
    warnings.push('Bu urun icin kritik uyari bulunmuyor.');
  }

  return {
    productId: row.productId,
    productName: row.productName,
    productCode: row.productCode,
    barcode: row.barcode ?? '-',
    quantity: row.quantity,
    status: row.attention.label || 'Guncel',
    statusTone: mapAttentionTone(row.attention.level, row.quantity),
    areaLabel: row.traceSummary.areaLabel ?? '-',
    rfidDistribution: `${row.rfidSummary.taggedQuantity} / ${row.rfidSummary.manualQuantity}`,
    lastMovementAt: formatDateTime(row.traceSummary.lastMovementAt),
    lastInboundAt: formatDateTime(row.traceSummary.lastInboundAt),
    lastOutboundAt: formatDateTime(row.traceSummary.lastOutboundAt),
    warnings,
  };
}

export function buildStockSummaryQuery(filters: StockSummaryFilters): string {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.status !== 'all') params.set('status', filters.status);
  if (filters.location !== 'all') params.set('location', filters.location);
  if (filters.rfid !== 'all') params.set('rfid', filters.rfid);
  params.set('limit', String(filters.limit));
  params.set('offset', String(filters.offset));
  return params.toString();
}

export function fetchStockSummary(
  filters: StockSummaryFilters,
  signal?: AbortSignal,
): Promise<StockSummaryResponse> {
  return apiFetch<StockSummaryResponse>(
    '/inventory/stock-summary?' + buildStockSummaryQuery(filters),
    { signal },
  );
}
