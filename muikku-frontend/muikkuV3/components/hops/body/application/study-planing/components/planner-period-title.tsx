import * as React from "react";
import { useTranslation } from "react-i18next";

/**
 * PlannerPeriodTitleProps
 */
interface PlannerPeriodTitleProps {
  title: React.ReactNode;
  isPastPeriod: boolean;
  workloadLabel: string;
}

/**
 * Period header title with optional past label and workload.
 *
 * @param props props
 * @returns JSX.Element
 */
const PlannerPeriodTitle = (props: PlannerPeriodTitleProps) => {
  const { title, isPastPeriod, workloadLabel } = props;
  const { t } = useTranslation(["hops_new"]);

  return (
    <>
      <span className="study-planner__period-title-text">{title}</span>
      {isPastPeriod && (
        <span className="study-planner__period-past-label">
          {t("labels.pastPeriodLabel", {
            ns: "hops_new",
          })}
        </span>
      )}
      <span className="study-planner__period-title-workload">
        {` - ${workloadLabel}`}
      </span>
    </>
  );
};

export default PlannerPeriodTitle;
