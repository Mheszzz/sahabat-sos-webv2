import api from '../libs/axiosInstance';

export const penggunaService = {
  /**
   * Mengambil daftar user dengan role 'pengguna' beserta data BPM terbarunya.
   * Endpoint: GET /api/admin/pengguna
   * @param {Object} [params] - { search, kategori_user, kategori_bpm, page }
   * @returns {Promise}
   */
  getPenggunaList: async (params = {}) => {
    const response = await api.get('/admin/pengguna', { params });
    return response.data;
  },

  /**
   * Mengambil ringkasan global monitoring BPM & daftar pengguna.
   * Endpoint: GET /api/admin/heart-rate
   * @param {Object} [params] - { search, status, only_with_data, per_page, page }
   * @returns {Promise}
   */
  getHeartRateOverview: async (params = {}) => {
    const response = await api.get('/admin/heart-rate', { params });
    return response.data;
  },

  /**
   * Mengambil detail profil ringkas, summary BPM, dan riwayat BPM satu pengguna.
   * Endpoint: GET /api/admin/heart-rate/{userId}
   * @param {number|string} userId
   * @param {Object} [params] - { date, from, to, days, limit, order }
   * @returns {Promise}
   */
  getPenggunaHeartRateDetail: async (userId, params = {}) => {
    const response = await api.get(`/admin/heart-rate/${userId}`, { params });
    return response.data;
  },
};
