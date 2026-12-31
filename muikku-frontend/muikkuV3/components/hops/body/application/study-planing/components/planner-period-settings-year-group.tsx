import React, { useCallback } from "react";
import { useTranslation } from "react-i18next";
import Button from "~/components/general/button";
import { PeriodRange, PeriodYearGroup } from "../helper";
import PlannerPeriodSettingsRow from "./planner-period-settings-row";

/**
 * PlannerPeriodSettingsYearGroupProps
 */
interface PlannerPeriodSettingsYearGroupProps {
  yearGroup: PeriodYearGroup;
  getPeriodTitle: (period: PeriodRange) => string;
  onEditPeriod: (period: PeriodRange) => void;
  onEditYearGroup: (yearGroup: PeriodYearGroup) => void;
}

/**
 * One academic year group in the custom period settings dialog.
 *
 * @param props props
 * @returns JSX.Element
 */
const PlannerPeriodSettingsYearGroup: React.FC<
  PlannerPeriodSettingsYearGroupProps
> = (props) => {
  const { yearGroup, getPeriodTitle, onEditPeriod, onEditYearGroup } = props;
  const { t } = useTranslation(["hops_new"]);
  const editablePeriods = yearGroup.periods.filter((period) => !period.isGap);

  /**
   * Handles year group edit click.
   */
  const handleEditYearGroupClick = useCallback(() => {
    onEditYearGroup(yearGroup);
  }, [onEditYearGroup, yearGroup]);

  return (
    <div className="study-planner-settings__year-group">
      <div className="study-planner-settings__year-header">
        <h3 className="study-planner-settings__year-title">
          {yearGroup.title}
        </h3>
        {editablePeriods.length > 0 && (
          <Button
            buttonModifiers={["study-planner-period-view"]}
            onClick={handleEditYearGroupClick}
          >
            {t("actions.editStudyPlannerYearGroup", { ns: "hops_new" })}
          </Button>
        )}
      </div>
      {yearGroup.periods.map((period) => (
        <PlannerPeriodSettingsRow
          key={period.id}
          period={period}
          title={getPeriodTitle(period)}
          onEditPeriod={onEditPeriod}
        />
      ))}
    </div>
  );
};

export default PlannerPeriodSettingsYearGroup;
