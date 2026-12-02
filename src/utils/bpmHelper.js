/**
 * Helper pemetaan kategori BPM, kategori pengguna, dan sumber perangkat
 * sesuai nilai aktual backend Laravel (UserHeartRate & User).
 * Status bersifat deskriptif/indikatif non-diagnostik.
 */

export const KATEGORI_PENGGUNA_LABELS = {
  umum: 'Umum',
  tunanetra: 'Tunanetra',
  tunarungu: 'Tunarungu',
  tunawicara: 'Tunawicara',
};

export const KATEGORI_PENGGUNA_BADGES = {
  umum: 'bg-slate-100 text-slate-700 border-slate-200',
  tunanetra: 'bg-violet-50 text-violet-700 border-violet-200',
  tunarungu: 'bg-amber-50 text-amber-800 border-amber-200',
  tunawicara: 'bg-sky-50 text-sky-700 border-sky-200',
};

export function resolveBpmCategory(bpm, backendKategori) {
  let key = backendKategori;
  if (!key && typeof bpm === 'number' && !Number.isNaN(bpm)) {
    if (bpm < 60) key = 'di_bawah_normal';
    else if (bpm <= 100) key = 'normal';
    else key = 'tinggi';
  }

  switch (key) {
    case 'di_bawah_normal':
      return {
        key: 'di_bawah_normal',
        label: 'Di Bawah Normal',
        rangeText: '< 60 BPM',
        badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
        dotClass: 'bg-amber-500',
        accentText: 'text-amber-700',
        strokeColor: '#d97706',
      };
    case 'normal':
      return {
        key: 'normal',
        label: 'Normal',
        rangeText: '60–100 BPM',
        badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        dotClass: 'bg-emerald-500',
        accentText: 'text-emerald-700',
        strokeColor: '#0b6f61',
      };
    case 'tinggi':
      return {
        key: 'tinggi',
        label: 'Tinggi',
        rangeText: '> 100 BPM',
        badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
        dotClass: 'bg-rose-500',
        accentText: 'text-rose-700',
        strokeColor: '#e11d48',
      };
    default:
      return {
        key: 'unknown',
        label: 'Belum Ada Data',
        rangeText: '-',
        badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
        dotClass: 'bg-slate-400',
        accentText: 'text-slate-600',
        strokeColor: '#64748b',
      };
  }
}

export function formatSourceLabel(source) {
  if (!source) return null;
  const map = {
    ble_smartwatch: 'Smartwatch BLE',
    smartwatch: 'Smartwatch',
    manual: 'Input Manual',
    health_connect: 'Health Connect',
    apple_health: 'Apple Health',
  };
  if (map[source]) return map[source];
  return String(source)
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function formatKategoriPengguna(kategori) {
  if (!kategori) return 'Umum';
  return KATEGORI_PENGGUNA_LABELS[kategori] || kategori;
}
