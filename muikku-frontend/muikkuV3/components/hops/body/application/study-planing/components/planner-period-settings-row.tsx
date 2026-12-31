import React, { useCallback } from "react";
import { useTranslation } from "react-i18next";
import Button from "~/components/general/button";
import { PeriodRange } from "../helper";
import { formatCustomPeriodDisplayDate } from "../helper/custom-period";

/**
 * PlannerPeriodSettingsRowProps
 */
interface PlannerPeriodSettingsRowProps {
  period: PeriodRange;
  title: string;
  onEditPeriod: (period: PeriodRange) => void;
}

/**
 * One custom period row in the settings dialog.
 *
 * @param props props
 * @returns JSX.Element
 */
const PlannerPeriodSettingsRow: React.FC<PlannerPeriodSettingsRowProps> = (
  props
) => {
  const { period, title, onEditPeriod } = props;
  const { t } = useTranslation(["common"]);

  /**
   * Handles edit click.
   */
  const handleEditClick = useCallback(() => {
    onEditPeriod(period);
  }, [onEditPeriod, period]);

  return (
    <div className="study-planner-settings__period-row">
      <div className="study-planner-settings__period-info">
        <span className="study-planner-settings__period-title">{title}</span>
        <span className="study-planner-settings__period-dates">
          {formatCustomPeriodDisplayDate(period.startDate)}
          {" - "}
          {formatCustomPeriodDisplayDate(period.endDate)}
        </span>
      </div>
      {!period.isGap && (
        <Button
          buttonModifiers={["study-planner-period-view"]}
          onClick={handleEditClick}
        >
          {t("actions.edit")}
        </Button>
      )}
    </div>
  );
};

export default PlannerPeriodSettingsRow;
