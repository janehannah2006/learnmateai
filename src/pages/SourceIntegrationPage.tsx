import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  FileUp,
  HardDrive,
  Link2,
  PlayCircle,
  Server,
  Trash2,
  Youtube,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { SUBJECT_CATEGORIES } from '../data/sampleMaterials';
import { requestGoogleDriveAuthUrl } from '../services/fastapiClient';
import type {
  AcademicLevel,
  BackendConnectionState,
  GeneratorSectionKey,
  SourceDraft,
  SubjectCategory,
} from '../types/study';

interface SourceIntegrationPageProps {
  draft: SourceDraft;
  onUpdateDraft: (updater: (prev: SourceDraft) => SourceDraft) => void;
  backend: BackendConnectionState;
  onUpdateBackendUrl: (url: string) => void;
  onTestBackend: (url: string) => Promise<void>;
  onStartGeneration: () => void;
}

const ACADEMIC_LEVELS: AcademicLevel[] = [
  'High School',
  'Undergraduate',
  'Graduate',
  'Exam Prep',
];

const OUTPUT_SECTION_OPTIONS: { key: GeneratorSectionKey; label: string }[] = [
  { key: 'notes', label: 'Detailed structured notes' },
  { key: 'diagrams', label: 'Block diagrams & flowcharts' },
  { key: 'steps', label: 'Step-by-step explanations' },
  { key: 'definitions', label: 'Important definitions' },
  { key: 'mcqs', label: '4-option MCQs & explanations' },
  { key: 'summary', label: 'Chapter summaries' },
  { key: 'exam', label: 'Important exam questions' },
];

const SAMPLE_YOUTUBE_URLS = [
  {
    label: 'CS224N Transformers Lecture',
    url: 'https://www.youtube.com/watch?v=kCc8FmEb1nY',
    subject: 'Computer Science' as SubjectCategory,
    topic: 'Transformer Self-Attention & Positional Encoding',
  },
  {
    label: 'MIT Cellular Respiration',
    url: 'https://www.youtube.com/watch?v=4Eo7JtRA7lg',
    subject: 'Molecular Biology' as SubjectCategory,
    topic: 'Glycolysis, Krebs Cycle & Oxidative Phosphorylation',
  },
  {
    label: 'Linear Algebra Eigenvalues',
    url: 'https://www.youtube.com/watch?v=PFDu9oVAE-g',
    subject: 'Linear Algebra' as SubjectCategory,
    topic: 'Eigenvalues, Eigenvectors & Matrix Diagonalization',
  },
];

function extractYouTubeId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  const regex =
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/;
  const match = trimmed.match(regex);
  return match ? match[1] : null;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function SourceIntegrationPage({
  draft,
  onUpdateDraft,
  backend,
  onUpdateBackendUrl,
  onTestBackend,
  onStartGeneration,
}: SourceIntegrationPageProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [driveNotice, setDriveNotice] = useState<{
    tone: 'info' | 'warning';
    text: string;
  } | null>(null);
  const [driveLoading, setDriveLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const youtubeId = extractYouTubeId(draft.youtubeUrl);
  const hasYoutubeInput = draft.youtubeUrl.trim().length > 0;
  const isYoutubeValid = !hasYoutubeInput || Boolean(youtubeId);

  const handleFilesAdded = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const validPdfs: { name: string; sizeBytes: number; file: File }[] = [];
    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        validPdfs.push({ name: file.name, sizeBytes: file.size, file });
      }
    }
    if (validPdfs.length === 0) {
      setValidationError('Please select valid PDF (.pdf) documents.');
      return;
    }
    setValidationError(null);
    onUpdateDraft((prev) => ({
      ...prev,
      pdfFiles: [...prev.pdfFiles, ...validPdfs],
    }));
  };

  const handleRemovePdf = (index: number) => {
    onUpdateDraft((prev) => ({
      ...prev,
      pdfFiles: prev.pdfFiles.filter((_, idx) => idx !== index),
    }));
  };

  const handleGoogleDriveConnect = async () => {
    setDriveLoading(true);
    setDriveNotice(null);

    const result = await requestGoogleDriveAuthUrl(backend.baseUrl);
    setDriveLoading(false);

    if (result.ok && result.authUrl) {
      setDriveNotice({
        tone: 'info',
        text: `FastAPI OAuth endpoint responded. Redirect URL received: ${result.authUrl}`,
      });
      return;
    }

    setDriveNotice({
      tone: 'warning',
      text:
        result.error ||
        'Google Drive OAuth is not connected yet. Configure a running Python FastAPI backend URL below to enable live Drive access.',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isYoutubeValid) {
      setValidationError('Please enter a valid YouTube URL (youtube.com/watch?v=... or youtu.be/...).');
      return;
    }
    if (!draft.topic.trim()) {
      setValidationError('Please enter a specific topic or chapter title to generate study material.');
      return;
    }
    setValidationError(null);
    onStartGeneration();
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Page Intro */}
      <div>
        <h1 className="font-display text-[26px] font-bold tracking-tight text-[#1A1F36]">
          Source Integration
        </h1>
        <p className="mt-1.5 text-[15px] text-[#5D6782] max-w-2xl">
          Attach a YouTube lecture, select local PDF files, or connect Google Drive through
          your FastAPI backend to configure a new study material pipeline.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left Column: Input Sources */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. YouTube Video URL Input */}
          <section className="rounded-xl border border-[#E4E7F2] bg-white p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Youtube className="h-5 w-5 text-[#5B4BE7] shrink-0" />
                <div>
                  <h2 className="font-display text-[16px] font-semibold text-[#1A1F36]">
                    YouTube Lecture URL
                  </h2>
                  <p className="text-[13px] text-[#6B7590]">
                    Extracted via LangChain YouTubeTranscriptLoader on your FastAPI server.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="youtube-url-input" className="sr-only">
                YouTube video URL
              </label>
              <div className="relative">
                <Link2 className="h-4 w-4 text-[#8791AA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="youtube-url-input"
                  type="url"
                  value={draft.youtubeUrl}
                  onChange={(e) =>
                    onUpdateDraft((prev) => ({ ...prev, youtubeUrl: e.target.value }))
                  }
                  placeholder="https://www.youtube.com/watch?v=..."
                  className={`w-full pl-10 pr-4 py-2.5 rounded-lg border text-[14px] text-[#1A1F36] placeholder:text-[#8E97B0] focus:outline-none focus:ring-2 transition-colors ${
                    !isYoutubeValid
                      ? 'border-[#E57373] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
                      : 'border-[#DCE0EE] focus:border-[#5B4BE7] focus:ring-[#5B4BE7]/15'
                  }`}
                />
              </div>

              {youtubeId && (
                <div className="mt-2.5 flex items-center gap-2 text-[13px] text-[#0F766E]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    Valid YouTube link detected · Video ID:{' '}
                    <code className="font-mono text-[12px] text-[#1A1F36]">{youtubeId}</code>
                  </span>
                </div>
              )}

              {!isYoutubeValid && (
                <div className="mt-2 flex items-center gap-1.5 text-[13px] text-[#DC2626]">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>Enter a valid YouTube watch or youtu.be URL.</span>
                </div>
              )}
            </div>

            {/* Quick sample lecture selectors */}
            <div className="pt-2 border-t border-[#F0F2F8]">
              <p className="text-[12px] text-[#727C96] mb-2">
                Load a sample lecture URL for preview:
              </p>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_YOUTUBE_URLS.map((sample) => (
                  <button
                    key={sample.url}
                    type="button"
                    onClick={() =>
                      onUpdateDraft((prev) => ({
                        ...prev,
                        youtubeUrl: sample.url,
                        subject: sample.subject,
                        topic: sample.topic,
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5F6FB] hover:bg-[#ECE8FF] text-[12px] font-medium text-[#444E6B] hover:text-[#4938C9] transition-colors whitespace-nowrap"
                  >
                    <PlayCircle className="h-3.5 w-3.5" />
                    <span>{sample.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* 2. PDF File Selection */}
          <section className="rounded-xl border border-[#E4E7F2] bg-white p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <FileUp className="h-5 w-5 text-[#2563EB] shrink-0" />
              <div>
                <h2 className="font-display text-[16px] font-semibold text-[#1A1F36]">
                  PDF Document Selection
                </h2>
                <p className="text-[13px] text-[#6B7590]">
                  Attach lecture slides, textbook chapters, or syllabus PDFs for multipart upload.
                </p>
              </div>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                handleFilesAdded(e.dataTransfer.files);
              }}
              className={`rounded-xl border border-dashed p-6 text-center transition-colors ${
                dragActive
                  ? 'border-[#5B4BE7] bg-[#F4F1FF]'
                  : 'border-[#CFD5E6] bg-[#FAFBFD] hover:border-[#A7A0EB]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                multiple
                onChange={(e) => {
                  handleFilesAdded(e.target.files);
                  e.target.value = '';
                }}
                className="hidden"
              />
              <p className="text-[14px] font-medium text-[#2A314A]">
                Drop PDF files here, or browse from your device
              </p>
              <p className="mt-1 text-[12px] text-[#757F9A]">
                Accepts .pdf files · Sent via multipart/form-data to FastAPI
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-[#DCE0EE] text-[13px] font-medium text-[#2E3650] hover:bg-[#F3F5FB] transition-colors"
              >
                <FileUp className="h-4 w-4 text-[#5B4BE7]" />
                <span>Select PDF Files</span>
              </button>
            </div>

            {draft.pdfFiles.length > 0 && (
              <ul className="divide-y divide-[#EEF0F7] border-t border-[#EEF0F7]">
                {draft.pdfFiles.map((file, idx) => (
                  <li
                    key={`${file.name}-${idx}`}
                    className="py-2.5 flex items-center justify-between gap-3 text-[13px]"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#1A1F36] truncate">{file.name}</p>
                      <p className="text-[12px] font-mono tabular-nums text-[#747E98]">
                        {formatBytes(file.sizeBytes)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemovePdf(idx)}
                      aria-label={`Remove ${file.name}`}
                      className="p-1.5 rounded-md text-[#858FA9] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* 3. Google Drive Connection (Honest, Backend-Backed) */}
          <section className="rounded-xl border border-[#E4E7F2] bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <HardDrive className="h-5 w-5 text-[#2563EB] shrink-0" />
                <div>
                  <h2 className="font-display text-[16px] font-semibold text-[#1A1F36]">
                    Google Drive Integration
                  </h2>
                  <p className="text-[13px] text-[#6B7590]">
                    OAuth 2.0 flow handled securely by your Python FastAPI backend.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoogleDriveConnect}
                disabled={driveLoading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#D4D9EB] bg-[#F8FAFF] text-[13px] font-medium text-[#1F3A8A] hover:bg-[#EDF3FF] disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                <Cloud className="h-4 w-4" />
                <span>
                  {driveLoading
                    ? 'Contacting FastAPI...'
                    : backend.googleDriveConnected
                    ? 'Reconnect Google Drive'
                    : 'Connect Google Drive'}
                </span>
              </button>
            </div>

            <div className="text-[13px] text-[#5A6480] flex items-center gap-2">
              {backend.googleDriveConnected ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-[#0F766E] shrink-0" />
                  <span className="text-[#0F766E] font-medium">
                    Google Drive OAuth session verified by FastAPI
                  </span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-4 w-4 text-[#B45309] shrink-0" />
                  <span>
                    Status: Not connected — calls{' '}
                    <code className="font-mono text-[12px] text-[#3F4863]">
                      GET /api/v1/integrations/google-drive/auth
                    </code>{' '}
                    when FastAPI is running.
                  </span>
                </>
              )}
            </div>

            {driveNotice && (
              <div
                className={`rounded-lg px-4 py-3 text-[13px] leading-relaxed border ${
                  driveNotice.tone === 'warning'
                    ? 'bg-[#FFFBEB] border-[#F6DF9B] text-[#92400E]'
                    : 'bg-[#EFF6FF] border-[#C5DFFE] text-[#1E40AF]'
                }`}
              >
                {driveNotice.text}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Subject, Topic & FastAPI Configuration */}
        <div className="lg:col-span-5 space-y-6">
          {/* Subject & Topic Configuration */}
          <section className="rounded-xl border border-[#E4E7F2] bg-white p-6 space-y-5">
            <div>
              <h2 className="font-display text-[16px] font-semibold text-[#1A1F36]">
                Subject & Topic Details
              </h2>
              <p className="mt-0.5 text-[13px] text-[#6B7590]">
                Guides LangChain prompt templates and Gemini academic depth.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="subject-select"
                  className="block text-[13px] font-medium text-[#2E3650] mb-1.5"
                >
                  Subject Category
                </label>
                <select
                  id="subject-select"
                  value={draft.subject}
                  onChange={(e) =>
                    onUpdateDraft((prev) => ({
                      ...prev,
                      subject: e.target.value as SubjectCategory,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE0EE] bg-white text-[14px] text-[#1A1F36] focus:outline-none focus:border-[#5B4BE7] focus:ring-2 focus:ring-[#5B4BE7]/15"
                >
                  {SUBJECT_CATEGORIES.map((subject) => (
                    <option key={subject} value={subject}>
                      {subject}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="topic-input"
                  className="block text-[13px] font-medium text-[#2E3650] mb-1.5"
                >
                  Topic or Chapter Title
                </label>
                <input
                  id="topic-input"
                  type="text"
                  value={draft.topic}
                  onChange={(e) =>
                    onUpdateDraft((prev) => ({ ...prev, topic: e.target.value }))
                  }
                  placeholder="e.g., Backpropagation & Gradient Descent"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE0EE] bg-white text-[14px] text-[#1A1F36] placeholder:text-[#8E97B0] focus:outline-none focus:border-[#5B4BE7] focus:ring-2 focus:ring-[#5B4BE7]/15"
                />
              </div>

              <div>
                <span className="block text-[13px] font-medium text-[#2E3650] mb-2">
                  Academic Level
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {ACADEMIC_LEVELS.map((lvl) => {
                    const active = draft.level === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() =>
                          onUpdateDraft((prev) => ({ ...prev, level: lvl }))
                        }
                        className={`px-3 py-2 rounded-lg border text-[13px] font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[#F3F0FF] border-[#B9ACF7] text-[#4938C9]'
                            : 'bg-white border-[#E4E7F2] text-[#4B5570] hover:bg-[#FAFBFD]'
                        }`}
                      >
                        {lvl}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 border-t border-[#EEF0F7]">
                <span className="block text-[13px] font-medium text-[#2E3650] mb-2.5">
                  Sections to Generate
                </span>
                <div className="space-y-2">
                  {OUTPUT_SECTION_OPTIONS.map((opt) => (
                    <label
                      key={opt.key}
                      className="flex items-center gap-2.5 text-[13px] text-[#434D69] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={draft.includedSections[opt.key]}
                        onChange={(e) =>
                          onUpdateDraft((prev) => ({
                            ...prev,
                            includedSections: {
                              ...prev.includedSections,
                              [opt.key]: e.target.checked,
                            },
                          }))
                        }
                        className="h-4 w-4 rounded border-[#CBD2E5] text-[#5B4BE7] focus:ring-[#5B4BE7]"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {validationError && (
              <div className="rounded-lg bg-[#FEF2F2] border border-[#F5B7B7] px-3.5 py-2.5 text-[13px] text-[#991B1B] flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-[#5B4BE7] text-white text-[14px] font-medium hover:bg-[#4938C9] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B4BE7] focus-visible:ring-offset-2"
            >
              {backend.status === 'connected'
                ? 'Run FastAPI Generation Pipeline'
                : 'Generate Study Material (Preview Mode)'}
            </button>

            <p className="text-[12px] text-[#727C96] leading-relaxed">
              {backend.status === 'connected'
                ? `Submits directly to ${backend.baseUrl}/api/v1/materials/generate.`
                : 'No FastAPI server connected yet — runs the LangChain workflow preview and creates an editable sample study guide.'}
            </p>
          </section>

          {/* FastAPI Backend Connection Panel */}
          <section className="rounded-xl border border-[#E4E7F2] bg-[#FAFBFD] p-5 space-y-3.5">
            <div className="flex items-center gap-2 text-[#1A1F36]">
              <Server className="h-4 w-4 text-[#5B4BE7] shrink-0" />
              <h3 className="font-display text-[14px] font-semibold">
                Python FastAPI Backend Endpoint
              </h3>
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                value={backend.baseUrl}
                onChange={(e) => onUpdateBackendUrl(e.target.value)}
                placeholder="http://localhost:8000"
                aria-label="FastAPI backend base URL"
                className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-[#DCE0EE] bg-white font-mono text-[13px] text-[#1A1F36] placeholder:text-[#969FB6] focus:outline-none focus:border-[#5B4BE7]"
              />
              <button
                type="button"
                onClick={() => onTestBackend(backend.baseUrl)}
                disabled={backend.status === 'checking'}
                className="px-3.5 py-2 rounded-lg border border-[#D4D9EB] bg-white text-[13px] font-medium text-[#37415C] hover:bg-[#F2F4FA] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
              >
                {backend.status === 'checking' ? 'Testing...' : 'Verify'}
              </button>
            </div>

            <div className="text-[12px] leading-relaxed text-[#626C86]">
              {backend.status === 'connected' && (
                <span className="text-[#0F766E] font-medium">
                  Connected · Live FastAPI health check succeeded.
                </span>
              )}
              {backend.status === 'unreachable' && (
                <span className="text-[#B45309]">
                  {backend.errorMessage || 'Backend unreachable.'}
                </span>
              )}
              {backend.status === 'unconfigured' && (
                <span>
                  Optional: enter your FastAPI URL or set{' '}
                  <code className="font-mono text-[#3F4863]">VITE_FASTAPI_BASE_URL</code> in
                  your environment.
                </span>
              )}
            </div>
          </section>
        </div>
      </form>
    </div>
  );
}
