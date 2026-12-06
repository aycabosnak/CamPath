"use client";

/**
 * components/curriculum/ChoiceQuestion.tsx
 *
 * One multiple-choice question with clear right/wrong feedback.
 *
 * - Options are lettered and can be picked with A–D or 1–4; Enter
 *   checks the answer and then moves on.
 * - After checking, the correct option turns green and a wrong pick
 *   turns red, so the learner sees the answer, not just a verdict.
 * - A short pop (correct) or shake (wrong) marks the moment; both are
 *   switched off for people who prefer reduced motion.
 */
import { useEffect, useRef } from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/components/lib/cn";
import type { UnitQuestion } from "@/lib/mock-data/unitLessons";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

export function ChoiceQuestion({
  question,
  selected,
  checked,
  onSelect,
  onCheck,
  onNext,
  isLast,
}: {
  question: UnitQuestion;
  selected: string | null;
  checked: boolean;
  onSelect: (option: string) => void;
  onCheck: () => void;
  onNext: () => void;
  isLast: boolean;
}) {
  const isCorrect = checked && selected === question.correctAnswer;
  const feedbackRef = useRef<HTMLDivElement>(null);

  // Keyboard shortcuts, ignored while typing in a field.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "Enter") {
        if (!checked && selected) {
          e.preventDefault();
          onCheck();
        } else if (checked) {
          e.preventDefault();
          onNext();
        }
        return;
      }
      if (checked) return;
      const key = e.key.toUpperCase();
      let index = LETTERS.indexOf(key);
      if (index === -1 && /^[1-9]$/.test(key)) index = Number(key) - 1;
      if (index >= 0 && index < question.options.length) onSelect(question.options[index]);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [checked, selected, question, onCheck, onNext, onSelect]);

  // Move focus to the feedback so screen readers hear it right away.
  useEffect(() => {
    if (checked) feedbackRef.current?.focus();
  }, [checked]);

  return (
    <div className="lesson-question">
      <h2 className="lesson-prompt">{question.prompt}</h2>

      <div className="lesson-options" role="radiogroup" aria-label={question.prompt}>
        {question.options.map((option, i) => {
          const isSelected = selected === option;
          const showRight = checked && option === question.correctAnswer;
          const showWrong = checked && isSelected && option !== question.correctAnswer;
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={checked}
              onClick={() => onSelect(option)}
              className={cn(
                "lesson-option",
                isSelected && !checked && "lesson-option-selected",
                showRight && "lesson-option-right",
                showWrong && "lesson-option-wrong",
                checked && !showRight && !showWrong && "lesson-option-dim"
              )}
            >
              <span className="lesson-option-key" aria-hidden="true">
                {showRight ? <Check size={16} strokeWidth={3} /> : showWrong ? <X size={16} strokeWidth={3} /> : LETTERS[i]}
              </span>
              <span className="lesson-option-text">{option}</span>
              {showRight ? <span className="sr-only">(correct answer)</span> : null}
              {showWrong ? <span className="sr-only">(your answer, incorrect)</span> : null}
            </button>
          );
        })}
      </div>

      {checked ? (
        <div
          ref={feedbackRef}
          tabIndex={-1}
          role="status"
          className={cn("lesson-feedback", isCorrect ? "lesson-feedback-right" : "lesson-feedback-wrong")}
        >
          <span className="lesson-feedback-icon" aria-hidden="true">
            {isCorrect ? <Check size={20} strokeWidth={3} /> : <X size={20} strokeWidth={3} />}
          </span>
          <div>
            <p className="lesson-feedback-title">
              {isCorrect ? "Correct" : "Not quite"}
            </p>
            {!isCorrect ? (
              <p className="lesson-feedback-answer">
                The answer is <strong>{question.correctAnswer}</strong>
              </p>
            ) : null}
            <p className="lesson-feedback-text">{isCorrect ? question.successFeedback : question.reviewFeedback}</p>
          </div>
        </div>
      ) : null}

      <div className="lesson-actions">
        {!checked ? (
          <button type="button" className="btn btn-primary btn-lg" disabled={!selected} onClick={onCheck}>
            Check answer
          </button>
        ) : (
          <button type="button" className="btn btn-primary btn-lg" onClick={onNext}>
            {isLast ? "See results" : "Next question"}
          </button>
        )}
        <p className="lesson-hint" aria-hidden="true">
          {checked ? "Press Enter to continue" : "Press A–D to choose, Enter to check"}
        </p>
      </div>
    </div>
  );
}
