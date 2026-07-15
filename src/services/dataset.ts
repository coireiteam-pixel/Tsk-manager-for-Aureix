const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

async function request(path: string) {
  const response = await fetch(`${API_BASE}${path}`);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Dataset request failed');
  }

  return data;
}

export const datasetApi = {
  getInfo: () => request('/dataset/info'),
  getTasks: (page = 0, limit = 20) => request(`/dataset/tasks?page=${page}&limit=${limit}`),
  getTask: (id: string) => request(`/dataset/tasks/${id}`),
};
