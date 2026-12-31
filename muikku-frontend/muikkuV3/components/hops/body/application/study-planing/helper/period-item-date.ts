import { StudyActivityItem } from "~/generated/client";
import {
  PeriodCourseItem,
  PlannedCourseWithIdentifier,
  PlannerActivityItem,
  StudyPlannerNoteWithIdentifier,
} from "~/reducers/hops";

/**
 * Type guard for planned course item
 * @param item item
 * @returns true if the item is a planned course item
 */
export const isPeriodCourseItemPlannedCourse = (
  item: PeriodCourseItem
): item is PlannedCourseWithIdentifier =>
  "identifier" in item && item.identifier.startsWith("planned-");

/**
 * Type guard for study planner note item
 * @param item item
 * @returns true if the item is a study planner note item
 */
export const isPeriodCourseItemStudyPlannerNote = (
  item: PeriodCourseItem
): item is StudyPlannerNoteWithIdentifier =>
  "identifier" in item && item.identifier.startsWith("plan-note-");

/**
 * Type guard for activity course item
 * @param item item
 * @returns true if the item is an activity course item
 */
export const isPeriodCourseItemActivityCourse = (
  item: PeriodCourseItem
): item is PlannerActivityItem =>
  "identifier" in item && item.identifier.startsWith("activity-");

/**
 * Date used to place a planner item in a period month.
 * Graded and supplementation activity dates override a planned course start date.
 *
 * @param item period item
 * @param studyActivities student study activity
 * @returns item date
 */
export const getPeriodItemDate = (
  item: PeriodCourseItem,
  studyActivities: StudyActivityItem[]
): Date => {
  if (isPeriodCourseItemPlannedCourse(item)) {
    const studyActivity = studyActivities.find(
      (activity) =>
        activity.courseNumber === item.courseNumber &&
        activity.subject === item.subjectCode
    );
    const useStudyActivityDate =
      studyActivity &&
      (studyActivity.state === "GRADED" ||
        studyActivity.state === "SUPPLEMENTATIONREQUEST");

    return useStudyActivityDate
      ? new Date(studyActivity.date)
      : new Date(item.startDate);
  }

  if (isPeriodCourseItemActivityCourse(item)) {
    return new Date(item.studyActivity.date);
  }

  if (isPeriodCourseItemStudyPlannerNote(item)) {
    return new Date(item.startDate);
  }

  return new Date(0);
};
