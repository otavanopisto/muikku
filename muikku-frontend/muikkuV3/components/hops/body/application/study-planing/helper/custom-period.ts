import {
  CustomPeriodRule,
  CustomPeriodViewConfig,
  PeriodRange,
  PeriodViewId,
  PeriodViewPreference,
  PeriodYearGroup,
  StudyWindow,
} from "./period-view";
import { FIVE_PERIOD_PRESET } from "./period-presets";

const CUSTOM_PERIOD_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * User property key used until a dedicated custom preset endpoint exists.
 */
export const STUDY_PLANNER_PERIOD_VIEW_PROPERTY_KEY =
  "hops-study-planner-period-view";

/**
 * Default planner view preference.
 */
export const DEFAULT_PERIOD_VIEW_PREFERENCE: PeriodViewPreference = {
  activeView: "semester",
};

/**
 * Formats a date as YYYY-MM-DD.
 *
 * @param date date
 * @returns formatted date
 */
export const formatCustomPeriodDate = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;

/**
 * Formats a date as dd.MM.yyyy for settings lists.
 *
 * @param date date
 * @returns display date
 */
export const formatCustomPeriodDisplayDate = (date: Date): string =>
  `${String(date.getDate()).padStart(2, "0")}.${String(
    date.getMonth() + 1
  ).padStart(2, "0")}.${date.getFullYear()}`;

/**
 * Parses a YYYY-MM-DD date into a local midnight date.
 *
 * @param value date string
 * @returns parsed date or null
 */
export const parseCustomPeriodDate = (value: string): Date | null => {
  if (!CUSTOM_PERIOD_DATE_PATTERN.test(value)) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
};

/**
 * Adds calendar days to a date.
 *
 * @param date date
 * @param days day offset
 * @returns shifted date
 */
export const addCustomPeriodDays = (date: Date, days: number): Date => {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate;
};

/**
 * Returns the later of two optional dates.
 *
 * @param left first date
 * @param right second date
 * @returns later date or undefined
 */
const getLaterCustomPeriodDate = (
  left?: Date | null,
  right?: Date | null
): Date | undefined => {
  if (!left) {
    return right ?? undefined;
  }

  if (!right) {
    return left;
  }

  return left > right ? left : right;
};

/**
 * Returns the earlier of two optional dates.
 *
 * @param left first date
 * @param right second date
 * @returns earlier date or undefined
 */
const getEarlierCustomPeriodDate = (
  left?: Date | null,
  right?: Date | null
): Date | undefined => {
  if (!left) {
    return right ?? undefined;
  }

  if (!right) {
    return left;
  }

  return left < right ? left : right;
};

/**
 * Date picker bounds for one editable custom period.
 */
export interface CustomPeriodDateBounds {
  startMinDate?: Date;
  startMaxDate?: Date;
  endMinDate?: Date;
  endMaxDate?: Date;
}

/**
 * Builds date picker bounds that keep a period from overlapping its neighbours.
 *
 * @param periods period drafts in date order
 * @param index period index
 * @param previousPeriodEnd previous neighbouring period end date
 * @param nextPeriodStart next neighbouring period start date
 * @returns date picker bounds
 */
export const getCustomPeriodDateBounds = (
  periods: { start: string; end: string }[],
  index: number,
  previousPeriodEnd?: string | null,
  nextPeriodStart?: string | null
): CustomPeriodDateBounds => {
  const currentStart = parseCustomPeriodDate(periods[index]?.start ?? "");
  const currentEnd = parseCustomPeriodDate(periods[index]?.end ?? "");
  const previousEnd = parseCustomPeriodDate(
    index > 0 ? periods[index - 1].end : (previousPeriodEnd ?? "")
  );
  const nextStart = parseCustomPeriodDate(
    index < periods.length - 1
      ? periods[index + 1].start
      : (nextPeriodStart ?? "")
  );
  const minStartDate = previousEnd
    ? addCustomPeriodDays(previousEnd, 1)
    : undefined;
  const maxEndDate = nextStart ? addCustomPeriodDays(nextStart, -1) : undefined;

  return {
    startMinDate: minStartDate,
    startMaxDate: getEarlierCustomPeriodDate(currentEnd, maxEndDate),
    endMinDate: getLaterCustomPeriodDate(currentStart, minStartDate),
    endMaxDate: maxEndDate,
  };
};

/**
 * Clamps a date into an optional inclusive range.
 *
 * @param date date
 * @param minDate minimum date
 * @param maxDate maximum date
 * @returns clamped date
 */
export const clampCustomPeriodDate = (
  date: Date,
  minDate?: Date,
  maxDate?: Date
): Date => {
  if (minDate && date < minDate) {
    return minDate;
  }

  if (maxDate && date > maxDate) {
    return maxDate;
  }

  return date;
};

/**
 * Returns neighbouring period dates around one academic year group.
 *
 * @param yearGroups academic year groups
 * @param yearGroupId academic year group id
 * @returns neighbouring period dates
 */
export const getAdjacentYearPeriodBounds = (
  yearGroups: PeriodYearGroup[],
  yearGroupId: string
): {
  previousPeriodEnd: string | null;
  nextPeriodStart: string | null;
} => {
  const yearGroupIndex = yearGroups.findIndex(
    (yearGroup) => yearGroup.id === yearGroupId
  );

  if (yearGroupIndex < 0) {
    return { previousPeriodEnd: null, nextPeriodStart: null };
  }

  const previousYearGroup = yearGroups[yearGroupIndex - 1];
  const nextYearGroup = yearGroups[yearGroupIndex + 1];
  const previousPeriod =
    previousYearGroup?.periods[previousYearGroup.periods.length - 1];
  const nextPeriod = nextYearGroup?.periods[0];

  return {
    previousPeriodEnd: previousPeriod
      ? formatCustomPeriodDate(previousPeriod.endDate)
      : null,
    nextPeriodStart: nextPeriod
      ? formatCustomPeriodDate(nextPeriod.startDate)
      : null,
  };
};

/**
 * Checks whether a custom period rule has valid ordered dates.
 *
 * @param rule custom period rule
 * @returns true if the rule is valid
 */
export const isValidCustomPeriodRule = (rule: CustomPeriodRule): boolean => {
  const startDate = parseCustomPeriodDate(rule.start);
  const endDate = parseCustomPeriodDate(rule.end);

  return !!startDate && !!endDate && startDate <= endDate;
};

/**
 * Checks whether two inclusive date ranges overlap.
 *
 * @param leftStart first range start
 * @param leftEnd first range end
 * @param rightStart second range start
 * @param rightEnd second range end
 * @returns true if the ranges overlap
 */
const customRangesOverlap = (
  leftStart: Date,
  leftEnd: Date,
  rightStart: Date,
  rightEnd: Date
): boolean => leftStart <= rightEnd && leftEnd >= rightStart;

/**
 * Checks whether custom period rules overlap each other.
 *
 * @param periods custom period rules
 * @returns true if any rules overlap
 */
export const customPeriodRulesOverlap = (
  periods: CustomPeriodRule[]
): boolean => {
  const parsedPeriods = periods
    .map((period) => ({
      startDate: parseCustomPeriodDate(period.start),
      endDate: parseCustomPeriodDate(period.end),
    }))
    .filter(
      (
        period
      ): period is {
        startDate: Date;
        endDate: Date;
      } => !!period.startDate && !!period.endDate
    );

  for (let index = 0; index < parsedPeriods.length; index += 1) {
    for (
      let compareIndex = index + 1;
      compareIndex < parsedPeriods.length;
      compareIndex += 1
    ) {
      if (
        customRangesOverlap(
          parsedPeriods[index].startDate,
          parsedPeriods[index].endDate,
          parsedPeriods[compareIndex].startDate,
          parsedPeriods[compareIndex].endDate
        )
      ) {
        return true;
      }
    }
  }

  return false;
};

/**
 * Academic year start for a date. August starts a new academic year.
 *
 * @param date date
 * @returns academic year start
 */
const getAcademicStartYear = (date: Date): number =>
  date.getMonth() >= 7 ? date.getFullYear() : date.getFullYear() - 1;

/**
 * Builds a date in the academic year that starts in `academicStartYear`.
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
const rangesOverlapWindow = (
  startDate: Date,
  endDate: Date,
  windowStart: Date,
  windowEnd: Date
): boolean => startDate <= windowEnd && endDate >= windowStart;

/**
 * Creates custom period rules from the five-period preset for the study window.
 *
 * @param studyWindow study window
 * @returns custom period configuration
 */
export const createCustomPeriodConfigFromFivePeriod = (
  studyWindow: StudyWindow
): CustomPeriodViewConfig => {
  const firstAcademicStartYear = studyWindow.start.getFullYear() - 1;
  const lastAcademicStartYear = studyWindow.end.getFullYear();
  const periods: CustomPeriodRule[] = [];

  for (
    let academicStartYear = firstAcademicStartYear;
    academicStartYear <= lastAcademicStartYear;
    academicStartYear += 1
  ) {
    FIVE_PERIOD_PRESET.forEach((period) => {
      const startDate = createAcademicYearDate(
        academicStartYear,
        period.startMonth,
        period.startDay
      );
      const endDate = createAcademicYearDate(
        academicStartYear,
        period.endMonth,
        period.endDay
      );

      if (
        rangesOverlapWindow(
          startDate,
          endDate,
          studyWindow.start,
          studyWindow.end
        )
      ) {
        periods.push({
          start: formatCustomPeriodDate(startDate),
          end: formatCustomPeriodDate(endDate),
        });
      }
    });
  }

  return { periods };
};

/**
 * Returns saved custom config, or a five-period seed when none exists.
 *
 * @param customConfig saved custom config
 * @param studyWindow study window
 * @returns custom period configuration
 */
export const resolveCustomPeriodConfig = (
  customConfig: CustomPeriodViewConfig | undefined,
  studyWindow: StudyWindow
): CustomPeriodViewConfig => {
  if (customConfig?.periods?.length) {
    return customConfig;
  }

  return createCustomPeriodConfigFromFivePeriod(studyWindow);
};

/**
 * Finds or creates an academic year group.
 *
 * @param yearGroups year groups
 * @param academicStartYear academic year start
 * @returns year group
 */
const getOrCreateYearGroup = (
  yearGroups: PeriodYearGroup[],
  academicStartYear: number
): PeriodYearGroup => {
  const academicYearId = `${academicStartYear}-${academicStartYear + 1}`;
  const existing = yearGroups.find(
    (yearGroup) => yearGroup.id === academicYearId
  );

  if (existing) {
    return existing;
  }

  const created: PeriodYearGroup = {
    id: academicYearId,
    title: academicYearId,
    periods: [],
  };
  yearGroups.push(created);
  return created;
};

/**
 * Builds custom jakso year groups from concrete date rules.
 *
 * @param studyWindow study window
 * @param customConfig custom period configuration
 * @returns custom year groups
 */
export const buildCustomYearGroups = (
  studyWindow: StudyWindow,
  customConfig?: CustomPeriodViewConfig
): PeriodYearGroup[] => {
  const resolvedConfig = resolveCustomPeriodConfig(customConfig, studyWindow);
  const yearGroups: PeriodYearGroup[] = [];

  resolvedConfig.periods.forEach((rule) => {
    if (!isValidCustomPeriodRule(rule)) {
      return;
    }

    const startDate = parseCustomPeriodDate(rule.start);
    const endDate = parseCustomPeriodDate(rule.end);

    if (!startDate || !endDate) {
      return;
    }

    if (
      !rangesOverlapWindow(
        startDate,
        endDate,
        studyWindow.start,
        studyWindow.end
      )
    ) {
      return;
    }

    const yearGroup = getOrCreateYearGroup(
      yearGroups,
      getAcademicStartYear(startDate)
    );
    const period: PeriodRange = {
      id: `custom-${rule.start}-${rule.end}`,
      viewId: "custom",
      labelKey: "labels.studyPlannerJakso",
      startDate,
      endDate,
      layout: "period",
    };

    yearGroup.periods.push(period);
  });

  yearGroups.forEach((yearGroup) => {
    yearGroup.periods.sort(
      (left, right) => left.startDate.getTime() - right.startDate.getTime()
    );
    yearGroup.periods.forEach((period, index) => {
      period.labelParams = { number: index + 1 };
    });
  });

  return yearGroups.sort((left, right) => left.id.localeCompare(right.id));
};

/**
 * Parses draft period dates into custom period rules.
 *
 * @param drafts draft period dates
 * @returns parsed rules or a validation error
 */
export const parseCustomPeriodDrafts = (
  drafts: { start: string; end: string }[]
):
  | { rules: CustomPeriodRule[]; error: null }
  | { rules: null; error: "required" | "order" } => {
  const rules: CustomPeriodRule[] = [];

  for (let index = 0; index < drafts.length; index += 1) {
    const startDate = parseCustomPeriodDate(drafts[index].start);
    const endDate = parseCustomPeriodDate(drafts[index].end);

    if (!startDate || !endDate) {
      return { rules: null, error: "required" };
    }

    if (startDate > endDate) {
      return { rules: null, error: "order" };
    }

    rules.push({
      start: drafts[index].start,
      end: drafts[index].end,
    });
  }

  return { rules, error: null };
};

/**
 * Replaces one custom period rule with an updated date range.
 *
 * @param customConfig current custom config
 * @param originalRule original rule
 * @param nextRule updated rule
 * @returns updated custom config
 */
export const replaceCustomPeriodRule = (
  customConfig: CustomPeriodViewConfig,
  originalRule: CustomPeriodRule,
  nextRule: CustomPeriodRule
): CustomPeriodViewConfig => ({
  periods: customConfig.periods.map((period) =>
    period.start === originalRule.start && period.end === originalRule.end
      ? nextRule
      : period
  ),
});

/**
 * Replaces all custom period rules that belong to one academic year.
 *
 * @param customConfig current custom config
 * @param yearGroupId academic year group id
 * @param nextRules updated rules for the year
 * @returns updated custom config
 */
export const replaceCustomYearGroupRules = (
  customConfig: CustomPeriodViewConfig,
  yearGroupId: string,
  nextRules: CustomPeriodRule[]
): CustomPeriodViewConfig => {
  const remainingPeriods = customConfig.periods.filter((period) => {
    const startDate = parseCustomPeriodDate(period.start);

    if (!startDate) {
      return true;
    }

    const academicStartYear = getAcademicStartYear(startDate);
    return `${academicStartYear}-${academicStartYear + 1}` !== yearGroupId;
  });

  return {
    periods: remainingPeriods.concat(nextRules),
  };
};

/**
 * Parses a stored period view preference.
 *
 * @param value stored property value
 * @returns parsed preference or null
 */
export const parsePeriodViewPreference = (
  value: unknown
): PeriodViewPreference | null => {
  let parsedValue = value;

  if (typeof value === "string") {
    try {
      parsedValue = JSON.parse(value);
    } catch (error) {
      return null;
    }
  }

  if (!parsedValue || typeof parsedValue !== "object") {
    return null;
  }

  const preference = parsedValue as PeriodViewPreference;
  const activeView = preference.activeView;
  const validViews: PeriodViewId[] = [
    "semester",
    "five-period",
    "six-period",
    "custom",
  ];

  if (!validViews.includes(activeView)) {
    return null;
  }

  if (!preference.customConfig) {
    return { activeView };
  }

  if (!Array.isArray(preference.customConfig.periods)) {
    return { activeView };
  }

  const periods = preference.customConfig.periods.filter(
    (period) =>
      period &&
      typeof period.start === "string" &&
      typeof period.end === "string" &&
      isValidCustomPeriodRule(period)
  );

  return {
    activeView,
    customConfig: { periods },
  };
};
