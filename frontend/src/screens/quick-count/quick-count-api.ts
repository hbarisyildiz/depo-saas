import { apiFetch } from '../../lib/api';

// --- Kontrat tipleri (backend/src/counts ile birebir) -------------------------

export type CountSessionStatus = 'open' | 'completed' | 'cancelled';

export interface CountSessionResponse {
  id: string;
  tenantId: string;
  status: CountSessionStatus;
  locationLabel: string | null;
  note: string | null;
  startedAt: string;
  completedAt: string | null;
  createdByUserId: string;
}

export type CountEntryStatus = 'matched' | 'missing' | 'unexpected';

export interface CountEntryResponse {
  id: string;
  productId: string;
  productName: string;
  productCode: string;
  countedQuantity: number;
  expectedQuantity: number;
  currentQuantity: number;
  delta: number;
  status: CountEntryStatus;
}

export interface CountSummary {
  counted: number;
  matched: number;
  missing: number;
  unexpected: number;
}

export interface CountDetailResponse {
  session: CountSessionResponse;
  entries: CountEntryResponse[];
  summary: CountSummary;
}

export interface StartCountSessionRequest {
  locationLabel?: string;
  note?: string;
}

export interface UpsertCountEntryRequest {
  productId: string;
  countedQuantity: number;
}

export interface CountEntryRecord {
  id: string;
  sessionId: string;
  productId: string;
  countedQuantity: number;
  expectedQuantity: number;
}

export interface CompletedCountAdjustment {
  productId: string;
  countedQuantity: number;
  previousQuantity: number;
  delta: number;
}

export interface CompleteCountResponse {
  session: CountSessionResponse;
  applied: CompletedCountAdjustment[];
}

export interface ProductApiRow {
  id: string;
  productCode: string;
  name: string;
  barcode: string | null;
  category: string | null;
  unit: string;
  rfidPolicy: string;
  status: string;
}

export interface PageInfo {
  limit: number;
  offset: number;
  hasMore: boolean;
  total: number;
}

export interface ProductListResponse {
  items: ProductApiRow[];
  page: PageInfo;
}

// --- Ekran diline cevrilmis view-model'ler ------------------------------------

export type EntryTone = 'ok' | 'warn' | 'soft';

export interface CountMetric {
  label: string;
  value: number;
}

/** Anlik sonuc tablosunun bir satiri. */
export interface CountEntryRow {
  status: string;
  tone: EntryTone;
  product: string;
  quantity: number;
  note: string;
}

export interface ProductOption {
  id: string;
  label: string;
}

const STATUS_LABELS: Record<CountEntryStatus, { label: string; tone: EntryTone }> = {
  matched: { label: 'Eslesti', tone: 'ok' },
  missing: { label: 'Eksik', tone: 'warn' },
  unexpected: { label: 'Beklenmeyen', tone: 'soft' },
};

export function buildCountMetrics(summary: CountSummary | null): CountMetric[] {
  return [
    { label: 'Sayilan', value: summary ? summary.counted : 0 },
    { label: 'Eslesen', value: summary ? summary.matched : 0 },
    { label: 'Eksik', value: summary ? summary.missing : 0 },
    { label: 'Beklenmeyen', value: summary ? summary.unexpected : 0 },
  ];
}

export function mapCountEntryRow(entry: CountEntryResponse): CountEntryRow {
  const labels = STATUS_LABELS[entry.status] ?? STATUS_LABELS.matched;
  const note =
    'Sistemde ' +
    entry.currentQuantity +
    (entry.delta === 0
      ? ', uyumlu'
      : ', fark ' + (entry.delta > 0 ? '+' : '') + entry.delta);
  return {
    status: labels.label,
    tone: labels.tone,
    product: entry.productName,
    quantity: entry.countedQuantity,
    note,
  };
}

export function mapProductOption(product: ProductApiRow): ProductOption {
  return { id: product.id, label: product.name + ' (' + product.productCode + ')' };
}

// --- Istekler -----------------------------------------------------------------

export function startCountSession(
  body: StartCountSessionRequest,
): Promise<CountSessionResponse> {
  return apiFetch<CountSessionResponse>('/count-sessions', {
    method: 'POST',
    body,
  });
}

export function fetchCountDetail(sessionId: string): Promise<CountDetailResponse> {
  return apiFetch<CountDetailResponse>('/count-sessions/' + encodeURIComponent(sessionId));
}

export function fetchCountProducts(): Promise<ProductListResponse> {
  return apiFetch<ProductListResponse>('/products?limit=100');
}

export function upsertCountEntry(
  sessionId: string,
  body: UpsertCountEntryRequest,
): Promise<CountEntryRecord> {
  return apiFetch<CountEntryRecord>(
    '/count-sessions/' + encodeURIComponent(sessionId) + '/entries',
    { method: 'PUT', body },
  );
}

export function completeCountSession(
  sessionId: string,
): Promise<CompleteCountResponse> {
  return apiFetch<CompleteCountResponse>(
    '/count-sessions/' + encodeURIComponent(sessionId) + '/complete',
    { method: 'POST' },
  );
}

export function cancelCountSession(
  sessionId: string,
): Promise<CountSessionResponse> {
  return apiFetch<CountSessionResponse>(
    '/count-sessions/' + encodeURIComponent(sessionId) + '/cancel',
    { method: 'POST' },
  );
}
