import { Stack, Button, Group, Center, Loader } from "@mantine/core";
import { Empty } from "~/src/components/Empty/empty";
import Panel from "~/src/components/Panel/Panel";
import { useTranslation } from "react-i18next";
import {
  useNextCourseSuggestions,
  type NextCourseSuggestion,
} from "~/src/hooks/use-next-course-suggestions";
import PromptDialog from "~/src/components/PromptDialog/PromptDialog";
import { useState } from "react";
import {
  queryClient,
  STUDENT_STUDY_ACTIVITY_QUERY_KEY,
} from "~/src/queryClient";
/**
 * Suggestions
 *
 * Displays the next course suggestions for the student.
 *
 * If the student has not signed up for the course, a prompt dialog is displayed
 * asking the student to sign up for the course.
 *
 * If the student has signed up for the course, the course is displayed in a button
 * that opens the course in a new tab.
 * @returns Suggestions panel
 */
export default function Suggestions() {
  const { t } = useTranslation(["workspaces", "common"]);

  const [selectedCourse, setSelectedCourse] =
    useState<NextCourseSuggestion | null>(null);

  const { nextCourseSuggestions, signUpForCourse, loadingState } =
    useNextCourseSuggestions();

  /**
   * Handle sign up for course
   * @param courseId - Course ID
   */
  const handleSignUpForCourse = (suggestion: NextCourseSuggestion | null) => {
    if (!suggestion) return;
    // the signup message is empty at this point,
    // because the signup is just a prompt: "Yes" or "No"
    void signUpForCourse(suggestion.courseId, "", suggestion.courseName);
    setSelectedCourse(null);
  };

  /**
   * Refetch suggestions function in case loading state is error
   */
  const refetchSuggestions = () => {
    void queryClient.refetchQueries({
      queryKey: [...STUDENT_STUDY_ACTIVITY_QUERY_KEY],
    });
  };

  const empty = (
    <Empty
      title={t("labels.empty_suggestions")}
      description={t("content.empty_suggestions")}
    />
  );

  return (
    <Panel title={t("label_suggestions")}>
      <Stack>
        <Panel.QueryState
          state={loadingState}
          error={t("errors.load_suggestions")}
          isEmpty={nextCourseSuggestions?.length === 0}
          onRetry={refetchSuggestions}
          emptyComponent={empty}
        >
          {nextCourseSuggestions?.map((suggestion) => (
            <Panel.Item
              title={suggestion.courseName}
              key={suggestion.courseId}
              itemId={suggestion.courseId}
            >
              <Group>
                <Button
                  onClick={() => {
                    setSelectedCourse(suggestion);
                  }}
                >
                  {t("actions.signUp")}
                </Button>
                {suggestion?.url && (
                  <Button component="a" href={suggestion.url} target="_blank">
                    {t("actions.view")}
                  </Button>
                )}
              </Group>
            </Panel.Item>
          ))}
        </Panel.QueryState>
      </Stack>
      <PromptDialog
        opened={selectedCourse !== null}
        onConfirm={() => handleSignUpForCourse(selectedCourse)}
        title={t("labels.signUpPrompt")}
        description={t("content.signUpPrompt")}
        onCancel={() => setSelectedCourse(null)}
        onClose={() => setSelectedCourse(null)}
      />
    </Panel>
  );
}
