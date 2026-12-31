import * as React from "react";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { IconButton } from "~/components/general/button";
import {
  PeriodGrouping,
  PlannerTimelineYearGroup,
} from "../../helper/period-view";
import PlannerPeriodMonths from "../planner-period-months";
import PlannerPeriodBucket from "./planner-period-bucket";

/**
 * PlannerYearGroupProps
 */
interface PlannerYearGroupProps {
  yearGroup: PlannerTimelineYearGroup;
  grouping: PeriodGrouping;
  showTitle?: boolean;
  renderMobile?: boolean;
  onPeriodRef?: (periodId: string, element: HTMLDivElement | null) => void;
  onEditYearGroup?: (yearGroupId: string) => void;
}

const defaultProps: Partial<PlannerYearGroupProps> = {
  showTitle: true,
  renderMobile: false,
};

const MemoizedPlannerPeriodMonths = React.memo(PlannerPeriodMonths);
const MemoizedPlannerPeriodBucket = React.memo(PlannerPeriodBucket);

/**
 * Academic year group with period columns.
 * Grouping decides whether each column shows months or a period bucket.
 *
 * @param props props
 * @returns JSX.Element
 */
const PlannerYearGroup = (props: PlannerYearGroupProps) => {
  props = { ...defaultProps, ...props };
  const {
    yearGroup,
    grouping,
    showTitle,
    renderMobile,
    onPeriodRef,
    onEditYearGroup,
  } = props;
  const { t } = useTranslation(["hops_new"]);
  const canEditYearGroup = yearGroup.periods.some(
    (period) => !period.isPastPeriod
  );

  /**
   * Opens the year settings dialog for this academic year.
   */
  const handleEditYearGroupClick = useCallback(() => {
    onEditYearGroup?.(yearGroup.id);
  }, [onEditYearGroup, yearGroup.id]);

  const periods = yearGroup.periods.map((period) =>
    grouping === "months" ? (
      <MemoizedPlannerPeriodMonths
        key={period.id}
        title={period.title}
        months={period.months}
        items={period.items}
        isPastPeriod={period.isPastPeriod}
        periodStartDate={period.startDate}
        periodEndDate={period.endDate}
        renderMobile={renderMobile}
        ref={(element) => onPeriodRef?.(period.id, element)}
      />
    ) : (
      <MemoizedPlannerPeriodBucket
        key={period.id}
        period={period}
        renderMobile={renderMobile}
        ref={(element) => onPeriodRef?.(period.id, element)}
      />
    )
  );

  if (!showTitle) {
    return <>{periods}</>;
  }

  return (
    <div className="study-planner__year-group">
      <div className="study-planner__year-group-title">
        <span>{yearGroup.title}</span>
        {onEditYearGroup && canEditYearGroup && (
          <IconButton
            icon="pencil"
            title={t("actions.editStudyPlannerYearGroup", { ns: "hops_new" })}
            onClick={handleEditYearGroupClick}
          />
        )}
      </div>
      <div className="study-planner__year-group-periods">{periods}</div>
    </div>
  );
};

export default PlannerYearGroup;
