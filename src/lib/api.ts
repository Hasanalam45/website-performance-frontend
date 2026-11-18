import { DashboardSummary, ITestRun, ComparisonResult } from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const errorMsg = data.message || data.error || (data.details ? JSON.stringify(data.details) : `HTTP ${res.status}`);
    throw new Error(errorMsg);
  }

  return data;
}

export const api = {
  // Health
  async getHealth() {
    return fetchJson<{ status: string; services: any }>(`${API_BASE}/health`);
  },

  // Dashboard
  async getDashboardSummary(): Promise<DashboardSummary> {
    const res = await fetchJson<{ success: boolean; data: DashboardSummary }>(`${API_BASE}/dashboard/summary`);
    return res.data;
  },

  // Tests
  async createTest(payload: {
    name?: string;
    url: string;
    profile: 'load' | 'stress' | 'spike';
    vus: number;
    durationSeconds: number;
    rampUpSeconds?: number;
    thresholdP95Ms?: number;
    thresholdFailedRate?: number;
    userConfirmedAuthorization: boolean;
  }): Promise<{ success: boolean; testRun: ITestRun }> {
    return fetchJson(`${API_BASE}/tests`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getTests(params?: { page?: number; limit?: number; status?: string; profile?: string; search?: string }): Promise<{
    success: boolean;
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    tests: ITestRun[];
  }> {
    const query = new URLSearchParams();
    if (params?.page) query.append('page', params.page.toString());
    if (params?.limit) query.append('limit', params.limit.toString());
    if (params?.status) query.append('status', params.status);
    if (params?.profile) query.append('profile', params.profile);
    if (params?.search) query.append('search', params.search);

    return fetchJson(`${API_BASE}/tests?${query.toString()}`);
  },

  async getTestById(id: string): Promise<ITestRun> {
    const res = await fetchJson<{ success: boolean; testRun: ITestRun }>(`${API_BASE}/tests/${id}`);
    return res.testRun;
  },

  async analyzeTest(id: string): Promise<ITestRun['aiAnalysis']> {
    const res = await fetchJson<{ success: boolean; aiAnalysis: ITestRun['aiAnalysis'] }>(
      `${API_BASE}/tests/${id}/analyze`,
      { method: 'POST' }
    );
    return res.aiAnalysis;
  },

  async cancelTest(id: string): Promise<void> {
    await fetchJson(`${API_BASE}/tests/${id}/cancel`, { method: 'POST' });
  },

  async deleteTest(id: string): Promise<void> {
    await fetchJson(`${API_BASE}/tests/${id}`, { method: 'DELETE' });
  },

  async compareTests(id1: string, id2: string): Promise<ComparisonResult> {
    return fetchJson<ComparisonResult>(`${API_BASE}/tests/compare?id1=${encodeURIComponent(id1)}&id2=${encodeURIComponent(id2)}`);
  },

  getReportDownloadUrl(id: string): string {
    return `${API_BASE}/tests/${id}/report`;
  },
};
