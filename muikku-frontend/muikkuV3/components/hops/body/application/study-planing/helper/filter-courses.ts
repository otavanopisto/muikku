import {
  CourseMatrixModuleEnriched,
  CourseMatrixSubjectEnriched,
} from "~/@types/course-matrix";
import { CourseFilter } from "~/@types/shared";
import { StudyActivityItemState, StudyActivityItem } from "~/generated/client";
import { MANDATORITY_MANDATORY_VALUES } from "~/helper-functions/study-matrix";
import { PlannedCourseWithIdentifier } from "~/reducers/hops";

/**
 * Filtered course
 */
interface FilteredCourse extends CourseMatrixModuleEnriched {
  state?: StudyActivityItemState;
  planned: boolean;
  studyActivity?: StudyActivityItem;
}

/**
 * Filters subjects and courses
 * @param subjects subjects
 * @param searchTerm search term
 * @param selectedFilters selected filters
 * @param studyActivities study activities
 * @param plannedCourses planned courses
 * @returns filtered subjects and courses
 */
export const filterSubjectsAndCourses = (
  subjects: CourseMatrixSubjectEnriched[],
  searchTerm: string,
  selectedFilters: CourseFilter[],
  studyActivities: StudyActivityItem[],
  plannedCourses: PlannedCourseWithIdentifier[]
) =>
  subjects
    .map((subject, i) => {
      let filteredCoursesWithStudyActivity = [
        ...subject.modules,
      ].map<FilteredCourse>((course) => {
        const studyActivity = studyActivities.find(
          (sa) =>
            sa.courseNumber === course.courseNumber &&
            sa.subject === subject.code
        );

        const plannedCourse = plannedCourses.find(
          (pc) =>
            pc.courseNumber === course.courseNumber &&
            pc.subjectCode === subject.code
        );

        let state: StudyActivityItemState = undefined;

        if (studyActivity) {
          state = studyActivity.state;
        }

        return {
          ...course,
          studyActivity,
          state,
          planned: !!plannedCourse,
        };
      });

      const skipMandatoryChecking =
        selectedFilters.includes("mandatory") &&
        selectedFilters.includes("optional");

      // Apply filters
      if (!skipMandatoryChecking && selectedFilters.includes("mandatory")) {
        filteredCoursesWithStudyActivity =
          filteredCoursesWithStudyActivity.filter((course) =>
            MANDATORITY_MANDATORY_VALUES.includes(course.mandatority)
          );
      }

      if (!skipMandatoryChecking && selectedFilters.includes("optional")) {
        filteredCoursesWithStudyActivity =
          filteredCoursesWithStudyActivity.filter(
            (course) =>
              !MANDATORITY_MANDATORY_VALUES.includes(course.mandatority)
          );
      }

      // Filter available OPS courses
      if (selectedFilters.includes("available")) {
        filteredCoursesWithStudyActivity =
          filteredCoursesWithStudyActivity.filter((course) => course.available);
      }

      filteredCoursesWithStudyActivity =
        filteredCoursesWithStudyActivity.filter(
          (course) =>
            course.state === undefined ||
            (selectedFilters.includes("planned") && course.planned) ||
            (selectedFilters.includes("GRADED") && course.state === "GRADED") ||
            (selectedFilters.includes("ONGOING") &&
              // Following states are considered as in progress
              (course.state === "ONGOING" ||
                course.state === "INTERIM_EVALUATION_REQUEST" ||
                course.state === "INTERIM_EVALUATION" ||
                course.state === "PENDING")) ||
            (selectedFilters.includes("SUPPLEMENTATIONREQUEST") &&
              course.state === "SUPPLEMENTATIONREQUEST") ||
            (selectedFilters.includes("TRANSFERRED") &&
              course.state === "TRANSFERRED") ||
            (selectedFilters.includes("SUGGESTED_NEXT") &&
              course.state === "SUGGESTED_NEXT")
        );

      // Apply search term
      if (searchTerm !== "") {
        filteredCoursesWithStudyActivity =
          filteredCoursesWithStudyActivity.filter((course) =>
            course.name.toLowerCase().includes(searchTerm.toLowerCase())
          );
      }

      return {
        ...subject,
        availableCourses: filteredCoursesWithStudyActivity,
      };
    })
    .filter((subject) => subject.availableCourses.length > 0); // Remove subjects with no matching courses
