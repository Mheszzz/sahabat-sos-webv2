import { Search, Accessibility, HeartPulse, RotateCcw } from 'lucide-react';
import CustomSelect from '../global/CustomSelect';

export default function PenggunaFilters({
  searchQuery,
  setSearchQuery,
  kategoriUser,
  setKategoriUser,
  kategoriBpm,
  setKategoriBpm,
  hasActiveFilters,
  onResetFilters,
}) {
  return (
    <div className="bg-white border border-[#eaedf1] rounded-2xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
      {/* Search */}
      <div className="relative flex-1 max-w-md">
        <Search
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          size={15}
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari nama pengguna..."
          className="w-full pl-10 pr-4 h-10 rounded-xl bg-slate-50 border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {/* Filter Kategori Pengguna */}
        <CustomSelect
          value={kategoriUser}
          onChange={setKategoriUser}
          options={[
            { value: 'all', label: 'Semua Kategori' },
            { value: 'umum', label: 'Umum' },
            { value: 'tunanetra', label: 'Tunanetra' },
            { value: 'tunarungu', label: 'Tunarungu' },
            { value: 'tunawicara', label: 'Tunawicara' },
          ]}
          placeholder="Kategori Pengguna"
          icon={<Accessibility size={13} />}
          menuWidth="w-48"
        />

        {/* Filter Kategori BPM */}
        <CustomSelect
          value={kategoriBpm}
          onChange={setKategoriBpm}
          options={[
            { value: 'all', label: 'Semua Status BPM' },
            { value: 'normal', label: 'Normal (60–100)' },
            { value: 'tinggi', label: 'Tinggi (> 100)' },
            { value: 'di_bawah_normal', label: 'Di Bawah Normal (< 60)' },
          ]}
          placeholder="Status BPM"
          icon={<HeartPulse size={13} />}
          menuWidth="w-52"
        />

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="h-10 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[12px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>Reset</span>
          </button>
        )}
      </div>
    </div>
  );
}
