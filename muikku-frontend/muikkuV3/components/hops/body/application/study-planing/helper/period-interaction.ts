import { StudyActivityItem } from "~/generated/client";
import { PlannedCourseWithIdentifier } from "~/reducers/hops";

/**
 * Checks whether planned courses in a period can still be moved.
 *
 * @param plannedCourses planned courses
 * @param studyActivities student study activity
 * @returns true if any course can be moved
 */
export const hasMovablePeriodCourses = (
  plannedCourses: PlannedCourseWithIdentifier[],
  studyActivities: StudyActivityItem[]
): boolean =>
  plannedCourses.some((course) => {
    const activity = studyActivities.find(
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
