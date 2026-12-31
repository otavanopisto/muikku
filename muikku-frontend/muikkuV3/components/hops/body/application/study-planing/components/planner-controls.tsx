import * as React from "react";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import Button, { IconButton } from "~/components/general/button";
import {
  PERIOD_GROUPING_OPTIONS,
  PERIOD_VIEW_OPTIONS,
  PeriodGrouping,
  PeriodViewId,
} from "../helper/period-view";

/**
 * PlannerControlsProps
 */
interface PlannerControlsProps {
  fullScreen: boolean;
  periodView: PeriodViewId;
  periodGrouping: PeriodGrouping;
  onViewChange: (view: "list" | "table") => void;
  onPeriodViewChange: (view: PeriodViewId) => void;
  onPeriodGroupingChange: (grouping: PeriodGrouping) => void;
  onPeriodChange: (direction: "prev" | "next") => void;
  onFullScreen: () => void;
  onOpenSettings: () => void;
  onShowPlanStatus?: () => void;
}

/**
 * PlannerControls
 * @param props props
 * @returns JSX.Element
 */
export const PlannerControls: React.FC<PlannerControlsProps> = (props) => {
  const {
    fullScreen,
    periodView,
    periodGrouping,
    onPeriodViewChange,
    onPeriodGroupingChange,
    onPeriodChange,
    onFullScreen,
    onOpenSettings,
  } = props;
  const { t } = useTranslation(["hops_new"]);

  const periodViewLabels: Record<PeriodViewId, string> = {
    semester: t("labels.studyPlannerPeriodViewSemester", { ns: "hops_new" }),
    "five-period": t("labels.studyPlannerPeriodViewFive", { ns: "hops_new" }),
    "six-period": t("labels.studyPlannerPeriodViewSix", { ns: "hops_new" }),
    custom: t("labels.studyPlannerPeriodViewCustom", { ns: "hops_new" }),
  };

  const periodGroupingLabels: Record<PeriodGrouping, string> = {
    months: t("labels.studyPlannerPeriodGroupingMonths", { ns: "hops_new" }),
    period: t("labels.studyPlannerPeriodGroupingPeriod", { ns: "hops_new" }),
  };

  /**
   * Handles period view button click
   *
   * @param viewId period view id
   */
  const handlePeriodViewClick = useCallback(
    (viewId: PeriodViewId) => {
      onPeriodViewChange(viewId);
    },
    [onPeriodViewChange]
  );

  /**
   * Handles period grouping button click
   *
   * @param grouping period grouping
   */
  const handlePeriodGroupingClick = useCallback(
    (grouping: PeriodGrouping) => {
      onPeriodGroupingChange(grouping);
    },
    [onPeriodGroupingChange]
  );

  /**
   * Handles settings button click
   */
  const handleOpenSettingsClick = useCallback(() => {
    onOpenSettings();
  }, [onOpenSettings]);

  return (
    <div className="study-planner__controls">
      <div className="study-planner__control-buttons">
        <IconButton
          icon={fullScreen ? "fullscreen-exit" : "fullscreen"}
          onClick={onFullScreen}
        />
        <IconButton
          icon="pencil"
          title={t("labels.studyPlannerPeriodSettings", { ns: "hops_new" })}
          onClick={handleOpenSettingsClick}
        />
        <div className="study-planner__period-view-buttons">
          {PERIOD_VIEW_OPTIONS.map((viewId) => (
            <Button
              key={viewId}
              buttonModifiers={[
                "study-planner-period-view",
                periodView === viewId ? "study-planner-period-view-active" : "",
              ].filter(Boolean)}
              onClick={() => handlePeriodViewClick(viewId)}
            >
              {periodViewLabels[viewId]}
            </Button>
          ))}
        </div>
        <div className="study-planner__period-view-buttons">
          {PERIOD_GROUPING_OPTIONS.map((grouping) => (
            <Button
              key={grouping}
              buttonModifiers={[
                "study-planner-period-view",
                periodGrouping === grouping
                  ? "study-planner-period-view-active"
                  : "",
              ].filter(Boolean)}
              onClick={() => handlePeriodGroupingClick(grouping)}
            >
              {periodGroupingLabels[grouping]}
            </Button>
          ))}
        </div>
      </div>
      <div className="study-planner__period-navigation">
        <IconButton icon="arrow-left" onClick={() => onPeriodChange("prev")} />
        <IconButton icon="arrow-right" onClick={() => onPeriodChange("next")} />
      </div>
    </div>
  );
};

/**
 * MobilePlannerControlsProps
 */
interface MobilePlannerControlsProps {
  periodView: PeriodViewId;
  periodGrouping: PeriodGrouping;
  onPeriodViewChange: (view: PeriodViewId) => void;
  onPeriodGroupingChange: (grouping: PeriodGrouping) => void;
  onPeriodChange: (direction: "prev" | "next") => void;
  onOpenSettings: () => void;
  onShowPlanStatus: () => void;
  onClose: () => void;
}

/**
 * Mobile planner controls
 * @param props props
 * @returns JSX.Element
 */
export const MobilePlannerControls: React.FC<MobilePlannerControlsProps> = (
  props
) => {
  const {
    periodView,
    periodGrouping,
    onPeriodViewChange,
    onPeriodGroupingChange,
    onPeriodChange,
    onOpenSettings,
    onClose,
  } = props;
  const { t } = useTranslation(["hops_new"]);

  const periodViewLabels: Record<PeriodViewId, string> = {
    semester: t("labels.studyPlannerPeriodViewSemester", { ns: "hops_new" }),
    "five-period": t("labels.studyPlannerPeriodViewFive", { ns: "hops_new" }),
    "six-period": t("labels.studyPlannerPeriodViewSix", { ns: "hops_new" }),
    custom: t("labels.studyPlannerPeriodViewCustom", { ns: "hops_new" }),
  };

  const periodGroupingLabels: Record<PeriodGrouping, string> = {
    months: t("labels.studyPlannerPeriodGroupingMonths", { ns: "hops_new" }),
    period: t("labels.studyPlannerPeriodGroupingPeriod", { ns: "hops_new" }),
  };

  /**
   * Handles period view button click
   *
   * @param viewId period view id
   */
  const handlePeriodViewClick = useCallback(
    (viewId: PeriodViewId) => {
      onPeriodViewChange(viewId);
    },
    [onPeriodViewChange]
  );

  /**
   * Handles period grouping button click
   *
   * @param grouping period grouping
   */
  const handlePeriodGroupingClick = useCallback(
    (grouping: PeriodGrouping) => {
      onPeriodGroupingChange(grouping);
    },
    [onPeriodGroupingChange]
  );

  /**
   * Handles previous period click
   */
  const handlePrevPeriodClick = useCallback(() => {
    onPeriodChange("prev");
  }, [onPeriodChange]);

  /**
   * Handles next period click
   */
  const handleNextPeriodClick = useCallback(() => {
    onPeriodChange("next");
  }, [onPeriodChange]);

  /**
   * Handles settings button click
   */
  const handleOpenSettingsClick = useCallback(() => {
    onOpenSettings();
  }, [onOpenSettings]);

  return (
    <div className="study-planner__controls">
      <div className="study-planner__control-buttons">
        <div className="study-planner__period-view-buttons">
          {PERIOD_VIEW_OPTIONS.map((viewId) => (
            <Button
              key={viewId}
              buttonModifiers={[
                "study-planner-period-view",
                periodView === viewId ? "study-planner-period-view-active" : "",
              ].filter(Boolean)}
              onClick={() => handlePeriodViewClick(viewId)}
            >
              {periodViewLabels[viewId]}
            </Button>
          ))}
        </div>
        <div className="study-planner__period-view-buttons">
          {PERIOD_GROUPING_OPTIONS.map((grouping) => (
            <Button
              key={grouping}
              buttonModifiers={[
                "study-planner-period-view",
                periodGrouping === grouping
                  ? "study-planner-period-view-active"
                  : "",
              ].filter(Boolean)}
              onClick={() => handlePeriodGroupingClick(grouping)}
            >
              {periodGroupingLabels[grouping]}
            </Button>
          ))}
        </div>
        <IconButton
          icon="pencil"
          title={t("labels.studyPlannerPeriodSettings", { ns: "hops_new" })}
          onClick={handleOpenSettingsClick}
        />
      </div>
      <div className="study-planner__period-navigation">
        <IconButton icon="arrow-left" onClick={handlePrevPeriodClick} />
        <IconButton icon="arrow-right" onClick={handleNextPeriodClick} />
      </div>
      {onClose && (
        <div className="study-planner__control-buttons">
          <IconButton icon="cross" onClick={onClose} />
        </div>
      )}
    </div>
  );
};
