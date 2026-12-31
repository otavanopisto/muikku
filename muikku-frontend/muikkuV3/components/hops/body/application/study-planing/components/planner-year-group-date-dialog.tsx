import Dialog from "~/components/general/dialog";
import React, { useCallback, useEffect, useState } from "react";
import Button from "~/components/general/button";
import { useTranslation } from "react-i18next";
import {
  CustomPeriodRule,
  formatCustomPeriodDate,
  parseCustomPeriodDate,
} from "../helper";
import PlannerYearGroupPeriodFields, {
  YearGroupPeriodDraft,
} from "./planner-year-group-period-fields";

export type { YearGroupPeriodDraft };

/**
 * PlannerYearGroupDateDialogProps
 */
interface PlannerYearGroupDateDialogProps {
  isOpen: boolean;
  title: string;
  periods: YearGroupPeriodDraft[];
  onSave: (periods: CustomPeriodRule[]) => void;
  onClose: () => void;
  overlapError?: boolean;
}

/**
 * Dialog for editing all custom period dates in one academic year.
 *
 * @param props props
 * @returns JSX.Element
 */
const PlannerYearGroupDateDialog: React.FC<PlannerYearGroupDateDialogProps> = (
  props
) => {
  const { isOpen, title, periods, onSave, onClose, overlapError } = props;
  const { t } = useTranslation(["hops_new", "common"]);
  const [draftPeriods, setDraftPeriods] =
    useState<YearGroupPeriodDraft[]>(periods);
  const [errorKey, setErrorKey] = useState<"required" | "order" | null>(null);

  /**
   * Resets dialog fields when the edited year group changes.
   */
  useEffect(() => {
    setDraftPeriods(periods);
    setErrorKey(null);
  }, [periods]);

  /**
   * Updates one draft period date.
   *
   * @param index period index
   * @param field start or end
   * @param date selected date
   */
  const handleDateChange = useCallback(
    (index: number, field: "start" | "end", date: Date | null) => {
      if (!date) {
        return;
      }

      setDraftPeriods((currentPeriods) =>
        currentPeriods.map((period, periodIndex) =>
          periodIndex === index
            ? { ...period, [field]: formatCustomPeriodDate(date) }
            : period
        )
      );
      setErrorKey(null);
    },
    []
  );

  /**
   * Handles save click.
   */
  const handleSaveClick = useCallback(() => {
    const nextRules: CustomPeriodRule[] = [];

    for (let index = 0; index < draftPeriods.length; index += 1) {
      const startDate = parseCustomPeriodDate(draftPeriods[index].start);
      const endDate = parseCustomPeriodDate(draftPeriods[index].end);

      if (!startDate || !endDate) {
        setErrorKey("required");
        return;
      }

      if (startDate > endDate) {
        setErrorKey("order");
        return;
      }

      nextRules.push({
        start: draftPeriods[index].start,
        end: draftPeriods[index].end,
      });
    }

    onSave(nextRules);
  }, [draftPeriods, onSave]);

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
        {draftPeriods.map((period, index) => (
          <PlannerYearGroupPeriodFields
            key={`${period.title}-${index}`}
            index={index}
            period={period}
            onDateChange={handleDateChange}
          />
        ))}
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
    [draftPeriods, errorKey, handleDateChange, overlapError, t]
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
      modifier="study-planner-year-group-date-dialog"
      title={title}
      onClose={onClose}
      content={dialogContent}
      footer={footer}
      closeOnOverlayClick={false}
      isOpen={isOpen}
    />
  );
};

export default PlannerYearGroupDateDialog;
