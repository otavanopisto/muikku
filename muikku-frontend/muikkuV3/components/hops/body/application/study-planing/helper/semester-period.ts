import { TFunction } from "i18next";
import { PlannedPeriod } from "~/reducers/hops";
import { getMonthTitle } from "./period-months";
import { PeriodMonthSlot } from "./period-view";

/**
 * Gets period type by month number
 * @param monthNumber month number
 * @returns period type
 */
export const getPeriodTypeByMonthNumber = (monthNumber: number) => {
  if (monthNumber >= 0 && monthNumber <= 6) return "SPRING";
  if (monthNumber >= 7 && monthNumber <= 11) return "AUTUMN";
  return null;
};

/**
 * Gets period month names by type
 * @param type type of period
 * @param t translation function
 */
export const getPeriodMonthNames = (
  type: "AUTUMN" | "SPRING",
  t: TFunction
) => {
  const AUTUMN_MONTHS = [
    t("labels.month_august", { ns: "common" }),
    t("labels.month_september", { ns: "common" }),
    t("labels.month_october", { ns: "common" }),
    t("labels.month_november", { ns: "common" }),
    t("labels.month_december", { ns: "common" }),
  ];
  const SPRING_MONTHS = [
    t("labels.month_january", { ns: "common" }),
    t("labels.month_february", { ns: "common" }),
    t("labels.month_march", { ns: "common" }),
    t("labels.month_april", { ns: "common" }),
    t("labels.month_may", { ns: "common" }),
    t("labels.month_june", { ns: "common" }),
    t("labels.month_july", { ns: "common" }),
  ];

  return type === "AUTUMN" ? AUTUMN_MONTHS : SPRING_MONTHS;
};

/**
 * Builds month slots for the current semester period.
 *
 * @param period semester period
 * @param t translation function
 * @returns month slots
 */
export const getSemesterPeriodMonths = (
  period: PlannedPeriod,
  t: TFunction
): PeriodMonthSlot[] => {
  const monthIndexes =
    period.type === "AUTUMN" ? [7, 8, 9, 10, 11] : [0, 1, 2, 3, 4, 5, 6];

  return monthIndexes.map((monthIndex) => ({
    monthIndex,
    year: period.year,
    title: getMonthTitle(monthIndex, t),
  }));
};

/**
 * Builds the semester period title.
 *
 * @param period semester period
 * @param t translation function
 * @returns period title
 */
export const getSemesterPeriodTitle = (
  period: PlannedPeriod,
  t: TFunction
): string =>
  period.type === "AUTUMN"
    ? t("labels.autumn", { ns: "common", year: period.year })
    : t("labels.spring", { ns: "common", year: period.year });

/**
 * Gets the current active period
 * @param periods periods
 * @returns current active period
 */
export const getCurrentActivePeriod = (periods: PlannedPeriod[]) => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  return periods.find(
    (period) =>
      period.year === currentYear &&
      period.type === "AUTUMN" &&
      currentMonth >= 7 &&
      currentMonth <= 11
  );
};

/**
 * Gets the current active period date range
 * @param periods periods
 * @returns current active period date range
 */
export const getCurrentActivePeriodDateRange = (periods: PlannedPeriod[]) => {
  const currentActivePeriod = getCurrentActivePeriod(periods);

  if (!currentActivePeriod) {
    return new Date();
  }

  const { year, type } = currentActivePeriod;

  return type === "AUTUMN" ? new Date(year, 7, 1) : new Date(year, 0, 0);
};
