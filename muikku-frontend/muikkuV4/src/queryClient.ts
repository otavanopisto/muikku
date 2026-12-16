import { QueryClient } from "@tanstack/react-query";

// Shared query client for the application
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

// Shared query keys for the application
export const WHOAMI_QUERY_KEY = ["auth", "whoami"] as const;
export const LOCALE_QUERY_KEY = ["locale"] as const;

// Activity logs query keys
export const USER_ACTIVITY_LOGS_QUERY_KEY = ["activityLogs"] as const;

// Announcements query keys
export const FRONTPAGE_ANNOUNCEMENTS_QUERY_KEY = [
  "frontpage",
  "announcements",
] as const;
// Absences query keys
export const ABSENCES_QUERY_KEY = ["absences"] as const;

// Hops query keys
export const STUDENT_COURSE_MATRIX_QUERY_KEY = [
  "hops",
  "studentCourseMatrix",
] as const;
export const WORKSPACE_SUGGESTIONS_QUERY_KEY = [
  "hops",
  "workspaceSuggestions",
] as const;
export const STUDENT_STUDY_ACTIVITY_QUERY_KEY = [
  "hops",
  "studentStudyActivity",
] as const;

// Messages query keys
export const FRONTPAGE_COMMUNICATOR_THREADS_QUERY_KEY = [
  "frontpage",
  "messages",
] as const;

// Tasks query keys
export const FRONTPAGE_TASKS_QUERY_KEY = ["frontpage", "tasks"] as const;
export const CREATOR_TASKS_QUERY_KEY = ["creator", "tasks"] as const;
export const RECIPIENT_TASKS_QUERY_KEY = ["recipient", "tasks"] as const;

export const USER_WORKSPACES_QUERY_KEY = ["user", "workspaces"] as const;
export const USER_LAST_WORKSPACES_QUERY_KEY = [
  "user",
  "lastWorkspaces",
] as const;

// Shared query keys for the workspace.
export const workspaceBasicInfoQueryKey = (urlName: string) =>
  ["workspace", "basicInfo", urlName] as const;
export const workspacePermissionsQueryKey = (workspaceId: number) =>
  ["workspace", "permissions", workspaceId] as const;
export const workspaceCanSignupQueryKey = (workspaceId: number) =>
  ["workspace", "canSignup", workspaceId] as const;

export const workspaceMaterialContentNodesQueryKey = (workspaceId: number) =>
  ["workspace", workspaceId, "materialContentNodes"] as const;
export const workspaceHelpContentNodesQueryKey = (workspaceId: number) =>
  ["workspace", workspaceId, "helpContentNodes"] as const;
export const workspaceCompositeRepliesQueryKey = (workspaceId: number) =>
  ["workspace", workspaceId, "compositeReplies"] as const;

export const workspaceStudentActivityQueryKey = (
  workspaceId: number,
  studentEntityId: number
) => ["workspace", workspaceId, "studentActivity", studentEntityId] as const;
