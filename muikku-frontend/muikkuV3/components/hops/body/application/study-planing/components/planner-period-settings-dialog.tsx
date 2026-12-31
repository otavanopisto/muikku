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
 * PlannerPeriodSettingsDialogProps
 */
interface PlannerPeriodSettingsDialogProps {
  isOpen: boolean;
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
 * Settings dialog that lists custom period date ranges.
 *
 * @param props props
 * @returns JSX.Element
 */
const PlannerPeriodSettingsDialog: React.FC<
  PlannerPeriodSettingsDialogProps
> = (props) => {
  const { isOpen, studentDateInfo, studyProgramName, onClose } = props;
  const { t } = useTranslation(["hops_new", "common"]);
  const dispatch = useDispatch();
  const periodViewPreference = useSelector(
    (state: StateType) => state.hopsNew.periodViewPreference
  );
  const [editingYearGroupId, setEditingYearGroupId] = useState<string | null>(
    null
  );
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
   * Saves updated custom config and switches the planner to the custom view.
   *
   * @param nextConfig updated custom config
   * @returns true if the config was saved
   */
  const saveCustomConfig = useCallback(
    (nextConfig: typeof customConfig) => {
      if (
        nextConfig.periods.some((period) => period.start > period.end) ||
        customPeriodRulesOverlap(nextConfig.periods)
      ) {
        setErrorKey("overlap");
        return false;
      }

      dispatch(
        savePeriodViewPreference({
          activeView: "custom",
          customConfig: nextConfig,
        })
      );
      setErrorKey(null);
      return true;
    },
    [dispatch]
  );

  /**
   * Starts inline editing for one academic year.
   *
   * @param yearGroup academic year group
   */
  const handleEditYearGroup = useCallback(
    (yearGroup: PeriodYearGroup) => {
      if (
        !yearGroup.periods.some(
          (period) => !isPeriodEndDatePast(period.endDate)
        )
      ) {
        return;
      }

      setErrorKey(null);
      setEditingYearGroupId(yearGroup.id);
      setDraftPeriods(createYearGroupDrafts(yearGroup, getPeriodTitle));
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
   * Cancels inline year group editing.
   */
  const handleCancelYearGroup = useCallback(() => {
    setEditingYearGroupId(null);
    setDraftPeriods([]);
    setErrorKey(null);
  }, []);

  /**
   * Saves all edited period date ranges for the year currently being edited.
   */
  const handleSaveYearGroup = useCallback(() => {
    if (!editingYearGroupId) {
      return;
    }

    const editingYearGroup = yearGroups.find(
      (yearGroup) => yearGroup.id === editingYearGroupId
    );

    if (!editingYearGroup) {
      return;
    }

    const parsedDrafts = parseCustomPeriodDrafts(draftPeriods);

    if (parsedDrafts.error) {
      setErrorKey(parsedDrafts.error);
      return;
    }

    const nextRules = editingYearGroup.periods.map((period, index) =>
      isPeriodEndDatePast(period.endDate)
        ? {
            start: formatCustomPeriodDate(period.startDate),
            end: formatCustomPeriodDate(period.endDate),
          }
        : parsedDrafts.rules[index]
    );

    const saved = saveCustomConfig(
      replaceCustomYearGroupRules(customConfig, editingYearGroupId, nextRules)
    );

    if (saved) {
      setEditingYearGroupId(null);
      setDraftPeriods([]);
    }
  }, [
    customConfig,
    draftPeriods,
    editingYearGroupId,
    saveCustomConfig,
    yearGroups,
  ]);

  /**
   * Closes the settings dialog and clears inline editing state.
   */
  const handleCloseClick = useCallback(() => {
    setEditingYearGroupId(null);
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
        {yearGroups.map((yearGroup) => {
          const adjacentBounds = getAdjacentYearPeriodBounds(
            yearGroups,
            yearGroup.id
          );

          return (
            <PlannerPeriodSettingsYearGroup
              key={yearGroup.id}
              yearGroup={yearGroup}
              isEditing={editingYearGroupId === yearGroup.id}
              draftPeriods={
                editingYearGroupId === yearGroup.id ? draftPeriods : []
              }
              previousPeriodEnd={adjacentBounds.previousPeriodEnd}
              nextPeriodStart={adjacentBounds.nextPeriodStart}
              errorKey={editingYearGroupId === yearGroup.id ? errorKey : null}
              getPeriodTitle={getPeriodTitle}
              onEditYearGroup={handleEditYearGroup}
              onDateChange={handleDateChange}
              onSaveYearGroup={handleSaveYearGroup}
              onCancelYearGroup={handleCancelYearGroup}
            />
          );
        })}
      </div>
    ),
    [
      draftPeriods,
      editingYearGroupId,
      errorKey,
      getPeriodTitle,
      handleCancelYearGroup,
      handleDateChange,
      handleEditYearGroup,
      handleSaveYearGroup,
      yearGroups,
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
      modifier="study-planner-period-settings-dialog"
      title={t("labels.studyPlannerPeriodSettings", { ns: "hops_new" })}
      onClose={handleCloseClick}
      content={dialogContent}
      footer={footer}
      closeOnOverlayClick={false}
      isOpen={isOpen}
    />
  );
};

export default PlannerPeriodSettingsDialog;
