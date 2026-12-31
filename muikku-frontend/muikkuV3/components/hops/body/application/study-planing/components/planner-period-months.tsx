import * as React from "react";
import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { StateType } from "~/reducers";
import { PeriodCourseItem, PlannedCourseWithIdentifier } from "~/reducers/hops";
import { StudyActivityItem } from "~/generated/client";
import { useHopsBasicInfo } from "~/context/hops-basic-info-context";
import { PeriodMonthSlot } from "../helper/period-view";
import {
  getPeriodItemDate,
  isPeriodCourseItemActivityCourse,
  isPeriodCourseItemPlannedCourse,
  isPeriodCourseItemStudyPlannerNote,
} from "../helper";
import PlannerPeriodMonth from "./desktop/planner-period-month";
import MobilePlannerPeriodMonth from "./mobile/planner-period-month";
import PlannerPeriodShell from "./planner-period-shell";

/**
 * PlannerPeriodMonthsProps
 */
export interface PlannerPeriodMonthsProps {
  title: React.ReactNode;
  months: PeriodMonthSlot[];
  items: PeriodCourseItem[];
  isPastPeriod: boolean;
  renderMobile?: boolean;
}

const defaultProps: Partial<PlannerPeriodMonthsProps> = {
  renderMobile: false,
};

/**
 * Checks if planned courses can still be moved.
 *
 * @param plannedCourses planned courses
 * @param studyActivity study activity
 * @returns true if any course can be moved
 */
const hasPlannedCoursesOrOngoingActivities = (
  plannedCourses: PlannedCourseWithIdentifier[],
  studyActivity: StudyActivityItem[]
) =>
  plannedCourses.some((course) => {
    const activity = studyActivity.find(
      (studyActivityItem) =>
        studyActivityItem.courseNumber === course.courseNumber &&
        studyActivityItem.subject === course.subjectCode
    );

    return (
      activity === undefined ||
      activity.state === "ONGOING" ||
      activity.state === "INTERIM_EVALUATION_REQUEST" ||
      activity.state === "INTERIM_EVALUATION" ||
      activity.state === "PENDING"
    );
  });

/**
 * Period column whose body is a list of months.
 * The caller decides which months belong to the period.
 *
 * @param props props
 */
const PlannerPeriodMonths = React.forwardRef<
  HTMLDivElement,
  PlannerPeriodMonthsProps
>((props, ref) => {
  props = { ...defaultProps, ...props };

  const { title, months, items, isPastPeriod, renderMobile } = props;
  const { t } = useTranslation(["hops_new"]);
  const { curriculumConfig, userStudyActivity } = useHopsBasicInfo();
  const hopsMode = useSelector((state: StateType) => state.hopsNew.hopsMode);

  const plannedCourses = useMemo(
    () => items.filter(isPeriodCourseItemPlannedCourse),
    [items]
  );
  const planNotes = useMemo(
    () => items.filter(isPeriodCourseItemStudyPlannerNote),
    [items]
  );
  const activityCourses = useMemo(
    () => items.filter(isPeriodCourseItemActivityCourse),
    [items]
  );

  const hasMovablePlannedCourses = useMemo(
    () =>
      hasPlannedCoursesOrOngoingActivities(
        plannedCourses,
        userStudyActivity.items
      ),
    [plannedCourses, userStudyActivity]
  );

  /**
   * Checks whether an item belongs to a month slot.
   *
   * @param item period item
   * @param month month slot
   * @returns true if the item belongs to the month
   */
  const itemBelongsToMonth = useCallback(
    (item: PeriodCourseItem, month: PeriodMonthSlot) => {
      const itemDate = getPeriodItemDate(item, userStudyActivity.items);
      return (
        itemDate.getFullYear() === month.year &&
        itemDate.getMonth() === month.monthIndex
      );
    },
    [userStudyActivity.items]
  );

  const workload = curriculumConfig.strategy.calculatePeriodWorkload(
    plannedCourses,
    activityCourses,
    t
  );

  const periodTitle = (
    <>
      {title}{" "}
      {isPastPeriod && (
        <span className="study-planner__period-past-label">
          {t("labels.pastPeriodLabel", {
            ns: "hops_new",
          })}
        </span>
      )}
      {` - ${workload.displayValue}`}
    </>
  );

  return (
    <PlannerPeriodShell
      ref={ref}
      title={periodTitle}
      className={
        isPastPeriod && !hasMovablePlannedCourses
          ? "study-planner__period--past"
          : undefined
      }
    >
      <div className="study-planner__months-container">
        {months.map((month) => {
          const monthPlannedCourses = plannedCourses.filter((course) =>
            itemBelongsToMonth(course, month)
          );
          const monthActivityCourses = activityCourses.filter((activity) =>
            itemBelongsToMonth(activity, month)
          );
          const monthPlanNotes = planNotes.filter((note) =>
            itemBelongsToMonth(note, month)
          );
          const monthKey = `${month.year}-${month.monthIndex}`;

          return renderMobile ? (
            <MobilePlannerPeriodMonth
              key={monthKey}
              title={month.title}
              monthIndex={month.monthIndex}
              year={month.year}
              courses={monthPlannedCourses}
              activities={monthActivityCourses}
              notes={monthPlanNotes}
              isPast={isPastPeriod}
            />
          ) : (
            <PlannerPeriodMonth
              key={monthKey}
              title={month.title}
              monthIndex={month.monthIndex}
              year={month.year}
              courses={monthPlannedCourses}
              activities={monthActivityCourses}
              notes={monthPlanNotes}
              isPast={isPastPeriod}
              disabled={
                (isPastPeriod && !hasMovablePlannedCourses) ||
                hopsMode === "READ"
              }
            />
          );
        })}
      </div>
    </PlannerPeriodShell>
  );
});

PlannerPeriodMonths.displayName = "PlannerPeriodMonths";

export default PlannerPeriodMonths;
