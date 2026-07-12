import { apiFetch } from '../../lib/api';

export type ProductRfidPolicy = 'none' | 'optional' | 'required';
export type ProductStatus = 'active' | 'archived';
export type ProductsStatusFilter = 'active' | 'archived' | 'all';

/** GET /products item: entity ile birebir kontrat modeli. */
export interface ProductApiRow {
  id: string;
  productCode: string;
  name: string;
  barcode: string | null;
  category: string | null;
  unit: string;
  rfidPolicy: ProductRfidPolicy;
  status: ProductStatus;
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

export interface ProductsFilters {
  search: string;
  status: ProductsStatusFilter;
  limit: number;
}

/** POST /products govdesi (yalnizca owner). */
export interface CreateProductBody {
  productCode: string;
  name: string;
  unit: string;
  rfidPolicy: ProductRfidPolicy;
  barcode?: string;
  category?: string;
}

/** PATCH /products/:id govdesi (kismi guncelleme, yalnizca owner). */
export interface UpdateProductBody {
  productCode?: string;
  name?: string;
  unit?: string;
  rfidPolicy?: ProductRfidPolicy;
  barcode?: string;
  category?: string;
  status?: ProductStatus;
}

/** UI satiri: kontrat alanlarinin ekran diline cevrilmis hali. */
export interface ProductRow {
  id: string;
  name: string;
  code: string;
  barcode: string | null;
  category: string | null;
  unit: string;
  rfidPolicy: string;
  rfidPolicyValue: ProductRfidPolicy;
  status: string;
  statusValue: ProductStatus;
  statusTone: 'ok' | 'soft';
}

// none/optional/required <-> Yok/Opsiyonel/Zorunlu
const RFID_LABELS: Record<ProductRfidPolicy, string> = {
  none: 'Yok',
  optional: 'Opsiyonel',
  required: 'Zorunlu',
};

export function mapProduct(row: ProductApiRow): ProductRow {
  return {
    id: row.id,
    name: row.name,
    code: row.productCode,
    barcode: row.barcode,
    category: row.category,
    unit: row.unit,
    rfidPolicy: RFID_LABELS[row.rfidPolicy],
    rfidPolicyValue: row.rfidPolicy,
    status: row.status === 'active' ? 'Aktif' : 'Arsiv',
    statusValue: row.status,
    statusTone: row.status === 'active' ? 'ok' : 'soft',
  };
}

export function buildProductsQuery(filters: ProductsFilters): string {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  params.set('status', filters.status);
  params.set('limit', String(filters.limit));
  return params.toString();
}

export function fetchProducts(
  filters: ProductsFilters,
  signal?: AbortSignal,
): Promise<ProductListResponse> {
  return apiFetch<ProductListResponse>('/products?' + buildProductsQuery(filters), { signal });
}

export function createProduct(body: CreateProductBody): Promise<ProductApiRow> {
  return apiFetch<ProductApiRow>('/products', { method: 'POST', body });
}

export function updateProduct(id: string, body: UpdateProductBody): Promise<ProductApiRow> {
  return apiFetch<ProductApiRow>('/products/' + id, { method: 'PATCH', body });
}
