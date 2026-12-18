export type AppPage =
  | 'dashboard'
  | 'sources'
  | 'generator'
  | 'viewer'
  | 'workflow';

export type SubjectCategory =
  | 'Computer Science'
  | 'Molecular Biology'
  | 'Linear Algebra'
  | 'Economics'
  | 'Organic Chemistry'
  | 'Physics';

export type AcademicLevel =
  | 'High School'
  | 'Undergraduate'
  | 'Graduate'
  | 'Exam Prep';

export type GeneratorSectionKey =
  | 'notes'
  | 'diagrams'
  | 'steps'
  | 'definitions'
  | 'mcqs'
  | 'summary'
  | 'exam';

export interface NoteBlock {
  id: string;
  heading: string;
  summary: string;
  bulletPoints: string[];
  keyInsight: string;
}

export interface DiagramNode {
  id: string;
  label: string;
  sublabel: string;
  description: string;
  column: number; // 0, 1, 2, 3
  row: number; // 0, 1, 2
  tone: 'lavender' | 'blue' | 'slate' | 'emerald';
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
}

export interface DiagramModel {
  id: string;
  title: string;
  figureNumber: string;
  caption: string;
  type: 'flowchart' | 'block-diagram';
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export interface StepExplanation {
  stepNumber: number;
  title: string;
  inputState: string;
  mechanism: string;
  outputState: string;
  formula?: string;
}

export interface DefinitionItem {
  id: string;
  term: string;
  definition: string;
  contextExample: string;
  importance: 'Core' | 'Exam Frequent' | 'Supporting';
}

export interface MCQItem {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  difficulty: 'Foundational' | 'Intermediate' | 'Advanced';
}

export interface ChapterSummary {
  overview: string;
  coreTakeaways: string[];
  revisionChecklist: string[];
}

export interface ExamQuestion {
  id: string;
  question: string;
  questionType: 'Short Answer' | 'Long Answer' | 'Conceptual Application';
  marks: number;
  modelAnswer: string;
  keyRubricPoints: string[];
}

export interface StudySourceMeta {
  youtubeUrl?: string;
  youtubeTitle?: string;
  pdfNames: string[];
  googleDriveFile?: string;
}

export interface StudyMaterial {
  id: string;
  title: string;
  subject: SubjectCategory;
  topic: string;
  level: AcademicLevel;
  createdAt: string;
  readTimeMinutes: number;
  isPreviewSample: boolean;
  sources: StudySourceMeta;
  notes: NoteBlock[];
  diagrams: DiagramModel[];
  stepByStep: StepExplanation[];
  definitions: DefinitionItem[];
  mcqs: MCQItem[];
  summary: ChapterSummary;
  examQuestions: ExamQuestion[];
}

export interface SourceDraft {
  youtubeUrl: string;
  pdfFiles: { name: string; sizeBytes: number; file?: File }[];
  subject: SubjectCategory;
  topic: string;
  level: AcademicLevel;
  includedSections: Record<GeneratorSectionKey, boolean>;
}

export type WorkflowStageId =
  | 'request_received'
  | 'youtube_transcript'
  | 'google_drive_pdf'
  | 'content_processing'
  | 'gemini_analysis'
  | 'material_generation'
  | 'final_output';

export type StageStatus = 'pending' | 'running' | 'completed' | 'skipped' | 'error';

export interface WorkflowStageState {
  id: WorkflowStageId;
  order: number;
  label: string;
  componentName: string;
  description: string;
  status: StageStatus;
  durationMs: number | null;
  detailMessage: string;
  endpointRef: string;
}

export interface WorkflowRun {
  jobId: string;
  topic: string;
  subject: SubjectCategory;
  mode: 'preview' | 'fastapi';
  startedAt: string;
  completedAt: string | null;
  status: 'idle' | 'running' | 'completed' | 'error';
  sourceSummary: string;
  materialId?: string;
  stages: WorkflowStageState[];
}

export interface BackendConnectionState {
  baseUrl: string;
  status: 'unconfigured' | 'checking' | 'connected' | 'unreachable';
  lastCheckedAt: string | null;
  errorMessage: string | null;
  googleDriveConnected: boolean;
}
