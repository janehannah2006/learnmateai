import { CheckCircle2, Eye, EyeOff, RotateCcw, XCircle } from 'lucide-react';
import { useState } from 'react';
import type { MCQItem } from '../../types/study';

interface McqPracticeListProps {
  mcqs: MCQItem[];
  defaultShowAllAnswers?: boolean;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function McqPracticeList({
  mcqs,
  defaultShowAllAnswers = false,
}: McqPracticeListProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [showAllAnswers, setShowAllAnswers] = useState(defaultShowAllAnswers);

  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = mcqs.reduce((acc, q) => {
    return acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);

  const handleSelect = (questionId: string, optionIdx: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setShowAllAnswers(false);
  };

  if (mcqs.length === 0) {
    return (
      <div className="rounded-xl border border-[#E4E7F2] bg-white p-8 text-center">
        <p className="text-[14px] text-[#66708A]">
          No multiple-choice questions are included in this study material yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E8EBF5]">
        <div className="flex items-center gap-3 text-[13px] text-[#5B6580]">
          <span className="font-medium text-[#1A1F36] tabular-nums">
            {mcqs.length} Questions
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            Answered: {answeredCount}/{mcqs.length}
          </span>
          {answeredCount > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#0F766E] tabular-nums">
                Score: {correctCount}/{answeredCount}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAllAnswers((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E0E4F0] bg-white text-[13px] font-medium text-[#3E4762] hover:bg-[#F5F7FC] transition-colors whitespace-nowrap"
          >
            {showAllAnswers ? (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                <span>Hide Answer Key</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                <span>Reveal All Answers</span>
              </>
            )}
          </button>

          {answeredCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E0E4F0] bg-white text-[13px] font-medium text-[#5B6580] hover:text-[#1A1F36] hover:bg-[#F5F7FC] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Quiz</span>
            </button>
          )}
        </div>
      </div>

      {/* Question List */}
      <div className="space-y-6">
        {mcqs.map((mcq, qIdx) => {
          const picked = selectedAnswers[mcq.id];
          const hasPicked = picked !== undefined;
          const isCorrect = picked === mcq.correctIndex;
          const revealExplanation = hasPicked || showAllAnswers;

          return (
            <article
              key={mcq.id}
              className="rounded-xl border border-[#E4E7F2] bg-white p-6"
            >
              <div className="flex items-center justify-between gap-4 text-[12px] text-[#707A96] mb-2">
                <span className="font-mono tabular-nums">Question {qIdx + 1}</span>
                <span>{mcq.difficulty}</span>
              </div>

              <h4 className="font-display text-[16px] font-semibold text-[#1A1F36] leading-snug">
                {mcq.question}
              </h4>

              <div className="mt-4 grid grid-cols-1 gap-2.5">
                {mcq.options.map((optionText, optIdx) => {
                  const isOptionPicked = picked === optIdx;
                  const isRightOption = optIdx === mcq.correctIndex;

                  let optionClasses =
                    'border-[#E4E7F2] bg-[#FAFBFD] text-[#2E3650] hover:border-[#B9B0F5] hover:bg-[#F6F4FF]';

                  if (revealExplanation) {
                    if (isRightOption) {
                      optionClasses =
                        'border-[#7AD5B8] bg-[#ECFDF5] text-[#0E5950] font-medium';
                    } else if (isOptionPicked && !isRightOption) {
                      optionClasses =
                        'border-[#F3B0B0] bg-[#FEF2F2] text-[#991B1B]';
                    } else {
                      optionClasses =
                        'border-[#ECEFF6] bg-white text-[#76809A]';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelect(mcq.id, optIdx)}
                      className={`w-full text-left flex items-start gap-3 px-4 py-3 rounded-lg border text-[14px] leading-relaxed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B4BE7] ${optionClasses}`}
                    >
                      <span className="font-mono text-[12px] font-semibold mt-0.5 shrink-0">
                        {OPTION_LETTERS[optIdx]}.
                      </span>
                      <span className="flex-1">{optionText}</span>
                      {revealExplanation && isRightOption && (
                        <CheckCircle2 className="h-4.5 w-4.5 text-[#0F766E] shrink-0 mt-0.5" />
                      )}
                      {revealExplanation && isOptionPicked && !isRightOption && (
                        <XCircle className="h-4.5 w-4.5 text-[#DC2626] shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>

              {revealExplanation && (
                <div className="mt-4 pt-4 border-t border-[#EEF0F7]">
                  <div className="flex items-center gap-2 text-[13px] font-semibold mb-1.5">
                    {hasPicked ? (
                      isCorrect ? (
                        <span className="inline-flex items-center gap-1.5 text-[#0F766E]">
                          <CheckCircle2 className="h-4 w-4" />
                          Correct answer ({OPTION_LETTERS[mcq.correctIndex]})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-[#B91C1C]">
                          <XCircle className="h-4 w-4" />
                          Incorrect — Correct answer is {OPTION_LETTERS[mcq.correctIndex]}
                        </span>
                      )
                    ) : (
                      <span className="text-[#4938C9]">
                        Answer Key: Option {OPTION_LETTERS[mcq.correctIndex]}
                      </span>
                    )}
                  </div>
                  <p className="text-[14px] leading-relaxed text-[#4C5672]">
                    {mcq.explanation}
                  </p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
