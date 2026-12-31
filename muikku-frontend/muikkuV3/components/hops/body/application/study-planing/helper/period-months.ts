import { TFunction } from "i18next";
import { PeriodMonthSlot } from "./period-view";

const MONTH_LABEL_KEYS = [
  "labels.month_january",
  "labels.month_february",
  "labels.month_march",
  "labels.month_april",
  "labels.month_may",
  "labels.month_june",
  "labels.month_july",
  "labels.month_august",
  "labels.month_september",
  "labels.month_october",
  "labels.month_november",
  "labels.month_december",
] as const;

/**
 * Gets a translated month title by calendar month index.
 *
 * @param monthIndex month index from 0 to 11
 * @param t translation function
 * @returns month title
 */
export const getMonthTitle = (monthIndex: number, t: TFunction): string =>
  t(MONTH_LABEL_KEYS[monthIndex], { ns: "common" });

/**
 * Builds month slots that overlap a period date range.
 * Partial months are included because a period can start or end mid-month.
 *
 * @param startDate period start date
 * @param endDate period end date
 * @param t translation function
 * @returns month slots
 */
export const getPeriodRangeMonths = (
  startDate: Date,
  endDate: Date,
  t: TFunction
): PeriodMonthSlot[] => {
  const months: PeriodMonthSlot[] = [];
  const cursor = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
  const lastMonth = new Date(endDate.getFullYear(), endDate.getMonth(), 1);

  while (cursor.getTime() <= lastMonth.getTime()) {
    months.push({
      monthIndex: cursor.getMonth(),
      year: cursor.getFullYear(),
      title: getMonthTitle(cursor.getMonth(), t),
    });
    cursor.setMonth(cursor.getMonth() + 1);
  }

  return months;
};

/**
 * Builds a drop date for a month slot.
 * The date stays inside the optional period range so a mid-month period
 * still receives items dropped onto a partial month.
 *
 * @param year calendar year
 * @param monthIndex month index from 0 to 11
 * @param periodStartDate optional period start
 * @param periodEndDate optional period end
 * @returns drop date
 */
export const getMonthDropDate = (
  year: number,
  monthIndex: number,
  periodStartDate?: Date,
  periodEndDate?: Date
): Date => {
  const dropDate = new Date(year, monthIndex, 1);

  if (periodStartDate) {
    const rangeStart = new Date(periodStartDate);
    rangeStart.setHours(0, 0, 0, 0);
    if (dropDate < rangeStart) {
      dropDate.setTime(rangeStart.getTime());
    }
  }

  if (periodEndDate) {
    const rangeEnd = new Date(periodEndDate);
    rangeEnd.setHours(0, 0, 0, 0);
    if (dropDate > rangeEnd) {
      dropDate.setTime(rangeEnd.getTime());
    }
  }

  dropDate.setMinutes(-dropDate.getTimezoneOffset());
  return dropDate;
};
