import {
  BookOpen,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  FileText,
  GitBranch,
  HelpCircle,
  ListChecks,
  ListOrdered,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { InteractiveDiagram } from '../components/study/InteractiveDiagram';
import { McqPracticeList } from '../components/study/McqPracticeList';
import type {
  GeneratorSectionKey,
  NoteBlock,
  StudyMaterial,
} from '../types/study';

interface GeneratorPageProps {
  materials: StudyMaterial[];
  activeMaterial: StudyMaterial;
  onSelectMaterial: (id: string) => void;
  onUpdateMaterial: (updated: StudyMaterial) => void;
  onOpenViewer: (id: string) => void;
}

const SECTION_TABS: {
  key: GeneratorSectionKey;
  label: string;
  icon: typeof BookOpen;
}[] = [
  { key: 'notes', label: 'Structured Notes', icon: BookOpen },
  { key: 'diagrams', label: 'Diagrams & Flowcharts', icon: GitBranch },
  { key: 'steps', label: 'Step-by-Step', icon: ListOrdered },
  { key: 'definitions', label: 'Definitions', icon: CheckSquare },
  { key: 'mcqs', label: 'MCQs', icon: ListChecks },
  { key: 'summary', label: 'Chapter Summary', icon: FileText },
  { key: 'exam', label: 'Exam Questions', icon: HelpCircle },
];

export function GeneratorPage({
  materials,
  activeMaterial,
  onSelectMaterial,
  onUpdateMaterial,
  onOpenViewer,
}: GeneratorPageProps) {
  const [activeTab, setActiveTab] = useState<GeneratorSectionKey>('notes');
  const [defSearch, setDefSearch] = useState('');
  const [expandedExamIds, setExpandedExamIds] = useState<Record<string, boolean>>({});
  const [checkedChecklist, setCheckedChecklist] = useState<Record<string, boolean>>({});

  // Custom note addition form state
  const [addingNote, setAddingNote] = useState(false);
  const [newHeading, setNewHeading] = useState('');
  const [newSummary, setNewSummary] = useState('');
  const [newBullets, setNewBullets] = useState('');
  const [newInsight, setNewInsight] = useState('');

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHeading.trim() || !newSummary.trim()) return;
    const note: NoteBlock = {
      id: `note-custom-${Date.now()}`,
      heading: newHeading.trim(),
      summary: newSummary.trim(),
      bulletPoints: newBullets
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      keyInsight:
        newInsight.trim() ||
        'Review this concept alongside the chapter diagram and practice questions.',
    };
    onUpdateMaterial({
      ...activeMaterial,
      notes: [...activeMaterial.notes, note],
    });
    setNewHeading('');
    setNewSummary('');
    setNewBullets('');
    setNewInsight('');
    setAddingNote(false);
  };

  const toggleExamAnswer = (id: string) => {
    setExpandedExamIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredDefinitions = activeMaterial.definitions.filter((item) => {
    const q = defSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      item.term.toLowerCase().includes(q) ||
      item.definition.toLowerCase().includes(q)
    );
  });

  const getTabCount = (key: GeneratorSectionKey): number | null => {
    switch (key) {
      case 'notes':
        return activeMaterial.notes.length;
      case 'diagrams':
        return activeMaterial.diagrams.length;
      case 'steps':
        return activeMaterial.stepByStep.length;
      case 'definitions':
        return activeMaterial.definitions.length;
      case 'mcqs':
        return activeMaterial.mcqs.length;
      case 'exam':
        return activeMaterial.examQuestions.length;
      default:
        return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-7">
      {/* Header Row with Study Material Selector */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#6B7590]">
            <span className="font-medium text-[#4938C9]">{activeMaterial.subject}</span>
            <span aria-hidden="true">·</span>
            <span>{activeMaterial.level}</span>
            <span aria-hidden="true">·</span>
            <span>
              {activeMaterial.isPreviewSample
                ? 'Preview Sample Data'
                : 'Generated via FastAPI'}
            </span>
          </div>
          <h1 className="mt-1 font-display text-[25px] sm:text-[28px] font-bold tracking-tight text-[#1A1F36] text-balance">
            {activeMaterial.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <select
            value={activeMaterial.id}
            onChange={(e) => onSelectMaterial(e.target.value)}
            aria-label="Select study material"
            className="max-w-[260px] px-3.5 py-2 rounded-lg border border-[#DCE0EE] bg-white text-[13px] font-medium text-[#2E3650] focus:outline-none focus:border-[#5B4BE7]"
          >
            {materials.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => onOpenViewer(activeMaterial.id)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#5B4BE7] text-white text-[13px] font-medium hover:bg-[#4938C9] transition-colors whitespace-nowrap"
          >
            <FileText className="h-4 w-4" />
            <span>Open Document Viewer</span>
          </button>
        </div>
      </div>

      {/* 7-Section Interactive Segmented Navigation */}
      <div
        role="tablist"
        aria-label="Study material generator sections"
        className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[#E4E7F2]"
      >
        {SECTION_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          const count = getTabCount(tab.key);

          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-t-lg text-[13px] font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B4BE7] ${
                active
                  ? 'border-[#5B4BE7] bg-[#F5F2FF] text-[#4938C9]'
                  : 'border-transparent text-[#5A6480] hover:text-[#1A1F36] hover:bg-[#F5F7FC]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{tab.label}</span>
              {count !== null && (
                <span className="font-mono text-[11px] tabular-nums opacity-75">
                  ({count})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* SECTION 1: Detailed Structured Notes */}
      {activeTab === 'notes' && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-[19px] font-bold text-[#1A1F36]">
                Detailed Structured Notes
              </h2>
              <p className="text-[14px] text-[#66708A]">
                Organized conceptual headings, concise explanations, and high-yield exam insights.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAddingNote((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DCE0EE] bg-white text-[13px] font-medium text-[#37415C] hover:bg-[#F5F7FC] transition-colors whitespace-nowrap"
            >
              <Plus className="h-4 w-4 text-[#5B4BE7]" />
              <span>{addingNote ? 'Cancel Note' : 'Add Custom Section'}</span>
            </button>
          </div>

          {addingNote && (
            <form
              onSubmit={handleAddNote}
              className="rounded-xl border border-[#CFC7FA] bg-[#FAF9FF] p-6 space-y-4"
            >
              <h3 className="font-display text-[15px] font-semibold text-[#1A1F36]">
                Add Note Section
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-medium text-[#4B5570] mb-1">
                    Section Heading
                  </label>
                  <input
                    type="text"
                    required
                    value={newHeading}
                    onChange={(e) => setNewHeading(e.target.value)}
                    placeholder="e.g., 4. Regularization & Optimization Notes"
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE0EE] bg-white text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#4B5570] mb-1">
                    Key Insight
                  </label>
                  <input
                    type="text"
                    value={newInsight}
                    onChange={(e) => setNewInsight(e.target.value)}
                    placeholder="One-sentence takeaway to remember"
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE0EE] bg-white text-[14px]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#4B5570] mb-1">
                  Summary Paragraph
                </label>
                <textarea
                  rows={2}
                  required
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  placeholder="Explain the core mechanism clearly..."
                  className="w-full px-3 py-2 rounded-lg border border-[#DCE0EE] bg-white text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#4B5570] mb-1">
                  Key Points (one per line)
                </label>
                <textarea
                  rows={3}
                  value={newBullets}
                  onChange={(e) => setNewBullets(e.target.value)}
                  placeholder="Point 1&#10;Point 2&#10;Point 3"
                  className="w-full px-3 py-2 rounded-lg border border-[#DCE0EE] bg-white text-[14px]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddingNote(false)}
                  className="px-4 py-2 rounded-lg border border-[#DCE0EE] bg-white text-[13px] font-medium text-[#4B5570]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#5B4BE7] text-white text-[13px] font-medium hover:bg-[#4938C9]"
                >
                  Save Note Section
                </button>
              </div>
            </form>
          )}

          <div className="space-y-5">
            {activeMaterial.notes.map((note) => (
              <article
                key={note.id}
                className="rounded-xl border border-[#E4E7F2] bg-white p-6 sm:p-7 space-y-4"
              >
                <h3 className="font-display text-[18px] font-bold text-[#1A1F36]">
                  {note.heading}
                </h3>
                <p className="text-[15px] leading-relaxed text-[#3F4863] max-w-3xl">
                  {note.summary}
                </p>

                {note.bulletPoints.length > 0 && (
                  <ul className="space-y-2.5 pt-1">
                    {note.bulletPoints.map((point, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 text-[14.5px] leading-relaxed text-[#333C56]"
                      >
                        <span
                          className="mt-2 h-1.5 w-1.5 rounded-full bg-[#6D5CE7] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="rounded-lg bg-[#F5F2FF] border border-[#E3DCFE] px-4 py-3 text-[13.5px] leading-relaxed text-[#362898]">
                  <span className="font-semibold">Key Insight: </span>
                  {note.keyInsight}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 2: Block Diagrams and Flowcharts */}
      {activeTab === 'diagrams' && (
        <section className="space-y-6">
          <div>
            <h2 className="font-display text-[19px] font-bold text-[#1A1F36]">
              Block Diagrams & Flowcharts
            </h2>
            <p className="text-[14px] text-[#66708A]">
              Interactive architecture and process diagrams. Click any node to trace edges and inspect its role.
            </p>
          </div>

          {activeMaterial.diagrams.map((diagram) => (
            <InteractiveDiagram key={diagram.id} diagram={diagram} />
          ))}
        </section>
      )}

      {/* SECTION 3: Step-by-Step Explanations */}
      {activeTab === 'steps' && (
        <section className="space-y-6">
          <div>
            <h2 className="font-display text-[19px] font-bold text-[#1A1F36]">
              Step-by-Step Explanations
            </h2>
            <p className="text-[14px] text-[#66708A]">
              Sequential input-to-output walkthroughs breaking complex derivations into clear transitions.
            </p>
          </div>

          <div className="space-y-4">
            {activeMaterial.stepByStep.map((step) => (
              <article
                key={step.stepNumber}
                className="rounded-xl border border-[#E4E7F2] bg-white p-6"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h3 className="font-display text-[17px] font-bold text-[#1A1F36]">
                    <span className="font-mono text-[#5B4BE7] mr-2 tabular-nums">
                      0{step.stepNumber}.
                    </span>
                    {step.title}
                  </h3>
                  {step.formula && (
                    <code className="px-3 py-1 rounded-md bg-[#F3F0FF] text-[#3E2DB8] font-mono text-[13px]">
                      {step.formula}
                    </code>
                  )}
                </div>

                <p className="mt-3 text-[15px] leading-relaxed text-[#3F4863] max-w-3xl">
                  {step.mechanism}
                </p>

                <div className="mt-4 pt-4 border-t border-[#EEF0F7] grid grid-cols-1 md:grid-cols-2 gap-4 text-[13.5px]">
                  <div>
                    <p className="text-[12px] font-medium text-[#707A96]">Input State</p>
                    <p className="mt-0.5 text-[#2E3650]">{step.inputState}</p>
                  </div>
                  <div>
                    <p className="text-[12px] font-medium text-[#0F766E]">Output State</p>
                    <p className="mt-0.5 text-[#134E4A] font-medium">{step.outputState}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 4: Important Definitions */}
      {activeTab === 'definitions' && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-[19px] font-bold text-[#1A1F36]">
                Important Definitions
              </h2>
              <p className="text-[14px] text-[#66708A]">
                High-precision academic glossary paired with contextual lecture examples.
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="h-4 w-4 text-[#8791AA] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={defSearch}
                onChange={(e) => setDefSearch(e.target.value)}
                placeholder="Filter terms..."
                aria-label="Filter definitions"
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#DCE0EE] bg-white text-[13px] focus:outline-none focus:border-[#5B4BE7]"
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#E4E7F2] bg-white divide-y divide-[#EEF0F7]">
            {filteredDefinitions.length === 0 ? (
              <div className="p-8 text-center text-[14px] text-[#66708A]">
                No definitions match "{defSearch}".
              </div>
            ) : (
              filteredDefinitions.map((item) => (
                <div key={item.id} className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-4">
                    <h3 className="font-display text-[16px] font-bold text-[#1A1F36]">
                      {item.term}
                    </h3>
                    <p className="mt-1 text-[12px] font-medium text-[#5B4BE7]">
                      Priority: {item.importance}
                    </p>
                  </div>
                  <div className="lg:col-span-8 space-y-2">
                    <p className="text-[14.5px] leading-relaxed text-[#2F3751]">
                      {item.definition}
                    </p>
                    <p className="text-[13.5px] text-[#636D88]">
                      <span className="font-medium text-[#46506C]">Example: </span>
                      {item.contextExample}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* SECTION 5: MCQs with Four Options and Explanations */}
      {activeTab === 'mcqs' && (
        <section className="space-y-5">
          <div>
            <h2 className="font-display text-[19px] font-bold text-[#1A1F36]">
              Multiple-Choice Questions
            </h2>
            <p className="text-[14px] text-[#66708A]">
              Test comprehension interactively across four options with immediate feedback and explanations.
            </p>
          </div>
          <McqPracticeList key={activeMaterial.id} mcqs={activeMaterial.mcqs} />
        </section>
      )}

      {/* SECTION 6: Chapter Summaries */}
      {activeTab === 'summary' && (
        <section className="space-y-6">
          <div>
            <h2 className="font-display text-[19px] font-bold text-[#1A1F36]">
              Chapter Summary & Revision Checklist
            </h2>
            <p className="text-[14px] text-[#66708A]">
              Concise executive synthesis and active-recall checklist before exams.
            </p>
          </div>

          <div className="rounded-xl border border-[#E4E7F2] bg-white p-6 sm:p-8 space-y-7">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-[#4938C9]">
                Executive Overview
              </h3>
              <p className="mt-2 text-[15.5px] leading-relaxed text-[#2E3650] max-w-3xl">
                {activeMaterial.summary.overview}
              </p>
            </div>

            <div className="pt-6 border-t border-[#EEF0F7]">
              <h3 className="font-display text-[15px] font-semibold text-[#1A1F36]">
                Core Takeaways
              </h3>
              <ul className="mt-3 space-y-2.5">
                {activeMaterial.summary.coreTakeaways.map((takeaway, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-[14.5px] leading-relaxed text-[#3B445F]"
                  >
                    <Sparkles className="h-4 w-4 text-[#5B4BE7] shrink-0 mt-1" />
                    <span>{takeaway}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-6 border-t border-[#EEF0F7]">
              <h3 className="font-display text-[15px] font-semibold text-[#1A1F36]">
                Active Revision Checklist
              </h3>
              <div className="mt-3 space-y-2.5">
                {activeMaterial.summary.revisionChecklist.map((item, idx) => {
                  const key = `${activeMaterial.id}-${idx}`;
                  const checked = Boolean(checkedChecklist[key]);
                  return (
                    <label
                      key={key}
                      className="flex items-start gap-3 cursor-pointer text-[14.5px] text-[#3B445F]"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setCheckedChecklist((prev) => ({
                            ...prev,
                            [key]: e.target.checked,
                          }))
                        }
                        className="mt-1 h-4 w-4 rounded border-[#C8D0E4] text-[#5B4BE7] focus:ring-[#5B4BE7]"
                      />
                      <span className={checked ? 'line-through text-[#8D96AF]' : ''}>
                        {item}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 7: Important Exam Questions */}
      {activeTab === 'exam' && (
        <section className="space-y-6">
          <div>
            <h2 className="font-display text-[19px] font-bold text-[#1A1F36]">
              Important Exam Questions
            </h2>
            <p className="text-[14px] text-[#66708A]">
              High-probability written exam prompts with expandable model answers and point rubrics.
            </p>
          </div>

          <div className="space-y-4">
            {activeMaterial.examQuestions.map((eq, idx) => {
              const expanded = Boolean(expandedExamIds[eq.id]);
              return (
                <article
                  key={eq.id}
                  className="rounded-xl border border-[#E4E7F2] bg-white p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#6B7590]">
                    <span className="font-mono tabular-nums">
                      Exam Question {idx + 1} · {eq.questionType}
                    </span>
                    <span className="font-mono tabular-nums font-medium text-[#4938C9]">
                      {eq.marks} marks
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-[16.5px] font-semibold text-[#1A1F36] leading-snug">
                    {eq.question}
                  </h3>

                  <button
                    type="button"
                    onClick={() => toggleExamAnswer(eq.id)}
                    className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5B4BE7] hover:text-[#4938C9] transition-colors"
                  >
                    {expanded ? (
                      <>
                        <ChevronUp className="h-4 w-4" />
                        <span>Hide Model Answer & Rubric</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-4 w-4" />
                        <span>Reveal Model Answer & Rubric</span>
                      </>
                    )}
                  </button>

                  {expanded && (
                    <div className="mt-4 pt-4 border-t border-[#EEF0F7] space-y-4">
                      <div>
                        <p className="text-[12px] font-semibold text-[#0F766E] mb-1">
                          Model Answer
                        </p>
                        <p className="text-[14.5px] leading-relaxed text-[#36405C]">
                          {eq.modelAnswer}
                        </p>
                      </div>
                      <div>
                        <p className="text-[12px] font-semibold text-[#4B5570] mb-1.5">
                          Marking Scheme Criteria
                        </p>
                        <ul className="space-y-1.5">
                          {eq.keyRubricPoints.map((pt, i) => (
                            <li
                              key={i}
                              className="text-[13.5px] text-[#4E5874] flex items-start gap-2"
                            >
                              <span className="text-[#5B4BE7]" aria-hidden="true">
                                —
                              </span>
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
