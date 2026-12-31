/**
 * Academic-year relative jakso preset.
 * Months are 1-based. End dates earlier than start dates belong to the next year.
 */
export interface JaksoPresetPeriod {
  number: number;
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
}

/**
 * Five-period upper-secondary preset used until school-specific dates exist.
 * Periods cover the full academic year so mock data does not create gaps.
 */
export const FIVE_PERIOD_PRESET: JaksoPresetPeriod[] = [
  { number: 1, startMonth: 8, startDay: 1, endMonth: 9, endDay: 30 },
  { number: 2, startMonth: 10, startDay: 1, endMonth: 11, endDay: 30 },
  { number: 3, startMonth: 12, startDay: 1, endMonth: 1, endDay: 31 },
  { number: 4, startMonth: 2, startDay: 1, endMonth: 3, endDay: 31 },
  { number: 5, startMonth: 4, startDay: 1, endMonth: 7, endDay: 31 },
];

/**
 * Six-period upper-secondary preset used until school-specific dates exist.
 * Periods cover the full academic year so mock data does not create gaps.
 */
export const SIX_PERIOD_PRESET: JaksoPresetPeriod[] = [
  { number: 1, startMonth: 8, startDay: 1, endMonth: 9, endDay: 15 },
  { number: 2, startMonth: 9, startDay: 16, endMonth: 10, endDay: 31 },
  { number: 3, startMonth: 11, startDay: 1, endMonth: 12, endDay: 15 },
  { number: 4, startMonth: 12, startDay: 16, endMonth: 1, endDay: 31 },
  { number: 5, startMonth: 2, startDay: 1, endMonth: 3, endDay: 31 },
  { number: 6, startMonth: 4, startDay: 1, endMonth: 7, endDay: 31 },
];
