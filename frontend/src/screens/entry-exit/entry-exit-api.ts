import { apiFetch } from '../../lib/api';

export type MovementType = 'in' | 'out';

/** GET /products satiri (products entity kontrati). */
export interface ProductApiRow {
  id: string;
  productCode: string;
  name: string;
  barcode: string | null;
  category: string | null;
  unit: string;
  rfidPolicy: string;
  status: string;
  createdAt: string;
  updatedAt: string;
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

/** POST /movements govdesi (create-movement.dto kontrati). */
export interface CreateMovementRequest {
  productId: string;
  type: MovementType;
  quantity: number;
  locationLabel?: string;
  note?: string;
}

/** movements entity: server'in dondugu hareket modeli. */
export interface MovementApiModel {
  id: string;
  tenantId: string;
  productId: string;
  type: MovementType;
  quantity: number;
  quantityChange: number;
  locationLabel: string | null;
  note: string | null;
  occurredAt: string;
  createdByUserId: string;
  createdAt: string;
}

export interface CreateMovementResponse {
  movement: MovementApiModel;
  inventory: { productId: string; quantity: number };
}

/** UI secenegi: select ve barkod senkronu icin gereken sade alanlar. */
export interface ProductOption {
  id: string;
  name: string;
  productCode: string;
  barcode: string | null;
}

/** Bu oturumda biriken hareket satiri. */
export interface EntryRow {
  id: string;
  product: string;
  quantityLabel: string;
  rawQuantity: number;
  area: string;
  typeLabel: string;
}

/** Kayit oncesi yan panel ozeti. */
export interface EntrySideModel {
  lineCount: string;
  totalQuantity: string;
  operationType: string;
  note: string;
}

export function mapProduct(row: ProductApiRow): ProductOption {
  return {
    id: row.id,
    name: row.name,
    productCode: row.productCode,
    barcode: row.barcode,
  };
}

/** Hareket yaniti + form baglamindan biriken tablo satirini turetir. */
export function buildEntryRow(
  response: CreateMovementResponse,
  type: MovementType,
  productName: string,
): EntryRow {
  const movement = response.movement;
  return {
    id: movement.id,
    product: productName,
    quantityLabel: (type === 'in' ? '+' : '-') + movement.quantity,
    rawQuantity: movement.quantity,
    area: movement.locationLabel ?? '-',
    typeLabel: type === 'in' ? 'Giris' : 'Cikis',
  };
}

export function buildEntrySide(rows: EntryRow[], type: MovementType): EntrySideModel {
  const totalQuantity = rows.reduce((sum, row) => sum + row.rawQuantity, 0);
  return {
    lineCount: String(rows.length),
    totalQuantity: String(totalQuantity),
    operationType: type === 'in' ? 'Giris' : 'Cikis',
    note: 'Islemler dogrudan canli stok defterine yazilir.',
  };
}

export function fetchProducts(signal?: AbortSignal): Promise<ProductListResponse> {
  return apiFetch<ProductListResponse>('/products?limit=100', { signal });
}

export function createMovement(
  body: CreateMovementRequest,
  signal?: AbortSignal,
): Promise<CreateMovementResponse> {
  return apiFetch<CreateMovementResponse>('/movements', { method: 'POST', body, signal });
}
