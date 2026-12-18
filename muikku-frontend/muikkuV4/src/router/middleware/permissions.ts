/* eslint-disable @typescript-eslint/only-throw-error */
import { getAtomValue } from "src/jotaiStore";
import { userAtom, userPermissionsAtom } from "src/atoms/auth";
import { workspacePermissionsAtom } from "src/atoms/permissions";
import type { MiddlewareFunction } from "react-router";
import type {
  UserPermissions,
  WorkspacePermissions,
} from "src/services/permissions";
import { type User } from "src/services/auth";
import { isActiveUser, isLoggedIn } from "~/src/services/access";

/**
 * Permission check configuration
 */
export interface PermissionConfig {
  /** Require authentication */
  requireAuth?: boolean;
  /** User permissions to check */
  userPermissions?: (keyof UserPermissions)[];
  /** Workspace permissions to check */
  workspacePermissions?: (keyof WorkspacePermissions)[];
  /** Workspace permissions to check (any one is enough) */
  workspacePermissionsAny?: (keyof WorkspacePermissions)[];
  /** Redirect path if permission denied */
  redirectPath?: string;
  /** Login path if not authenticated */
  loginPath?: string;
  customCheck?: (
    user: User,
    permissions: UserPermissions,
    workspacePermissions: WorkspacePermissions | null
  ) => boolean;
}

/**
 * Creates a permission middleware based on your existing ProtectedRoute logic
 * @param config - Permission configuration
 * @returns MiddlewareFunction
 */
export function createPermissionMiddleware(
  config: PermissionConfig
): MiddlewareFunction {
  return async ({ request }, next) => {
    const user = getAtomValue(userAtom);
    const userPermissions = getAtomValue(userPermissionsAtom);
    const workspacePermissions = getAtomValue(workspacePermissionsAtom);

    const {
      requireAuth = false,
      userPermissions: requiredUserPermissions = [],
      workspacePermissions: requiredWorkspacePermissions = [],
      workspacePermissionsAny: requiredWorkspacePermissionsAny = [],
      customCheck,
      redirectPath = "/",
      loginPath = `/login?redirectUrl=${request.url}`,
    } = config;

    // Check authentication
    if (requireAuth && !isLoggedIn(user)) {
      throw new Response("", {
        status: 302,
        headers: { Location: loginPath },
      });
    }

    // Check user permissions
    const hasUserPermissions = requiredUserPermissions.every(
      (permission) => userPermissions[permission]
    );

    if (!hasUserPermissions) {
      throw new Response("Not found", {
        status: 404,
      });
    }

    // Check workspace permissions (if workspacePermissions is loaded)
    const hasWorkspacePermissions =
      requiredWorkspacePermissions.length === 0 ||
      (workspacePermissions &&
        requiredWorkspacePermissions.every(
          (permission) => workspacePermissions[permission] === true
        ));

    if (!hasWorkspacePermissions) {
      throw new Response("Not found", {
        status: 404,
      });
    }

    // Check workspace permissions (any one is enough)
    const hasAnyWorkspacePermission =
      requiredWorkspacePermissionsAny.length === 0 ||
      (workspacePermissions &&
        requiredWorkspacePermissionsAny.some(
          (permission) => workspacePermissions[permission] === true
        ));

    if (!hasAnyWorkspacePermission) {
      throw new Response("Not found", {
        status: 404,
      });
    }

    // Custom permission check
    if (
      customCheck &&
      !customCheck(user!, userPermissions, workspacePermissions)
    ) {
      throw new Response("", {
        status: 302,
        headers: { Location: redirectPath },
      });
    }

    await next();
  };
}

/**
 * Pre-configured permission middlewares
 */
export const permissionMiddlewares = {
  // Basic authentication only
  requireAuth: createPermissionMiddleware({ requireAuth: true }),

  // UNAUTHENTICATED MIDDLEWARES

  // Home view
  homeView: createPermissionMiddleware({
    redirectPath: "/dashboard",
    customCheck(user) {
      return !isLoggedIn(user);
    },
  }),

  // AUTHENTICATED MIDDLEWARES

  // Dashboard view
  dashboardView: createPermissionMiddleware({
    requireAuth: true,
  }),

  // Calendar view
  calendarView: createPermissionMiddleware({
    requireAuth: true,
  }),

  // Communicator view
  communicatorView: createPermissionMiddleware({
    requireAuth: true,
    customCheck: (user) => isActiveUser(user),
  }),

  // Coursepicker view
  coursepickerView: createPermissionMiddleware({}),

  // Profile view
  profileView: createPermissionMiddleware({
    requireAuth: true,
  }),

  // Records view (matches your existing usage)
  recordsView: createPermissionMiddleware({
    requireAuth: true,
    userPermissions: ["TRANSCRIPT_OF_RECORDS_VIEW"],
  }),

  // Hops access (matches your existing usage)
  hopsAccess: createPermissionMiddleware({
    requireAuth: true,
    userPermissions: ["HOP_VIEW"],
  }),

  // Guardian view
  guardianView: createPermissionMiddleware({
    requireAuth: true,
    userPermissions: ["GUARDIAN_VIEW"],
  }),

  // Guider view
  guiderView: createPermissionMiddleware({
    requireAuth: true,
    userPermissions: ["GUIDER_VIEW"],
  }),

  // Organization view
  organizationView: createPermissionMiddleware({
    requireAuth: true,
    userPermissions: ["ORGANIZATION_VIEW"],
  }),

  // Evaluation view
  evaluationView: createPermissionMiddleware({
    requireAuth: true,
    userPermissions: ["EVALUATION_VIEW_INDEX"],
  }),

  // Announcements view
  announcementsView: createPermissionMiddleware({
    requireAuth: true,
  }),

  // Announcer view
  announcerView: createPermissionMiddleware({
    requireAuth: true,
    userPermissions: ["ANNOUNCER_TOOL"],
  }),

  // Studies view
  studiesView: createPermissionMiddleware({
    requireAuth: true,
    userPermissions: ["TRANSCRIPT_OF_RECORDS_VIEW"],
  }),

  // Hops view
  hopsView: createPermissionMiddleware({
    requireAuth: true,
    userPermissions: ["HOP_VIEW"],
  }),

  // App settings view
  appSettingsView: createPermissionMiddleware({}),

  // WORKSPACE PERMISSIONS MIDDLEWARES

  // Workspace home view
  workspaceHomeView: createPermissionMiddleware({
    requireAuth: true,
    workspacePermissions: ["WORKSPACE_HOME_VISIBLE"],
  }),

  // Workspace management view
  workspaceManagementView: createPermissionMiddleware({
    requireAuth: true,
    workspacePermissions: ["WORKSPACE_MANAGE_WORKSPACE"],
  }),

  // Workspace evaluation view
  workspaceEvaluationView: createPermissionMiddleware({
    requireAuth: true,
    workspacePermissions: ["WORKSPACE_ACCESS_EVALUATION"],
  }),

  // Workspace help view
  workspaceHelpView: createPermissionMiddleware({
    requireAuth: true,
    workspacePermissions: ["WORKSPACE_GUIDES_VISIBLE"],
  }),

  // Workspace journal view
  workspaceJournalView: createPermissionMiddleware({
    requireAuth: true,
    workspacePermissions: ["WORKSPACE_JOURNAL_VISIBLE"],
  }),

  // Workspace materials view
  workspaceMaterialsView: createPermissionMiddleware({
    requireAuth: true,
    workspacePermissions: ["WORKSPACE_MATERIALS_VISIBLE"],
  }),

  // Workspace users view
  workspaceUsersView: createPermissionMiddleware({
    requireAuth: true,
    workspacePermissions: ["WORKSPACE_USERS_VISIBLE"],
  }),

  // Content production view
  contentProductionView: createPermissionMiddleware({
    requireAuth: true,
    workspacePermissionsAny: [
      "WORKSPACE_MANAGE_WORKSPACE_MATERIALS",
      "WORKSPACE_MANAGE_WORKSPACE_HELP",
      "WORKSPACE_MANAGE_WORKSPACE_FRONTPAGE",
    ],
  }),

  // Content production views
  contentProductionMaterials: createPermissionMiddleware({
    requireAuth: true,
    workspacePermissions: ["WORKSPACE_MANAGE_WORKSPACE_MATERIALS"],
  }),
  contentProductionExams: createPermissionMiddleware({
    requireAuth: true,
    workspacePermissions: ["WORKSPACE_MANAGE_WORKSPACE_MATERIALS"],
  }),
  contentProductionDescription: createPermissionMiddleware({
    requireAuth: true,
    workspacePermissions: ["WORKSPACE_MANAGE_WORKSPACE_FRONTPAGE"],
  }),
  contentProductionHelp: createPermissionMiddleware({
    requireAuth: true,
    workspacePermissions: ["WORKSPACE_MANAGE_WORKSPACE_HELP"],
  }),

  // Custom permission checker
  custom: createPermissionMiddleware,
};
