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
  editable: boolean;
}

/**
 * PlannerYearGroupPeriodFieldsProps
 */
interface PlannerYearGroupPeriodFieldsProps {
  idPrefix: string;
  index: number;
  period: YearGroupPeriodDraft;
  startMinDate?: Date;
  startMaxDate?: Date;
  endMinDate?: Date;
  endMaxDate?: Date;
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
  const {
    idPrefix,
    index,
    period,
    startMinDate,
    startMaxDate,
    endMinDate,
    endMaxDate,
    onDateChange,
  } = props;
  const isDisabled = !period.editable;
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
      <div className="study-planner-settings__date-field">
        <label
          className="study-planner-settings__date-label"
          htmlFor={`customYearPeriodStartDate-${idPrefix}-${index}`}
        >
          {t("labels.beginDate", { ns: "common" })}
        </label>
        <DatePicker
          id={`customYearPeriodStartDate-${idPrefix}-${index}`}
          className="study-planner-settings__date-input"
          wrapperClassName="react-datepicker-override"
          selected={parseCustomPeriodDate(period.start)}
          onChange={handleStartDateChange}
          dateFormat="dd.MM.yyyy"
          locale={outputCorrectDatePickerLocale(localize.language)}
          portalId="study-planner-settings-datepicker-portal"
          popperClassName="study-planner-settings__datepicker-popper"
          disabled={isDisabled}
          minDate={startMinDate}
          maxDate={startMaxDate}
        />
      </div>
      <div className="study-planner-settings__date-field">
        <label
          className="study-planner-settings__date-label"
          htmlFor={`customYearPeriodEndDate-${idPrefix}-${index}`}
        >
          {t("labels.endDate", { ns: "common" })}
        </label>
        <DatePicker
          id={`customYearPeriodEndDate-${idPrefix}-${index}`}
          className="study-planner-settings__date-input"
          wrapperClassName="react-datepicker-override"
          selected={parseCustomPeriodDate(period.end)}
          onChange={handleEndDateChange}
          dateFormat="dd.MM.yyyy"
          locale={outputCorrectDatePickerLocale(localize.language)}
          portalId="study-planner-settings-datepicker-portal"
          popperClassName="study-planner-settings__datepicker-popper"
          disabled={isDisabled}
          minDate={endMinDate}
          maxDate={endMaxDate}
        />
      </div>
    </div>
  );
};

export default PlannerYearGroupPeriodFields;
