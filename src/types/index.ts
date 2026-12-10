export type TestProfile = 'load' | 'stress' | 'spike';
export type TestStatus = 'queued' | 'running' | 'completed' | 'failed' | 'error' | 'cancelled';
export type AIAnalysisStatus = 'not_requested' | 'generating' | 'completed' | 'failed';

export interface IMetrics {
  httpRequests: number;
  requestsPerSecond: number;
  avgMs: number;
  medMs: number;
  p90Ms: number;
  p95Ms: number;
  minMs: number;
  maxMs: number;
  failedRate: number;
  checkRate: number;
  dataReceivedBytes: number;
  dataSentBytes: number;
}

export interface IThresholds {
  p95MsMax: number;
  failedRateMax: number;
  passed: boolean;
}

export interface IAIAnalysis {
  status: AIAnalysisStatus;
  summary: string | null;
  observations: string[];
  hypotheses: string[];
  recommendations: string[];
  limitations: string[];
  generatedAt: string | null;
  error: string | null;
  isFallback: boolean;
}

export interface ITestRun {
  _id: string;
  name: string;
  target: {
    hostname: string;
    url: string;
  };
  profile: TestProfile;
  configuration: {
    vus: number;
    durationSeconds: number;
    rampUpSeconds: number;
  };
  status: TestStatus;
  startedAt: string | null;
  completedAt: string | null;
  durationMs: number | null;
  metrics: IMetrics | null;
  thresholds: IThresholds;
  aiAnalysis: IAIAnalysis;
  errorMessage: string | null;
  k6OutputSnippet: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardSummary {
  totalTests: number;
  completedTests: number;
  passedTests: number;
  failedTests: number;
  errorTests: number;
  passRate: number;
  averageResponseTimeMs: number;
  isRunnerBusy: boolean;
  activeTest: ITestRun | null;
  recentTests: ITestRun[];
}

export interface ComparisonResult {
  test1: ITestRun;
  test2: ITestRun;
  diff: {
    avgMsDiff: number;
    p95MsDiff: number;
    rpsDiff: number;
    errorRateDiff: number;
    reqCountDiff: number;
  } | null;
}

