import { useAtomValue } from "jotai";
import {
  studentStudyActivityDataAtom,
  studentStudyActivityLoadingAtom,
} from "~/src/atoms/hops";
import { type StudyActivityItem } from "~/generated/client";
import { getCoursepickerApi } from "~/api";
import { handleApiError } from "~/src/atoms/helpers";
import { notifications } from "@mantine/notifications";
import "@mantine/notifications/styles.css";
import { useTranslation } from "react-i18next";

import {
  queryClient,
  STUDENT_STUDY_ACTIVITY_QUERY_KEY,
} from "~/src/queryClient";

export type NextCourseSuggestion = StudyActivityItem & { courseId: number };

const isNextCourseSuggestion = (
  activity: StudyActivityItem
): activity is NextCourseSuggestion =>
  activity.state === "SUGGESTED_NEXT" && activity.courseId !== null;

const coursepickerApi = getCoursepickerApi();

/**
 * Next courses derived from the student's study activity items.
 */
export function useNextCourseSuggestions() {
  const studentStudyActivity = useAtomValue(studentStudyActivityDataAtom);
  const studentStudyActivityLoading = useAtomValue(
    studentStudyActivityLoadingAtom
  );
  const { t } = useTranslation(["workspaces", "common"]);
  /**
   * Sign up for a course.
   * @param courseId - The ID of the course to sign up for.
   * @param message - The message to send to the course.
   * @param onSuccess - The function to call when the course is signed up for.
   */
  const signUpForCourse = async (
    courseId: number,
    message: string,
    courseName: string
  ) => {
    try {
      await coursepickerApi.workspaceSignUp({
        workspaceId: courseId,
        workspaceSignUpRequest: {
          message,
        },
      });
      await queryClient.invalidateQueries({
        queryKey: STUDENT_STUDY_ACTIVITY_QUERY_KEY,
      });
      notifications.show({
        title: t("labels.signupSuccess"),
        message: t("content.signupSuccess", { courseName }),
        color: "success",
      });
    } catch (error) {
      handleApiError(error, t("errors.signupFailed"));
      notifications.show({
        title: t("labels.signupFailed"),
        message: t("content.signupFailed", { courseName }),
        color: "error",
      });
    }
  };

  const nextCourseSuggestions = studentStudyActivity
    ? studentStudyActivity.items.filter(isNextCourseSuggestion)
    : [];

  return {
    nextCourseSuggestions,
    signUpForCourse,
    loadingState: studentStudyActivityLoading,
  };
}
