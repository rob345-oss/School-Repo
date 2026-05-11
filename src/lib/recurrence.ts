import { RRule } from "rrule";

export function expandRecurrence(
  rrule: string | null,
  start: Date,
  end: Date,
  rangeStart: Date,
  rangeEnd: Date
): Array<{ start: Date; end: Date }> {
  if (!rrule) {
    if (end < rangeStart || start > rangeEnd) return [];
    return [{ start, end }];
  }
  try {
    const rule = RRule.fromString(rrule);
    const durationMs = end.getTime() - start.getTime();
    const occurrences = rule.between(rangeStart, rangeEnd, true);
    return occurrences.map((occ) => ({
      start: occ,
      end: new Date(occ.getTime() + durationMs),
    }));
  } catch {
    return [{ start, end }];
  }
}
