window.DepoSaas = window.DepoSaas || {};

window.DepoSaas.quickCountModel = {
  sessionLabel: 'Oturum: Bugun 14:20',
  metrics: [
    { label: 'Sayilan', value: '148' },
    { label: 'Eslesen', value: '132' },
    { label: 'Eksik', value: '11' },
    { label: 'Beklenmeyen', value: '5' },
  ],
  settings: {
    area: 'Ilac dolabi',
    mode: 'Hizli kontrol',
    source: 'Terminal',
  },
  rows: [
    { status: 'Eslesti', tone: 'ok', product: 'Ates dusurucu surup', quantity: '24', note: 'Beklenen adetle uyumlu' },
    { status: 'Eksik', tone: 'warn', product: 'Kedi vitamin damlasi', quantity: '3', note: 'Beklenenin altinda' },
    { status: 'Beklenmeyen', tone: 'soft', product: 'Serum seti', quantity: '2', note: 'Bu alanda beklenmiyor' },
  ],
  side: {
    bullets: [
      'Eldeki stok sistemle uyumlu mu',
      'Eksik gorunen urunler hangileri',
      'Beklenmeyen urun var mi',
    ],
    note: 'Sayim bittiginde detayli audit degil, hizli operasyon karari cikmasi hedeflenir.',
  },
};
