import { PeriodCourseItem } from "~/reducers/hops";

/**
 * Period view identifiers used by the study planner.
 */
export type PeriodViewId = "semester" | "five-period" | "six-period" | "custom";

/**
 * Period system used by the planner timeline.
 * Five-period and six-period views both use the periods system.
 */
export type PeriodSystem = "semester" | "periods";

/**
 * How period contents are grouped in the planner.
 */
export type PeriodGrouping = "months" | "period";

/**
 * Grouping options shown in the planner toolbar.
 */
export const PERIOD_GROUPING_OPTIONS: PeriodGrouping[] = ["months", "period"];

/**
 * How a period is presented in the planner.
 * Kept as an alias while period ranges still use the layout field.
 */
export type PeriodLayout = PeriodGrouping;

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
 * One month slot inside a months-layout period.
 * Year is stored per month so a period can cross a calendar year.
 */
export interface PeriodMonthSlot {
  monthIndex: number;
  year: number;
  title: string;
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
  isGap?: boolean;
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
 * Ready period column data consumed by the planner timeline.
 */
export interface PlannerTimelinePeriod {
  id: string;
  title: string;
  startDate: Date;
  endDate: Date;
  months: PeriodMonthSlot[];
  items: PeriodCourseItem[];
  isPastPeriod: boolean;
}

/**
 * Academic year group of ready timeline periods.
 */
export interface PlannerTimelineYearGroup {
  id: string;
  title: string;
  periods: PlannerTimelinePeriod[];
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

/**
 * Maps a period view to the timeline period system.
 *
 * @param viewId period view id
 * @returns period system
 */
export const getPeriodSystem = (viewId: PeriodViewId): PeriodSystem =>
  viewId === "semester" ? "semester" : "periods";

/**
 * Default grouping for a period system.
 *
 * @param periodSystem period system
 * @returns default grouping
 */
export const getDefaultPeriodGrouping = (
  periodSystem: PeriodSystem
): PeriodGrouping => (periodSystem === "semester" ? "months" : "period");
