import {
  Check,
  Download,
  FileDown,
  Layers,
  Youtube,
  FileText,
} from 'lucide-react';
import { useState } from 'react';
import { InteractiveDiagram } from '../components/study/InteractiveDiagram';
import { McqPracticeList } from '../components/study/McqPracticeList';
import type { StudyMaterial } from '../types/study';
import { exportStudyMaterialToPdf } from '../utils/pdfExport';

interface ViewerPageProps {
  materials: StudyMaterial[];
  activeMaterial: StudyMaterial;
  onSelectMaterial: (id: string) => void;
  onOpenGenerator: (id: string) => void;
}

const TOC_ITEMS = [
  { id: 'doc-notes', label: '1. Structured Notes' },
  { id: 'doc-diagrams', label: '2. Diagrams & Flowcharts' },
  { id: 'doc-steps', label: '3. Step-by-Step Guide' },
  { id: 'doc-definitions', label: '4. Key Definitions' },
  { id: 'doc-mcqs', label: '5. Practice MCQs' },
  { id: 'doc-summary', label: '6. Chapter Summary' },
  { id: 'doc-exam', label: '7. Important Exam Questions' },
];

function downloadMarkdown(material: StudyMaterial) {
  const lines: string[] = [
    `# ${material.title}`,
    ``,
    `**Subject:** ${material.subject} | **Level:** ${material.level} | **Date:** ${material.createdAt}`,
    ``,
    `## 1. Detailed Structured Notes`,
    ...material.notes.flatMap((n) => [
      `### ${n.heading}`,
      n.summary,
      ...n.bulletPoints.map((b) => `- ${b}`),
      `> **Key Insight:** ${n.keyInsight}`,
      ``,
    ]),
    `## 2. Step-by-Step Explanations`,
    ...material.stepByStep.map(
      (s) =>
        `${s.stepNumber}. **${s.title}** — ${s.mechanism} (Input: ${s.inputState} -> Output: ${s.outputState})`
    ),
    ``,
    `## 3. Important Definitions`,
    ...material.definitions.map(
      (d) => `- **${d.term}**: ${d.definition} *Example: ${d.contextExample}*`
    ),
    ``,
    `## 4. Chapter Summary`,
    material.summary.overview,
    ...material.summary.coreTakeaways.map((t) => `- ${t}`),
    ``,
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${material.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
  link.click();
  URL.revokeObjectURL(url);
}

export function ViewerPage({
  materials,
  activeMaterial,
  onSelectMaterial,
  onOpenGenerator,
}: ViewerPageProps) {
  const [pdfExported, setPdfExported] = useState(false);

  const handleDownloadPdf = () => {
    exportStudyMaterialToPdf(activeMaterial);
    setPdfExported(true);
    window.setTimeout(() => setPdfExported(false), 2600);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Document Utility Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E4E7F2]">
        <div className="flex items-center gap-3 min-w-0">
          <select
            value={activeMaterial.id}
            onChange={(e) => onSelectMaterial(e.target.value)}
            aria-label="Choose study guide to view"
            className="max-w-[300px] px-3.5 py-2 rounded-lg border border-[#DCE0EE] bg-white text-[13px] font-medium text-[#2E3650] focus:outline-none focus:border-[#5B4BE7]"
          >
            {materials.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => onOpenGenerator(activeMaterial.id)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DCE0EE] bg-white text-[13px] font-medium text-[#3F4863] hover:bg-[#F5F7FC] transition-colors whitespace-nowrap"
          >
            <Layers className="h-3.5 w-3.5 text-[#5B4BE7]" />
            <span>Edit in Generator</span>
          </button>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => downloadMarkdown(activeMaterial)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DCE0EE] bg-white text-[13px] font-medium text-[#3F4863] hover:bg-[#F5F7FC] transition-colors whitespace-nowrap"
          >
            <FileDown className="h-4 w-4" />
            <span>Export Markdown</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#5B4BE7] text-white text-[13px] font-medium hover:bg-[#4938C9] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B4BE7] focus-visible:ring-offset-2"
          >
            {pdfExported ? (
              <>
                <Check className="h-4 w-4" />
                <span>PDF Downloaded</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                <span>Download PDF</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Document + Sticky Outline Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Main Editorial Paper Sheet */}
        <article className="xl:col-span-9 rounded-2xl border border-[#E2E6F2] bg-white px-6 sm:px-12 py-8 sm:py-12 space-y-12">
          {/* Document Cover Header */}
          <header className="pb-8 border-b border-[#EAEDF6]">
            <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#66708A]">
              <span className="font-semibold text-[#4938C9]">
                {activeMaterial.subject}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeMaterial.level}</span>
              <span aria-hidden="true">·</span>
              <span>{activeMaterial.createdAt}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{activeMaterial.readTimeMinutes} min read</span>
            </div>

            <h1 className="mt-3 font-display text-[28px] sm:text-[34px] font-bold tracking-tight text-[#1A1F36] leading-[1.18] text-balance">
              {activeMaterial.title}
            </h1>

            <p className="mt-3 text-[16px] leading-relaxed text-[#525C76] max-w-2xl">
              {activeMaterial.topic}
            </p>

            {/* Attached Sources Reference Line */}
            {(activeMaterial.sources.youtubeUrl ||
              activeMaterial.sources.pdfNames.length > 0) && (
              <div className="mt-5 pt-4 border-t border-[#F1F3F9] flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[#646F8A]">
                {activeMaterial.sources.youtubeUrl && (
                  <span className="inline-flex items-center gap-1.5">
                    <Youtube className="h-4 w-4 text-[#5B4BE7]" />
                    <span>
                      {activeMaterial.sources.youtubeTitle ||
                        activeMaterial.sources.youtubeUrl}
                    </span>
                  </span>
                )}
                {activeMaterial.sources.pdfNames.map((name) => (
                  <span key={name} className="inline-flex items-center gap-1.5">
                    <FileText className="h-4 w-4 text-[#2563EB]" />
                    <span>{name}</span>
                  </span>
                ))}
              </div>
            )}
          </header>

          {/* 1. Structured Notes */}
          <section id="doc-notes" className="scroll-mt-24 space-y-7">
            <h2 className="font-display text-[21px] font-bold text-[#1A1F36]">
              1. Detailed Structured Notes
            </h2>

            <div className="space-y-8">
              {activeMaterial.notes.map((note) => (
                <div key={note.id} className="space-y-3">
                  <h3 className="font-display text-[17px] font-semibold text-[#1A1F36]">
                    {note.heading}
                  </h3>
                  <p className="text-[15.5px] leading-[1.7] text-[#353E59] max-w-[68ch]">
                    {note.summary}
                  </p>
                  <ul className="space-y-2 pl-5 list-disc marker:text-[#6D5CE7] text-[15px] leading-[1.65] text-[#353E59] max-w-[68ch]">
                    {note.bulletPoints.map((pt, idx) => (
                      <li key={idx}>{pt}</li>
                    ))}
                  </ul>
                  <div className="rounded-lg bg-[#F6F4FF] border border-[#E5DFFE] px-4 py-3 text-[14px] leading-relaxed text-[#382A99] max-w-[68ch]">
                    <span className="font-semibold">Key Takeaway: </span>
                    {note.keyInsight}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 2. Diagram Preview */}
          <section id="doc-diagrams" className="scroll-mt-24 pt-8 border-t border-[#EEF0F7] space-y-5">
            <h2 className="font-display text-[21px] font-bold text-[#1A1F36]">
              2. Diagrams & Flowcharts
            </h2>
            {activeMaterial.diagrams.map((diagram) => (
              <InteractiveDiagram key={diagram.id} diagram={diagram} compact />
            ))}
          </section>

          {/* 3. Step-by-Step Explanations */}
          <section id="doc-steps" className="scroll-mt-24 pt-8 border-t border-[#EEF0F7] space-y-5">
            <h2 className="font-display text-[21px] font-bold text-[#1A1F36]">
              3. Step-by-Step Explanations
            </h2>
            <ol className="space-y-5">
              {activeMaterial.stepByStep.map((step) => (
                <li
                  key={step.stepNumber}
                  className="pb-5 border-b border-[#F0F2F8] last:border-b-0 last:pb-0 space-y-2"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-[16px] font-semibold text-[#1A1F36]">
                      Step {step.stepNumber}: {step.title}
                    </h3>
                    {step.formula && (
                      <code className="font-mono text-[13px] px-2.5 py-0.5 rounded bg-[#F0F6FF] text-[#1D4ED8]">
                        {step.formula}
                      </code>
                    )}
                  </div>
                  <p className="text-[15px] leading-relaxed text-[#3B445F] max-w-[68ch]">
                    {step.mechanism}
                  </p>
                  <p className="text-[13.5px] text-[#646F8A]">
                    <span className="font-medium text-[#2E3650]">Input:</span> {step.inputState}{' '}
                    <span className="mx-1.5 text-[#A5AEC4]" aria-hidden="true">
                      →
                    </span>
                    <span className="font-medium text-[#0F766E]">Output:</span> {step.outputState}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          {/* 4. Important Definitions */}
          <section id="doc-definitions" className="scroll-mt-24 pt-8 border-t border-[#EEF0F7] space-y-5">
            <h2 className="font-display text-[21px] font-bold text-[#1A1F36]">
              4. Important Definitions
            </h2>
            <dl className="divide-y divide-[#EEF0F7] border-y border-[#EEF0F7]">
              {activeMaterial.definitions.map((def) => (
                <div
                  key={def.id}
                  className="py-4 grid grid-cols-1 md:grid-cols-12 gap-3"
                >
                  <dt className="md:col-span-4 font-display font-semibold text-[15px] text-[#1A1F36]">
                    {def.term}
                  </dt>
                  <dd className="md:col-span-8 text-[14.5px] leading-relaxed text-[#3C4560] space-y-1">
                    <p>{def.definition}</p>
                    <p className="text-[13px] text-[#6E7894]">
                      Example: {def.contextExample}
                    </p>
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* 5. MCQ Section */}
          <section id="doc-mcqs" className="scroll-mt-24 pt-8 border-t border-[#EEF0F7] space-y-5">
            <h2 className="font-display text-[21px] font-bold text-[#1A1F36]">
              5. Multiple-Choice Practice Questions
            </h2>
            <McqPracticeList key={activeMaterial.id} mcqs={activeMaterial.mcqs} />
          </section>

          {/* 6. Summary Section */}
          <section id="doc-summary" className="scroll-mt-24 pt-8 border-t border-[#EEF0F7] space-y-4">
            <h2 className="font-display text-[21px] font-bold text-[#1A1F36]">
              6. Chapter Summary
            </h2>
            <div className="rounded-xl bg-[#F4F7FF] border border-[#DCE7FE] p-6 space-y-4">
              <p className="text-[15.5px] leading-relaxed text-[#253152]">
                {activeMaterial.summary.overview}
              </p>
              <ul className="space-y-2 text-[14.5px] text-[#314169] list-disc pl-5 marker:text-[#2563EB]">
                {activeMaterial.summary.coreTakeaways.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* 7. Important Exam Questions */}
          <section id="doc-exam" className="scroll-mt-24 pt-8 border-t border-[#EEF0F7] space-y-5">
            <h2 className="font-display text-[21px] font-bold text-[#1A1F36]">
              7. Important Exam Questions
            </h2>
            <div className="space-y-5">
              {activeMaterial.examQuestions.map((eq, idx) => (
                <div
                  key={eq.id}
                  className="pb-5 border-b border-[#EEF0F7] last:border-b-0 space-y-2"
                >
                  <p className="text-[12px] font-mono text-[#6B7590] tabular-nums">
                    Question {idx + 1} · {eq.questionType} · {eq.marks} marks
                  </p>
                  <h3 className="font-display text-[15.5px] font-semibold text-[#1A1F36]">
                    {eq.question}
                  </h3>
                  <p className="text-[14px] leading-relaxed text-[#4B5570]">
                    <span className="font-semibold text-[#1A1F36]">Model Answer: </span>
                    {eq.modelAnswer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </article>

        {/* Sticky Document Outline Rail */}
        <aside className="hidden xl:block xl:col-span-3 sticky top-24 space-y-5">
          <div className="rounded-xl border border-[#E4E7F2] bg-white p-5">
            <p className="font-display text-[13px] font-bold text-[#1A1F36] mb-3">
              On This Document
            </p>
            <nav className="space-y-1.5" aria-label="Document outline">
              {TOC_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="block py-1 text-[13px] text-[#5D6782] hover:text-[#4938C9] transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="rounded-xl border border-[#E4E7F2] bg-[#FAF9FF] p-5 space-y-2.5">
            <p className="font-display text-[13px] font-semibold text-[#1A1F36]">
              Print & Offline Study
            </p>
            <p className="text-[12.5px] leading-relaxed text-[#626C86]">
              Exports a formatted multi-page PDF with structured notes, definitions, answer key,
              and exam rubrics.
            </p>
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="w-full mt-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#5B4BE7] text-white text-[13px] font-medium hover:bg-[#4938C9] transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download PDF</span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
