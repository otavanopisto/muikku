import * as React from "react";
import { PeriodYearGroup } from "../../period-view";
import PlannerPeriodBucket from "./planner-period-bucket";

/**
 * PlannerYearGroupProps
 */
interface PlannerYearGroupProps {
  yearGroup: PeriodYearGroup;
}

/**
 * Academic year group with a shared title bar and jakso period columns.
 *
 * @param props props
 * @returns JSX.Element
 */
const PlannerYearGroup = (props: PlannerYearGroupProps) => {
  const { yearGroup } = props;

  return (
    <div className="study-planner__year-group">
      <div className="study-planner__year-group-title">{yearGroup.title}</div>
      <div className="study-planner__year-group-periods">
        {yearGroup.periods.map((period) => (
          <PlannerPeriodBucket key={period.id} period={period} />
        ))}
      </div>
    </div>
  );
};

export default PlannerYearGroup;
