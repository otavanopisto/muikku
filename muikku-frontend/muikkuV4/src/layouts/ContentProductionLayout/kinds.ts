import { hasWorkspacePermission } from "~/src/services/access";
import type { WorkspacePermissions } from "~/src/services/permissions";
import { workspaceMaterialsHref } from "~/src/utils/materials/location";

export const CONTENT_PRODUCTION_KIND_PERMISSION: Record<
  ContentProductionKind,
  keyof WorkspacePermissions
> = {
  materials: "WORKSPACE_MANAGE_WORKSPACE_MATERIALS",
  exams: "WORKSPACE_MANAGE_WORKSPACE_MATERIALS",
  description: "WORKSPACE_MANAGE_WORKSPACE_FRONTPAGE",
  help: "WORKSPACE_MANAGE_WORKSPACE_HELP",
};

export const CONTENT_PRODUCTION_KINDS = [
  "materials",
  "exams",
  "description",
  "help",
] as const;

export type ContentProductionKind = (typeof CONTENT_PRODUCTION_KINDS)[number];

export const CONTENT_PRODUCTION_KIND_LABEL: Record<
  ContentProductionKind,
  string
> = {
  materials: "Kurssin materiaalit",
  exams: "Kokeet",
  description: "Työtilan kuvaus",
  help: "Ohjeet",
};

export const CONTENT_PRODUCTION_CLOSE_LABEL: Record<
  ContentProductionKind,
  string
> = {
  materials: "Poistu materiaaleista",
  exams: "Poistu kokeista",
  description: "Poistu kuvauksesta",
  help: "Poistu ohjeista",
};

/**
 * First kind this user may edit, in CONTENT_PRODUCTION_KINDS order.
 * @param permissions - Workspace permissions, if loaded
 */
export function firstContentProductionKind(
  permissions: WorkspacePermissions | null | undefined
): ContentProductionKind | null {
  return (
    CONTENT_PRODUCTION_KINDS.find((kind) =>
      hasWorkspacePermission(
        CONTENT_PRODUCTION_KIND_PERMISSION[kind],
        permissions
      )
    ) ?? null
  );
}

/**
 * Strip leading/trailing slashes.
 * @param path - Raw path or splat
 */
export function normalizeContentPath(path: string | undefined): string {
  return (path ?? "").replace(/^\/+|\/+$/g, "");
}

/**
 * Whether the segment is a content-production kind.
 * @param value - Route segment
 */
export function isContentProductionKind(
  value: string | null | undefined
): value is ContentProductionKind {
  return CONTENT_PRODUCTION_KINDS.some((kind) => kind === value);
}

/**
 * Content-production URL for a kind (and optional material path).
 * @param workspaceUrlName - Workspace urlName
 * @param kind - Content kind
 * @param path - Material path / splat
 */
export function contentProductionHref(
  workspaceUrlName: string,
  kind: ContentProductionKind,
  path = ""
): string {
  const base = `/workspace/${workspaceUrlName}/contentProduction/${kind}`;
  if (kind === "description") {
    return base;
  }
  const normalized = normalizeContentPath(path);
  return normalized ? `${base}/${normalized}` : base;
}

/**
 * Matching read-view URL for Luku näkymä.
 * @param workspaceUrlName - Workspace urlName
 * @param kind - Content kind currently being edited
 * @param path - Material path / splat
 */
export function contentProductionReadHref(
  workspaceUrlName: string,
  kind: ContentProductionKind,
  path = ""
): string {
  switch (kind) {
    case "materials":
      return workspaceMaterialsHref(workspaceUrlName, path);
    case "help":
      return `/workspace/${workspaceUrlName}/workspaceHelp`;
    default:
      return `/workspace/${workspaceUrlName}`;
  }
}
