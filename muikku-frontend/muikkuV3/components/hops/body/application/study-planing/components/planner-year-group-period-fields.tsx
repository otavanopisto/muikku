import React, { useCallback } from "react";
import { useTranslation } from "react-i18next";
import DatePicker from "react-datepicker";
import { localize } from "~/locales/i18n";
import { outputCorrectDatePickerLocale } from "~/helper-functions/locale";
import { parseCustomPeriodDate } from "../helper";

/**
 * Year group period draft used by the bundled editor.
 */
export interface YearGroupPeriodDraft {
  title: string;
  start: string;
  end: string;
}

/**
 * PlannerYearGroupPeriodFieldsProps
 */
interface PlannerYearGroupPeriodFieldsProps {
  index: number;
  period: YearGroupPeriodDraft;
  onDateChange: (
    index: number,
    field: "start" | "end",
    date: Date | null
  ) => void;
}

/**
 * Date fields for one period inside the year group editor.
 *
 * @param props props
 * @returns JSX.Element
 */
const PlannerYearGroupPeriodFields: React.FC<
  PlannerYearGroupPeriodFieldsProps
> = (props) => {
  const { index, period, onDateChange } = props;
  const { t } = useTranslation(["common"]);

  /**
   * Handles start date change.
   *
   * @param date selected date
   */
  const handleStartDateChange = useCallback(
    (date: Date | null) => {
      onDateChange(index, "start", date);
    },
    [index, onDateChange]
  );

  /**
   * Handles end date change.
   *
   * @param date selected date
   */
  const handleEndDateChange = useCallback(
    (date: Date | null) => {
      onDateChange(index, "end", date);
    },
    [index, onDateChange]
  );

  return (
    <div className="study-planner-settings__year-period">
      <div className="study-planner-settings__period-title">{period.title}</div>
      <div className="hops__form-element-container">
        <label
          className="hops__label"
          htmlFor={`customYearPeriodStartDate-${index}`}
        >
          {t("labels.beginDate", { ns: "common" })}
        </label>
        <DatePicker
          id={`customYearPeriodStartDate-${index}`}
          className="hops__input"
          wrapperClassName="react-datepicker-override"
          selected={parseCustomPeriodDate(period.start)}
          onChange={handleStartDateChange}
          dateFormat="dd.MM.yyyy"
          locale={outputCorrectDatePickerLocale(localize.language)}
        />
      </div>
      <div className="hops__form-element-container">
        <label
          className="hops__label"
          htmlFor={`customYearPeriodEndDate-${index}`}
        >
          {t("labels.endDate", { ns: "common" })}
        </label>
        <DatePicker
          id={`customYearPeriodEndDate-${index}`}
          className="hops__input"
          wrapperClassName="react-datepicker-override"
          selected={parseCustomPeriodDate(period.end)}
          onChange={handleEndDateChange}
          dateFormat="dd.MM.yyyy"
          locale={outputCorrectDatePickerLocale(localize.language)}
        />
      </div>
    </div>
  );
};

export default PlannerYearGroupPeriodFields;
