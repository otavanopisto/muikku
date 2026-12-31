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
  buildPeriodYearGroups,
  customPeriodRulesOverlap,
  formatCustomPeriodDate,
  PeriodRange,
  PeriodYearGroup,
  replaceCustomPeriodRule,
  replaceCustomYearGroupRules,
  resolveCustomPeriodConfig,
  resolveStudyWindow,
} from "../helper";
import PlannerPeriodDateDialog from "./planner-period-date-dialog";
import PlannerPeriodSettingsYearGroup from "./planner-period-settings-year-group";
import PlannerYearGroupDateDialog, {
  YearGroupPeriodDraft,
} from "./planner-year-group-date-dialog";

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
const getSettingsPeriodTitle = (period: PeriodRange, t: TFunction): string => {
  if (period.isGap) {
    return t("labels.studyPlannerOtherDates", { ns: "hops_new" });
  }

  return t("labels.studyPlannerJakso", {
    ns: "hops_new",
    number: period.labelParams?.number,
  });
};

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
  const [editingPeriod, setEditingPeriod] = useState<PeriodRange | null>(null);
  const [editingYearGroup, setEditingYearGroup] =
    useState<PeriodYearGroup | null>(null);
  const [errorVisible, setErrorVisible] = useState(false);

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
    () => buildPeriodYearGroups("custom", studyWindow, customConfig),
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
        setErrorVisible(true);
        return false;
      }

      dispatch(
        savePeriodViewPreference({
          activeView: "custom",
          customConfig: nextConfig,
        })
      );
      setErrorVisible(false);
      return true;
    },
    [dispatch]
  );

  /**
   * Opens the individual period editor.
   *
   * @param period period range
   */
  const handleEditPeriod = useCallback((period: PeriodRange) => {
    setErrorVisible(false);
    setEditingPeriod(period);
  }, []);

  /**
   * Opens the year group editor.
   *
   * @param yearGroup academic year group
   */
  const handleEditYearGroup = useCallback((yearGroup: PeriodYearGroup) => {
    setErrorVisible(false);
    setEditingYearGroup(yearGroup);
  }, []);

  /**
   * Closes the individual period editor.
   */
  const handleClosePeriodDialog = useCallback(() => {
    setEditingPeriod(null);
  }, []);

  /**
   * Closes the year group editor.
   */
  const handleCloseYearGroupDialog = useCallback(() => {
    setEditingYearGroup(null);
  }, []);

  /**
   * Saves one edited period date range.
   *
   * @param nextRule updated period rule
   */
  const handleSavePeriod = useCallback(
    (nextRule: { start: string; end: string }) => {
      if (!editingPeriod) {
        return;
      }

      const saved = saveCustomConfig(
        replaceCustomPeriodRule(
          customConfig,
          {
            start: formatCustomPeriodDate(editingPeriod.startDate),
            end: formatCustomPeriodDate(editingPeriod.endDate),
          },
          nextRule
        )
      );

      if (saved) {
        setEditingPeriod(null);
      }
    },
    [customConfig, editingPeriod, saveCustomConfig]
  );

  /**
   * Saves all edited period date ranges for one academic year.
   *
   * @param nextRules updated year group rules
   */
  const handleSaveYearGroup = useCallback(
    (nextRules: { start: string; end: string }[]) => {
      if (!editingYearGroup) {
        return;
      }

      const saved = saveCustomConfig(
        replaceCustomYearGroupRules(
          customConfig,
          editingYearGroup.id,
          nextRules
        )
      );

      if (saved) {
        setEditingYearGroup(null);
      }
    },
    [customConfig, editingYearGroup, saveCustomConfig]
  );

  /**
   * Handles close click.
   */
  const handleCloseClick = useCallback(() => {
    onClose();
  }, [onClose]);

  const editingPeriodRule = editingPeriod
    ? {
        start: formatCustomPeriodDate(editingPeriod.startDate),
        end: formatCustomPeriodDate(editingPeriod.endDate),
      }
    : null;

  const yearGroupDrafts: YearGroupPeriodDraft[] = editingYearGroup
    ? editingYearGroup.periods
        .filter((period) => !period.isGap)
        .map((period) => ({
          title: getPeriodTitle(period),
          start: formatCustomPeriodDate(period.startDate),
          end: formatCustomPeriodDate(period.endDate),
        }))
    : [];

  /**
   * Renders dialog content.
   *
   * @returns dialog content
   */
  const dialogContent = useCallback(
    () => (
      <div className="study-planner-settings">
        {yearGroups.map((yearGroup) => (
          <PlannerPeriodSettingsYearGroup
            key={yearGroup.id}
            yearGroup={yearGroup}
            getPeriodTitle={getPeriodTitle}
            onEditPeriod={handleEditPeriod}
            onEditYearGroup={handleEditYearGroup}
          />
        ))}
        {errorVisible && (
          <p className="study-planner-settings__error">
            {t("labels.studyPlannerPeriodDateOverlap", { ns: "hops_new" })}
          </p>
        )}
      </div>
    ),
    [
      errorVisible,
      getPeriodTitle,
      handleEditPeriod,
      handleEditYearGroup,
      t,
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
    <>
      <Dialog
        modifier="study-planner-period-settings-dialog"
        title={t("labels.studyPlannerPeriodSettings", { ns: "hops_new" })}
        onClose={onClose}
        content={dialogContent}
        footer={footer}
        closeOnOverlayClick={false}
        isOpen={isOpen}
      />
      <PlannerPeriodDateDialog
        isOpen={!!editingPeriod}
        title={
          editingPeriod
            ? getPeriodTitle(editingPeriod)
            : t("labels.studyPlannerPeriodSettings", { ns: "hops_new" })
        }
        period={editingPeriodRule}
        onSave={handleSavePeriod}
        onClose={handleClosePeriodDialog}
        overlapError={errorVisible}
      />
      <PlannerYearGroupDateDialog
        isOpen={!!editingYearGroup}
        title={
          editingYearGroup
            ? editingYearGroup.title
            : t("labels.studyPlannerPeriodSettings", { ns: "hops_new" })
        }
        periods={yearGroupDrafts}
        onSave={handleSaveYearGroup}
        onClose={handleCloseYearGroupDialog}
        overlapError={errorVisible}
      />
    </>
  );
};

export default PlannerPeriodSettingsDialog;
