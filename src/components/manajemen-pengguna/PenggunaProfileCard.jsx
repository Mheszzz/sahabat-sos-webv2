import {
  Phone,
  MapPin,
  Mail,
  Watch,
  FileText,
  Calendar,
  Accessibility,
  Lock,
  Wifi,
  WifiOff,
} from 'lucide-react';
import InitialsAvatar from '../global/InitialsAvatar';
import {
  KATEGORI_PENGGUNA_BADGES,
  KATEGORI_PENGGUNA_DESCRIPTIONS,
  formatKategoriPengguna,
  formatSourceLabel,
  isBpmDataFresh,
  isBpmLiveNow,
} from '../../utils/bpmHelper';
import { formatDateTime, formatRelativeTime } from '../../utils/dateHelper';

/**
 * PenggunaProfileCard (Section 1: User Profile)
 * Menampilkan profil pengguna, kebutuhan aksesibilitas, status perangkat,
 * dan kontak yang sudah disamarkan sesuai hak akses.
 */
export default function PenggunaProfileCard({
  pengguna,
  latest,
  isLoading,
  now,
}) {
  if (isLoading && !pengguna) {
    return (
      <div className="bg-white border border-[#eaedf1] rounded-2xl p-6 shadow-xs animate-pulse space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-slate-200" />
          <div className="space-y-2 flex-1">
            <div className="h-5 w-48 bg-slate-200 rounded" />
            <div className="h-3.5 w-32 bg-slate-100 rounded" />
          </div>
        </div>
        <div className="h-16 rounded-xl bg-slate-100" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 rounded-xl bg-slate-100" />
          ))}
        </div>
      </div>
    );
  }

  if (!pengguna) return null;

  const nama = pengguna.name || 'Pengguna';
  const kategoriKey = pengguna.kategori_user || 'umum';
  const kategoriBadgeClass =
    KATEGORI_PENGGUNA_BADGES[kategoriKey] || KATEGORI_PENGGUNA_BADGES.umum;
  const kategoriDescription =
    KATEGORI_PENGGUNA_DESCRIPTIONS[kategoriKey] ||
    KATEGORI_PENGGUNA_DESCRIPTIONS.umum;

  const sourceLabel = formatSourceLabel(latest?.source);
  const deviceDisplay = latest?.device_name || sourceLabel;
  const isLive = isBpmLiveNow(latest, now);
  const isFresh = isBpmDataFresh(latest, now);
  const contactAccess = pengguna.contact_access || 'masked';
  const isMasked = contactAccess === 'masked';
  const isHidden = contactAccess === 'hidden';

  const phoneDisplay = isHidden
    ? 'Akses terbatas'
    : pengguna.no_telp || 'Belum tersedia';
  const addressDisplay = isHidden
    ? 'Akses terbatas'
    : pengguna.alamat || 'Belum tersedia';

  const deviceStatus = isLive
    ? 'Live'
    : isFresh
    ? 'Tersinkron'
    : latest?.recorded_at
    ? `Terakhir ${formatRelativeTime(latest.recorded_at)}`
    : 'Belum ada data';

  return (
    <div className="bg-white border border-[#eaedf1] rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
      {/* Header Profil */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <InitialsAvatar
            name={nama}
            src={pengguna.foto_profile_url}
            size={64}
            className="ring-4 ring-slate-100 shadow-sm"
          />
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-[20px] font-black text-slate-900 tracking-tight truncate">
                {nama}
              </h2>
              {pengguna.is_active === false ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                  Nonaktif
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Aktif
                </span>
              )}
            </div>

            {pengguna.email && (
              <span className="inline-flex items-center gap-1 text-[12px] text-slate-500">
                <Mail size={12} className="text-slate-400" />
                {pengguna.email}
              </span>
            )}
          </div>
        </div>

        {/* Badge Perangkat Sensor Terakhir */}
        <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 self-start sm:self-center shrink-0">
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center ${
              isLive
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-[#eaf8f5] text-[#0b6f61]'
            }`}
          >
            <Watch size={17} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Perangkat Pengukuran
            </p>
            <p className="text-[12.5px] font-bold text-slate-800 truncate max-w-[200px]">
              {deviceDisplay || 'Belum ada perangkat terdata'}
            </p>
            <div className="flex items-center gap-1.5 mt-0.5">
              {isLive ? (
                <Wifi size={11} className="text-emerald-600" />
              ) : (
                <WifiOff size={11} className="text-slate-400" />
              )}
              <span
                className={`text-[10.5px] font-semibold ${
                  isLive ? 'text-emerald-700' : 'text-slate-500'
                }`}
              >
                {deviceStatus}
              </span>
              {latest?.device_name && sourceLabel && (
                <span className="text-[10.5px] text-slate-400">
                  · {sourceLabel}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Banner Kebutuhan Aksesibilitas */}
      <div
        className={`rounded-xl border p-3.5 sm:p-4 flex items-start gap-3 ${kategoriBadgeClass}`}
      >
        <div className="w-9 h-9 rounded-lg bg-white/70 flex items-center justify-center flex-shrink-0 shadow-2xs">
          <Accessibility size={18} />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wider opacity-70">
            Kebutuhan Aksesibilitas
          </p>
          <p className="text-[15px] font-black leading-tight mt-0.5">
            {formatKategoriPengguna(kategoriKey)}
          </p>
          <p className="text-[11.5px] opacity-80 leading-snug mt-0.5">
            {kategoriDescription}
          </p>
        </div>
      </div>

      {/* Grid Informasi Profil Tambahan */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-4 border-t border-slate-100">
        <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Phone size={11} />
            Nomor Telepon
            {isMasked && <Lock size={10} className="text-slate-400" />}
          </p>
          <p
            className={`text-[13px] font-semibold ${
              isHidden ? 'text-slate-400 italic' : 'text-slate-800'
            }`}
            title={
              isMasked
                ? 'Sebagian nomor disembunyikan sesuai hak akses.'
                : undefined
            }
          >
            {phoneDisplay}
          </p>
          {isMasked && (
            <p className="text-[10.5px] text-slate-400">
              Sebagian data disembunyikan sesuai hak akses.
            </p>
          )}
        </div>

        <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <MapPin size={11} />
            Alamat
            {isMasked && <Lock size={10} className="text-slate-400" />}
          </p>
          <p
            className={`text-[13px] font-medium leading-snug ${
              isHidden ? 'text-slate-400 italic' : 'text-slate-700'
            }`}
            title={
              isMasked
                ? 'Alamat lengkap hanya dapat dilihat oleh Super Admin.'
                : undefined
            }
          >
            {addressDisplay}
          </p>
          {isMasked && (
            <p className="text-[10.5px] text-slate-400">
              Alamat lengkap hanya untuk Super Admin.
            </p>
          )}
        </div>

        {pengguna.created_at && (
          <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Calendar size={11} />
              Terdaftar Sejak
            </p>
            <p className="text-[13px] font-semibold text-slate-800">
              {formatDateTime(pengguna.created_at, {
                hour: undefined,
                minute: undefined,
                second: undefined,
              })}
            </p>
          </div>
        )}

        <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1 sm:col-span-2 lg:col-span-3">
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <FileText size={11} />
            Catatan Medis / Kebutuhan Khusus
          </p>
          <p className="text-[13px] text-slate-700 leading-relaxed">
            {pengguna.catatan_medis || (
              <span className="text-slate-400 italic">
                Belum ada catatan medis tersimpan
              </span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
