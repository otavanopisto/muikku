import {
  PeriodRange,
  PeriodViewId,
  PeriodYearGroup,
  StudyWindow,
} from "./period-view";
import {
  FIVE_PERIOD_PRESET,
  JaksoPresetPeriod,
  SIX_PERIOD_PRESET,
} from "./period-presets";

/**
 * Checks whether a period end date is already in the past.
 *
 * @param endDate period end date
 * @returns true if the period is past
 */
export const isPeriodEndDatePast = (endDate: Date): boolean => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return endDate < today;
};

/**
 * Checks whether a date is inside an inclusive period range.
 *
 * @param date item date
 * @param startDate period start date
 * @param endDate period end date
 * @returns true if the date belongs to the period
 */
export const isDateInPeriodRange = (
  date: Date,
  startDate: Date,
  endDate: Date
): boolean => {
  const rangeStart = new Date(startDate);
  rangeStart.setHours(0, 0, 0, 0);
  const rangeEnd = new Date(endDate);
  rangeEnd.setHours(23, 59, 59, 999);

  return date >= rangeStart && date <= rangeEnd;
};

/**
 * Builds a date in the academic year that starts in `academicStartYear`.
 * Months before August belong to the following calendar year.
 *
 * @param academicStartYear academic year start
 * @param month 1-based month
 * @param day day of month
 * @returns date
 */
const createAcademicYearDate = (
  academicStartYear: number,
  month: number,
  day: number
): Date =>
  new Date(
    month >= 8 ? academicStartYear : academicStartYear + 1,
    month - 1,
    day
  );

/**
 * Checks whether two inclusive date ranges overlap.
 *
 * @param startDate first range start
 * @param endDate first range end
 * @param windowStart second range start
 * @param windowEnd second range end
 * @returns true if the ranges overlap
 */
const rangesOverlap = (
  startDate: Date,
  endDate: Date,
  windowStart: Date,
  windowEnd: Date
): boolean => startDate <= windowEnd && endDate >= windowStart;

/**
 * Builds semester year groups for the study window.
 *
 * @param studyWindow study window
 * @returns semester year groups
 */
const buildSemesterYearGroups = (
  studyWindow: StudyWindow
): PeriodYearGroup[] => {
  const startYear = studyWindow.start.getFullYear();
  const endYear = studyWindow.end.getFullYear();
  const yearGroups: PeriodYearGroup[] = [];

  for (let year = startYear; year <= endYear; year += 1) {
    const springPeriod: PeriodRange = {
      id: `SPRING-${year}`,
      viewId: "semester",
      labelKey: "labels.spring",
      labelParams: { year },
      startDate: new Date(year, 0, 1),
      endDate: new Date(year, 6, 31),
      layout: "months",
      months: [0, 1, 2, 3, 4, 5, 6],
    };
    const autumnPeriod: PeriodRange = {
      id: `AUTUMN-${year}`,
      viewId: "semester",
      labelKey: "labels.autumn",
      labelParams: { year },
      startDate: new Date(year, 7, 1),
      endDate: new Date(year, 11, 31),
      layout: "months",
      months: [7, 8, 9, 10, 11],
    };

    const springAcademicYearId = `${year - 1}-${year}`;
    const autumnAcademicYearId = `${year}-${year + 1}`;

    const springGroup = yearGroups.find(
      (yearGroup) => yearGroup.id === springAcademicYearId
    );
    if (springGroup) {
      springGroup.periods.push(springPeriod);
    } else {
      yearGroups.push({
        id: springAcademicYearId,
        title: springAcademicYearId,
        periods: [springPeriod],
      });
    }

    const autumnGroup = yearGroups.find(
      (yearGroup) => yearGroup.id === autumnAcademicYearId
    );
    if (autumnGroup) {
      autumnGroup.periods.push(autumnPeriod);
    } else {
      yearGroups.push({
        id: autumnAcademicYearId,
        title: autumnAcademicYearId,
        periods: [autumnPeriod],
      });
    }
  }

  return yearGroups;
};

/**
 * Builds jakso ranges for one academic year from a preset.
 *
 * @param viewId period view id
 * @param academicStartYear academic year start
 * @param preset jakso preset
 * @returns period ranges
 */
const buildJaksoPeriodsForAcademicYear = (
  viewId: PeriodViewId,
  academicStartYear: number,
  preset: JaksoPresetPeriod[]
): PeriodRange[] => {
  const academicYearId = `${academicStartYear}-${academicStartYear + 1}`;

  return preset.map((period) => ({
    id: `${viewId}-${academicYearId}-${period.number}`,
    viewId,
    labelKey: "labels.studyPlannerJakso",
    labelParams: { number: period.number },
    startDate: createAcademicYearDate(
      academicStartYear,
      period.startMonth,
      period.startDay
    ),
    endDate: createAcademicYearDate(
      academicStartYear,
      period.endMonth,
      period.endDay
    ),
    layout: "period",
  }));
};

/**
 * Builds jakso year groups that overlap the study window.
 *
 * @param viewId period view id
 * @param studyWindow study window
 * @param preset jakso preset
 * @returns jakso year groups
 */
const buildJaksoYearGroups = (
  viewId: PeriodViewId,
  studyWindow: StudyWindow,
  preset: JaksoPresetPeriod[]
): PeriodYearGroup[] => {
  const firstAcademicStartYear = studyWindow.start.getFullYear() - 1;
  const lastAcademicStartYear = studyWindow.end.getFullYear();
  const yearGroups: PeriodYearGroup[] = [];

  for (
    let academicStartYear = firstAcademicStartYear;
    academicStartYear <= lastAcademicStartYear;
    academicStartYear += 1
  ) {
    const periods = buildJaksoPeriodsForAcademicYear(
      viewId,
      academicStartYear,
      preset
    ).filter((period) =>
      rangesOverlap(
        period.startDate,
        period.endDate,
        studyWindow.start,
        studyWindow.end
      )
    );

    if (periods.length === 0) {
      continue;
    }

    const academicYearId = `${academicStartYear}-${academicStartYear + 1}`;
    yearGroups.push({
      id: academicYearId,
      title: academicYearId,
      periods,
    });
  }

  return yearGroups;
};

/**
 * Builds generated period year groups for the active view.
 *
 * @param viewId period view id
 * @param studyWindow study window
 * @returns period year groups
 */
export const buildPeriodYearGroups = (
  viewId: PeriodViewId,
  studyWindow: StudyWindow
): PeriodYearGroup[] => {
  if (viewId === "semester") {
    return buildSemesterYearGroups(studyWindow);
  }

  if (viewId === "six-period") {
    return buildJaksoYearGroups(viewId, studyWindow, SIX_PERIOD_PRESET);
  }

  return buildJaksoYearGroups(
    viewId === "custom" ? "five-period" : viewId,
    studyWindow,
    FIVE_PERIOD_PRESET
  );
};

/**
 * Finds the period range that contains the given date.
 *
 * @param yearGroups period year groups
 * @param date date
 * @returns matching period range
 */
export const findPeriodRangeByDate = (
  yearGroups: PeriodYearGroup[],
  date: Date
): PeriodRange | undefined => {
  for (let groupIndex = 0; groupIndex < yearGroups.length; groupIndex += 1) {
    const match = yearGroups[groupIndex].periods.find((period) =>
      isDateInPeriodRange(date, period.startDate, period.endDate)
    );

    if (match) {
      return match;
    }
  }

  return undefined;
};
