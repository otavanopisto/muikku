/**
 * Period view identifiers used by the study planner.
 */
export type PeriodViewId = "semester" | "five-period" | "six-period" | "custom";

/**
 * How a period is presented in the planner.
 * Semester periods contain months. Jakso periods are buckets.
 */
export type PeriodLayout = "months" | "period";

/**
 * Custom period rule stored as view configuration.
 * Dates can be academic-year relative (`MM-DD`) or absolute (`YYYY-MM-DD`).
 */
export interface CustomPeriodRule {
  label: string;
  start: string;
  end: string;
}

/**
 * Custom period view configuration.
 */
export interface CustomPeriodViewConfig {
  layout: PeriodLayout;
  periods: CustomPeriodRule[];
}

/**
 * Selected planner view. Custom config is kept even when a preset is active.
 */
export interface PeriodViewPreference {
  activeView: PeriodViewId;
  customConfig?: CustomPeriodViewConfig;
}

/**
 * Inclusive study window used to generate period ranges.
 */
export interface StudyWindow {
  start: Date;
  end: Date;
}

/**
 * Generated period range. Not persisted with the study plan.
 */
export interface PeriodRange {
  id: string;
  viewId: PeriodViewId;
  labelKey: string;
  labelParams?: Record<string, string | number>;
  startDate: Date;
  endDate: Date;
  layout: PeriodLayout;
  months?: number[];
}

/**
 * Periods that belong to the same academic year.
 */
export interface PeriodYearGroup {
  id: string;
  title: string;
  periods: PeriodRange[];
}

/**
 * Built-in period views shown in the planner toolbar.
 */
export const PERIOD_VIEW_OPTIONS: PeriodViewId[] = [
  "semester",
  "five-period",
  "six-period",
];

/**
 * Checks whether the view uses jakso-style period buckets.
 *
 * @param viewId period view id
 * @returns true if the view uses period buckets
 */
export const isPeriodBucketView = (viewId: PeriodViewId): boolean =>
  viewId === "five-period" || viewId === "six-period" || viewId === "custom";
