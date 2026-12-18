import { atom } from "jotai";
import { atomWithQuery } from "jotai-tanstack-query";
import { getUserApi, getWorkspaceApi } from "~/api";
import i18n from "~/src/locales/i18n";
import { handleApiError, getLoadingState } from "./helpers";
import { userAtom } from "./auth";
import {
  type ActivityLogEntry,
  type AssessmentRequest,
  type WorkspaceAdditionalInfo,
  type WorkspaceDetails,
  type WorkspaceMaterialProducer,
  type WorkspaceActivity,
  type Organization,
  type UserStaffSearchResult,
  type WorkspaceStudentSearchResult,
  type DiscussionWorkspaceStatistic,
  type WorkspaceSubject,
  type Language,
  type InterimEvaluationRequest,
  type WorkspaceAccess,
  type WorkspaceMandatority,
  type WorkspaceSettings,
  type StaffMember,
  type MuikkuEvent,
} from "~/generated/client";

const { t } = i18n;
const userApi = getUserApi();
const workspaceApi = getWorkspaceApi();
import {
  USER_LAST_WORKSPACES_QUERY_KEY,
  USER_WORKSPACES_QUERY_KEY,
} from "~/src/queryClient";
/**
 * WorkspaceMaterialReferenceType
 */
export interface WorkspaceMaterialReferenceType {
  workspaceName: string;
  workspaceId: number;
  materialName: string;
  url: string;
}

// This is from muikku3 with some slight modifications,
// because for some reason workspaceApi returns <Array<Any>>
/**
 * WorkspaceDataType is the type of the workspace data that is returned by the workspaceApi
 */
export interface WorkspaceDataType {
  archived: boolean;
  curriculumIdentifiers: string[];
  description: string;
  hasCustomImage: boolean;
  id: number;
  lastVisit: string;
  materialDefaultLicense: string;
  language: Language;
  name: string;
  nameExtension?: string | null;
  numVisits: number;
  published: boolean;
  urlName: string;
  organizationEntityId: number;
  // Workspace "calendar" event container id
  workspaceEventContainerId?: number;
  //These are usually part of the workspace but don't appear in certain occassions
  //Usually available if internally loaded
  access?: WorkspaceAccess; // This exists in settings
  //These appear in certain circumstances
  //this one is actually also available in the current workspace in workspace/
  isCourseMember?: boolean;
  educationTypeName?: string;
  courseLength?: number | null;
  courseLengthSymbol?: string | null;
  absenceEvents?: MuikkuEvent[];
  /**
   * aka "modules", always contains at least one or more if it is combination workspace
   */
  subjects?: WorkspaceSubject[];
  //These are optional addons, and are usually not available
  settings?: WorkspaceSettings;
  activity?: WorkspaceActivity;
  studentActivity?: WorkspaceActivity;
  forumStatistics?: DiscussionWorkspaceStatistic;
  organization?: Organization;
  assessmentRequests?: AssessmentRequest[];
  interimEvaluationRequests?: InterimEvaluationRequest[];
  additionalInfo?: WorkspaceAdditionalInfo;
  staffMembers?: UserStaffSearchResult;
  producers?: WorkspaceMaterialProducer[];
  activityLogs?: ActivityLogEntry[];
  students?: WorkspaceStudentSearchResult;
  inactiveStudents?: WorkspaceStudentSearchResult;
  details?: WorkspaceDetails;
  mandatority?: WorkspaceMandatority | null;

  // These are only in organizationlistings
  teachers?: StaffMember[];
  studentCount?: number;
}

/**
 * Check if the property is a user property
 */
const isUserProperty = (property: unknown): property is { value: string } =>
  typeof property === "object" &&
  property !== null &&
  "value" in property &&
  typeof property.value === "string";

/**
 * Check if the value is a workspace material reference
 */
const isWorkspaceMaterialReference = (
  value: unknown
): value is WorkspaceMaterialReferenceType =>
  typeof value === "object" &&
  value !== null &&
  "workspaceName" in value &&
  typeof value.workspaceName === "string" &&
  "workspaceId" in value &&
  typeof value.workspaceId === "number" &&
  "materialName" in value &&
  typeof value.materialName === "string" &&
  "url" in value &&
  typeof value.url === "string";

/**
 * Query atom for user last workspaces, do not useAtomValue in components
 */
export const lastWorkspacesQueryAtom = atomWithQuery(() => ({
  queryKey: USER_LAST_WORKSPACES_QUERY_KEY,
  queryFn: async () => {
    try {
      const property = (await userApi.getUserProperty({
        key: "last-workspaces",
      })) as unknown;
      if (!isUserProperty(property)) {
        throw new Error(t("errors.notValidUserProperty", { ns: "user" }));
      }
      const parsed = JSON.parse(property.value) as unknown;
      if (
        !Array.isArray(parsed) ||
        !parsed.every(isWorkspaceMaterialReference)
      ) {
        throw new Error(t("errors.unrecognizedUserProperty", { ns: "user" }));
      }
      return parsed;
    } catch (err) {
      handleApiError(err, t("errors.loadUserProperty", { ns: "user" }));
    }
  },
  staleTime: Infinity,
}));

/**
 * Server cache for user workspaces, do not useAtomValue in components
 */
export const userWorkspacesQueryAtom = atomWithQuery((get) => ({
  queryKey: USER_WORKSPACES_QUERY_KEY,
  queryFn: async () => {
    const userId = get(userAtom)?.id;
    if (!userId) {
      throw new Error(t("errors.userIdentifierRequired", { ns: "common" }));
    }
    try {
      const workspaces = (await workspaceApi.getWorkspaces({
        userId,
      })) as WorkspaceDataType[];
      return workspaces;
    } catch (err) {
      handleApiError(err, t("errors.loadUserWorkspaces", { ns: "user" }));
    }
  },
  staleTime: Infinity,
}));

// LOADING ATOMS
/**
 * Loading atom for last visited workspaces
 */
export const lastWorkspacesLoadingAtom = atom((get) => {
  const query = get(lastWorkspacesQueryAtom);
  return getLoadingState(query);
});

/**
 * Loading atom for user workspaces
 */
export const userWorkspacesLoadingAtom = atom((get) => {
  const query = get(userWorkspacesQueryAtom);
  return getLoadingState(query);
});

// DATA ATOMS
/**
 * Data atom for last visited workspaces for components
 */
export const lastWorkspacesDataAtom = atom(
  (get) =>
    get(lastWorkspacesQueryAtom).data ??
    ([] as WorkspaceMaterialReferenceType[])
);

/**
 * Data atom for user workspaces for components
 */
export const userWorkspacesDataAtom = atom(
  (get) => get(userWorkspacesQueryAtom).data ?? ([] as WorkspaceDataType[])
);
