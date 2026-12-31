import { TFunction } from "i18next";
import { StudyActivityItem } from "~/generated/client";
import { PeriodCourseItem, PlannedPeriod } from "~/reducers/hops";
import {
  getPeriodItemDate,
  getPeriodRangeMonths,
  getSemesterPeriodMonths,
  getSemesterPeriodTitle,
  isDateInPeriodRange,
} from "./helper";
import {
  PeriodViewId,
  PlannerTimelinePeriod,
  PlannerTimelineYearGroup,
} from "./period-view";
import { getMockPeriodYearGroups } from "./period-view-mock";

/**
 * Academic year id for a semester period.
 *
 * @param period semester period
 * @returns academic year id
 */
const getSemesterAcademicYearId = (period: PlannedPeriod): string =>
  period.type === "AUTUMN"
    ? `${period.year}-${period.year + 1}`
    : `${period.year - 1}-${period.year}`;

/**
 * Inclusive dates for a semester period.
 *
 * @param period semester period
 * @returns start and end dates
 */
const getSemesterPeriodDates = (
  period: PlannedPeriod
): { startDate: Date; endDate: Date } =>
  period.type === "AUTUMN"
    ? {
        startDate: new Date(period.year, 7, 1),
        endDate: new Date(period.year, 11, 31),
      }
    : {
        startDate: new Date(period.year, 0, 1),
        endDate: new Date(period.year, 6, 31),
      };

/**
 * Checks whether a period end date is already in the past.
 *
 * @param endDate period end date
 * @returns true if the period is past
 */
const isPeriodEndDatePast = (endDate: Date): boolean => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return endDate < today;
};

/**
 * Collects planner items from the current semester allocation.
 *
 * @param calculatedPeriods semester periods
 * @returns planner items
 */
const getAllocatedPlannerItems = (
  calculatedPeriods: PlannedPeriod[]
): PeriodCourseItem[] =>
  calculatedPeriods.reduce<PeriodCourseItem[]>(
    (items, period) => items.concat(period.items),
    []
  );

/**
 * Builds ready semester year groups from the current calculated periods.
 *
 * @param calculatedPeriods semester periods
 * @param t translation function
 * @returns timeline year groups
 */
export const buildSemesterTimelineYearGroups = (
  calculatedPeriods: PlannedPeriod[],
  t: TFunction
): PlannerTimelineYearGroup[] => {
  const yearGroups: PlannerTimelineYearGroup[] = [];

  calculatedPeriods.forEach((period) => {
    const academicYearId = getSemesterAcademicYearId(period);
    const dates = getSemesterPeriodDates(period);
    const timelinePeriod: PlannerTimelinePeriod = {
      id: `${period.type}-${period.year}`,
      title: getSemesterPeriodTitle(period, t),
      startDate: dates.startDate,
      endDate: dates.endDate,
      months: getSemesterPeriodMonths(period, t),
      items: period.items,
      isPastPeriod: period.isPastPeriod,
    };

    const existingGroup = yearGroups.find(
      (yearGroup) => yearGroup.id === academicYearId
    );

    if (existingGroup) {
      existingGroup.periods.push(timelinePeriod);
      return;
    }

    yearGroups.push({
      id: academicYearId,
      title: academicYearId,
      periods: [timelinePeriod],
    });
  });

  return yearGroups;
};

/**
 * Builds ready jakso year groups from mock presets and dated plan items.
 *
 * @param viewId period view id
 * @param calculatedPeriods semester periods used as the item source
 * @param studyActivities student study activity
 * @param t translation function
 * @returns timeline year groups
 */
export const buildJaksoTimelineYearGroups = (
  viewId: PeriodViewId,
  calculatedPeriods: PlannedPeriod[],
  studyActivities: StudyActivityItem[],
  t: TFunction
): PlannerTimelineYearGroup[] => {
  const plannerItems = getAllocatedPlannerItems(calculatedPeriods);

  return getMockPeriodYearGroups(viewId).map((yearGroup) => ({
    id: yearGroup.id,
    title: yearGroup.title,
    periods: yearGroup.periods.map((period) => ({
      id: period.id,
      title: t("labels.studyPlannerJakso", {
        ns: "hops_new",
        number: period.labelParams?.number,
      }),
      startDate: period.startDate,
      endDate: period.endDate,
      months: getPeriodRangeMonths(period.startDate, period.endDate, t),
      items: plannerItems.filter((item) =>
        isDateInPeriodRange(
          getPeriodItemDate(item, studyActivities),
          period.startDate,
          period.endDate
        )
      ),
      isPastPeriod: isPeriodEndDatePast(period.endDate),
    })),
  }));
};
