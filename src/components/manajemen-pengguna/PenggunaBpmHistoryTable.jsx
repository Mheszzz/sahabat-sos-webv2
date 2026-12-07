import { useState, useMemo } from 'react';
import {
  Clock,
  Watch,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Activity,
} from 'lucide-react';
import {
  formatSourceLabel,
  isBpmLiveNow,
  resolveBpmCategory,
} from '../../utils/bpmHelper';
import {
  formatDateTime,
  formatRelativeTime,
  getSafeTimestamp,
} from '../../utils/dateHelper';

/**
 * PenggunaBpmHistoryTable (Section 4: Riwayat Pengukuran BPM)
 * Menampilkan seluruh catatan pengukuran BPM dari backend
 * beserta timestamp backend, status non-diagnostik, dan sumber perangkat.
 */
export default function PenggunaBpmHistoryTable({
  records,
  latest,
  historyOrder,
  onToggleOrder,
  isLoading,
  now,
}) {
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const safeRecords = useMemo(
    () => (Array.isArray(records) ? records : []),
    [records]
  );
  const totalPages = Math.max(1, Math.ceil(safeRecords.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedRecords = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return safeRecords.slice(start, start + pageSize);
  }, [safeRecords, safePage]);

  const handleToggleOrder = () => {
    setPage(1);
    onToggleOrder(historyOrder === 'desc' ? 'asc' : 'desc');
  };

  return (
    <div className="bg-white border border-[#eaedf1] rounded-2xl shadow-xs overflow-hidden">
      <div className="p-5 sm:px-6 border-b border-[#eaedf1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-[16px] font-bold text-slate-900">
            Riwayat Pengukuran BPM
          </h3>
          <p className="text-[12px] text-slate-500 mt-0.5">
            Daftar catatan pengukuran sesuai timestamp server ({safeRecords.length} catatan)
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleOrder}
          className="h-9 px-3.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-[12px] font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer transition-colors"
        >
          <ArrowUpDown size={13} className="text-slate-500" />
          <span>{historyOrder === 'desc' ? 'Terbaru Lebih Dulu' : 'Terlama Lebih Dulu'}</span>
        </button>
      </div>

      {isLoading ? (
        <div className="p-6 space-y-3 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-10 bg-slate-100 rounded-xl" />
          ))}
        </div>
      ) : safeRecords.length === 0 ? (
        <div className="p-12 text-center">
          <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-3">
            <Activity size={22} className="text-slate-400" />
          </div>
          <p className="text-[14px] font-bold text-slate-700">
            Belum ada riwayat pengukuran BPM
          </p>
          <p className="text-[12px] text-slate-400 mt-1">
            Data pengukuran akan muncul setelah smartwatch atau aplikasi mobile mengirimkan catatan BPM.
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-slate-50/80 border-b border-[#eaedf1]">
                  <th className="py-3.5 px-4 text-[11.5px] font-bold text-slate-700 uppercase tracking-wider whitespace-nowrap">
                    Waktu Pengukuran
                  </th>
                  <th className="py-3.5 px-4 text-[11.5px] font-bold text-slate-700 uppercase tracking-wider whitespace-nowrap">
                    Detak Jantung
                  </th>
                  <th className="py-3.5 px-4 text-[11.5px] font-bold text-slate-700 uppercase tracking-wider whitespace-nowrap">
                    Kategori Indikatif
                  </th>
                  <th className="py-3.5 px-4 text-[11.5px] font-bold text-slate-700 uppercase tracking-wider whitespace-nowrap">
                    Perangkat &amp; Sumber
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eaedf1]">
                {paginatedRecords.map((rec, idx) => {
                  const meta = resolveBpmCategory(rec.bpm, rec.kategori);
                  const sourceLabel = formatSourceLabel(rec.source);
                  const isLatest =
                    latest &&
                    (latest.id != null && rec.id != null
                      ? String(latest.id) === String(rec.id)
                      : getSafeTimestamp(latest.recorded_at) ===
                        getSafeTimestamp(rec.recorded_at));
                  const isLive = isLatest && isBpmLiveNow(latest, now);

                  return (
                    <tr
                      key={rec.id || `${rec.recorded_at}-${idx}`}
                      className={`transition-colors ${
                        isLatest
                          ? 'bg-emerald-50/30'
                          : 'hover:bg-slate-50/60'
                      }`}
                    >
                      {/* Waktu */}
                      <td className="p-4">
                        <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-800">
                          <Clock size={13} className="text-slate-400 flex-shrink-0" />
                          <span>{formatDateTime(rec.recorded_at)}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5 pl-5">
                          {formatRelativeTime(rec.recorded_at)}
                        </p>
                      </td>

                      {/* Nilai BPM */}
                      <td className="p-4">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-[18px] font-black text-slate-900 tabular-nums">
                            {rec.bpm}
                          </span>
                          <span className="text-[11px] font-bold text-slate-400">
                            BPM
                          </span>
                        </div>
                        {(rec.min_bpm != null || rec.max_bpm != null) && (
                          <p
                            className="text-[11px] text-slate-500 tabular-nums mt-0.5"
                            title="Nilai min/maks kumulatif selama sesi live, bukan rentang pada detik tersebut."
                          >
                            Rentang sesi: {rec.min_bpm ?? '-'}–
                            {rec.max_bpm ?? '-'} BPM
                          </p>
                        )}
                      </td>

                      {/* Kategori */}
                      <td className="p-4">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${meta.badgeClass}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`}
                            />
                            {meta.label}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            ({meta.rangeText})
                          </span>
                        </div>
                      </td>

                      {/* Perangkat & Sumber */}
                      <td className="p-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-slate-700">
                            <Watch size={13} className="text-slate-400" />
                            {rec.device_name || sourceLabel || 'Tidak tercatat'}
                          </span>
                          {isLatest && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-bold">
                              Terbaru
                            </span>
                          )}
                          {isLive && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              Live
                            </span>
                          )}
                        </div>
                        {rec.device_name && sourceLabel && (
                          <p className="text-[11px] text-slate-400 mt-0.5 pl-5">
                            {sourceLabel}
                          </p>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="px-5 py-3 bg-slate-50/60 border-t border-[#eaedf1] flex items-center justify-between gap-3">
              <p className="text-[12px] text-slate-500">
                Menampilkan{' '}
                <span className="font-bold text-slate-700">
                  {paginatedRecords.length}
                </span>{' '}
                dari{' '}
                <span className="font-bold text-slate-700">
                  {safeRecords.length}
                </span>{' '}
                catatan
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 text-[12px] font-semibold cursor-pointer"
                >
                  <ChevronLeft size={14} />
                  <span>Sebelumnya</span>
                </button>
                <span className="px-2.5 text-[12px] font-semibold text-slate-600 tabular-nums">
                  Hal {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 text-[12px] font-semibold cursor-pointer"
                >
                  <span>Berikutnya</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
