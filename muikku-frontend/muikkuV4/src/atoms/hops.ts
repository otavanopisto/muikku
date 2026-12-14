import { atomWithQuery } from "jotai-tanstack-query";
import { atom } from "jotai";
import { getHopsApi } from "~/api";
import { userAtom } from "./auth";
import {
  STUDENT_COURSE_MATRIX_QUERY_KEY,
  STUDENT_STUDY_ACTIVITY_QUERY_KEY,
  WORKSPACE_SUGGESTIONS_QUERY_KEY,
} from "src/queryClient";
import { handleApiError, getLoadingState } from "./helpers";
import i18n from "~/src/locales/i18n";

const hopsApi = getHopsApi();
const { t } = i18n;

/**
 * Server cache for student course matrix, do not useAtomValue in components
 */
export const studentCourseMatrixAtomWithQuery = atomWithQuery((get) => {
  const user = get(userAtom);
  const { identifier: studentIdentifier, profile } = user ?? {};
  const educationTypeCode = profile?.educationTypeCode;
  return {
    queryKey: [...STUDENT_COURSE_MATRIX_QUERY_KEY, studentIdentifier],
    enabled: !!studentIdentifier,
    queryFn: async () => {
      try {
        if (!studentIdentifier || !educationTypeCode) {
          throw new Error("Student identifier is required");
        }
        return hopsApi.getStudentCourseMatrix({
          studentIdentifier,
          educationTypeCode,
        });
      } catch (error) {
        handleApiError(
          error,
          t("errors.loadStudentCourseMatrix", { ns: "hops" })
        );
      }
    },
  };
});

/**
 * Server cache for workspace suggestions, do not useAtomValue in components
 */
export const wokspaceSuggestionsQueryAtom = atomWithQuery((get) => {
  const { id: userEntityId } = get(userAtom) ?? {};
  const { subjects } = get(studentCourseMatrixDataAtom) ?? {};

  return {
    queryKey: WORKSPACE_SUGGESTIONS_QUERY_KEY,
    enabled: !!userEntityId && !!subjects,
    queryFn: async () => {
      try {
        if (!userEntityId || !subjects) {
          throw new Error("User entity ID and subjects are required");
        }
        const courses = subjects.flatMap((subject) =>
          subject.modules.map((courseModule) => ({
            subjectCode: subject.code,
            courseNumber: courseModule.courseNumber,
          }))
        );

        const suggestions = await Promise.all(
          courses.map((course) =>
            hopsApi.listWorkspaceSuggestions({
              subject: course.subjectCode,
              courseNumber: course.courseNumber,
              userEntityId,
            })
          )
        );
        return suggestions.flat();
      } catch (error) {
        handleApiError(error, t("errors.loadSuggestions", { ns: "hops" }));
      }
    },
  };
});

/**
 * Server cache for student study activity, do not useAtomValue in components
 */
export const studentStudyActivityQueryAtom = atomWithQuery((get) => {
  const { identifier: studentIdentifier } = get(userAtom) ?? {};
  return {
    queryKey: STUDENT_STUDY_ACTIVITY_QUERY_KEY,
    enabled: !!studentIdentifier,
    queryFn: async () => {
      try {
        if (!studentIdentifier) {
          throw new Error(
            t("errors.studentIdentifierRequired", { ns: "common" })
          );
        }
        return hopsApi.getStudyActivity({ studentIdentifier });
      } catch (error) {
        handleApiError(error, t("errors.loadStudyActivity", { ns: "hops" }));
      }
    },
  };
});

//LOADING ATOMS
/**
 * Loading atom for student course matrix
 */
export const studentCourseMatrixLoadingAtom = atom((get) => {
  const query = get(studentCourseMatrixAtomWithQuery);
  return getLoadingState(query);
});

/**
 * Loading atom for workspace suggestions
 */
export const wokspaceSuggestionsLoadingAtom = atom((get) => {
  const query = get(wokspaceSuggestionsQueryAtom);
  return getLoadingState(query);
});

/**
 * Loading atom for student study activity
 */
export const studentStudyActivityLoadingAtom = atom((get) => {
  const query = get(studentStudyActivityQueryAtom);
  return getLoadingState(query);
});

//DATA ATOMS
/**
 * Data atom for student course matrix for components
 */
export const studentCourseMatrixDataAtom = atom(
  (get) => get(studentCourseMatrixAtomWithQuery).data
);

/**
 * Data atom for workspace suggestions for components
 */
export const wokspaceSuggestionsDataAtom = atom(
  (get) => get(wokspaceSuggestionsQueryAtom).data
);

/**
 * Data atom for student study activity for components
 */
export const studentStudyActivityDataAtom = atom(
  (get) => get(studentStudyActivityQueryAtom).data
);
