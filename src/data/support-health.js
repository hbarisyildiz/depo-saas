window.DepoSaas = window.DepoSaas || {};

window.DepoSaas.supportHealthModel = {
  customerName: 'Atlas Veteriner',
  subtitle: 'Problemli musteri icin owner destek masasi',
  statusLabel: 'Dikkat',
  topSummary: [
    { label: 'Son hareket', value: 'Dun 18:40' },
    { label: 'Son sayim', value: '48 saat once' },
    { label: 'Acik uyarilar', value: '3' },
    { label: 'Destek onceligi', value: 'Orta' },
  ],
  healthSignals: [
    { signal: 'Sayim sikligi', status: 'Gecikmis', tone: 'warn', note: 'Son sayim 48 saat once yapildi' },
    { signal: 'Okuyucu aktivitesi', status: 'Normal', tone: 'ok', note: 'USB okuyucu bugun pasif ama hata vermiyor' },
    { signal: 'Bulunamayan urun', status: 'Artis', tone: 'warn', note: 'Son 24 saatte 6 kayit dikkat istiyor' },
  ],
  ownerCommentary: [
    'Sayim rutini son 48 saatte zayifladi.',
    'Tek operator oldugu icin kisa hatirlatma daha etkili olur.',
    'Simdilik destek onceligi ticari degil operasyonel takip.',
  ],
  supportHistory: [
    { time: 'Bugun 09:20', note: 'Owner panelinde sayim gecikmesi fark edildi.' },
    { time: 'Dun 16:05', note: 'Musteri bir urun bulma sorusu icin aradi, akista problem cikmadi.' },
    { time: '3 gun once', note: 'Ilk kurulum sonrasi kisa egitim tamamladi.' },
  ],
  rootCause: 'Tek operator calisan musteri, sayim rutini duzensizlesmis.',
  recommendedActions: ['Kisa hatirlatma ve kullanim takibi', '1 haftalik tekrar gozlem'],
  commercialNote: 'Su an upsell degil, once kullanim devamlılığı korunmali.',
};
