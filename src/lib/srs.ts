import type { FlashcardConfidence } from "@/lib/types/database";

/**
 * Simplified SM-2 spaced repetition algorithm.
 * Returns the next interval (days), updated ease, and next due date.
 */
export function nextReview(
  confidence: FlashcardConfidence,
  prevInterval: number,
  prevEase: number,
  now: Date = new Date()
): { intervalDays: number; ease: number; dueAt: string } {
  let ease = prevEase || 2.5;
  let interval = prevInterval || 0;

  switch (confidence) {
    case "again":
      ease = Math.max(1.3, ease - 0.2);
      interval = 1;
      break;
    case "hard":
      ease = Math.max(1.3, ease - 0.15);
      interval = Math.max(1, Math.round(prevInterval * 1.2 || 1));
      break;
    case "good":
      ease = ease;
      interval = prevInterval ? Math.round(prevInterval * ease) : 1;
      break;
    case "easy":
      ease = ease + 0.15;
      interval = prevInterval ? Math.round(prevInterval * ease * 1.3) : 4;
      break;
  }

  const due = new Date(now);
  due.setDate(due.getDate() + interval);
  return { intervalDays: interval, ease, dueAt: due.toISOString() };
}
