import * as React from "react";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import Button, { IconButton } from "~/components/general/button";
import { PERIOD_VIEW_OPTIONS, PeriodViewId } from "../period-view";

/**
 * PlannerControlsProps
 */
interface PlannerControlsProps {
  fullScreen: boolean;
  periodView: PeriodViewId;
  onViewChange: (view: "list" | "table") => void;
  onPeriodViewChange: (view: PeriodViewId) => void;
  onPeriodChange: (direction: "prev" | "next") => void;
  onFullScreen: () => void;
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
    onPeriodViewChange,
    onPeriodChange,
    onFullScreen,
  } = props;
  const { t } = useTranslation(["hops_new"]);

  const periodViewLabels: Record<PeriodViewId, string> = {
    semester: t("labels.studyPlannerPeriodViewSemester", { ns: "hops_new" }),
    "five-period": t("labels.studyPlannerPeriodViewFive", { ns: "hops_new" }),
    "six-period": t("labels.studyPlannerPeriodViewSix", { ns: "hops_new" }),
    custom: t("labels.studyPlannerPeriodViewCustom", { ns: "hops_new" }),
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

  return (
    <div className="study-planner__controls">
      <div className="study-planner__control-buttons">
        <IconButton
          icon={fullScreen ? "fullscreen-exit" : "fullscreen"}
          onClick={onFullScreen}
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
  onPeriodChange: (direction: "prev" | "next") => void;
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
  const { onPeriodChange, onClose } = props;

  return (
    <div className="study-planner__controls">
      <div className="study-planner__period-navigation">
        <IconButton icon="arrow-left" onClick={() => onPeriodChange("prev")} />
        <IconButton icon="arrow-right" onClick={() => onPeriodChange("next")} />
      </div>
      {onClose && (
        <div className="study-planner__control-buttons">
          <IconButton icon="cross" onClick={onClose} />
        </div>
      )}
    </div>
  );
};
