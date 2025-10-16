// Для Docker используем относительные пути (proxy работает)
const API_BASE = '/api';

export const api = {
  seedData: () => fetch(`${API_BASE}/seed`, { method: 'POST' }),
  getCollectionInfo: () => fetch(`${API_BASE}/info`),
  getUsersWithCursor: (params) => {
    const url = new URL(`${API_BASE}/users/cursor`, window.location.origin);
    if (params) {
      Object.keys(params).forEach(key => url.searchParams.append(key, params[key]));
    }
    return fetch(url);
  },
  getDepartmentStats: () => fetch(`${API_BASE}/stats/department`),
  getAgeStats: () => fetch(`${API_BASE}/stats/age`)
};