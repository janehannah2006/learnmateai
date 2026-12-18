import {
  ArrowRight,
  BookOpen,
  FileText,
  Layers,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { SUBJECT_CATEGORIES } from '../data/sampleMaterials';
import type { StudyMaterial, SubjectCategory } from '../types/study';

interface DashboardPageProps {
  materials: StudyMaterial[];
  onCreateNew: () => void;
  onOpenViewer: (materialId: string) => void;
  onOpenGenerator: (materialId: string) => void;
  onDeleteMaterial: (materialId: string) => void;
}

export function DashboardPage({
  materials,
  onCreateNew,
  onOpenViewer,
  onOpenGenerator,
  onDeleteMaterial,
}: DashboardPageProps) {
  const [selectedSubject, setSelectedSubject] = useState<'All' | SubjectCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [heroImageError, setHeroImageError] = useState(false);

  const totalMcqs = useMemo(
    () => materials.reduce((sum, m) => sum + m.mcqs.length, 0),
    [materials]
  );
  const totalDiagrams = useMemo(
    () => materials.reduce((sum, m) => sum + m.diagrams.length, 0),
    [materials]
  );
  const activeSubjectCount = useMemo(
    () => new Set(materials.map((m) => m.subject)).size,
    [materials]
  );

  const subjectCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const subject of SUBJECT_CATEGORIES) {
      counts[subject] = materials.filter((m) => m.subject === subject).length;
    }
    return counts;
  }, [materials]);

  const filteredMaterials = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return materials.filter((item) => {
      const matchesSubject =
        selectedSubject === 'All' || item.subject === selectedSubject;
      const matchesQuery =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.topic.toLowerCase().includes(query) ||
        item.subject.toLowerCase().includes(query);
      return matchesSubject && matchesQuery;
    });
  }, [materials, selectedSubject, searchQuery]);

  const formatSources = (item: StudyMaterial) => {
    const parts: string[] = [];
    if (item.sources.youtubeUrl) parts.push('YouTube');
    if (item.sources.pdfNames.length > 0) {
      parts.push(
        item.sources.pdfNames.length === 1
          ? '1 PDF'
          : `${item.sources.pdfNames.length} PDFs`
      );
    }
    if (item.sources.googleDriveFile) parts.push('Google Drive');
    return parts.length > 0 ? parts.join(' + ') : 'Topic Outline';
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10">
      {/* Welcome Section (2-Column Balanced Split) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-2xl bg-gradient-to-br from-[#F5F2FF] via-[#F7F9FF] to-[#EEF5FF] border border-[#E2E4F4] p-7 sm:p-9 flex flex-col justify-between">
          <div>
            <p className="text-[13px] font-medium text-[#5B4BE7]">
              Intelligent Study Material Generator
            </p>
            <h1 className="mt-2 font-display text-[28px] sm:text-[34px] font-bold tracking-tight text-[#1A1F36] leading-[1.18] text-balance">
              Turn lectures and PDFs into exam-ready study guides
            </h1>
            <p className="mt-3.5 text-[15px] leading-relaxed text-[#525D78] max-w-xl">
              Synthesize YouTube lectures, uploaded PDFs, and Google Drive notes into
              structured outlines, interactive diagrams, 4-option MCQs, and downloadable
              revision documents.
            </p>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#5B4BE7] text-white text-[14px] font-medium hover:bg-[#4938C9] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B4BE7] focus-visible:ring-offset-2"
            >
              <Plus className="h-4 w-4" />
              <span>Create New Study Material</span>
            </button>

            {materials[0] && (
              <button
                type="button"
                onClick={() => onOpenViewer(materials[0].id)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-[#DCE0F0] text-[#2E3650] text-[14px] font-medium hover:bg-[#F8F9FD] transition-colors whitespace-nowrap"
              >
                <span>Resume Latest Guide</span>
                <ArrowRight className="h-4 w-4 text-[#5B4BE7]" />
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#E2E4F4] overflow-hidden bg-[#EEF2FA] min-h-[220px] relative">
          {!heroImageError ? (
            <img
              src="/src/assets/images/banner_study_editorial_1797617393224.jpg"
              alt="Organized study desk with architectural diagrams and tablet"
              referrerPolicy="no-referrer"
              onError={() => setHeroImageError(true)}
              className="w-full h-full object-cover lg:h-full"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-[#EFEAFF] to-[#E6F0FF] text-center">
              <BookOpen className="h-10 w-10 text-[#5B4BE7] mb-2" />
              <p className="font-display font-semibold text-[#1A1F36]">
                LearnMate AI Workspace
              </p>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1A1F36]/75 via-[#1A1F36]/30 to-transparent px-5 py-4">
            <p className="text-[13px] font-medium text-white">
              Preview Library Loaded · {materials.length} Study Guides Ready
            </p>
          </div>
        </div>
      </section>

      {/* Clean Full-Width Metric Strip (No nested cards) */}
      <section className="grid grid-cols-2 md:grid-cols-4 border-y border-[#E4E7F2] py-5 gap-y-5">
        <div className="pr-6 md:border-r md:border-[#E8EBF5]">
          <p className="text-[13px] text-[#6B7590]">Study Materials</p>
          <p className="mt-1 font-display text-[26px] font-bold text-[#1A1F36] tabular-nums">
            {materials.length}
          </p>
        </div>
        <div className="md:px-6 md:border-r md:border-[#E8EBF5]">
          <p className="text-[13px] text-[#6B7590]">Active Subjects</p>
          <p className="mt-1 font-display text-[26px] font-bold text-[#1A1F36] tabular-nums">
            {activeSubjectCount}
          </p>
        </div>
        <div className="pr-6 md:px-6 md:border-r md:border-[#E8EBF5]">
          <p className="text-[13px] text-[#6B7590]">Practice MCQs</p>
          <p className="mt-1 font-display text-[26px] font-bold text-[#1A1F36] tabular-nums">
            {totalMcqs}
          </p>
        </div>
        <div className="md:pl-6">
          <p className="text-[13px] text-[#6B7590]">Interactive Diagrams</p>
          <p className="mt-1 font-display text-[26px] font-bold text-[#1A1F36] tabular-nums">
            {totalDiagrams}
          </p>
        </div>
      </section>

      {/* Subject Categories */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-[19px] font-bold text-[#1A1F36]">
              Subject Categories
            </h2>
            <p className="mt-0.5 text-[14px] text-[#66708A]">
              Filter your study library by academic discipline.
            </p>
          </div>
          {selectedSubject !== 'All' && (
            <button
              type="button"
              onClick={() => setSelectedSubject('All')}
              className="text-[13px] font-medium text-[#5B4BE7] hover:text-[#4938C9] transition-colors"
            >
              Show all subjects
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2.5">
          <button
            type="button"
            onClick={() => setSelectedSubject('All')}
            className={`text-left px-4 py-3 rounded-xl border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B4BE7] ${
              selectedSubject === 'All'
                ? 'bg-[#F3F0FF] border-[#B9ACF7] text-[#3E2DB8]'
                : 'bg-white border-[#E4E7F2] text-[#3F4863] hover:bg-[#FAFBFD]'
            }`}
          >
            <p className="text-[13px] font-semibold truncate">All Subjects</p>
            <p className="mt-1 text-[12px] font-mono tabular-nums text-[#727C96]">
              {materials.length} guides
            </p>
          </button>

          {SUBJECT_CATEGORIES.map((subject) => {
            const count = subjectCounts[subject] ?? 0;
            const active = selectedSubject === subject;
            return (
              <button
                key={subject}
                type="button"
                onClick={() => setSelectedSubject(subject)}
                className={`text-left px-4 py-3 rounded-xl border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B4BE7] ${
                  active
                    ? 'bg-[#EFF6FF] border-[#9EC5FE] text-[#1D4ED8]'
                    : 'bg-white border-[#E4E7F2] text-[#3F4863] hover:bg-[#FAFBFD]'
                }`}
              >
                <p className="text-[13px] font-semibold truncate">{subject}</p>
                <p className="mt-1 text-[12px] font-mono tabular-nums text-[#727C96]">
                  {count} {count === 1 ? 'guide' : 'guides'}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Study Materials */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-[19px] font-bold text-[#1A1F36]">
              Recent Study Materials
            </h2>
            <p className="mt-0.5 text-[14px] text-[#66708A]">
              Open any guide in the structured generator or printable document viewer.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="h-4 w-4 text-[#8791AA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, topic, or subject..."
              aria-label="Search study materials"
              className="w-full pl-9 pr-3.5 py-2 rounded-lg border border-[#DCE0EE] bg-white text-[14px] text-[#1A1F36] placeholder:text-[#8E97B0] focus:outline-none focus:border-[#5B4BE7] focus:ring-2 focus:ring-[#5B4BE7]/15 transition-colors"
            />
          </div>
        </div>

        {filteredMaterials.length === 0 ? (
          <div className="rounded-xl border border-[#E4E7F2] bg-white px-6 py-12 text-center">
            <p className="font-display text-[16px] font-semibold text-[#1A1F36]">
              No study materials match your current filter
            </p>
            <p className="mt-1.5 text-[14px] text-[#66708A] max-w-md mx-auto">
              Clear your search or generate a new study guide for {selectedSubject === 'All' ? 'any subject' : selectedSubject}.
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedSubject('All');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-lg border border-[#DCE0EE] bg-white text-[13px] font-medium text-[#3F4863] hover:bg-[#F7F8FC] transition-colors"
              >
                Reset Filters
              </button>
              <button
                type="button"
                onClick={onCreateNew}
                className="px-4 py-2 rounded-lg bg-[#5B4BE7] text-white text-[13px] font-medium hover:bg-[#4938C9] transition-colors"
              >
                Create Study Material
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredMaterials.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-[#E4E7F2] bg-white p-6 flex flex-col justify-between hover:border-[#C5C0F5] transition-colors duration-150"
              >
                <div>
                  {/* Quiet unboxed metadata line */}
                  <div className="flex items-center justify-between gap-3 text-[12px] text-[#6B7590]">
                    <div className="flex items-center gap-2 min-w-0 truncate">
                      <span className="font-medium text-[#4938C9]">{item.subject}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.level}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.createdAt}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteMaterial(item.id)}
                      aria-label={`Remove ${item.title}`}
                      className="p-1.5 rounded-md text-[#8A94AE] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <h3 className="mt-2 font-display text-[17px] font-bold text-[#1A1F36] leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[14px] text-[#5C6682] line-clamp-2 leading-relaxed">
                    {item.summary.overview}
                  </p>

                  {/* Clean unboxed stats line */}
                  <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-[#6B7590] tabular-nums">
                    <span>Source: {formatSources(item)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.notes.length} note sections</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.mcqs.length} MCQs</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.readTimeMinutes} min read</span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#EEF0F7] flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenViewer(item.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F3F0FF] text-[#4938C9] text-[13px] font-medium hover:bg-[#E8E2FF] transition-colors whitespace-nowrap"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Open Viewer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenGenerator(item.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E0E4F0] bg-white text-[#3F4863] text-[13px] font-medium hover:bg-[#F7F8FC] transition-colors whitespace-nowrap"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>Edit Sections</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
