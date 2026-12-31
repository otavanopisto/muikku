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
 */
export const FIVE_PERIOD_PRESET: JaksoPresetPeriod[] = [
  { number: 1, startMonth: 8, startDay: 8, endMonth: 10, endDay: 2 },
  { number: 2, startMonth: 10, startDay: 5, endMonth: 11, endDay: 27 },
  { number: 3, startMonth: 11, startDay: 30, endMonth: 1, endDay: 22 },
  { number: 4, startMonth: 1, startDay: 25, endMonth: 3, endDay: 12 },
  { number: 5, startMonth: 3, startDay: 15, endMonth: 5, endDay: 29 },
];

/**
 * Six-period upper-secondary preset used until school-specific dates exist.
 */
export const SIX_PERIOD_PRESET: JaksoPresetPeriod[] = [
  { number: 1, startMonth: 8, startDay: 8, endMonth: 9, endDay: 18 },
  { number: 2, startMonth: 9, startDay: 21, endMonth: 11, endDay: 6 },
  { number: 3, startMonth: 11, startDay: 9, endMonth: 12, endDay: 18 },
  { number: 4, startMonth: 1, startDay: 7, endMonth: 2, endDay: 19 },
  { number: 5, startMonth: 2, startDay: 22, endMonth: 4, endDay: 9 },
  { number: 6, startMonth: 4, startDay: 12, endMonth: 5, endDay: 29 },
];
