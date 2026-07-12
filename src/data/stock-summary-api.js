window.DepoSaas = window.DepoSaas || {};

(function () {
  const DEFAULT_LIMIT = 20;
  const DEFAULT_ENDPOINT = '/inventory/stock-summary';

  function toNumber(value) {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
  }

  function formatShortDate(value) {
    if (!value) return '-';

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  }

  function buildWarnings(row) {
    const warnings = [];
    const attention = row && row.attention ? row.attention : {};
    const traceSummary = row && row.traceSummary ? row.traceSummary : {};
    const rfidSummary = row && row.rfidSummary ? row.rfidSummary : {};

    if (attention.level === 'review' && attention.label) {
      warnings.push(attention.label + ' durumunda kontrol onerilir.');
    }

    if (traceSummary.areaLabel) {
      warnings.push('Alan ozeti son iz baglamindan uretilir; tum stokun tek yerde oldugu anlami tasimaz.');
    }

    if (toNumber(rfidSummary.manualQuantity) > 0 && toNumber(rfidSummary.taggedQuantity) > 0) {
      warnings.push("Mevcut stokta RFID'li ve RFID'siz birimler birlikte bulunuyor.");
    }

    if (!warnings.length) {
      warnings.push('Bu urun icin kritik uyari bulunmuyor.');
    }

    return warnings;
  }

  function mapAttentionTone(level, quantity) {
    if (toNumber(quantity) === 0) return 'soft';
    if (level === 'review') return 'warn';
    return 'ok';
  }

  function mapStockSummaryRow(row) {
    const traceSummary = row && row.traceSummary ? row.traceSummary : {};
    const rfidSummary = row && row.rfidSummary ? row.rfidSummary : {};
    const attention = row && row.attention ? row.attention : {};
    const taggedQuantity = toNumber(rfidSummary.taggedQuantity);
    const manualQuantity = toNumber(rfidSummary.manualQuantity);

    return {
      productId: row.productId,
      id: row.productId,
      productName: row.productName || '-',
      productCode: row.productCode || '-',
      barcode: row.barcode || '-',
      category: row.category || '-',
      unit: row.unit || '-',
      quantity: String(toNumber(row.quantity)),
      status: attention.label || 'Guncel',
      statusTone: mapAttentionTone(attention.level, row.quantity),
      areaLabel: traceSummary.areaLabel || '-',
      lastSeenLocation: traceSummary.areaLabel || '-',
      rfidPolicy: row.rfidPolicy || '-',
      rfidDistribution: taggedQuantity + ' / ' + manualQuantity,
      lastMovementAt: formatShortDate(traceSummary.lastMovementAt),
      lastInboundAt: formatShortDate(traceSummary.lastInboundAt),
      lastOutboundAt: formatShortDate(traceSummary.lastOutboundAt),
      warnings: buildWarnings(row),
    };
  }

  function mapStockSummaryResponse(payload) {
    const items = Array.isArray(payload && payload.items) ? payload.items.map(mapStockSummaryRow) : [];
    const page = payload && payload.page ? payload.page : {};

    return {
      items: items,
      page: {
        limit: toNumber(page.limit) || DEFAULT_LIMIT,
        offset: toNumber(page.offset),
        hasMore: Boolean(page.hasMore),
        total: toNumber(page.total) || items.length,
      },
    };
  }

  function buildQuery(filters) {
    const params = new URLSearchParams();
    const safeFilters = filters || {};

    if (safeFilters.search) params.set('search', safeFilters.search);
    if (safeFilters.status && safeFilters.status !== 'all') params.set('status', safeFilters.status);
    if (safeFilters.location && safeFilters.location !== 'all') params.set('location', safeFilters.location);
    if (safeFilters.rfid && safeFilters.rfid !== 'all') params.set('rfid', safeFilters.rfid);

    params.set('limit', String(toNumber(safeFilters.limit) || DEFAULT_LIMIT));
    params.set('offset', String(toNumber(safeFilters.offset)));

    return params;
  }

  function normalizeStatusFilter(value) {
    // ASCII anahtar kelime eslesmesi: tr-TR locale'i "I"yi noktasiz "i"ya cevirip
    // "Incele" gibi girdileri kacirdigindan bilincli olarak locale'siz toLowerCase kullanilir.
    const normalized = (value || '').toString().trim().toLowerCase();

    if (!normalized) return 'all';
    if (normalized === 'all' || normalized === 'tum durumlar') return 'all';
    if (
      normalized === 'active' ||
      normalized === 'aktif' ||
      normalized === 'guncel' ||
      normalized === 'depoda'
    ) {
      return 'active';
    }
    if (
      normalized === 'attention' ||
      normalized === 'review' ||
      normalized === 'dikkat gereken' ||
      normalized === 'incele'
    ) {
      return 'attention';
    }

    // Kontrat yalnizca all|active|attention tanimlar; taninmayan girdi backend'e sizmamali.
    return 'all';
  }

  function normalizeRfidFilter(value) {
    // "RFID'li" gibi girdilerde tr-TR locale'i "RFID" -> "rfıd" urettigi icin locale'siz kullanilir.
    const normalized = (value || '').toString().trim().toLowerCase();

    if (!normalized) return 'all';
    if (normalized === 'all' || normalized === 'tumu') return 'all';
    if (normalized === 'tagged' || normalized === "rfid'li" || normalized === 'rfidli') return 'tagged';
    if (normalized === 'manual' || normalized === "rfid'siz" || normalized === 'rfidsiz') return 'manual';
    if (normalized === 'mixed' || normalized === 'karisik') return 'mixed';

    // Kontrat yalnizca all|tagged|manual|mixed tanimlar; taninmayan girdi backend'e sizmamali.
    return 'all';
  }

  async function fetchStockSummary(filters, options) {
    const endpoint =
      (window.DepoSaas.apiConfig && window.DepoSaas.apiConfig.stockSummaryUrl) || DEFAULT_ENDPOINT;
    const query = buildQuery(filters).toString();
    const headers = { Accept: 'application/json' };
    const token =
      window.DepoSaas.auth && typeof window.DepoSaas.auth.getToken === 'function'
        ? window.DepoSaas.auth.getToken()
        : null;
    if (token) {
      headers.Authorization = 'Bearer ' + token;
    }

    const response = await fetch(endpoint + '?' + query, {
      method: 'GET',
      headers: headers,
      signal: options && options.signal ? options.signal : undefined,
    });

    if (!response.ok) {
      const error = new Error('Stock summary request failed with status ' + response.status + '.');
      error.status = response.status;
      throw error;
    }

    return response.json();
  }

  window.DepoSaas.stockSummaryApi = {
    DEFAULT_LIMIT: DEFAULT_LIMIT,
    buildQuery: buildQuery,
    fetchStockSummary: fetchStockSummary,
    mapStockSummaryResponse: mapStockSummaryResponse,
    mapStockSummaryRow: mapStockSummaryRow,
    normalizeRfidFilter: normalizeRfidFilter,
    normalizeStatusFilter: normalizeStatusFilter,
  };
})();
