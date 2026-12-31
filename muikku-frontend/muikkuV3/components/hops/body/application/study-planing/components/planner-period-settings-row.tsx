import React from "react";
import { PeriodRange } from "../helper";
import { formatCustomPeriodDisplayDate } from "../helper/custom-period";

/**
 * PlannerPeriodSettingsRowProps
 */
interface PlannerPeriodSettingsRowProps {
  period: PeriodRange;
  title: string;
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
  const { period, title } = props;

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
    </div>
  );
};

export default PlannerPeriodSettingsRow;
