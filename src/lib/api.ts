const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const TOKEN_KEY = 'coursepay_token';

export const session = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export const SESSION_EXPIRED_EVENT = 'coursepay:session-expired';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.get() ?? ''}`,
      ...options.headers,
    },
  });

  if (!res.ok) {
    if (res.status === 401 && path !== '/api/login') {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }

  return res.json();
}

export const api = {
  login: (username: string, password: string) =>
    request<{ token: string }>('/api/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  // Users (bot-registered)
  getRegisteredUsers: () => request<import('@/types').RegisteredUser[]>('/api/users'),

  // Clients
  getClients: () => request<import('@/types').Client[]>('/api/clients'),
  getClient: (id: string) => request<import('@/types').Client>(`/api/clients/${id}`),
  createClient: (data: {
    userId: string;
    installmentPrice: number;
    numberOfMonths: number;
    startDate: string;
  }) =>
    request<import('@/types').Client>('/api/clients', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  deleteClient: (id: string) =>
    request<{ success: boolean }>(`/api/clients/${id}`, { method: 'DELETE' }),

  // Payments
  addPayment: (data: {
    clientId: string;
    amount: number;
    date: string;
    monthNumber: number;
    note?: string;
  }) =>
    request<{
      remainingBalance: number;
      status: string;
      nextPaymentDate: string;
      payments: import('@/types').Payment[];
    }>('/api/payments', { method: 'POST', body: JSON.stringify(data) }),

  clearMonthPayments: (clientId: string, monthNumber: number) =>
    request<{
      remainingBalance: number;
      status: string;
      nextPaymentDate: string;
      payments: import('@/types').Payment[];
    }>('/api/payments/clear', {
      method: 'POST',
      body: JSON.stringify({ clientId, monthNumber }),
    }),

  refreshStatuses: () =>
    request<{ success: boolean }>('/api/payments/refresh-statuses', { method: 'POST' }),

  // Stats
  getStats: () =>
    request<import('@/types').DashboardStats>('/api/stats'),

  // Remind
  sendReminder: (clientId: string) =>
    request<{ success: boolean }>(`/api/remind/${clientId}`, { method: 'POST' }),
};
