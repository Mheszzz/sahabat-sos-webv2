import {
  HeartPulse,
  Activity,
  TrendingUp,
  TrendingDown,
  Clock,
  Info,
} from 'lucide-react';
import { resolveBpmCategory } from '../../utils/bpmHelper';
import { formatDateTime, formatRelativeTime } from '../../utils/dateHelper';

/**
 * PenggunaBpmSummaryCards (Section 2: Ringkasan BPM)
 * Menampilkan BPM saat ini (terbaru), rata-rata, tertinggi, dan terendah
 * sesuai data backend (latest & summary) tanpa klaim diagnosis medis.
 */
export default function PenggunaBpmSummaryCards({
  latest,
  summary,
  periodLabel,
  isLoading,
}) {
  if (isLoading && !latest && summary?.total_records === 0) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-white border border-[#eaedf1] rounded-2xl p-5 shadow-xs animate-pulse space-y-3"
          >
            <div className="h-3.5 w-28 bg-slate-200 rounded" />
            <div className="h-8 w-20 bg-slate-200 rounded" />
            <div className="h-3 w-36 bg-slate-100 rounded" />
          </div>
        ))}
      </div>
    );
  }

  const latestBpm = latest?.bpm ?? null;
  const latestMeta = resolveBpmCategory(latestBpm, latest?.kategori);

  const avgBpm = summary?.avg_bpm ?? null;
  const maxBpm = summary?.max_bpm ?? null;
  const minBpm = summary?.min_bpm ?? null;
  const totalRecords = summary?.total_records ?? 0;

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: BPM Saat Ini (Terbaru) */}
        <div className="bg-white border border-[#eaedf1] rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[12px] font-semibold text-slate-500">
                BPM Terbaru
              </p>
              <div className="flex items-baseline gap-1.5 mt-1.5">
                <span className="text-[32px] font-black text-slate-900 leading-none tabular-nums">
                  {latestBpm !== null ? latestBpm : '-'}
                </span>
                {latestBpm !== null && (
                  <span className="text-[12px] font-bold text-slate-400">
                    BPM
                  </span>
                )}
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center flex-shrink-0">
              <HeartPulse size={21} />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${latestMeta.badgeClass}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${latestMeta.dotClass}`} />
                {latestMeta.label}
              </span>
              {latest?.is_live && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                  Live
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400 flex items-center gap-1">
              <Clock size={11} className="flex-shrink-0" />
              {latest?.recorded_at ? (
                <span title={formatDateTime(latest.recorded_at)}>
                  {formatRelativeTime(latest.recorded_at)} ·{' '}
                  {formatDateTime(latest.recorded_at)}
                </span>
              ) : (
                <span>Belum ada pengukuran</span>
              )}
            </p>
          </div>
        </div>

        {/* Card 2: Rata-rata BPM */}
        <div className="bg-white border border-[#eaedf1] rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[12px] font-semibold text-slate-500">
                Rata-rata BPM
              </p>
              <div className="flex items-baseline gap-1.5 mt-1.5">
                <span className="text-[32px] font-black text-slate-900 leading-none tabular-nums">
                  {avgBpm !== null ? avgBpm : '-'}
                </span>
                {avgBpm !== null && (
                  <span className="text-[12px] font-bold text-slate-400">
                    BPM
                  </span>
                )}
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-teal-50 text-[#0b6f61] flex items-center justify-center flex-shrink-0">
              <Activity size={21} />
            </div>
          </div>
          <p className="text-[11.5px] text-slate-500">
            Dihitung dari <span className="font-bold text-slate-700">{totalRecords}</span>{' '}
            pengukuran ({periodLabel})
          </p>
        </div>

        {/* Card 3: BPM Tertinggi */}
        <div className="bg-white border border-[#eaedf1] rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[12px] font-semibold text-slate-500">
                BPM Tertinggi
              </p>
              <div className="flex items-baseline gap-1.5 mt-1.5">
                <span className="text-[32px] font-black text-slate-900 leading-none tabular-nums">
                  {maxBpm !== null ? maxBpm : '-'}
                </span>
                {maxBpm !== null && (
                  <span className="text-[12px] font-bold text-slate-400">
                    BPM
                  </span>
                )}
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
              <TrendingUp size={21} />
            </div>
          </div>
          <p className="text-[11.5px] text-slate-500">
            Nilai puncak pada periode {periodLabel}
          </p>
        </div>

        {/* Card 4: BPM Terendah */}
        <div className="bg-white border border-[#eaedf1] rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[12px] font-semibold text-slate-500">
                BPM Terendah
              </p>
              <div className="flex items-baseline gap-1.5 mt-1.5">
                <span className="text-[32px] font-black text-slate-900 leading-none tabular-nums">
                  {minBpm !== null ? minBpm : '-'}
                </span>
                {minBpm !== null && (
                  <span className="text-[12px] font-bold text-slate-400">
                    BPM
                  </span>
                )}
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center flex-shrink-0">
              <TrendingDown size={21} />
            </div>
          </div>
          <p className="text-[11.5px] text-slate-500">
            Nilai terendah pada periode {periodLabel}
          </p>
        </div>
      </div>

      {/* Catatan Non-Diagnostik */}
      <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200/70 text-[11.5px] text-slate-500">
        <Info size={14} className="text-slate-400 flex-shrink-0" />
        <span>
          Kategori rentang (Di Bawah Normal &lt; 60 BPM, Normal 60–100 BPM, Tinggi &gt; 100 BPM) merupakan indikator pemantauan sensor dan bukan merupakan diagnosis medis.
        </span>
      </div>
    </div>
  );
}
