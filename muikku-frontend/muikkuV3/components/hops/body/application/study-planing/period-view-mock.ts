import { PeriodRange, PeriodViewId, PeriodYearGroup } from "./period-view";

/**
 * Mock jakso definition used until real period presets exist.
 */
interface MockPeriodDefinition {
  number: number;
  start: Date;
  end: Date;
}

/**
 * Mock academic year with jakso periods.
 */
interface MockAcademicYear {
  id: string;
  title: string;
  periods: MockPeriodDefinition[];
}

const FIVE_PERIOD_MOCK_YEARS: MockAcademicYear[] = [
  {
    id: "2026-2027",
    title: "2026-2027",
    periods: [
      { number: 1, start: new Date(2026, 7, 8), end: new Date(2026, 9, 2) },
      { number: 2, start: new Date(2026, 9, 5), end: new Date(2026, 10, 27) },
      { number: 3, start: new Date(2026, 10, 30), end: new Date(2027, 0, 22) },
      { number: 4, start: new Date(2027, 0, 25), end: new Date(2027, 2, 12) },
      { number: 5, start: new Date(2027, 2, 15), end: new Date(2027, 4, 29) },
    ],
  },
  {
    id: "2027-2028",
    title: "2027-2028",
    periods: [
      { number: 1, start: new Date(2027, 7, 10), end: new Date(2027, 9, 1) },
      { number: 2, start: new Date(2027, 9, 4), end: new Date(2027, 10, 26) },
      { number: 3, start: new Date(2027, 10, 29), end: new Date(2028, 0, 21) },
      { number: 4, start: new Date(2028, 0, 24), end: new Date(2028, 2, 10) },
      { number: 5, start: new Date(2028, 2, 13), end: new Date(2028, 4, 27) },
    ],
  },
];

const SIX_PERIOD_MOCK_YEARS: MockAcademicYear[] = [
  {
    id: "2026-2027",
    title: "2026-2027",
    periods: [
      { number: 1, start: new Date(2026, 7, 8), end: new Date(2026, 8, 18) },
      { number: 2, start: new Date(2026, 8, 21), end: new Date(2026, 10, 6) },
      { number: 3, start: new Date(2026, 10, 9), end: new Date(2026, 11, 18) },
      { number: 4, start: new Date(2027, 0, 7), end: new Date(2027, 1, 19) },
      { number: 5, start: new Date(2027, 1, 22), end: new Date(2027, 3, 9) },
      { number: 6, start: new Date(2027, 3, 12), end: new Date(2027, 4, 29) },
    ],
  },
  {
    id: "2027-2028",
    title: "2027-2028",
    periods: [
      { number: 1, start: new Date(2027, 7, 10), end: new Date(2027, 8, 17) },
      { number: 2, start: new Date(2027, 8, 20), end: new Date(2027, 10, 5) },
      { number: 3, start: new Date(2027, 10, 8), end: new Date(2027, 11, 17) },
      { number: 4, start: new Date(2028, 0, 10), end: new Date(2028, 1, 18) },
      { number: 5, start: new Date(2028, 1, 21), end: new Date(2028, 3, 7) },
      { number: 6, start: new Date(2028, 3, 10), end: new Date(2028, 4, 27) },
    ],
  },
];

/**
 * Builds a generated period range from mock jakso data.
 *
 * @param viewId period view id
 * @param academicYearId academic year id
 * @param period mock period definition
 * @returns period range
 */
const createMockPeriodRange = (
  viewId: PeriodViewId,
  academicYearId: string,
  period: MockPeriodDefinition
): PeriodRange => ({
  id: `${viewId}-${academicYearId}-${period.number}`,
  viewId,
  labelKey: "labels.studyPlannerJakso",
  labelParams: { number: period.number },
  startDate: period.start,
  endDate: period.end,
  layout: "period",
});

/**
 * Builds mock year groups for a jakso period view.
 *
 * @param viewId period view id
 * @returns mock academic year groups
 */
export const getMockPeriodYearGroups = (
  viewId: PeriodViewId
): PeriodYearGroup[] => {
  const years =
    viewId === "six-period" ? SIX_PERIOD_MOCK_YEARS : FIVE_PERIOD_MOCK_YEARS;

  return years.map((year) => ({
    id: year.id,
    title: year.title,
    periods: year.periods.map((period) =>
      createMockPeriodRange(viewId, year.id, period)
    ),
  }));
};
