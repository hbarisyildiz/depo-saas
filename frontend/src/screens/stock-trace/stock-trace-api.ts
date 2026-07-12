import { apiFetch } from '../../lib/api';
import { formatDateTime } from '../../lib/format';

/** GET /inventory/stock-summary/:productId hareket satiri. */
export interface StockTraceMovement {
  id: string;
  type: 'in' | 'out';
  quantity: number;
  quantityChange: number;
  locationLabel: string | null;
  note: string | null;
  occurredAt: string | null;
}

/**
 * Detay endpoint'i liste satiri modelinin AYNISI + firstMovementAt + recentMovements
 * dondurur (STOCK-SUMMARY-CONTRACT.md, Bolum 11).
 */
export interface StockTraceDetailResponse {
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
  firstMovementAt: string | null;
  recentMovements: StockTraceMovement[];
}

/** Ozet serit / kritik tarih kutucugu: etiket + ekran diline cevrilmis deger. */
export interface TraceMetric {
  label: string;
  value: string;
}

export interface TraceTimelineEntry {
  time: string;
  note: string;
}

export interface TraceSide {
  bullets: string[];
  note: string;
}

/** UI view-model: kontrattaki alanlarin Stok detayi ekranina cevrilmis hali. */
export interface TraceModel {
  productId: string;
  productName: string;
  productCode: string;
  subtitle: string;
  summary: TraceMetric[];
  criticalDates: TraceMetric[];
  notes: string[];
  timeline: TraceTimelineEntry[];
  side: TraceSide;
}

function mapMovement(movement: StockTraceMovement): TraceTimelineEntry {
  const direction = movement.type === 'in' ? 'Giris' : 'Cikis';
  const location = movement.locationLabel ? ` (${movement.locationLabel})` : '';
  const note = movement.note ? ` - ${movement.note}` : '';
  return {
    time: formatDateTime(movement.occurredAt),
    note: `${direction}: ${movement.quantity} adet${location}${note}`,
  };
}

export function mapDetailToTraceModel(detail: StockTraceDetailResponse): TraceModel {
  const trace = detail.traceSummary;
  const rfid = detail.rfidSummary;
  return {
    productId: detail.productId,
    productName: detail.productName,
    productCode: detail.productCode,
    subtitle: 'Stok karti, alan ozeti ve son hareket ozeti',
    summary: [
      { label: 'Mevcut adet', value: String(detail.quantity) },
      { label: 'Alan ozeti', value: trace.areaLabel ?? '-' },
      { label: 'Son iz ozeti', value: formatDateTime(trace.lastMovementAt) },
      { label: 'RFID dagilimi', value: `${rfid.taggedQuantity} / ${rfid.manualQuantity}` },
    ],
    criticalDates: [
      { label: 'Son giris', value: formatDateTime(trace.lastInboundAt) },
      { label: 'Son cikis', value: formatDateTime(trace.lastOutboundAt) },
      { label: 'Ilk kayit', value: formatDateTime(detail.firstMovementAt) },
      { label: 'Bulunamama suresi', value: '-' },
    ],
    notes: [
      'Bu ekran tek bir birimi degil, secili urunun stok ozetini gosterir.',
      'Alan ozeti son hareket baglamidir; tum stokun tek yerde oldugu anlamina gelmez.',
    ],
    timeline: detail.recentMovements.length
      ? detail.recentMovements.map(mapMovement)
      : [
          {
            time: '-',
            note: 'Bu urun icin henuz hareket kaydi bulunmuyor. Giris / cikis ekranindan ilk hareketi olusturabilirsiniz.',
          },
        ],
    side: {
      bullets: ['Urun seviyesi ozet', 'Son hareketler', 'Tekil stok gecisi'],
      note: 'Bu ekran urun bazli stok ozetidir. Tek tek RFID/EPC takibi Tekil stok ekraninda calisir.',
    },
  };
}

export function fetchStockTraceDetail(
  productId: string,
  signal?: AbortSignal,
): Promise<StockTraceDetailResponse> {
  return apiFetch<StockTraceDetailResponse>(
    '/inventory/stock-summary/' + encodeURIComponent(productId),
    { signal },
  );
}
