import Dialog from "~/components/general/dialog";
import React, { useCallback, useEffect, useState } from "react";
import Button from "~/components/general/button";
import { useTranslation } from "react-i18next";
import DatePicker from "react-datepicker";
import { localize } from "~/locales/i18n";
import { outputCorrectDatePickerLocale } from "~/helper-functions/locale";
import {
  CustomPeriodRule,
  formatCustomPeriodDate,
  parseCustomPeriodDate,
} from "../helper";

/**
 * PlannerPeriodDateDialogProps
 */
interface PlannerPeriodDateDialogProps {
  isOpen: boolean;
  title: string;
  period: CustomPeriodRule | null;
  onSave: (period: CustomPeriodRule) => void;
  onClose: () => void;
  overlapError?: boolean;
}

/**
 * Dialog for editing one custom period date range.
 *
 * @param props props
 * @returns JSX.Element
 */
const PlannerPeriodDateDialog: React.FC<PlannerPeriodDateDialogProps> = (
  props
) => {
  const { isOpen, title, period, onSave, onClose, overlapError } = props;
  const { t } = useTranslation(["hops_new", "common"]);
  const [startDate, setStartDate] = useState<Date | null>(
    period ? parseCustomPeriodDate(period.start) : null
  );
  const [endDate, setEndDate] = useState<Date | null>(
    period ? parseCustomPeriodDate(period.end) : null
  );
  const [errorKey, setErrorKey] = useState<"required" | "order" | null>(null);

  /**
   * Resets dialog fields when the edited period changes.
   */
  useEffect(() => {
    setStartDate(period ? parseCustomPeriodDate(period.start) : null);
    setEndDate(period ? parseCustomPeriodDate(period.end) : null);
    setErrorKey(null);
  }, [period]);

  /**
   * Handles start date change.
   *
   * @param date selected date
   */
  const handleStartDateChange = useCallback((date: Date | null) => {
    setStartDate(date);
    setErrorKey(null);
  }, []);

  /**
   * Handles end date change.
   *
   * @param date selected date
   */
  const handleEndDateChange = useCallback((date: Date | null) => {
    setEndDate(date);
    setErrorKey(null);
  }, []);

  /**
   * Handles save click.
   */
  const handleSaveClick = useCallback(() => {
    if (!startDate || !endDate) {
      setErrorKey("required");
      return;
    }

    if (startDate > endDate) {
      setErrorKey("order");
      return;
    }

    onSave({
      start: formatCustomPeriodDate(startDate),
      end: formatCustomPeriodDate(endDate),
    });
  }, [endDate, onSave, startDate]);

  /**
   * Handles cancel click.
   */
  const handleCancelClick = useCallback(() => {
    onClose();
  }, [onClose]);

  /**
   * Renders dialog content.
   *
   * @returns dialog content
   */
  const dialogContent = useCallback(
    () => (
      <div className="study-planner-settings">
        <div className="hops__form-element-container">
          <label className="hops__label" htmlFor="customPeriodStartDate">
            {t("labels.beginDate", { ns: "common" })}
          </label>
          <DatePicker
            id="customPeriodStartDate"
            className="hops__input"
            wrapperClassName="react-datepicker-override"
            selected={startDate}
            onChange={handleStartDateChange}
            dateFormat="dd.MM.yyyy"
            locale={outputCorrectDatePickerLocale(localize.language)}
          />
        </div>
        <div className="hops__form-element-container">
          <label className="hops__label" htmlFor="customPeriodEndDate">
            {t("labels.endDate", { ns: "common" })}
          </label>
          <DatePicker
            id="customPeriodEndDate"
            className="hops__input"
            wrapperClassName="react-datepicker-override"
            selected={endDate}
            onChange={handleEndDateChange}
            dateFormat="dd.MM.yyyy"
            locale={outputCorrectDatePickerLocale(localize.language)}
          />
        </div>
        {errorKey === "required" && (
          <p className="study-planner-settings__error">
            {t("labels.studyPlannerPeriodDateRequired", { ns: "hops_new" })}
          </p>
        )}
        {errorKey === "order" && (
          <p className="study-planner-settings__error">
            {t("labels.studyPlannerPeriodDateOrder", { ns: "hops_new" })}
          </p>
        )}
        {overlapError && (
          <p className="study-planner-settings__error">
            {t("labels.studyPlannerPeriodDateOverlap", { ns: "hops_new" })}
          </p>
        )}
      </div>
    ),
    [
      endDate,
      errorKey,
      handleEndDateChange,
      handleStartDateChange,
      overlapError,
      startDate,
      t,
    ]
  );

  /**
   * Renders dialog footer.
   *
   * @returns dialog footer
   */
  const footer = useCallback(
    () => (
      <div className="dialog__button-set">
        <Button buttonModifiers={["standard-ok"]} onClick={handleSaveClick}>
          {t("actions.save")}
        </Button>
        <Button
          buttonModifiers={["standard-cancel", "cancel"]}
          onClick={handleCancelClick}
        >
          {t("actions.cancel")}
        </Button>
      </div>
    ),
    [handleCancelClick, handleSaveClick, t]
  );

  return (
    <Dialog
      modifier="study-planner-period-date-dialog"
      disableScroll={true}
      title={title}
      onClose={onClose}
      content={dialogContent}
      footer={footer}
      closeOnOverlayClick={false}
      isOpen={isOpen}
    />
  );
};

export default PlannerPeriodDateDialog;
