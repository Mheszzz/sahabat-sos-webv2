import {
  Activity,
  Phone,
  MapPin,
  Clock,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  XCircle,
  Watch,
  ArrowUpRight,
} from 'lucide-react';
import InitialsAvatar from '../global/InitialsAvatar';
import {
  KATEGORI_PENGGUNA_BADGES,
  formatKategoriPengguna,
  formatSourceLabel,
  resolveBpmCategory,
} from '../../utils/bpmHelper';
import { formatDateTime, formatRelativeTime } from '../../utils/dateHelper';

function SkeletonRow() {
  return (
    <tr className="border-b border-[#eaedf1]">
      {[1, 2, 3, 4].map((i) => (
        <td key={i} className="p-4">
          <div className="h-4 bg-slate-100 rounded-lg animate-pulse w-3/4" />
          <div className="h-3 bg-slate-100 rounded-lg animate-pulse w-1/2 mt-2" />
        </td>
      ))}
    </tr>
  );
}

export default function PenggunaTable({
  penggunaList,
  meta,
  isLoading,
  error,
  onSelectPengguna,
  onPageChange,
}) {
  if (isLoading) {
    return (
      <div className="bg-white border border-[#eaedf1] rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[860px]">
            <thead>
              <tr className="bg-slate-50/80 border-b border-[#eaedf1]">
                <th className="py-3.5 px-4 text-[11.5px] font-bold text-slate-700 uppercase tracking-wider min-w-[260px]">
                  Profil Pengguna
                </th>
                <th className="py-3.5 px-4 text-[11.5px] font-bold text-slate-700 uppercase tracking-wider min-w-[210px]">
                  Kategori &amp; Catatan
                </th>
                <th className="py-3.5 px-4 text-[11.5px] font-bold text-slate-700 uppercase tracking-wider min-w-[230px]">
                  Detak Jantung (BPM) Terbaru
                </th>
                <th className="py-3.5 px-4 text-[11.5px] font-bold text-slate-700 uppercase tracking-wider text-right whitespace-nowrap w-[168px]">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eaedf1]">
              {[1, 2, 3, 4].map((i) => (
                <SkeletonRow key={i} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white border border-red-100 rounded-2xl p-12 text-center shadow-xs">
        <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-3">
          <XCircle size={24} className="text-red-500" />
        </div>
        <p className="text-[14px] font-bold text-red-600">{error}</p>
        <p className="text-[12px] text-slate-400 mt-1">
          Periksa koneksi jaringan atau coba muat ulang halaman.
        </p>
      </div>
    );
  }

  if (!Array.isArray(penggunaList) || penggunaList.length === 0) {
    return (
      <div className="bg-white border border-[#eaedf1] rounded-2xl p-12 text-center shadow-xs">
        <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-3">
          <AlertCircle size={24} className="text-slate-400" />
        </div>
        <p className="text-[14px] font-bold text-slate-700">
          Tidak ada pengguna ditemukan
        </p>
        <p className="text-[12px] text-slate-400 mt-1">
          Coba ubah kata kunci pencarian atau filter yang aktif.
        </p>
      </div>
    );
  }

  const currentPage = meta?.current_page ?? 1;
  const lastPage = meta?.last_page ?? 1;
  const total = meta?.total ?? penggunaList.length;

  return (
    <div className="bg-white border border-[#eaedf1] rounded-2xl shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[860px]">
          <thead>
            <tr className="bg-slate-50/80 border-b border-[#eaedf1]">
              <th className="py-3.5 px-4 text-[11.5px] font-bold text-slate-700 uppercase tracking-wider min-w-[260px]">
                Profil Pengguna
              </th>
              <th className="py-3.5 px-4 text-[11.5px] font-bold text-slate-700 uppercase tracking-wider min-w-[210px]">
                Kategori &amp; Catatan
              </th>
              <th className="py-3.5 px-4 text-[11.5px] font-bold text-slate-700 uppercase tracking-wider min-w-[230px]">
                Detak Jantung (BPM) Terbaru
              </th>
              <th className="py-3.5 px-4 text-[11.5px] font-bold text-slate-700 uppercase tracking-wider text-right whitespace-nowrap w-[168px]">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eaedf1]">
            {penggunaList.map((user) => {
              const nama = user.name || 'Pengguna';
              const latestHr = user.latest_heart_rate;
              const bpmMeta = resolveBpmCategory(latestHr?.bpm, latestHr?.kategori);
              const kategoriKey = user.kategori_user || 'umum';
              const kategoriBadgeClass =
                KATEGORI_PENGGUNA_BADGES[kategoriKey] || KATEGORI_PENGGUNA_BADGES.umum;
              const sourceLabel = formatSourceLabel(latestHr?.source);

              return (
                <tr
                  key={user.id}
                  onClick={() => onSelectPengguna(user)}
                  className="hover:bg-slate-50/70 transition-colors group cursor-pointer"
                >
                  {/* Kolom 1: Profil Pengguna */}
                  <td className="p-4">
                    <div className="flex items-start gap-3">
                      <InitialsAvatar
                        name={nama}
                        src={user.foto_profile_url}
                        size={42}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-[14px] font-bold text-slate-900 group-hover:text-[#0b6f61] transition-colors truncate">
                            {nama}
                          </p>
                          <span className="text-[10.5px] font-mono font-semibold text-slate-400">
                            #{user.id}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          {user.is_active === false ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                              Nonaktif
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              Aktif
                            </span>
                          )}
                          {user.no_telp && (
                            <span className="inline-flex items-center gap-1 text-[11.5px] text-slate-500">
                              <Phone size={11} className="text-slate-400" />
                              {user.no_telp}
                            </span>
                          )}
                        </div>

                        {user.alamat && (
                          <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1 truncate max-w-[230px]">
                            <MapPin size={11} className="flex-shrink-0 text-slate-400" />
                            <span className="truncate">{user.alamat}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Kolom 2: Kategori & Catatan */}
                  <td className="p-4">
                    <div className="space-y-1.5 max-w-[300px]">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${kategoriBadgeClass}`}
                      >
                        {formatKategoriPengguna(kategoriKey)}
                      </span>
                      {user.catatan_medis ? (
                        <p className="text-[12px] text-slate-600 line-clamp-2 leading-snug">
                          {user.catatan_medis}
                        </p>
                      ) : (
                        <p className="text-[11.5px] text-slate-400 italic">
                          Tidak ada catatan medis
                        </p>
                      )}
                    </div>
                  </td>

                  {/* Kolom 3: BPM Terbaru */}
                  <td className="p-4">
                    {latestHr ? (
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[20px] font-black text-slate-900 tabular-nums leading-none">
                            {latestHr.bpm}
                          </span>
                          <span className="text-[11px] font-bold text-slate-400">
                            BPM
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${bpmMeta.badgeClass}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${bpmMeta.dotClass}`}
                            />
                            {bpmMeta.label}
                          </span>
                          {latestHr.is_live && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                              Live
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-[11px] text-slate-500 flex-wrap">
                          {latestHr.recorded_at && (
                            <span
                              className="inline-flex items-center gap-1"
                              title={formatDateTime(latestHr.recorded_at)}
                            >
                              <Clock size={11} className="text-slate-400" />
                              {formatRelativeTime(latestHr.recorded_at) ||
                                formatDateTime(latestHr.recorded_at)}
                            </span>
                          )}
                          {(latestHr.device_name || sourceLabel) && (
                            <span className="inline-flex items-center gap-1 text-slate-500">
                              <Watch size={11} className="text-slate-400" />
                              {latestHr.device_name || sourceLabel}
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5 text-[12px] text-slate-400 italic">
                        <Activity size={13} className="text-slate-300" />
                        <span>Belum ada data pengukuran BPM</span>
                      </div>
                    )}
                  </td>

                  {/* Kolom 4: Aksi */}
                  <td
                    className="py-3.5 px-4 text-right align-middle whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectPengguna(user)}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 h-9 rounded-xl bg-[#eaf8f5] hover:bg-[#0b6f61] text-[#0b6f61] hover:text-white border border-[#c2ece2] hover:border-[#0b6f61] text-[12px] font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer"
                    >
                      <span>Dashboard BPM</span>
                      <ArrowUpRight size={14} className="shrink-0" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer & Pagination */}
      <div className="px-5 py-3 bg-slate-50/60 border-t border-[#eaedf1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-[12px] text-slate-500">
          Menampilkan{' '}
          <span className="font-bold text-slate-700">{penggunaList.length}</span>{' '}
          dari <span className="font-bold text-slate-700">{total}</span> pengguna
        </p>

        {lastPage > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => onPageChange(currentPage - 1)}
              className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 text-[12px] font-semibold cursor-pointer"
            >
              <ChevronLeft size={14} />
              <span>Sebelumnya</span>
            </button>
            <span className="px-2.5 text-[12px] font-semibold text-slate-600 tabular-nums">
              Hal {currentPage} / {lastPage}
            </span>
            <button
              type="button"
              disabled={currentPage >= lastPage}
              onClick={() => onPageChange(currentPage + 1)}
              className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 text-[12px] font-semibold cursor-pointer"
            >
              <span>Berikutnya</span>
              <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
