import { useEffect, useRef, useState } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { TopHeader } from './components/layout/TopHeader';
import {
  INITIAL_STUDY_MATERIALS,
  buildPreviewMaterialFromDraft,
  createWorkflowStagesTemplate,
} from './data/sampleMaterials';
import { DashboardPage } from './pages/DashboardPage';
import { GeneratorPage } from './pages/GeneratorPage';
import { SourceIntegrationPage } from './pages/SourceIntegrationPage';
import { ViewerPage } from './pages/ViewerPage';
import { WorkflowMonitorPage } from './pages/WorkflowMonitorPage';
import {
  checkFastApiHealth,
  getStoredFastApiUrl,
  pollWorkflowRun,
  setStoredFastApiUrl,
  submitMaterialGeneration,
} from './services/fastapiClient';
import type {
  AppPage,
  BackendConnectionState,
  SourceDraft,
  StudyMaterial,
  WorkflowRun,
  WorkflowStageId,
} from './types/study';

const MATERIALS_STORAGE_KEY = 'learnmate_study_materials_v1';

const DEFAULT_DRAFT: SourceDraft = {
  youtubeUrl: 'https://www.youtube.com/watch?v=kCc8FmEb1nY',
  pdfFiles: [],
  subject: 'Computer Science',
  topic: 'Transformer Self-Attention & Positional Encoding',
  level: 'Undergraduate',
  includedSections: {
    notes: true,
    diagrams: true,
    steps: true,
    definitions: true,
    mcqs: true,
    summary: true,
    exam: true,
  },
};

function loadInitialMaterials(): StudyMaterial[] {
  try {
    const raw = window.localStorage.getItem(MATERIALS_STORAGE_KEY);
    if (!raw) return INITIAL_STUDY_MATERIALS;
    const parsed = JSON.parse(raw) as StudyMaterial[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : INITIAL_STUDY_MATERIALS;
  } catch {
    return INITIAL_STUDY_MATERIALS;
  }
}

function buildInitialWorkflow(): WorkflowRun {
  const stages = createWorkflowStagesTemplate(true, true).map((stage, idx) => ({
    ...stage,
    status: 'completed' as const,
    durationMs: [110, 840, 620, 490, 1420, 1180, 160][idx] ?? 300,
    detailMessage: [
      'Validated Computer Science payload and 7 target sections.',
      'Extracted 42-minute lecture transcript (6,840 words).',
      'Parsed 12-page annotated PDF slides (Attention_Is_All_You_Need_Annotated.pdf).',
      'Created 18 semantic chunks (1,200 chars · 180 overlap).',
      'Mapped core concepts, scaled attention equations, and exam objectives.',
      'Synthesized notes, block diagram graph, 4 MCQs, summary, and 3 exam questions.',
      'Packaged study guide JSON and opened in Study Material Viewer.',
    ][idx] ?? stage.detailMessage,
  }));

  return {
    jobId: 'preview-job-8410',
    topic: INITIAL_STUDY_MATERIALS[0].title,
    subject: INITIAL_STUDY_MATERIALS[0].subject,
    mode: 'preview',
    startedAt: '10:02:14',
    completedAt: '10:02:19',
    status: 'completed',
    sourceSummary: 'YouTube lecture + 1 PDF document',
    materialId: INITIAL_STUDY_MATERIALS[0].id,
    stages,
  };
}

export default function App() {
  const [activePage, setActivePage] = useState<AppPage>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [materials, setMaterials] = useState<StudyMaterial[]>(loadInitialMaterials);
  const [activeMaterialId, setActiveMaterialId] = useState<string>(
    () => loadInitialMaterials()[0]?.id ?? INITIAL_STUDY_MATERIALS[0].id
  );
  const [draft, setDraft] = useState<SourceDraft>(DEFAULT_DRAFT);

  const [backend, setBackend] = useState<BackendConnectionState>(() => {
    const initialUrl = getStoredFastApiUrl();
    return {
      baseUrl: initialUrl,
      status: initialUrl ? 'checking' : 'unconfigured',
      lastCheckedAt: null,
      errorMessage: null,
      googleDriveConnected: false,
    };
  });

  const [workflow, setWorkflow] = useState<WorkflowRun>(buildInitialWorkflow);
  const timersRef = useRef<number[]>([]);

  // Persist materials in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(MATERIALS_STORAGE_KEY, JSON.stringify(materials));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [materials]);

  // Verify FastAPI backend if VITE_FASTAPI_BASE_URL or saved URL exists on boot
  useEffect(() => {
    if (backend.baseUrl) {
      void handleTestBackend(backend.baseUrl);
    }
    return () => {
      clearScheduledTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearScheduledTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  const activeMaterial =
    materials.find((m) => m.id === activeMaterialId) ?? materials[0] ?? INITIAL_STUDY_MATERIALS[0];

  const handleUpdateBackendUrl = (url: string) => {
    setStoredFastApiUrl(url);
    setBackend((prev) => ({
      ...prev,
      baseUrl: url,
      status: url.trim() ? 'unconfigured' : 'unconfigured',
      errorMessage: null,
    }));
  };

  const handleTestBackend = async (url: string) => {
    const clean = url.trim();
    setStoredFastApiUrl(clean);
    if (!clean) {
      setBackend({
        baseUrl: '',
        status: 'unconfigured',
        lastCheckedAt: null,
        errorMessage: null,
        googleDriveConnected: false,
      });
      return;
    }

    setBackend((prev) => ({ ...prev, baseUrl: clean, status: 'checking', errorMessage: null }));
    const res = await checkFastApiHealth(clean);
    setBackend({
      baseUrl: clean,
      status: res.ok ? 'connected' : 'unreachable',
      lastCheckedAt: new Date().toLocaleTimeString(),
      errorMessage: res.ok ? null : res.message,
      googleDriveConnected: res.googleDriveConnected,
    });
  };

  const runPreviewWalkthrough = (sourceDraft: SourceDraft, createNewMaterial: boolean) => {
    clearScheduledTimers();

    const hasYoutube = Boolean(sourceDraft.youtubeUrl.trim());
    const hasPdf = sourceDraft.pdfFiles.length > 0;
    const stages = createWorkflowStagesTemplate(hasYoutube, hasPdf);
    const jobId = `preview-${Date.now().toString().slice(-5)}`;
    const startedAt = new Date().toLocaleTimeString();

    const sourceSummaryParts: string[] = [];
    if (hasYoutube) sourceSummaryParts.push('YouTube URL');
    if (hasPdf) {
      sourceSummaryParts.push(
        sourceDraft.pdfFiles.length === 1
          ? sourceDraft.pdfFiles[0].name
          : `${sourceDraft.pdfFiles.length} PDF files`
      );
    }
    if (sourceSummaryParts.length === 0) sourceSummaryParts.push('Topic prompt only');

    setWorkflow({
      jobId,
      topic: sourceDraft.topic.trim() || `${sourceDraft.subject} Study Guide`,
      subject: sourceDraft.subject,
      mode: 'preview',
      startedAt,
      completedAt: null,
      status: 'running',
      sourceSummary: sourceSummaryParts.join(' + '),
      stages,
    });

    const activeStageOrder: {
      id: WorkflowStageId;
      durationMs: number;
      detail: string;
    }[] = [
      {
        id: 'request_received',
        durationMs: 120,
        detail: `Validated ${sourceDraft.subject} request (${sourceDraft.level}).`,
      },
      ...(hasYoutube
        ? [
            {
              id: 'youtube_transcript' as const,
              durationMs: 680,
              detail: 'Preview walkthrough: prepared YouTube lecture transcript segment.',
            },
          ]
        : []),
      ...(hasPdf
        ? [
            {
              id: 'google_drive_pdf' as const,
              durationMs: 540,
              detail: `Preview walkthrough: queued ${sourceDraft.pdfFiles.length} local PDF file(s).`,
            },
          ]
        : []),
      {
        id: 'content_processing',
        durationMs: 460,
        detail: 'Chunked context windows for LangChain analysis.',
      },
      {
        id: 'gemini_analysis',
        durationMs: 920,
        detail: 'Mapped core concepts, flowchart nodes, and exam focus areas.',
      },
      {
        id: 'material_generation',
        durationMs: 840,
        detail: 'Assembled notes, diagrams, step-by-step guide, definitions, and MCQs.',
      },
      {
        id: 'final_output',
        durationMs: 180,
        detail: 'Structured study material ready to open in Generator and Viewer.',
      },
    ];

    let cumulativeDelay = 120;

    activeStageOrder.forEach((step, idx) => {
      const startTimer = window.setTimeout(() => {
        setWorkflow((prev) => ({
          ...prev,
          stages: prev.stages.map((s) =>
            s.id === step.id
              ? { ...s, status: 'running', detailMessage: 'Executing stage...' }
              : s
          ),
        }));
      }, cumulativeDelay);
      timersRef.current.push(startTimer);

      cumulativeDelay += 520;

      const finishTimer = window.setTimeout(() => {
        const isLast = idx === activeStageOrder.length - 1;
        let createdId: string | undefined;

        if (isLast && createNewMaterial) {
          const generated = buildPreviewMaterialFromDraft({
            subject: sourceDraft.subject,
            topic: sourceDraft.topic,
            level: sourceDraft.level,
            youtubeUrl: sourceDraft.youtubeUrl,
            pdfNames: sourceDraft.pdfFiles.map((f) => f.name),
          });
          createdId = generated.id;
          setMaterials((prev) => [generated, ...prev]);
          setActiveMaterialId(generated.id);
        }

        setWorkflow((prev) => ({
          ...prev,
          status: isLast ? 'completed' : 'running',
          completedAt: isLast ? new Date().toLocaleTimeString() : null,
          materialId: createdId ?? (isLast ? activeMaterial.id : prev.materialId),
          stages: prev.stages.map((s) =>
            s.id === step.id
              ? {
                  ...s,
                  status: 'completed',
                  durationMs: step.durationMs,
                  detailMessage: step.detail,
                }
              : s
          ),
        }));
      }, cumulativeDelay);
      timersRef.current.push(finishTimer);
    });
  };

  const handleStartGeneration = async () => {
    setActivePage('workflow');

    if (backend.status === 'connected' && backend.baseUrl) {
      const res = await submitMaterialGeneration(backend.baseUrl, draft);
      if (res.ok && res.jobId) {
        const hasYoutube = Boolean(draft.youtubeUrl.trim());
        const hasPdf = draft.pdfFiles.length > 0;
        setWorkflow({
          jobId: res.jobId,
          topic: draft.topic,
          subject: draft.subject,
          mode: 'fastapi',
          startedAt: new Date().toLocaleTimeString(),
          completedAt: res.material ? new Date().toLocaleTimeString() : null,
          status: res.material ? 'completed' : 'running',
          sourceSummary: 'Submitted to Python FastAPI backend',
          materialId: res.material?.id,
          stages: createWorkflowStagesTemplate(hasYoutube, hasPdf).map((s) => ({
            ...s,
            status: res.material ? 'completed' : s.order === 1 ? 'completed' : 'pending',
          })),
        });

        if (res.material) {
          setMaterials((prev) => [res.material!, ...prev]);
          setActiveMaterialId(res.material.id);
        } else {
          // Poll FastAPI workflow status cleanly
          const pollOnce = async () => {
            const pollRes = await pollWorkflowRun(backend.baseUrl, res.jobId!);
            if (pollRes.ok && pollRes.workflow) {
              setWorkflow(pollRes.workflow);
              if (pollRes.material) {
                setMaterials((prev) => [pollRes.material!, ...prev]);
                setActiveMaterialId(pollRes.material.id);
              }
            }
          };
          const timerId = window.setTimeout(() => void pollOnce(), 2000);
          timersRef.current.push(timerId);
        }
        return;
      }
    }

    // Fallback to transparent Preview Walkthrough when FastAPI is not connected
    runPreviewWalkthrough(draft, true);
  };

  const handleResetWorkflow = () => {
    clearScheduledTimers();
    const hasYoutube = Boolean(draft.youtubeUrl.trim());
    const hasPdf = draft.pdfFiles.length > 0;
    setWorkflow((prev) => ({
      ...prev,
      status: 'idle',
      completedAt: null,
      stages: createWorkflowStagesTemplate(hasYoutube, hasPdf),
    }));
  };

  const handleUpdateMaterial = (updated: StudyMaterial) => {
    setMaterials((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  const handleDeleteMaterial = (id: string) => {
    setMaterials((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (next.length === 0) return INITIAL_STUDY_MATERIALS;
      if (activeMaterialId === id) {
        setActiveMaterialId(next[0].id);
      }
      return next;
    });
  };

  const handleOpenViewer = (materialId: string) => {
    setActiveMaterialId(materialId);
    setActivePage('viewer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenGenerator = (materialId: string) => {
    setActiveMaterialId(materialId);
    setActivePage('generator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex bg-[#F7F8FC] text-[#1A1F36]">
      <Sidebar
        activePage={activePage}
        onNavigate={(page) => {
          setActivePage(page);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        materialCount={materials.length}
        workflowRunning={workflow.status === 'running'}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader
          activePage={activePage}
          activeMaterialTitle={activeMaterial?.title}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onCreateNew={() => {
            setActivePage('sources');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />

        <main className="flex-1 px-4 sm:px-8 py-7 sm:py-9">
          {activePage === 'dashboard' && (
            <DashboardPage
              materials={materials}
              onCreateNew={() => setActivePage('sources')}
              onOpenViewer={handleOpenViewer}
              onOpenGenerator={handleOpenGenerator}
              onDeleteMaterial={handleDeleteMaterial}
            />
          )}

          {activePage === 'sources' && (
            <SourceIntegrationPage
              draft={draft}
              onUpdateDraft={setDraft}
              backend={backend}
              onUpdateBackendUrl={handleUpdateBackendUrl}
              onTestBackend={handleTestBackend}
              onStartGeneration={handleStartGeneration}
            />
          )}

          {activePage === 'generator' && activeMaterial && (
            <GeneratorPage
              materials={materials}
              activeMaterial={activeMaterial}
              onSelectMaterial={setActiveMaterialId}
              onUpdateMaterial={handleUpdateMaterial}
              onOpenViewer={handleOpenViewer}
            />
          )}

          {activePage === 'viewer' && activeMaterial && (
            <ViewerPage
              materials={materials}
              activeMaterial={activeMaterial}
              onSelectMaterial={setActiveMaterialId}
              onOpenGenerator={handleOpenGenerator}
            />
          )}

          {activePage === 'workflow' && (
            <WorkflowMonitorPage
              workflow={workflow}
              backend={backend}
              onRunPreviewPipeline={() => runPreviewWalkthrough(draft, false)}
              onResetWorkflow={handleResetWorkflow}
              onOpenResultViewer={handleOpenViewer}
              onNavigateSources={() => setActivePage('sources')}
            />
          )}
        </main>
      </div>
    </div>
  );
}
