import { useState, useMemo } from 'react';
import { Activity, Calendar, Clock, Wifi, WifiOff } from 'lucide-react';
import {
  isBpmLiveNow,
  resolveBpmCategory,
} from '../../utils/bpmHelper';
import {
  formatDateTime,
  formatRelativeTime,
  parseSafeDate,
} from '../../utils/dateHelper';

const PERIOD_OPTIONS = [
  { days: 1, label: '24 Jam' },
  { days: 7, label: '7 Hari' },
  { days: 14, label: '14 Hari' },
  { days: 30, label: '30 Hari' },
];

function getAxisMode(records) {
  const timestamps = (Array.isArray(records) ? records : [])
    .map((rec) => parseSafeDate(rec?.recorded_at))
    .filter(Boolean);

  if (timestamps.length === 0) return 'time';

  const uniqueDays = new Set(
    timestamps.map(
      (date) =>
        `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
    )
  );

  if (uniqueDays.size === 1) return 'time';

  const spanMs =
    Math.max(...timestamps.map((date) => date.getTime())) -
    Math.min(...timestamps.map((date) => date.getTime()));

  return spanMs <= 36 * 60 * 60 * 1000 ? 'datetime' : 'date';
}

function formatAxisLabel(isoString, mode) {
  const d = parseSafeDate(isoString);
  if (!d) return '';

  const time = d
    .toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    .replace(':', '.');

  if (mode === 'time') return time;

  const date = d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
  });

  return mode === 'datetime' ? `${date} ${time}` : date;
}

/**
 * PenggunaBpmChart (Section 3: Grafik Riwayat BPM)
 * Menggunakan SVG interaktif (tanpa library eksternal tambahan)
 * dengan data kronologis dari GET /api/admin/heart-rate/{userId}.
 */
export default function PenggunaBpmChart({
  records,
  latest,
  periodMode,
  days,
  selectedDate,
  onSelectDays,
  onSelectDate,
  isLoading,
  now,
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const axisMode = useMemo(() => getAxisMode(records), [records]);
  const isLive = isBpmLiveNow(latest, now);

  const chartModel = useMemo(() => {
    const safeRecords = Array.isArray(records) ? records : [];
    if (safeRecords.length === 0) return null;

    const width = 760;
    const height = 240;
    const padLeft = 44;
    const padRight = 20;
    const padTop = 20;
    const padBottom = 34;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const bpmValues = safeRecords.map((r) => Number(r.bpm) || 0);
    const rawMin = Math.min(...bpmValues, 50);
    const rawMax = Math.max(...bpmValues, 110);
    const yMin = Math.max(30, Math.floor((rawMin - 10) / 10) * 10);
    const yMax = Math.min(250, Math.ceil((rawMax + 10) / 10) * 10);
    const ySpan = Math.max(20, yMax - yMin);

    const toY = (val) => padTop + plotH - ((val - yMin) / ySpan) * plotH;
    const toX = (idx) => {
      if (safeRecords.length === 1) return padLeft + plotW / 2;
      return padLeft + (idx / (safeRecords.length - 1)) * plotW;
    };

    const points = safeRecords.map((rec, idx) => ({
      idx,
      x: toX(idx),
      y: toY(Number(rec.bpm)),
      record: rec,
      meta: resolveBpmCategory(rec.bpm, rec.kategori),
    }));

    const linePath = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');

    const areaPath =
      points.length > 1
        ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
        : '';

    const yTicks = [yMin, Math.round((yMin + yMax) / 2), yMax];
    if (yMin < 60 && yMax > 60 && !yTicks.includes(60)) yTicks.push(60);
    if (yMin < 100 && yMax > 100 && !yTicks.includes(100)) yTicks.push(100);
    yTicks.sort((a, b) => a - b);

    // Pilih maksimal 6 label X-axis agar tidak saling bertumpuk
    const maxLabels = 6;
    const step = Math.max(1, Math.ceil(points.length / maxLabels));
    const xLabelIndices = new Set();
    for (let i = 0; i < points.length; i += step) {
      xLabelIndices.add(i);
    }
    xLabelIndices.add(points.length - 1);

    return {
      width,
      height,
      padLeft,
      padRight,
      padTop,
      padBottom,
      plotW,
      plotH,
      yMin,
      yMax,
      toY,
      points,
      linePath,
      areaPath,
      yTicks,
      xLabelIndices,
    };
  }, [records]);

  const activePoint =
    chartModel && hoveredIdx !== null ? chartModel.points[hoveredIdx] : null;
  const displayPoint =
    activePoint ||
    (chartModel ? chartModel.points[chartModel.points.length - 1] : null);

  return (
    <div className="bg-white border border-[#eaedf1] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
      {/* Header & Kontrol Periode */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h3 className="text-[16px] font-bold text-slate-900 flex items-center gap-2">
            <Activity size={17} className="text-[#0b6f61]" />
            <span>Grafik Riwayat BPM</span>
          </h3>
          <p className="text-[12px] text-slate-500 mt-0.5">
            Pergerakan detak jantung pengguna berdasarkan waktu pencatatan backend
          </p>
          {latest?.recorded_at && (
            <div className="flex items-center gap-1.5 mt-1.5">
              {isLive ? (
                <>
                  <Wifi size={11} className="text-emerald-600" />
                  <span className="text-[11px] font-semibold text-emerald-700">
                    Live
                  </span>
                </>
              ) : (
                <>
                  <WifiOff size={11} className="text-slate-400" />
                  <span className="text-[11px] text-slate-500">
                    Data terakhir {formatRelativeTime(latest.recorded_at)}
                  </span>
                </>
              )}
              {latest.device_name && (
                <span className="text-[11px] text-slate-400">
                  · {latest.device_name}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick Period Buttons */}
          <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl">
            {PERIOD_OPTIONS.map((opt) => {
              const isSelected = periodMode === 'days' && days === opt.days;
              return (
                <button
                  key={opt.days}
                  type="button"
                  onClick={() => onSelectDays(opt.days)}
                  className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white text-[#0b6f61] shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Filter Tanggal Spesifik */}
          <div className="relative flex items-center">
            <Calendar
              size={13}
              className="absolute left-3 text-slate-400 pointer-events-none"
            />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => onSelectDate(e.target.value)}
              aria-label="Filter tanggal spesifik"
              className={`h-9 pl-8 pr-3 rounded-xl border text-[12px] font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 ${
                periodMode === 'date' && selectedDate
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}
            />
          </div>
        </div>
      </div>

      {/* Area Grafik */}
      {isLoading ? (
        <div className="h-[240px] rounded-xl bg-slate-50 border border-slate-100 animate-pulse flex items-center justify-center">
          <span className="text-[12px] font-medium text-slate-400">
            Memuat grafik BPM...
          </span>
        </div>
      ) : !chartModel ? (
        <div className="h-[220px] rounded-xl bg-slate-50/70 border border-dashed border-slate-200 flex flex-col items-center justify-center text-center px-4">
          <Activity size={26} className="text-slate-300 mb-2" />
          <p className="text-[13.5px] font-bold text-slate-600">
            Belum ada data grafik BPM pada periode ini
          </p>
          <p className="text-[12px] text-slate-400 mt-0.5">
            Coba pilih rentang waktu yang lebih panjang atau tanggal pengukuran lainnya.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Bar Info Titik Terpilih / Data Terbaru */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-100 text-[12px] min-h-[38px]">
            {displayPoint && (
              <>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="font-black text-slate-900 tabular-nums text-[14px]">
                    {displayPoint.record.bpm} BPM
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${displayPoint.meta.badgeClass}`}
                  >
                    {displayPoint.meta.label}
                  </span>
                  {!activePoint && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-200/70 text-slate-600 text-[9.5px] font-bold uppercase tracking-wider">
                      Terbaru
                    </span>
                  )}
                  {(displayPoint.record.min_bpm != null ||
                    displayPoint.record.max_bpm != null) && (
                    <span className="text-slate-500 tabular-nums">
                      Rentang sesi: {displayPoint.record.min_bpm ?? '-'}–
                      {displayPoint.record.max_bpm ?? '-'} BPM
                    </span>
                  )}
                  {displayPoint.record.device_name && (
                    <span className="text-slate-500">
                      · {displayPoint.record.device_name}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-slate-500">
                  <Clock size={11} className="text-slate-400" />
                  <span className="font-semibold">
                    {formatDateTime(displayPoint.record.recorded_at)}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Legend Kategori */}
          <div className="flex flex-wrap items-center gap-3 px-1 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#0b6f61]" />
              Normal (60–100)
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-600" />
              Di Bawah Normal
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-600" />
              Tinggi
            </span>
            <span className="ml-auto text-slate-400">
              Arahkan kursor ke titik untuk melihat detail
            </span>
          </div>

          {/* Responsive SVG Line Chart */}
          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartModel.width} ${chartModel.height}`}
              className="w-full h-auto min-w-[540px] select-none"
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <defs>
                <linearGradient id="bpmAreaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0b6f61" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#0b6f61" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {/* Zona Normal 60–100 BPM */}
              {chartModel.yMax >= 60 && chartModel.yMin <= 100 && (
                <rect
                  x={chartModel.padLeft}
                  y={chartModel.toY(Math.min(100, chartModel.yMax))}
                  width={chartModel.plotW}
                  height={Math.max(
                    0,
                    chartModel.toY(Math.max(60, chartModel.yMin)) -
                      chartModel.toY(Math.min(100, chartModel.yMax))
                  )}
                  fill="#ecfdf5"
                  opacity="0.55"
                />
              )}

              {/* Gridlines & Y Labels */}
              {chartModel.yTicks.map((tick) => {
                const y = chartModel.toY(tick);
                const isThreshold = tick === 60 || tick === 100;
                return (
                  <g key={tick}>
                    <line
                      x1={chartModel.padLeft}
                      x2={chartModel.padLeft + chartModel.plotW}
                      y1={y}
                      y2={y}
                      stroke={isThreshold ? '#86efac' : '#e2e8f0'}
                      strokeWidth="1"
                      strokeDasharray={isThreshold ? '4 4' : '2 3'}
                    />
                    <text
                      x={chartModel.padLeft - 8}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="10.5"
                      fontWeight={isThreshold ? '700' : '500'}
                      fill={isThreshold ? '#0b6f61' : '#94a3b8'}
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              {/* Area Fill */}
              {chartModel.areaPath && (
                <path d={chartModel.areaPath} fill="url(#bpmAreaGradient)" />
              )}

              {/* Line Path */}
              {chartModel.points.length > 1 && (
                <path
                  d={chartModel.linePath}
                  fill="none"
                  stroke="#0b6f61"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              )}

              {/* Crosshair Vertical */}
              {activePoint && (
                <line
                  x1={activePoint.x}
                  x2={activePoint.x}
                  y1={chartModel.padTop}
                  y2={chartModel.padTop + chartModel.plotH}
                  stroke="#94a3b8"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
              )}

              {/* Data Points + Hit Target */}
              {chartModel.points.map((pt) => {
                const isActive = hoveredIdx === pt.idx;
                const dotRadius =
                  chartModel.points.length > 60 ? (isActive ? 5.5 : 2.8) : isActive ? 6 : 4;

                return (
                  <g
                    key={pt.record.id || pt.idx}
                    onMouseEnter={() => setHoveredIdx(pt.idx)}
                    className="cursor-pointer"
                  >
                    <circle cx={pt.x} cy={pt.y} r={12} fill="transparent" />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={dotRadius}
                      fill={pt.meta.strokeColor}
                      stroke="#ffffff"
                      strokeWidth={isActive ? 2.5 : 1.5}
                    />
                  </g>
                );
              })}

              {/* X-Axis Labels (unik agar tanggal/waktu tidak berulang) */}
              {(() => {
                const seenLabels = new Set();
                return chartModel.points.map((pt) => {
                  if (!chartModel.xLabelIndices.has(pt.idx)) return null;
                  const label = formatAxisLabel(pt.record.recorded_at, axisMode);
                  if (!label || seenLabels.has(label)) return null;
                  seenLabels.add(label);
                  return (
                    <text
                      key={`x-${pt.idx}`}
                      x={pt.x}
                      y={chartModel.height - 10}
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="500"
                      fill="#64748b"
                    >
                      {label}
                    </text>
                  );
                });
              })()}
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}
