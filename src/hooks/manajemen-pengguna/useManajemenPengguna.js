import { useState, useEffect, useCallback, useRef } from 'react';
import { penggunaService } from '../../api/services/penggunaService';
import echo from '../../api/libs/echo';

export function useManajemenPengguna({ enabled = true } = {}) {
  const [penggunaList, setPenggunaList] = useState([]);
  const [meta, setMeta] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: 0,
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [kategoriUser, setKategoriUser] = useState('all');
  const [kategoriBpm, setKategoriBpm] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  const [isLoading, setIsLoading] = useState(enabled);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const penggunaListRef = useRef([]);

  useEffect(() => {
    penggunaListRef.current = penggunaList;
  }, [penggunaList]);

  // Debounce search agar tidak memicu request setiap ketukan tombol
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchData = useCallback(async ({ silent = false } = {}) => {
    if (!enabled) return;

    if (!silent) {
      setIsLoading(true);
    }
    setError(null);

    try {
      const params = {
        page: currentPage,
        kategori_user: kategoriUser,
        kategori_bpm: kategoriBpm,
      };
      if (debouncedSearch) {
        params.search = debouncedSearch;
      }

      const res = await penggunaService.getPenggunaList(params);
      const list = Array.isArray(res?.data) ? res.data : [];
      setPenggunaList(list);
      if (res?.meta) {
        setMeta({
          current_page: res.meta.current_page ?? 1,
          last_page: res.meta.last_page ?? 1,
          per_page: res.meta.per_page ?? 15,
          total: res.meta.total ?? list.length,
        });
      } else {
        setMeta({
          current_page: 1,
          last_page: 1,
          per_page: 15,
          total: list.length,
        });
      }
    } catch (err) {
      console.error('Gagal memuat daftar pengguna:', err);
      setPenggunaList([]);
      setError(
        err?.response?.data?.message ||
          'Gagal memuat data pengguna dari server. Periksa koneksi dan coba lagi.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [enabled, currentPage, debouncedSearch, kategoriUser, kategoriBpm]);

  useEffect(() => {
    if (!enabled) return undefined;

    let active = true;
    const run = async () => {
      if (!active) return;
      await fetchData();
    };
    void Promise.resolve().then(run);
    return () => {
      active = false;
    };
  }, [enabled, fetchData]);

  // Real-time update BPM pengguna via Laravel Reverb (channel command-center)
  useEffect(() => {
    if (!enabled) return undefined;

    const channel = echo.private('command-center');

    const handleHeartRateUpdated = (event) => {
      const targetUserId = event?.user_id ?? event?.pengguna?.id;
      const incomingLatest = event?.latest;
      if (targetUserId == null || !incomingLatest) return;

      const existsInList = penggunaListRef.current.some(
        (user) => String(user.id) === String(targetUserId)
      );

      if (existsInList) {
        setPenggunaList((prev) =>
          prev.map((user) => {
            if (String(user.id) !== String(targetUserId)) return user;
            return {
              ...user,
              latest_heart_rate: {
                ...(user.latest_heart_rate || {}),
                ...incomingLatest,
              },
            };
          })
        );
      }

      // Jika sedang memfilter berdasarkan kategori BPM, sinkronkan ulang secara senyap
      // agar baris yang baru masuk/keluar kategori tetap akurat
      if (kategoriBpm !== 'all' || (!existsInList && currentPage === 1 && !debouncedSearch)) {
        void fetchData({ silent: true });
      }
    };

    channel.listen('.HeartRateUpdated', handleHeartRateUpdated);
    channel.listen('HeartRateUpdated', handleHeartRateUpdated);

    return () => {
      channel.stopListening('.HeartRateUpdated', handleHeartRateUpdated);
      channel.stopListening('HeartRateUpdated', handleHeartRateUpdated);
    };
  }, [enabled, kategoriBpm, currentPage, debouncedSearch, fetchData]);

  const handleSetSearch = useCallback((val) => {
    setSearchQuery(val);
    setCurrentPage(1);
  }, []);

  const handleSetKategoriUser = useCallback((val) => {
    setKategoriUser(val);
    setCurrentPage(1);
  }, []);

  const handleSetKategoriBpm = useCallback((val) => {
    setKategoriBpm(val);
    setCurrentPage(1);
  }, []);

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setDebouncedSearch('');
    setKategoriUser('all');
    setKategoriBpm('all');
    setCurrentPage(1);
  }, []);

  const hasActiveFilters = Boolean(
    searchQuery.trim() || kategoriUser !== 'all' || kategoriBpm !== 'all'
  );

  const refreshAll = async () => {
    if (!enabled) return;
    setIsRefreshing(true);
    try {
      await fetchData({ silent: true });
    } finally {
      setIsRefreshing(false);
    }
  };

  return {
    penggunaList,
    meta,
    searchQuery,
    setSearchQuery: handleSetSearch,
    kategoriUser,
    setKategoriUser: handleSetKategoriUser,
    kategoriBpm,
    setKategoriBpm: handleSetKategoriBpm,
    currentPage,
    setCurrentPage,
    hasActiveFilters,
    resetFilters,
    isLoading,
    isRefreshing,
    error,
    refreshAll,
  };
}
