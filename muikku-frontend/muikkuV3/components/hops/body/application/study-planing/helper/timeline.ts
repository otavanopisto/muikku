import { isDateInPeriodRange } from "./period-ranges";
import { PlannerTimelinePeriod, PlannerTimelineYearGroup } from "./period-view";

/**
 * Flattens timeline periods in visual order.
 *
 * @param yearGroups timeline year groups
 * @returns periods
 */
export const flattenTimelinePeriods = (
  yearGroups: PlannerTimelineYearGroup[]
): PlannerTimelinePeriod[] =>
  yearGroups.reduce<PlannerTimelinePeriod[]>(
    (periods, yearGroup) => periods.concat(yearGroup.periods),
    []
  );

/**
 * Finds the period that should be scrolled into view.
 *
 * @param periods timeline periods
 * @param date current date
 * @returns target period
 */
export const findScrollTargetPeriod = (
  periods: PlannerTimelinePeriod[],
  date: Date
): PlannerTimelinePeriod | undefined => {
  const currentPeriod = periods.find((period) =>
    isDateInPeriodRange(date, period.startDate, period.endDate)
  );

  if (currentPeriod) {
    return currentPeriod;
  }

  const upcomingPeriod = periods.find((period) => period.startDate > date);

  return upcomingPeriod ?? periods[periods.length - 1];
};
