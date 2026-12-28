export const TOKEN_KEY = 'mizan:token';
export const UNAUTHORIZED_EVENT = 'mizan:unauthorized';

export interface AuthResponse {
  token: string;
  userId: string;
  email: string;
}

export interface Category {
  id: number;
  name: string;
  type?: string | null;
  icon?: string | null;
  color?: string | null;
  expenseCount: number;
  totalAmount: number;
}

export interface CategoryInput {
  name: string;
  type?: string | null;
  icon?: string | null;
  color?: string | null;
}

export interface Expense {
  id: number;
  title: string;
  amount: number;
  date: string;
  note?: string | null;
  categoryId: number;
  categoryName: string;
  categoryColor?: string | null;
}

export interface ExpenseInput {
  title: string;
  amount: number;
  date: string;
  categoryId: number;
  note?: string | null;
}

export interface MonthlyReport {
  year: number;
  month: number;
  label: string;
  amount: number;
  count: number;
}

export interface CategoryReport {
  categoryId: number;
  categoryName: string;
  color?: string | null;
  amount: number;
  count: number;
  percentage: number;
}

export interface DailyReport {
  date: string;
  amount: number;
  count: number;
}

export interface ReportSummary {
  from: string;
  to: string;
  totalAmount: number;
  expenseCount: number;
  averageAmount: number;
  highestAmount: number;
  highestTitle?: string | null;
  topCategoryName?: string | null;
  previousPeriodAmount: number;
  changePercent?: number | null;
  monthly: MonthlyReport[];
  categories: CategoryReport[];
  daily: DailyReport[];
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // التخزين الخاص قد يكون معطّلًا
  }
}

const useProxy = import.meta.env.VITE_USE_PROXY !== 'false';
const apiBase = useProxy
  ? ''
  : (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers = new Headers(init.headers);
  if (init.body) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(`${apiBase}${path}`, { ...init, headers });
  } catch {
    throw new ApiError('ما قدرناش نتصل بالسيرفر، تأكد من الإنترنت أو إن الـ API شغال', 0);
  }

  if (response.status === 401) {
    setToken(null);
    window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    throw new ApiError('انتهت جلسة الدخول، سجّل الدخول من جديد', 401);
  }

  const text = await response.text();
  let body: unknown = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }

  if (!response.ok) {
    const obj = body as { message?: unknown; errors?: unknown } | null;
    const fieldErrors = Array.isArray(obj?.errors)
      ? obj.errors.filter((e): e is string => typeof e === 'string')
      : [];
    const message =
      (typeof obj?.message === 'string' && obj.message) ||
      fieldErrors[0] ||
      fallbackError(response.status);
    throw new ApiError(message, response.status);
  }

  return body as T;
}

function fallbackError(status: number): string {
  if (status === 403) return 'ما عندكش صلاحية تعمل التعديل ده';
  if (status === 404) return 'العنصر المطلوب مش موجود';
  if (status === 409) return 'فيه بيانات مكررة موجودة قبل كده';
  if (status >= 500) return 'حصلت مشكلة في السيرفر، حاول تاني بعد شوية';
  return 'حصل خطأ، راجع البيانات وحاول تاني';
}

export const api = {
  login: (email: string, password: string) =>
    request<AuthResponse>('/api/Auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (email: string, password: string) =>
    request<AuthResponse>('/api/Auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () => request<{ userId: string; email: string }>('/api/Auth/me'),

  getCategories: () => request<Category[]>('/api/Categories'),
  createCategory: (input: CategoryInput) =>
    request<Category>('/api/Categories', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  updateCategory: (id: number, input: CategoryInput) =>
    request<{ message: string }>(`/api/Categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    }),
  deleteCategory: (id: number) =>
    request<void>(`/api/Categories/${id}`, { method: 'DELETE' }),

  getExpenses: (params: { categoryId?: number | ''; from?: string; to?: string; search?: string } = {}) => {
    const query = new URLSearchParams();
    if (params.categoryId !== '' && params.categoryId !== undefined) query.set('categoryId', String(params.categoryId));
    if (params.from) query.set('from', params.from);
    if (params.to) query.set('to', params.to);
    if (params.search?.trim()) query.set('search', params.search.trim());
    const qs = query.toString();
    return request<Expense[]>(`/api/Expense${qs ? `?${qs}` : ''}`);
  },
  createExpense: (input: ExpenseInput) =>
    request<Expense>('/api/Expense', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  updateExpense: (id: number, input: ExpenseInput) =>
    request<Expense>(`/api/Expense/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    }),
  deleteExpense: (id: number) =>
    request<void>(`/api/Expense/${id}`, { method: 'DELETE' }),

  getReport: (params: { from?: string; to?: string; categoryId?: number | '' } = {}) => {
    const query = new URLSearchParams();
    if (params.from) query.set('from', params.from);
    if (params.to) query.set('to', params.to);
    if (params.categoryId !== '' && params.categoryId !== undefined) query.set('categoryId', String(params.categoryId));
    const qs = query.toString();
    return request<ReportSummary>(`/api/Reports/summary${qs ? `?${qs}` : ''}`);
  },
};
