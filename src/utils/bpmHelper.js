/**
 * Helper pemetaan kategori BPM, kategori pengguna, dan sumber perangkat
 * sesuai nilai aktual backend Laravel (UserHeartRate & User).
 * Status bersifat deskriptif/indikatif non-diagnostik.
 */

import { parseSafeDate } from './dateHelper';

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

export const KATEGORI_PENGGUNA_DESCRIPTIONS = {
  umum: 'Tidak ada kebutuhan aksesibilitas khusus yang tercatat.',
  tunanetra: 'Pengguna dengan hambatan penglihatan.',
  tunarungu: 'Pengguna dengan hambatan pendengaran.',
  tunawicara: 'Pengguna dengan hambatan bicara.',
};

/**
 * Batas waktu data live dianggap masih segar.
 * BLE mengirim heartbeat sekitar 5 detik dan snapshot sekitar 15 detik,
 * sehingga 60 detik cukup toleran terhadap jeda jaringan pendek.
 */
export const BPM_LIVE_WINDOW_MS = 60 * 1000;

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
        helperText: 'Di bawah 60 BPM',
        badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
        dotClass: 'bg-amber-500',
        accentText: 'text-amber-700',
        strokeColor: '#d97706',
        cardClass: 'bg-amber-50/80 border-amber-200',
        iconWrapClass: 'bg-amber-100 text-amber-700',
        valueClass: 'text-amber-950',
      };
    case 'normal':
      return {
        key: 'normal',
        label: 'Normal',
        rangeText: '60–100 BPM',
        helperText: 'Dalam rentang normal (60–100 BPM)',
        badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        dotClass: 'bg-emerald-500',
        accentText: 'text-emerald-700',
        strokeColor: '#0b6f61',
        cardClass: 'bg-emerald-50/80 border-emerald-200',
        iconWrapClass: 'bg-emerald-100 text-emerald-700',
        valueClass: 'text-emerald-950',
      };
    case 'tinggi':
      return {
        key: 'tinggi',
        label: 'Tinggi',
        rangeText: '> 100 BPM',
        helperText: 'Di atas 100 BPM',
        badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
        dotClass: 'bg-rose-500',
        accentText: 'text-rose-700',
        strokeColor: '#e11d48',
        cardClass: 'bg-rose-50/80 border-rose-200',
        iconWrapClass: 'bg-rose-100 text-rose-700',
        valueClass: 'text-rose-950',
      };
    default:
      return {
        key: 'unknown',
        label: 'Belum Ada Data',
        rangeText: '-',
        helperText: 'Belum ada data pengukuran',
        badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
        dotClass: 'bg-slate-400',
        accentText: 'text-slate-600',
        strokeColor: '#64748b',
        cardClass: 'bg-white border-[#eaedf1]',
        iconWrapClass: 'bg-slate-100 text-slate-500',
        valueClass: 'text-slate-900',
      };
  }
}

/**
 * Selisih waktu data dengan sekarang dalam milidetik.
 * @param {{ recorded_at?: string|number|Date|null }} record
 * @param {number} now
 * @returns {number|null}
 */
export function getBpmDataAgeMs(record, now = Date.now()) {
  const date = parseSafeDate(record?.recorded_at);
  if (!date) return null;
  return Math.max(0, now - date.getTime());
}

/**
 * Apakah data masih dalam batas waktu segar, terlepas dari flag is_live.
 * @param {{ recorded_at?: string|number|Date|null }} record
 * @param {number} now
 * @param {number} windowMs
 * @returns {boolean}
 */
export function isBpmDataFresh(record, now = Date.now(), windowMs = BPM_LIVE_WINDOW_MS) {
  const age = getBpmDataAgeMs(record, now);
  return age !== null && age <= windowMs;
}

/**
 * Status Live hanya valid jika record berasal dari jalur live DAN usianya
 * masih dalam batas waktu. Flag is_live di database tidak pernah berubah
 * saat perangkat terputus, sehingga tidak boleh dipakai sendirian.
 * @param {{ is_live?: boolean, recorded_at?: string|number|Date|null }} record
 * @param {number} now
 * @returns {boolean}
 */
export function isBpmLiveNow(record, now = Date.now()) {
  return Boolean(record?.is_live) && isBpmDataFresh(record, now, BPM_LIVE_WINDOW_MS);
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
