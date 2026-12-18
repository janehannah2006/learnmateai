import { jsPDF } from 'jspdf';
import type { StudyMaterial } from '../types/study';

export function exportStudyMaterialToPdf(material: StudyMaterial): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;
  let y = 56;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 54) {
      doc.addPage();
      y = 54;
    }
  };

  const addWrappedText = (
    text: string,
    fontSize: number,
    style: 'normal' | 'bold' | 'italic' = 'normal',
    color: [number, number, number] = [30, 35, 58],
    lineHeight = 1.45,
    indent = 0
  ) => {
    doc.setFont('helvetica', style);
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, maxWidth - indent) as string[];
    const step = fontSize * lineHeight;
    for (const line of lines) {
      ensureSpace(step + 4);
      doc.text(line, margin + indent, y);
      y += step;
    }
  };

  const addSectionHeader = (title: string) => {
    ensureSpace(40);
    y += 12;
    doc.setDrawColor(218, 214, 248);
    doc.setLineWidth(1);
    doc.line(margin, y, pageWidth - margin, y);
    y += 20;
    addWrappedText(title, 13, 'bold', [73, 56, 201], 1.3);
    y += 4;
  };

  // Header Banner
  doc.setFillColor(244, 242, 255);
  doc.roundedRect(margin, 36, maxWidth, 82, 8, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(91, 75, 231);
  doc.text(`LEARNMATE AI  |  ${material.subject.toUpperCase()}  |  ${material.level.toUpperCase()}`, margin + 16, 56);

  doc.setFontSize(17);
  doc.setTextColor(26, 31, 54);
  const titleLines = doc.splitTextToSize(material.title, maxWidth - 32) as string[];
  doc.text(titleLines.slice(0, 2), margin + 16, 78);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(88, 97, 126);
  doc.text(
    `Topic: ${material.topic}  •  Generated: ${material.createdAt}  •  ${material.readTimeMinutes} min read`,
    margin + 16,
    106
  );

  y = 140;

  // 1. Detailed Structured Notes
  addSectionHeader('1. Detailed Structured Notes');
  for (const note of material.notes) {
    ensureSpace(48);
    addWrappedText(note.heading, 11, 'bold', [26, 31, 54], 1.35);
    y += 2;
    addWrappedText(note.summary, 10, 'normal', [62, 70, 96], 1.45);
    y += 4;
    for (const bp of note.bulletPoints) {
      addWrappedText(`•  ${bp}`, 9.5, 'normal', [45, 52, 78], 1.45, 10);
    }
    y += 3;
    addWrappedText(`Key Insight: ${note.keyInsight}`, 9.5, 'italic', [73, 56, 201], 1.4, 10);
    y += 8;
  }

  // 2. Diagram Architecture Summary
  if (material.diagrams.length > 0) {
    addSectionHeader('2. Diagrams & Flowcharts Overview');
    for (const diag of material.diagrams) {
      addWrappedText(`${diag.figureNumber}: ${diag.title}`, 11, 'bold', [26, 31, 54]);
      addWrappedText(diag.caption, 9.5, 'italic', [82, 91, 118]);
      y += 4;
      for (const node of diag.nodes) {
        addWrappedText(
          `[${node.label} — ${node.sublabel}] ${node.description}`,
          9.5,
          'normal',
          [45, 52, 78],
          1.4,
          8
        );
      }
      y += 6;
    }
  }

  // 3. Step-by-Step Explanations
  if (material.stepByStep.length > 0) {
    addSectionHeader('3. Step-by-Step Explanations');
    for (const step of material.stepByStep) {
      ensureSpace(56);
      addWrappedText(`Step ${step.stepNumber}: ${step.title}`, 10.5, 'bold', [26, 31, 54]);
      addWrappedText(`Input: ${step.inputState}`, 9.5, 'normal', [72, 82, 110], 1.4, 10);
      addWrappedText(`Mechanism: ${step.mechanism}`, 9.5, 'normal', [40, 46, 68], 1.4, 10);
      addWrappedText(`Output: ${step.outputState}`, 9.5, 'normal', [15, 118, 110], 1.4, 10);
      if (step.formula) {
        addWrappedText(`Formula: ${step.formula}`, 9.5, 'bold', [73, 56, 201], 1.4, 10);
      }
      y += 6;
    }
  }

  // 4. Important Definitions
  if (material.definitions.length > 0) {
    addSectionHeader('4. Important Definitions');
    for (const def of material.definitions) {
      ensureSpace(38);
      addWrappedText(`${def.term} (${def.importance})`, 10.5, 'bold', [26, 31, 54]);
      addWrappedText(def.definition, 9.5, 'normal', [50, 58, 84], 1.4, 10);
      addWrappedText(`Example: ${def.contextExample}`, 9, 'italic', [90, 100, 128], 1.35, 10);
      y += 5;
    }
  }

  // 5. Practice MCQs
  if (material.mcqs.length > 0) {
    addSectionHeader('5. Multiple-Choice Questions & Explanations');
    const letters = ['A', 'B', 'C', 'D'];
    material.mcqs.forEach((mcq, idx) => {
      ensureSpace(70);
      addWrappedText(`Q${idx + 1}. ${mcq.question}`, 10, 'bold', [26, 31, 54]);
      mcq.options.forEach((opt, optIdx) => {
        const marker = optIdx === mcq.correctIndex ? ' (Correct)' : '';
        addWrappedText(
          `${letters[optIdx]}. ${opt}${marker}`,
          9.5,
          optIdx === mcq.correctIndex ? 'bold' : 'normal',
          optIdx === mcq.correctIndex ? [15, 118, 110] : [55, 63, 88],
          1.35,
          12
        );
      });
      addWrappedText(`Explanation: ${mcq.explanation}`, 9, 'italic', [73, 56, 201], 1.4, 12);
      y += 8;
    });
  }

  // 6. Chapter Summary
  addSectionHeader('6. Chapter Summary & Revision Checklist');
  addWrappedText(material.summary.overview, 10, 'normal', [45, 52, 78], 1.45);
  y += 4;
  for (const takeaway of material.summary.coreTakeaways) {
    addWrappedText(`•  ${takeaway}`, 9.5, 'normal', [45, 52, 78], 1.4, 10);
  }
  y += 6;

  // 7. Important Exam Questions
  if (material.examQuestions.length > 0) {
    addSectionHeader('7. Important Exam Questions');
    material.examQuestions.forEach((eq, idx) => {
      ensureSpace(56);
      addWrappedText(
        `Exam Q${idx + 1} [${eq.questionType} · ${eq.marks} pts]: ${eq.question}`,
        10,
        'bold',
        [26, 31, 54]
      );
      addWrappedText(`Model Answer: ${eq.modelAnswer}`, 9.5, 'normal', [52, 60, 86], 1.4, 10);
      y += 6;
    });
  }

  // Footer page numbers
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(130, 140, 168);
    doc.text('LearnMate AI — Study Guide Export', margin, pageHeight - 24);
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin - 52, pageHeight - 24);
  }

  const slug = material.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  doc.save(`${slug || 'learnmate-study-guide'}.pdf`);
}
