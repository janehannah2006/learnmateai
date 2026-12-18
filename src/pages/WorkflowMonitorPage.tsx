import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Clock,
  FileText,
  Loader2,
  Play,
  RotateCcw,
  Server,
  SkipForward,
} from 'lucide-react';
import { FASTAPI_ENDPOINTS_SPEC } from '../services/fastapiClient';
import type { BackendConnectionState, StageStatus, WorkflowRun } from '../types/study';

interface WorkflowMonitorPageProps {
  workflow: WorkflowRun;
  backend: BackendConnectionState;
  onRunPreviewPipeline: () => void;
  onResetWorkflow: () => void;
  onOpenResultViewer: (materialId: string) => void;
  onNavigateSources: () => void;
}

function StageStatusLabel({ status }: { status: StageStatus }) {
  switch (status) {
    case 'completed':
      return (
        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#0F766E] whitespace-nowrap">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Completed</span>
        </span>
      );
    case 'running':
      return (
        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#5B4BE7] whitespace-nowrap">
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
          <span>In Progress</span>
        </span>
      );
    case 'skipped':
      return (
        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#7A849E] whitespace-nowrap">
          <SkipForward className="h-4 w-4 shrink-0" />
          <span>Skipped</span>
        </span>
      );
    case 'error':
      return (
        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#DC2626] whitespace-nowrap">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>Error</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#7D87A1] whitespace-nowrap">
          <Circle className="h-3.5 w-3.5 shrink-0" />
          <span>Pending</span>
        </span>
      );
  }
}

export function WorkflowMonitorPage({
  workflow,
  backend,
  onRunPreviewPipeline,
  onResetWorkflow,
  onOpenResultViewer,
  onNavigateSources,
}: WorkflowMonitorPageProps) {
  const completedCount = workflow.stages.filter(
    (s) => s.status === 'completed' || s.status === 'skipped'
  ).length;
  const totalDurationMs = workflow.stages.reduce(
    (sum, stage) => sum + (stage.durationMs ?? 0),
    0
  );
  const progressPercent = Math.round((completedCount / workflow.stages.length) * 100);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div>
          <h1 className="font-display text-[26px] font-bold tracking-tight text-[#1A1F36]">
            LangChain Workflow Monitor
          </h1>
          <p className="mt-1.5 text-[15px] text-[#5D6782] max-w-2xl">
            Inspect each backend execution stage from incoming FastAPI request to Gemini
            analysis and structured study guide serialization.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onResetWorkflow}
            disabled={workflow.status === 'running'}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DCE0EE] bg-white text-[13px] font-medium text-[#444E6B] hover:bg-[#F5F7FC] disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={onRunPreviewPipeline}
            disabled={workflow.status === 'running'}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#5B4BE7] text-white text-[13px] font-medium hover:bg-[#4938C9] disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            <Play className="h-3.5 w-3.5" />
            <span>
              {workflow.status === 'running'
                ? 'Running Pipeline...'
                : 'Run Preview Walkthrough'}
            </span>
          </button>

          {workflow.status === 'completed' && workflow.materialId && (
            <button
              type="button"
              onClick={() => onOpenResultViewer(workflow.materialId!)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#ECFDF5] border border-[#A7E8CC] text-[#0F766E] text-[13px] font-medium hover:bg-[#DCFCE7] transition-colors whitespace-nowrap"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>View Final Output</span>
            </button>
          )}
        </div>
      </div>

      {/* Honest Mode Disclosure Banner */}
      <div
        className={`rounded-xl border px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          workflow.mode === 'fastapi' && backend.status === 'connected'
            ? 'bg-[#ECFDF5] border-[#A7E8CC] text-[#115E59]'
            : 'bg-[#F5F3FF] border-[#DDD6FE] text-[#372B8A]'
        }`}
      >
        <div className="flex items-start gap-3">
          <Server className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="text-[13.5px] leading-relaxed">
            <p className="font-semibold">
              {workflow.mode === 'fastapi' && backend.status === 'connected'
                ? `Connected to FastAPI Backend (${backend.baseUrl})`
                : 'Frontend Preview Walkthrough Mode (No FastAPI Server Connected)'}
            </p>
            <p className="mt-0.5 opacity-90">
              {workflow.mode === 'fastapi' && backend.status === 'connected'
                ? 'Polling live LangChain stage statuses from GET /api/v1/workflows/{job_id}.'
                : 'Stages below demonstrate the exact 7-stage LangChain execution pipeline locally. Configure your Python FastAPI server in Source Integration to stream live backend telemetry.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onNavigateSources}
          className="px-3.5 py-1.5 rounded-lg bg-white border border-[#D4CEFA] text-[#4938C9] text-[12.5px] font-medium hover:bg-[#FAF9FF] transition-colors whitespace-nowrap shrink-0"
        >
          Configure Backend
        </button>
      </div>

      {/* Active Run Summary Strip */}
      <section className="rounded-xl border border-[#E4E7F2] bg-white p-6 space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          <div>
            <p className="text-[12px] text-[#707A96]">Job Identifier</p>
            <p className="mt-1 font-mono text-[14px] font-medium text-[#1A1F36] tabular-nums truncate">
              {workflow.jobId}
            </p>
          </div>
          <div>
            <p className="text-[12px] text-[#707A96]">Active Topic</p>
            <p className="mt-1 text-[14px] font-semibold text-[#1A1F36] truncate">
              {workflow.topic}
            </p>
          </div>
          <div>
            <p className="text-[12px] text-[#707A96]">Stage Completion</p>
            <p className="mt-1 font-mono text-[14px] font-semibold text-[#4938C9] tabular-nums">
              {completedCount} / {workflow.stages.length} stages ({progressPercent}%)
            </p>
          </div>
          <div>
            <p className="text-[12px] text-[#707A96]">Elapsed Runtime</p>
            <p className="mt-1 font-mono text-[14px] font-medium text-[#1A1F36] tabular-nums">
              {totalDurationMs > 0 ? `${(totalDurationMs / 1000).toFixed(2)}s` : '0.00s'}
            </p>
          </div>
        </div>

        {/* Clean Progress Track */}
        <div className="h-2 w-full rounded-full bg-[#EEF0F8] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#5B4BE7] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[#6B7590]">
          <span>Sources: {workflow.sourceSummary}</span>
          <span className="font-mono tabular-nums">
            Started: {workflow.startedAt}
            {workflow.completedAt ? ` · Finished: ${workflow.completedAt}` : ''}
          </span>
        </div>
      </section>

      {/* 7-Stage Pipeline Table / Stepper */}
      <section className="rounded-xl border border-[#E4E7F2] bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EEF0F7] bg-[#FAFBFD] flex items-center justify-between">
          <h2 className="font-display text-[16px] font-bold text-[#1A1F36]">
            Backend Execution Stages
          </h2>
          <span className="text-[12px] text-[#6B7590]">
            Sequential LangChain + Gemini Pipeline
          </span>
        </div>

        <ol className="divide-y divide-[#EEF0F7]">
          {workflow.stages.map((stage) => {
            const isActive = stage.status === 'running';
            return (
              <li
                key={stage.id}
                className={`px-6 py-5 transition-colors ${
                  isActive ? 'bg-[#F8F6FF]' : 'bg-white'
                }`}
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  {/* Stage Index + Title */}
                  <div className="lg:col-span-4 flex items-start gap-3.5">
                    <span
                      className={`mt-0.5 flex h-7 w-7 items-center justify-center rounded-lg font-mono text-[12px] font-semibold tabular-nums shrink-0 ${
                        stage.status === 'completed'
                          ? 'bg-[#ECFDF5] text-[#0F766E]'
                          : stage.status === 'running'
                          ? 'bg-[#5B4BE7] text-white'
                          : 'bg-[#F1F3FA] text-[#626C86]'
                      }`}
                    >
                      0{stage.order}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-[15px] font-semibold text-[#1A1F36]">
                        {stage.label}
                      </h3>
                      <p className="mt-0.5 font-mono text-[12px] text-[#6A7490] truncate">
                        {stage.componentName}
                      </p>
                    </div>
                  </div>

                  {/* Description & Stage Detail */}
                  <div className="lg:col-span-5 space-y-1">
                    <p className="text-[13.5px] leading-relaxed text-[#46506B]">
                      {stage.description}
                    </p>
                    <p className="text-[12.5px] text-[#6E7894]">
                      {stage.detailMessage}
                    </p>
                  </div>

                  {/* Status + Timing */}
                  <div className="lg:col-span-3 flex lg:flex-col items-center lg:items-end justify-between gap-2">
                    <StageStatusLabel status={stage.status} />
                    <div className="inline-flex items-center gap-1 font-mono text-[12px] tabular-nums text-[#727C96]">
                      <Clock className="h-3.5 w-3.5" />
                      <span>
                        {stage.durationMs !== null ? `${stage.durationMs} ms` : '—'}
                      </span>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* FastAPI Backend Integration Contract Reference */}
      <section className="rounded-xl border border-[#E4E7F2] bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EEF0F7] bg-[#FAFBFD]">
          <h2 className="font-display text-[16px] font-bold text-[#1A1F36]">
            FastAPI Integration Endpoints
          </h2>
          <p className="mt-0.5 text-[13px] text-[#66708A]">
            Expected REST routes consumed by <code className="font-mono text-[#3F4863]">src/services/fastapiClient.ts</code> when connected to your Python FastAPI server.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EEF0F7] text-[12px] font-medium text-[#6B7590]">
                <th className="py-3 px-6">Method</th>
                <th className="py-3 px-4">Endpoint Path</th>
                <th className="py-3 px-6">Responsibility</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F2F8] text-[13.5px]">
              {FASTAPI_ENDPOINTS_SPEC.map((ep) => (
                <tr key={ep.path} className="hover:bg-[#FAFBFD]">
                  <td className="py-3 px-6 font-mono text-[12px] font-semibold text-[#4938C9] whitespace-nowrap">
                    {ep.method}
                  </td>
                  <td className="py-3 px-4 font-mono text-[12.5px] text-[#1A1F36] whitespace-nowrap">
                    {ep.path}
                  </td>
                  <td className="py-3 px-6 text-[#505A74]">{ep.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
