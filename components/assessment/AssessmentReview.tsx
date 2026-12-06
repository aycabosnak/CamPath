"use client";

import type { QuestionReviewItem } from "@/services/placementTestService";
import { Badge, SkillBadge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { useI18n } from "@/lib/i18n/client";

function splitPrompt(prompt: string): {
  passage: string | null;
  questionText: string;
} {
  const separator = prompt.indexOf("\n\n");
  if (separator === -1) return { passage: null, questionText: prompt };
  return {
    passage: prompt.slice(0, separator),
    questionText: prompt.slice(separator + 2),
  };
}

function ReviewItem({ item }: { item: QuestionReviewItem }) {
  const { t } = useI18n();
  const V = t.review;
  const { passage, questionText } = splitPrompt(item.questionText);

  return (
    <div
      className="card"
      style={{
        borderLeft: `3px solid ${
          item.isCorrect ? "var(--color-pine)" : "var(--color-sage)"
        }`,
      }}
    >
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <span className="text-caption">{V.questionN(item.number)}</span>
        <SkillBadge skill={item.skill} label={t.skills[item.skill]} />
        <Badge tone={item.isCorrect ? "pine" : "sage"} className="ml-auto">
          {item.isCorrect ? V.right : V.wrong}
        </Badge>
      </div>

      {passage && (
        <p className="text-small text-ink-soft mb-3" lang="en">{passage}</p>
      )}
      <p className="text-body mb-4 break-words min-w-0" lang="en">{questionText}</p>

      <div className="flex flex-col gap-1 mb-4">
        <p className="text-small">
          <span className="text-ink-soft">{V.yourAnswer} </span>
          {item.userAnswerText === "No answer given" ? V.noAnswer : <span lang="en">{item.userAnswerText}</span>}
        </p>
        <p className="text-small">
          <span className="text-ink-soft">{V.correctAnswer} </span>
          <span lang="en">{item.correctAnswerText}</span>
        </p>
      </div>

      <div
        style={{
          borderTop: "1px solid var(--color-line)",
          paddingTop: "12px",
        }}
      >
        <p className="card-eyebrow mb-1">{V.why}</p>
        <p className="text-small text-ink-soft" lang="en">{item.explanation}</p>
      </div>

      {item.transcript && (
        <div
          style={{
            borderTop: "1px solid var(--color-line)",
            paddingTop: "12px",
            marginTop: "12px",
          }}
        >
          <p className="card-eyebrow mb-1">{V.transcript}</p>
          <p className="text-small text-ink-soft" lang="en">{item.transcript}</p>
        </div>
      )}
    </div>
  );
}

export function AssessmentReview({
  items,
  title,
}: {
  items: QuestionReviewItem[];
  title?: string;
}) {
  const { t } = useI18n();
  const V = t.review;
  const correctCount = items.filter((item) => item.isCorrect).length;
  const needsReview = items.length - correctCount;

  return (
    <Card className="mb-8">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div>
          <p className="card-eyebrow mb-1">{V.label}</p>
          <h2 className="text-h2">{title ?? V.title}</h2>
        </div>
        <p className="text-small text-ink-soft">
          {V.summary(correctCount, needsReview)}
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {items.map((item) => (
          <ReviewItem key={item.number} item={item} />
        ))}
      </div>
    </Card>
  );
}
