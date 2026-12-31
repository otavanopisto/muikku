import Dialog from "~/components/general/dialog";
import React, { useCallback, useMemo, useState } from "react";
import Button from "~/components/general/button";
import { useTranslation } from "react-i18next";
import { TFunction } from "i18next";
import { useDispatch, useSelector } from "react-redux";
import { StateType } from "~/reducers";
import { savePeriodViewPreference } from "~/actions/main-function/hops";
import { StudentDateInfo } from "~/reducers/hops";
import {
  buildCustomYearGroups,
  customPeriodRulesOverlap,
  formatCustomPeriodDate,
  getAdjacentYearPeriodBounds,
  isPeriodEndDatePast,
  parseCustomPeriodDrafts,
  PeriodRange,
  PeriodYearGroup,
  replaceCustomYearGroupRules,
  resolveCustomPeriodConfig,
  resolveStudyWindow,
} from "../helper";
import PlannerPeriodSettingsYearGroup from "./planner-period-settings-year-group";
import { YearGroupPeriodDraft } from "./planner-year-group-period-fields";

/**
 * PlannerYearGroupSettingsDialogProps
 */
interface PlannerYearGroupSettingsDialogProps {
  isOpen: boolean;
  yearGroupId: string | null;
  studentDateInfo: StudentDateInfo;
  studyProgramName: string;
  onClose: () => void;
}

/**
 * Returns a translated title for a generated period range.
 *
 * @param period period range
 * @param t translation function
 * @returns period title
 */
const getSettingsPeriodTitle = (period: PeriodRange, t: TFunction): string =>
  t("labels.studyPlannerJakso", {
    ns: "hops_new",
    number: period.labelParams?.number,
  });

/**
 * Builds editable date drafts from one academic year group.
 *
 * @param yearGroup academic year group
 * @param getPeriodTitle period title getter
 * @returns year group drafts
 */
const createYearGroupDrafts = (
  yearGroup: PeriodYearGroup,
  getPeriodTitle: (period: PeriodRange) => string
): YearGroupPeriodDraft[] =>
  yearGroup.periods.map((period) => ({
    title: getPeriodTitle(period),
    start: formatCustomPeriodDate(period.startDate),
    end: formatCustomPeriodDate(period.endDate),
    editable: !isPeriodEndDatePast(period.endDate),
  }));

/**
 * Dialog that shows and edits custom period dates for one academic year.
 *
 * @param props props
 * @returns JSX.Element
 */
const PlannerYearGroupSettingsDialog: React.FC<
  PlannerYearGroupSettingsDialogProps
> = (props) => {
  const { isOpen, yearGroupId, studentDateInfo, studyProgramName, onClose } =
    props;
  const { t } = useTranslation(["hops_new", "common"]);
  const dispatch = useDispatch();
  const periodViewPreference = useSelector(
    (state: StateType) => state.hopsNew.periodViewPreference
  );
  const [isEditing, setIsEditing] = useState(false);
  const [draftPeriods, setDraftPeriods] = useState<YearGroupPeriodDraft[]>([]);
  const [errorKey, setErrorKey] = useState<
    "required" | "order" | "overlap" | null
  >(null);

  const studyWindow = useMemo(
    () => resolveStudyWindow(studyProgramName, studentDateInfo),
    [studentDateInfo, studyProgramName]
  );
  const customConfig = useMemo(
    () =>
      resolveCustomPeriodConfig(periodViewPreference.customConfig, studyWindow),
    [periodViewPreference.customConfig, studyWindow]
  );
  const yearGroups = useMemo(
    () => buildCustomYearGroups(studyWindow, customConfig),
    [customConfig, studyWindow]
  );
  const yearGroup = useMemo(
    () => yearGroups.find((group) => group.id === yearGroupId) ?? null,
    [yearGroupId, yearGroups]
  );
  const adjacentBounds = useMemo(
    () =>
      yearGroupId
        ? getAdjacentYearPeriodBounds(yearGroups, yearGroupId)
        : { previousPeriodEnd: null, nextPeriodStart: null },
    [yearGroupId, yearGroups]
  );

  /**
   * Returns a translated period title.
   *
   * @param period period range
   * @returns period title
   */
  const getPeriodTitle = useCallback(
    (period: PeriodRange) => getSettingsPeriodTitle(period, t),
    [t]
  );

  /**
   * Starts inline editing for the academic year shown in the dialog.
   *
   * @param nextYearGroup academic year group
   */
  const handleEditYearGroup = useCallback(
    (nextYearGroup: PeriodYearGroup) => {
      if (
        !nextYearGroup.periods.some(
          (period) => !isPeriodEndDatePast(period.endDate)
        )
      ) {
        return;
      }

      setErrorKey(null);
      setIsEditing(true);
      setDraftPeriods(createYearGroupDrafts(nextYearGroup, getPeriodTitle));
    },
    [getPeriodTitle]
  );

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
          periodIndex === index && period.editable
            ? { ...period, [field]: formatCustomPeriodDate(date) }
            : period
        )
      );
      setErrorKey(null);
    },
    []
  );

  /**
   * Cancels inline year group editing and returns to the read-only view.
   */
  const handleCancelYearGroup = useCallback(() => {
    setIsEditing(false);
    setDraftPeriods([]);
    setErrorKey(null);
  }, []);

  /**
   * Saves the edited academic year and switches the planner to the custom view.
   */
  const handleSaveYearGroup = useCallback(() => {
    if (!yearGroup) {
      return;
    }

    const parsedDrafts = parseCustomPeriodDrafts(draftPeriods);

    if (parsedDrafts.error) {
      setErrorKey(parsedDrafts.error);
      return;
    }

    const nextRules = yearGroup.periods.map((period, index) =>
      isPeriodEndDatePast(period.endDate)
        ? {
            start: formatCustomPeriodDate(period.startDate),
            end: formatCustomPeriodDate(period.endDate),
          }
        : parsedDrafts.rules[index]
    );

    const nextConfig = replaceCustomYearGroupRules(
      customConfig,
      yearGroup.id,
      nextRules
    );

    if (
      nextConfig.periods.some((period) => period.start > period.end) ||
      customPeriodRulesOverlap(nextConfig.periods)
    ) {
      setErrorKey("overlap");
      return;
    }

    dispatch(
      savePeriodViewPreference({
        activeView: "custom",
        customConfig: nextConfig,
      })
    );
    setIsEditing(false);
    setDraftPeriods([]);
    setErrorKey(null);
  }, [customConfig, dispatch, draftPeriods, yearGroup]);

  /**
   * Closes the year settings dialog and clears inline editing state.
   */
  const handleCloseClick = useCallback(() => {
    setIsEditing(false);
    setDraftPeriods([]);
    setErrorKey(null);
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
        {yearGroup && (
          <PlannerPeriodSettingsYearGroup
            yearGroup={yearGroup}
            isEditing={isEditing}
            draftPeriods={draftPeriods}
            previousPeriodEnd={adjacentBounds.previousPeriodEnd}
            nextPeriodStart={adjacentBounds.nextPeriodStart}
            errorKey={errorKey}
            getPeriodTitle={getPeriodTitle}
            onEditYearGroup={handleEditYearGroup}
            onDateChange={handleDateChange}
            onSaveYearGroup={handleSaveYearGroup}
            onCancelYearGroup={handleCancelYearGroup}
          />
        )}
      </div>
    ),
    [
      adjacentBounds.nextPeriodStart,
      adjacentBounds.previousPeriodEnd,
      draftPeriods,
      errorKey,
      getPeriodTitle,
      handleCancelYearGroup,
      handleDateChange,
      handleEditYearGroup,
      handleSaveYearGroup,
      isEditing,
      yearGroup,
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
        <Button
          buttonModifiers={["standard-cancel", "cancel"]}
          onClick={handleCloseClick}
        >
          {t("actions.close")}
        </Button>
      </div>
    ),
    [handleCloseClick, t]
  );

  return (
    <Dialog
      modifier="study-planner-year-settings-dialog"
      title={
        yearGroup
          ? yearGroup.title
          : t("labels.studyPlannerPeriodSettings", { ns: "hops_new" })
      }
      onClose={handleCloseClick}
      content={dialogContent}
      footer={footer}
      closeOnOverlayClick={false}
      isOpen={isOpen}
    />
  );
};

export default PlannerYearGroupSettingsDialog;
