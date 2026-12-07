import { useState, useEffect, useCallback, useMemo } from 'react';
import { penggunaService } from '../../api/services/penggunaService';
import { getSafeTimestamp, parseSafeDate } from '../../utils/dateHelper';
import echo from '../../api/libs/echo';

function formatLocalDateYmd(isoString) {
  const d = parseSafeDate(isoString);
  if (!d) return '';
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function computeSummaryFromRecords(list) {
  if (!Array.isArray(list) || list.length === 0) {
    return {
      avg_bpm: null,
      min_bpm: null,
      max_bpm: null,
      total_records: 0,
    };
  }

  let sum = 0;
  let min = Infinity;
  let max = -Infinity;
  let count = 0;

  for (const item of list) {
    const val = Number(item?.bpm);
    if (!Number.isFinite(val)) continue;
    sum += val;
    if (val < min) min = val;
    if (val > max) max = val;
    count += 1;
  }

  if (count === 0) {
    return {
      avg_bpm: null,
      min_bpm: null,
      max_bpm: null,
      total_records: 0,
    };
  }

  return {
    avg_bpm: Math.round(sum / count),
    min_bpm: min,
    max_bpm: max,
    total_records: count,
  };
}

export function usePenggunaDashboard(userId, initialPengguna = null, { enabled = true } = {}) {
  const [pengguna, setPengguna] = useState(initialPengguna);
  const [latest, setLatest] = useState(initialPengguna?.latest_heart_rate || null);
  const [summary, setSummary] = useState({
    avg_bpm: null,
    min_bpm: null,
    max_bpm: null,
    total_records: 0,
  });
  const [records, setRecords] = useState([]);

  // Filter periode sesuai parameter endpoint GET /api/admin/heart-rate/{userId}
  const [periodMode, setPeriodMode] = useState('days'); // 'days' | 'date'
  const [days, setDays] = useState(7);
  const [selectedDate, setSelectedDate] = useState('');
  const [historyOrder, setHistoryOrder] = useState('desc'); // 'desc' | 'asc'

  const [isLoading, setIsLoading] = useState(enabled);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [lastFetchedAt, setLastFetchedAt] = useState(null);

  const fetchDetail = useCallback(async ({ silent = false } = {}) => {
    if (!enabled || !userId) return;

    if (!silent) {
      setIsLoading(true);
    }
    setError(null);

    try {
      const params = {
        limit: 500,
        order: 'asc',
      };

      if (periodMode === 'date' && selectedDate) {
        params.date = selectedDate;
      } else {
        params.days = days;
      }

      const res = await penggunaService.getPenggunaHeartRateDetail(userId, params);
      const data = res?.data || {};

      if (data.pengguna) {
        setPengguna((prev) => ({
          ...(prev || {}),
          ...data.pengguna,
        }));
      }
      setLatest(data.latest || null);
      setSummary({
        avg_bpm: data.summary?.avg_bpm ?? null,
        min_bpm: data.summary?.min_bpm ?? null,
        max_bpm: data.summary?.max_bpm ?? null,
        total_records: data.summary?.total_records ?? 0,
      });
      setRecords(Array.isArray(data.records) ? data.records : []);
      setLastFetchedAt(new Date());
    } catch (err) {
      console.error('Gagal memuat detail BPM pengguna:', err);
      setError(
        err?.response?.data?.message ||
          'Gagal memuat dashboard BPM pengguna. Pastikan data pengguna tersedia dan koneksi aktif.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [enabled, userId, periodMode, days, selectedDate]);

  useEffect(() => {
    if (!enabled) return undefined;

    let active = true;
    const run = async () => {
      if (!active) return;
      await fetchDetail();
    };
    void Promise.resolve().then(run);
    return () => {
      active = false;
    };
  }, [enabled, fetchDetail]);

  // Real-time update dashboard BPM pengguna via Laravel Reverb (channel command-center)
  useEffect(() => {
    if (!enabled || !userId) return undefined;

    const channel = echo.private('command-center');

    const handleHeartRateUpdated = (event) => {
      const targetUserId = event?.user_id ?? event?.pengguna?.id;
      if (targetUserId == null || String(targetUserId) !== String(userId)) {
        return;
      }

      const incomingLatest = event?.latest || null;
      if (incomingLatest) {
        setLatest((prev) => {
          if (!prev) return incomingLatest;
          const prevTs = getSafeTimestamp(prev.recorded_at);
          const nextTs = getSafeTimestamp(incomingLatest.recorded_at);
          return nextTs >= prevTs ? incomingLatest : prev;
        });
      }

      const incomingRecords = Array.isArray(event?.records)
        ? event.records
        : incomingLatest
        ? [incomingLatest]
        : [];

      const cutoffMs = Date.now() - days * 24 * 60 * 60 * 1000;
      const inCurrentPeriod = incomingRecords.filter((rec) => {
        if (!rec?.recorded_at) return false;
        if (periodMode === 'date' && selectedDate) {
          return formatLocalDateYmd(rec.recorded_at) === selectedDate;
        }
        return getSafeTimestamp(rec.recorded_at) >= cutoffMs;
      });

      if (inCurrentPeriod.length > 0) {
        setRecords((prev) => {
          const mergedMap = new Map();
          for (const item of prev) {
            const key = item.id != null ? `id:${item.id}` : `ts:${getSafeTimestamp(item.recorded_at)}`;
            mergedMap.set(key, item);
          }
          for (const item of inCurrentPeriod) {
            const key = item.id != null ? `id:${item.id}` : `ts:${getSafeTimestamp(item.recorded_at)}`;
            mergedMap.set(key, item);
          }

          const nextRecords = Array.from(mergedMap.values())
            .sort((a, b) => getSafeTimestamp(a.recorded_at) - getSafeTimestamp(b.recorded_at))
            .slice(-500);

          setSummary(computeSummaryFromRecords(nextRecords));
          return nextRecords;
        });
      }

      setLastFetchedAt(new Date());

      // Jika mobile mengirim batch besar (> jumlah yang dibawa event WS), lakukan silent refresh
      if (Number(event?.saved_count || 0) > incomingRecords.length) {
        void fetchDetail({ silent: true });
      }
    };

    channel.listen('.HeartRateUpdated', handleHeartRateUpdated);
    channel.listen('HeartRateUpdated', handleHeartRateUpdated);

    return () => {
      channel.stopListening('.HeartRateUpdated', handleHeartRateUpdated);
      channel.stopListening('HeartRateUpdated', handleHeartRateUpdated);
    };
  }, [enabled, userId, periodMode, days, selectedDate, fetchDetail]);

  const handleSelectDays = useCallback((newDays) => {
    setPeriodMode('days');
    setSelectedDate('');
    setDays(newDays);
  }, []);

  const handleSelectDate = useCallback((dateStr) => {
    if (!dateStr) {
      setPeriodMode('days');
      setSelectedDate('');
      return;
    }
    setPeriodMode('date');
    setSelectedDate(dateStr);
  }, []);

  const refresh = async () => {
    if (!enabled) return;
    setIsRefreshing(true);
    try {
      await fetchDetail({ silent: true });
    } finally {
      setIsRefreshing(false);
    }
  };

  // Grafik selalu diurutkan kronologis (terlama -> terbaru)
  const chartRecords = useMemo(() => {
    return [...records].sort(
      (a, b) => getSafeTimestamp(a.recorded_at) - getSafeTimestamp(b.recorded_at)
    );
  }, [records]);

  // Tabel riwayat pengukuran diurutkan sesuai pilihan user (default terbaru di atas)
  const historyRecords = useMemo(() => {
    return [...records].sort((a, b) => {
      const diff = getSafeTimestamp(a.recorded_at) - getSafeTimestamp(b.recorded_at);
      return historyOrder === 'asc' ? diff : -diff;
    });
  }, [records, historyOrder]);

  return {
    pengguna,
    latest,
    summary,
    chartRecords,
    historyRecords,
    periodMode,
    days,
    selectedDate,
    historyOrder,
    setHistoryOrder,
    handleSelectDays,
    handleSelectDate,
    isLoading,
    isRefreshing,
    error,
    lastFetchedAt,
    refresh,
  };
}
