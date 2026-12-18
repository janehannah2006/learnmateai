import type { SourceDraft, StudyMaterial, WorkflowRun } from '../types/study';

const STORAGE_KEY_API_URL = 'learnmate_fastapi_base_url';

export function getStoredFastApiUrl(): string {
  const envUrl = (import.meta.env.VITE_FASTAPI_BASE_URL as string | undefined)?.trim() || '';
  if (typeof window === 'undefined') return envUrl;
  const saved = window.localStorage.getItem(STORAGE_KEY_API_URL);
  return saved !== null ? saved.trim() : envUrl;
}

export function setStoredFastApiUrl(url: string): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY_API_URL, url.trim().replace(/\/+$/, ''));
}

function normalizeUrl(baseUrl: string): string {
  return baseUrl.trim().replace(/\/+$/, '');
}

export interface HealthCheckResult {
  ok: boolean;
  googleDriveConnected: boolean;
  message: string;
}

/**
 * Checks connectivity with a user-hosted Python FastAPI backend.
 * Expected endpoint: GET /health -> { status: "ok", google_drive_connected?: boolean }
 */
export async function checkFastApiHealth(baseUrl: string): Promise<HealthCheckResult> {
  const cleanUrl = normalizeUrl(baseUrl);
  if (!cleanUrl) {
    return {
      ok: false,
      googleDriveConnected: false,
      message: 'No FastAPI backend URL configured. Running in Frontend Preview Mode.',
    };
  }

  try {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);
    const response = await fetch(`${cleanUrl}/health`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    window.clearTimeout(timeout);

    if (!response.ok) {
      return {
        ok: false,
        googleDriveConnected: false,
        message: `FastAPI server responded with HTTP ${response.status}.`,
      };
    }

    const data = (await response.json().catch(() => ({}))) as {
      status?: string;
      google_drive_connected?: boolean;
    };

    return {
      ok: true,
      googleDriveConnected: Boolean(data.google_drive_connected),
      message: `Connected to FastAPI backend (${data.status ?? 'ok'}).`,
    };
  } catch (err) {
    const reason =
      err instanceof DOMException && err.name === 'AbortError'
        ? 'Connection timed out after 5s.'
        : 'Unable to reach FastAPI server (check CORS and server address).';
    return {
      ok: false,
      googleDriveConnected: false,
      message: reason,
    };
  }
}

/**
 * Initiates Google Drive OAuth via the FastAPI backend.
 * Expected endpoint: GET /api/v1/integrations/google-drive/auth -> { auth_url: string }
 */
export async function requestGoogleDriveAuthUrl(
  baseUrl: string
): Promise<{ ok: boolean; authUrl?: string; error?: string }> {
  const cleanUrl = normalizeUrl(baseUrl);
  if (!cleanUrl) {
    return {
      ok: false,
      error:
        'Google Drive OAuth requires your Python FastAPI backend. Enter your FastAPI URL first to connect Google Drive.',
    };
  }

  try {
    const response = await fetch(`${cleanUrl}/api/v1/integrations/google-drive/auth`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      return {
        ok: false,
        error: `FastAPI returned HTTP ${response.status} from /api/v1/integrations/google-drive/auth.`,
      };
    }
    const payload = (await response.json()) as { auth_url?: string };
    if (!payload.auth_url) {
      return {
        ok: false,
        error: 'FastAPI response did not include an auth_url field.',
      };
    }
    return { ok: true, authUrl: payload.auth_url };
  } catch {
    return {
      ok: false,
      error: 'Could not contact FastAPI Google Drive OAuth endpoint.',
    };
  }
}

/**
 * Submits a study material generation request to the Python FastAPI + LangChain backend.
 * Expected endpoint: POST /api/v1/materials/generate (multipart/form-data)
 * Expected response: { job_id: string, status: string, material?: StudyMaterial }
 */
export async function submitMaterialGeneration(
  baseUrl: string,
  draft: SourceDraft
): Promise<{
  ok: boolean;
  jobId?: string;
  material?: StudyMaterial;
  error?: string;
}> {
  const cleanUrl = normalizeUrl(baseUrl);
  if (!cleanUrl) {
    return { ok: false, error: 'FastAPI base URL not configured.' };
  }

  const formData = new FormData();
  formData.append('subject', draft.subject);
  formData.append('topic', draft.topic);
  formData.append('level', draft.level);
  if (draft.youtubeUrl.trim()) {
    formData.append('youtube_url', draft.youtubeUrl.trim());
  }
  formData.append('sections', JSON.stringify(draft.includedSections));

  for (const item of draft.pdfFiles) {
    if (item.file) {
      formData.append('pdf_files', item.file, item.name);
    }
  }

  try {
    const response = await fetch(`${cleanUrl}/api/v1/materials/generate`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      return {
        ok: false,
        error: `FastAPI generation request failed with HTTP ${response.status}.`,
      };
    }

    const data = (await response.json()) as {
      job_id?: string;
      material?: StudyMaterial;
    };

    return {
      ok: true,
      jobId: data.job_id || `job-${Date.now()}`,
      material: data.material,
    };
  } catch {
    return {
      ok: false,
      error: 'Failed to reach FastAPI /api/v1/materials/generate endpoint.',
    };
  }
}

/**
 * Polls LangChain workflow progress from FastAPI.
 * Expected endpoint: GET /api/v1/workflows/{job_id}
 */
export async function pollWorkflowRun(
  baseUrl: string,
  jobId: string
): Promise<{ ok: boolean; workflow?: WorkflowRun; material?: StudyMaterial; error?: string }> {
  const cleanUrl = normalizeUrl(baseUrl);
  if (!cleanUrl) {
    return { ok: false, error: 'FastAPI base URL not configured.' };
  }

  try {
    const response = await fetch(`${cleanUrl}/api/v1/workflows/${encodeURIComponent(jobId)}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      return { ok: false, error: `HTTP ${response.status} polling workflow.` };
    }
    const data = (await response.json()) as {
      workflow?: WorkflowRun;
      material?: StudyMaterial;
    };
    return { ok: true, workflow: data.workflow, material: data.material };
  } catch {
    return { ok: false, error: 'Failed to reach FastAPI workflow monitor endpoint.' };
  }
}

export const FASTAPI_ENDPOINTS_SPEC = [
  {
    method: 'GET',
    path: '/health',
    purpose: 'Verifies FastAPI server readiness and Google Drive OAuth session status.',
  },
  {
    method: 'GET',
    path: '/api/v1/integrations/google-drive/auth',
    purpose: 'Returns OAuth 2.0 consent URL managed by your FastAPI backend for Drive PDF access.',
  },
  {
    method: 'POST',
    path: '/api/v1/materials/generate',
    purpose: 'Accepts YouTube URL, multipart PDF uploads, subject, and topic to start the LangChain pipeline.',
  },
  {
    method: 'GET',
    path: '/api/v1/workflows/{job_id}',
    purpose: 'Streams or returns stage-by-stage LangChain execution status and final study material JSON.',
  },
  {
    method: 'GET',
    path: '/api/v1/materials',
    purpose: 'Fetches saved study materials library for the Dashboard and Viewer.',
  },
];
