import { useNavigate } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import PageHeader from '../../components/global/PageHeader';
import { useManajemenPengguna } from '../../hooks/manajemen-pengguna/useManajemenPengguna';
import PenggunaFilters from '../../components/manajemen-pengguna/PenggunaFilters';
import PenggunaTable from '../../components/manajemen-pengguna/PenggunaTable';

export default function ManajemenPenggunaPage() {
  const navigate = useNavigate();
  const {
    penggunaList,
    meta,
    searchQuery,
    setSearchQuery,
    kategoriUser,
    setKategoriUser,
    kategoriBpm,
    setKategoriBpm,
    setCurrentPage,
    hasActiveFilters,
    resetFilters,
    isLoading,
    isRefreshing,
    error,
    refreshAll,
  } = useManajemenPengguna();

  const handleSelectPengguna = (pengguna) => {
    navigate(`/manajemen-pengguna/${pengguna.id}`, {
      state: { pengguna },
    });
  };

  return (
    <div className="space-y-5 w-full relative">
      <PageHeader
        title="Manajemen Pengguna"
        description="Pantau profil pengguna terdaftar dan buka dashboard detak jantung (BPM) per pengguna."
        actions={
          <button
            type="button"
            onClick={refreshAll}
            disabled={isRefreshing || isLoading}
            className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 h-10 rounded-xl text-[13px] font-semibold transition-colors disabled:opacity-60 cursor-pointer shadow-2xs"
          >
            <RefreshCw
              size={14}
              className={`text-slate-500 ${isRefreshing ? 'animate-spin' : ''}`}
            />
            <span>Refresh</span>
          </button>
        }
      />

      <PenggunaFilters
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        kategoriUser={kategoriUser}
        setKategoriUser={setKategoriUser}
        kategoriBpm={kategoriBpm}
        setKategoriBpm={setKategoriBpm}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={resetFilters}
      />

      <PenggunaTable
        penggunaList={penggunaList}
        meta={meta}
        isLoading={isLoading}
        error={error}
        onSelectPengguna={handleSelectPengguna}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}
