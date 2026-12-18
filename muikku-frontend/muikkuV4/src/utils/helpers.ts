import type { User } from "~/generated/client";

/**
 * getUserImageUrl
 * @param user user
 * @param type type
 * @param version version
 */
export function getUserImageUrl(
  user: User | number,
  type?: number | string,
  version?: number
) {
  let id: number;
  if (typeof user === "number") {
    id = user;
  } else {
    id = user.id;
  }
  return `/rest/user/files/user/${id}/identifier/profile-image-${
    type ?? 96
  }?v=${version ?? 1}`;
}

const MATERIAL_ID_KEY = "workspace-material-copied-id";
const WORKSPACE_ID_KEY = "workspace-copied-id";

/**
 * Ids stored by "Kopioi sivu" (same keys as V3).
 */
export interface MaterialPageClipboard {
  workspaceMaterialId: number;
  workspaceId: number;
}

/**
 * Write the copied page onto the V3 material clipboard.
 * @param payload - Source page and workspace
 */
export function writeMaterialPageClipboard(
  payload: MaterialPageClipboard
): void {
  localStorage.setItem(MATERIAL_ID_KEY, String(payload.workspaceMaterialId));
  localStorage.setItem(WORKSPACE_ID_KEY, String(payload.workspaceId));
}

/**
 * Read the copied page, or null if nothing was copied.
 */
export function readMaterialPageClipboard(): MaterialPageClipboard | null {
  const workspaceMaterialId = Number(
    localStorage.getItem(MATERIAL_ID_KEY) ?? ""
  );
  const workspaceId = Number(localStorage.getItem(WORKSPACE_ID_KEY) ?? "");
  if (
    !Number.isInteger(workspaceMaterialId) ||
    workspaceMaterialId <= 0 ||
    !Number.isInteger(workspaceId) ||
    workspaceId <= 0
  ) {
    return null;
  }
  return { workspaceMaterialId, workspaceId };
}
