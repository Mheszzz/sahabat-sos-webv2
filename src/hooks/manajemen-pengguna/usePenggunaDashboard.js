import { useState, useEffect, useCallback, useMemo } from 'react';
import { penggunaService } from '../../api/services/penggunaService';
import { getSafeTimestamp } from '../../utils/dateHelper';

export function usePenggunaDashboard(userId, initialPengguna = null) {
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

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [lastFetchedAt, setLastFetchedAt] = useState(null);

  const fetchDetail = useCallback(async ({ silent = false } = {}) => {
    if (!userId) return;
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
  }, [userId, periodMode, days, selectedDate]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      if (!active) return;
      await fetchDetail();
    };
    void Promise.resolve().then(run);
    return () => {
      active = false;
    };
  }, [fetchDetail]);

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
