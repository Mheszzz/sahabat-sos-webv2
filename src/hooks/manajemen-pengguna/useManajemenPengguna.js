import { useState, useEffect, useCallback } from 'react';
import { penggunaService } from '../../api/services/penggunaService';

export function useManajemenPengguna() {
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

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // Debounce search agar tidak memicu request setiap ketukan tombol
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchData = useCallback(async ({ silent = false } = {}) => {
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
  }, [currentPage, debouncedSearch, kategoriUser, kategoriBpm]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      if (!active) return;
      await fetchData();
    };
    void Promise.resolve().then(run);
    return () => {
      active = false;
    };
  }, [fetchData]);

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
