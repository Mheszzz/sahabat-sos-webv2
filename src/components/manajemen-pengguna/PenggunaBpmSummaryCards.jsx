import {
  HeartPulse,
  Activity,
  TrendingUp,
  TrendingDown,
  Clock,
  Info,
  Watch,
} from 'lucide-react';
import {
  isBpmDataFresh,
  isBpmLiveNow,
  resolveBpmCategory,
} from '../../utils/bpmHelper';
import { formatDateTime, formatRelativeTime } from '../../utils/dateHelper';

/**
 * PenggunaBpmSummaryCards (Section 2: Ringkasan BPM)
 * Menampilkan BPM terbaru, rata-rata, tertinggi, dan terendah.
 * Hanya kartu BPM Terbaru yang diberi warna kategori agar fokus tetap jelas.
 */
export default function PenggunaBpmSummaryCards({
  latest,
  summary,
  periodLabel,
  isLoading,
  now,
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
  const isLive = isBpmLiveNow(latest, now);
  const isFresh = isBpmDataFresh(latest, now);

  const avgBpm = summary?.avg_bpm ?? null;
  const maxBpm = summary?.max_bpm ?? null;
  const minBpm = summary?.min_bpm ?? null;
  const totalRecords = summary?.total_records ?? 0;

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: BPM Terbaru dengan warna kategori */}
        <div
          className={`border rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-3 ${latestMeta.cardClass}`}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[12px] font-semibold text-slate-600">
                BPM Terbaru
              </p>
              <div className="flex items-baseline gap-1.5 mt-1.5">
                <span
                  className={`text-[32px] font-black leading-none tabular-nums ${latestMeta.valueClass}`}
                >
                  {latestBpm !== null ? latestBpm : '-'}
                </span>
                {latestBpm !== null && (
                  <span className="text-[12px] font-bold text-slate-500">
                    BPM
                  </span>
                )}
              </div>
            </div>
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${latestMeta.iconWrapClass}`}
            >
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
              {isLive ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                  Live
                </span>
              ) : (
                isFresh &&
                latest?.is_live === false && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/70 text-slate-600 border border-slate-200 text-[10px] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                    Tersinkron
                  </span>
                )
              )}
            </div>

            <div className="space-y-0.5">
              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                <Clock size={11} className="flex-shrink-0" />
                {latest?.recorded_at ? (
                  <span title={formatDateTime(latest.recorded_at)}>
                    {isLive
                      ? 'Baru saja'
                      : formatRelativeTime(latest.recorded_at)}
                  </span>
                ) : (
                  <span>Belum ada pengukuran</span>
                )}
              </p>
              {latest?.device_name && (
                <p className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Watch size={11} className="flex-shrink-0" />
                  <span className="truncate">{latest.device_name}</span>
                </p>
              )}
            </div>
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
            <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center flex-shrink-0">
              <Activity size={21} />
            </div>
          </div>
          <p className="text-[11.5px] text-slate-500">
            Dihitung dari{' '}
            <span className="font-bold text-slate-700">{totalRecords}</span>{' '}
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
            <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center flex-shrink-0">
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
            <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center flex-shrink-0">
              <TrendingDown size={21} />
            </div>
          </div>
          <p className="text-[11.5px] text-slate-500">
            Nilai terendah pada periode {periodLabel}
          </p>
        </div>
      </div>
    </div>
  );
}
