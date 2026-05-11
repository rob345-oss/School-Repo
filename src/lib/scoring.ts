/** Simple 0–100 growth score from habit, focus, and goal signals (display-only). */

export type GrowthScoreInputs = {
  /** Fraction of habit check-ins completed for the period (0–1). */
  habitCompletionRatio: number;
  /** Total focus minutes in the last 7 days. */
  focusMinutesWeek: number;
  /** Number of active personal goals. */
  activeGoals: number;
};

export function computeGrowthScore(inputs: GrowthScoreInputs): number {
  const habit = Math.min(1, Math.max(0, inputs.habitCompletionRatio)) * 40;
  const focus = Math.min(1, Math.max(0, inputs.focusMinutesWeek) / 300) * 35;
  const goals = Math.min(1, Math.max(0, inputs.activeGoals) / 5) * 25;
  return Math.round(Math.min(100, habit + focus + goals));
}
