import React, { useCallback } from "react";
import { useTranslation } from "react-i18next";
import Button from "~/components/general/button";
import {
  clampCustomPeriodDate,
  getCustomPeriodDateBounds,
  isPeriodEndDatePast,
  PeriodRange,
  PeriodYearGroup,
} from "../helper";
import PlannerPeriodSettingsRow from "./planner-period-settings-row";
import PlannerYearGroupPeriodFields, {
  YearGroupPeriodDraft,
} from "./planner-year-group-period-fields";

/**
 * PlannerPeriodSettingsYearGroupProps
 */
interface PlannerPeriodSettingsYearGroupProps {
  yearGroup: PeriodYearGroup;
  isEditing: boolean;
  draftPeriods: YearGroupPeriodDraft[];
  previousPeriodEnd?: string | null;
  nextPeriodStart?: string | null;
  errorKey: "required" | "order" | "overlap" | null;
  getPeriodTitle: (period: PeriodRange) => string;
  onEditYearGroup: (yearGroup: PeriodYearGroup) => void;
  onDateChange: (
    index: number,
    field: "start" | "end",
    date: Date | null
  ) => void;
  onSaveYearGroup: () => void;
  onCancelYearGroup: () => void;
}

/**
 * One academic year group in the custom period settings dialogs.
 *
 * @param props props
 * @returns JSX.Element
 */
const PlannerPeriodSettingsYearGroup: React.FC<
  PlannerPeriodSettingsYearGroupProps
> = (props) => {
  const {
    yearGroup,
    isEditing,
    draftPeriods,
    previousPeriodEnd,
    nextPeriodStart,
    errorKey,
    getPeriodTitle,
    onEditYearGroup,
    onDateChange,
    onSaveYearGroup,
    onCancelYearGroup,
  } = props;
  const { t } = useTranslation(["hops_new", "common"]);
  const canEditYearGroup = yearGroup.periods.some(
    (period) => !isPeriodEndDatePast(period.endDate)
  );

  /**
   * Handles year group edit click.
   */
  const handleEditYearGroupClick = useCallback(() => {
    onEditYearGroup(yearGroup);
  }, [onEditYearGroup, yearGroup]);

  /**
   * Handles save click.
   */
  const handleSaveClick = useCallback(() => {
    onSaveYearGroup();
  }, [onSaveYearGroup]);

  /**
   * Handles cancel click.
   */
  const handleCancelClick = useCallback(() => {
    onCancelYearGroup();
  }, [onCancelYearGroup]);

  /**
   * Clamps a changed period date so it cannot overlap neighbouring periods.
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

      const bounds = getCustomPeriodDateBounds(
        draftPeriods,
        index,
        previousPeriodEnd,
        nextPeriodStart
      );
      const minDate =
        field === "start" ? bounds.startMinDate : bounds.endMinDate;
      const maxDate =
        field === "start" ? bounds.startMaxDate : bounds.endMaxDate;

      onDateChange(index, field, clampCustomPeriodDate(date, minDate, maxDate));
    },
    [draftPeriods, nextPeriodStart, onDateChange, previousPeriodEnd]
  );

  return (
    <div
      className={
        isEditing
          ? "study-planner-settings__year-group study-planner-settings__year-group--editing"
          : "study-planner-settings__year-group"
      }
    >
      <div className="study-planner-settings__year-header">
        <h3 className="study-planner-settings__year-title">
          {yearGroup.title}
        </h3>
        {isEditing ? (
          <div className="study-planner-settings__year-actions">
            <Button
              buttonModifiers={["study-planner-settings-edit"]}
              onClick={handleSaveClick}
            >
              {t("actions.save")}
            </Button>
            <Button
              buttonModifiers={["study-planner-settings-edit"]}
              onClick={handleCancelClick}
            >
              {t("actions.cancel")}
            </Button>
          </div>
        ) : (
          canEditYearGroup && (
            <Button
              buttonModifiers={["study-planner-settings-edit"]}
              onClick={handleEditYearGroupClick}
            >
              {t("actions.editStudyPlannerYearGroup", { ns: "hops_new" })}
            </Button>
          )
        )}
      </div>
      {isEditing ? (
        <div className="study-planner-settings__year-edit">
          <div className="study-planner-settings__year-period-header">
            <span />
            <span>{t("labels.beginDate", { ns: "common" })}</span>
            <span>{t("labels.endDate", { ns: "common" })}</span>
          </div>
          {draftPeriods.map((period, index) => {
            const bounds = getCustomPeriodDateBounds(
              draftPeriods,
              index,
              previousPeriodEnd,
              nextPeriodStart
            );

            return (
              <PlannerYearGroupPeriodFields
                key={`${yearGroup.id}-${period.title}-${index}`}
                idPrefix={yearGroup.id}
                index={index}
                period={period}
                startMinDate={bounds.startMinDate}
                startMaxDate={bounds.startMaxDate}
                endMinDate={bounds.endMinDate}
                endMaxDate={bounds.endMaxDate}
                onDateChange={handleDateChange}
              />
            );
          })}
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
          {errorKey === "overlap" && (
            <p className="study-planner-settings__error">
              {t("labels.studyPlannerPeriodDateOverlap", { ns: "hops_new" })}
            </p>
          )}
        </div>
      ) : (
        yearGroup.periods.map((period) => (
          <PlannerPeriodSettingsRow
            key={period.id}
            period={period}
            title={getPeriodTitle(period)}
          />
        ))
      )}
    </div>
  );
};

export default PlannerPeriodSettingsYearGroup;
