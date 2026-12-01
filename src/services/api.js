const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

function getToken() {
  return localStorage.getItem('lafa_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    localStorage.removeItem('lafa_token');
    localStorage.removeItem('lafa_user');
  }

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const validationMsg = data?.validationErrors
      ? Object.values(data.validationErrors).join(', ')
      : null;
    throw new Error(validationMsg || data?.message || `Error ${response.status}`);
  }

  return data;
}

export const authApi = {
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
};

export const usersApi = {
  getAll: () => request('/users'),
  create: (body) => request('/users', { method: 'POST', body: JSON.stringify(body) }),
  toggle: (id) => request(`/users/${id}/toggle`, { method: 'PATCH' }),
  changePassword: (id, newPassword) =>
    request(`/users/${id}/password`, { method: 'PATCH', body: JSON.stringify({ newPassword }) }),
};

export const notebooksApi = {
  getAll: () => request('/notebooks'),
  create: (body) => request('/notebooks', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/notebooks/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  toggle: (id) => request(`/notebooks/${id}/toggle`, { method: 'PATCH' }),
  remove: (id) => request(`/notebooks/${id}`, { method: 'DELETE' }),
};

export const productsApi = {
  getAll: (notebookId = '', search = '') => {
    const params = new URLSearchParams({ size: '100' });
    if (notebookId) params.append('notebookId', notebookId);
    if (search) params.append('search', search);
    return request(`/products?${params.toString()}`);
  },
  create: (body) => request('/products', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  toggle: (id) => request(`/products/${id}/toggle`, { method: 'PATCH' }),
  restock: (id, body) => request(`/products/${id}/restock`, { method: 'POST', body: JSON.stringify(body) }),
  batchRestock: (body) => request('/products/batch-restock', { method: 'POST', body: JSON.stringify(body) }),
  getAlerts: (days = 15) => request(`/products/alerts?days=${days}`),
};

export const salesApi = {
  create: (body) => request('/sales', { method: 'POST', body: JSON.stringify(body) }),
  getAll: (notebookId = '', page = 0) => {
    const params = new URLSearchParams({ page: String(page), size: '50' });
    if (notebookId) params.append('notebookId', String(notebookId));
    return request(`/sales?${params.toString()}`);
  },
  update: (id, body) => request(`/sales/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  cancel: (id) => request(`/sales/${id}/cancel`, { method: 'PATCH' }),
  remove: (id) => request(`/sales/${id}`, { method: 'DELETE' }),
};

export const customersApi = {
  getAll: () => request('/customers'),
  create: (body) => request('/customers', { method: 'POST', body: JSON.stringify(body) }),
  pay: (id, body) => request(`/customers/${id}/pay`, { method: 'POST', body: JSON.stringify(body) }),
};

export const cashClosesApi = {
  getToday: (notebookId = '') => {
    const qs = notebookId ? `?notebookId=${notebookId}` : '';
    return request(`/cash-closes/today${qs}`);
  },
  close: (body) => request('/cash-closes', { method: 'POST', body: JSON.stringify(body) }),
  getHistory: (notebookId = '') => {
    const qs = notebookId ? `?notebookId=${notebookId}` : '';
    return request(`/cash-closes${qs}`);
  },
};

export const movementsApi = {
  create: (body) => request('/movements', { method: 'POST', body: JSON.stringify(body) }),
  getAll: (notebookId = '', page = 0) => {
    const params = new URLSearchParams({ page: String(page), size: '20' });
    if (notebookId) params.append('notebookId', notebookId);
    return request(`/movements?${params.toString()}`);
  },
};

export const reportsApi = {
  getSummary: (startDate = '', endDate = '') => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    const qs = params.toString();
    return request(`/reports/summary${qs ? `?${qs}` : ''}`);
  },
};
