import {
  Phone,
  MapPin,
  Mail,
  Watch,
  FileText,
  Calendar,
  Hash,
  Accessibility,
} from 'lucide-react';
import InitialsAvatar from '../global/InitialsAvatar';
import {
  KATEGORI_PENGGUNA_BADGES,
  formatKategoriPengguna,
  formatSourceLabel,
} from '../../utils/bpmHelper';
import { formatDateTime } from '../../utils/dateHelper';

/**
 * PenggunaProfileCard (Section 1: User Profile)
 * Menampilkan hanya field profil yang benar-benar tersedia dari backend Laravel.
 * Field yang tidak tersedia di backend disembunyikan atau diberi keterangan belum tersedia.
 */
export default function PenggunaProfileCard({ pengguna, latest, isLoading }) {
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
  const sourceLabel = formatSourceLabel(latest?.source);
  const deviceDisplay = latest?.device_name || sourceLabel;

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

            <div className="flex items-center gap-3 flex-wrap text-[12px] text-slate-500">
              {pengguna.id != null && (
                <span className="inline-flex items-center gap-1 font-mono font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                  <Hash size={11} className="text-slate-400" />
                  ID: {pengguna.id}
                </span>
              )}
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${kategoriBadgeClass}`}
              >
                <Accessibility size={11} />
                {formatKategoriPengguna(kategoriKey)}
              </span>
              {pengguna.email && (
                <span className="inline-flex items-center gap-1 text-slate-600">
                  <Mail size={12} className="text-slate-400" />
                  {pengguna.email}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Badge Perangkat Sensor Terakhir */}
        <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 self-start sm:self-center shrink-0">
          <div className="w-9 h-9 rounded-lg bg-[#eaf8f5] text-[#0b6f61] flex items-center justify-center">
            <Watch size={17} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Perangkat Pengukuran
            </p>
            <p className="text-[12.5px] font-bold text-slate-800 truncate max-w-[200px]">
              {deviceDisplay || 'Belum ada perangkat terdata'}
            </p>
            {latest?.device_name && sourceLabel && (
              <p className="text-[10.5px] text-slate-500">{sourceLabel}</p>
            )}
          </div>
        </div>
      </div>

      {/* Grid Informasi Profil Tambahan (Hanya field yang tersedia di backend) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-4 border-t border-slate-100">
        <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Phone size={11} />
            Nomor Telepon
          </p>
          <p className="text-[13px] font-semibold text-slate-800">
            {pengguna.no_telp || 'Belum tersedia'}
          </p>
        </div>

        {pengguna.alamat && (
          <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <MapPin size={11} />
              Alamat
            </p>
            <p className="text-[13px] font-medium text-slate-700 leading-snug">
              {pengguna.alamat}
            </p>
          </div>
        )}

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

        <div
          className={`p-3 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1 ${
            !pengguna.alamat && !pengguna.created_at ? 'sm:col-span-1 lg:col-span-2' : 'sm:col-span-2 lg:col-span-3'
          }`}
        >
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <FileText size={11} />
            Catatan Medis / Kebutuhan Khusus
          </p>
          <p className="text-[13px] text-slate-700 leading-relaxed">
            {pengguna.catatan_medis || (
              <span className="text-slate-400 italic">Belum ada catatan medis tersimpan</span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
