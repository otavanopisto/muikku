import { useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router";
import { useAtomValue, useSetAtom } from "jotai";
import type { MaterialContentNode } from "~/generated/client";
import {
  workspaceMaterialContentNodesAsyncStateAtom,
  workspaceMaterialContentNodesEnabledAtom,
} from "src/atoms/workspaceContent";
import type { AsyncState } from "src/types/AsyncState";
import { resolveMaterialLocation, type MaterialLocation } from "./location";

/**
 * What the main column should show. Loading includes a ready tree that is
 * about to redirect to its default path.
 */
export type MaterialSectionPhase =
  | "loading"
  | "error"
  | "empty"
  | "not-found"
  | "ready";

/**
 * Materials section route shared by the reading view and the editor.
 */
export interface MaterialSection {
  workspaceUrlName: string | undefined;
  nodes: MaterialContentNode[];
  asyncState: AsyncState;
  location: MaterialLocation;
  /** Query has not finished. The table of contents uses this. */
  treePending: boolean;
  /** Main column, after the default-path redirect is taken into account. */
  phase: MaterialSectionPhase;
}

/**
 * Enable the materials query, resolve the splat, and open the default path.
 * `href` must be a stable function. A function created during render retriggers the redirect.
 * @param options.nodes - Visible tree for reading, full tree for editing
 * @param options.href - URL for the default path in this screen
 */
export function useMaterialSection(options: {
  nodes: MaterialContentNode[];
  href: (workspaceUrlName: string, path: string) => string;
}): MaterialSection {
  const { nodes, href } = options;
  const { workspaceUrlName, "*": splat = "" } = useParams();
  const navigate = useNavigate();
  const setMaterialsEnabled = useSetAtom(
    workspaceMaterialContentNodesEnabledAtom
  );
  const asyncState = useAtomValue(workspaceMaterialContentNodesAsyncStateAtom);

  const location = useMemo(
    () => resolveMaterialLocation(nodes, splat),
    [nodes, splat]
  );

  useEffect(() => {
    setMaterialsEnabled(true);
  }, [setMaterialsEnabled]);

  useEffect(() => {
    if (asyncState !== "ready") return;
    if (splat !== "") return;
    if (!workspaceUrlName || !location.defaultPath) return;
    void navigate(href(workspaceUrlName, location.defaultPath), {
      replace: true,
    });
  }, [
    asyncState,
    splat,
    workspaceUrlName,
    location.defaultPath,
    navigate,
    href,
  ]);

  const treePending = asyncState === "idle" || asyncState === "loading";

  let phase: MaterialSectionPhase;

  if (treePending || (location.status === "empty" && location.defaultPath)) {
    phase = "loading";
  } else if (asyncState === "error") {
    phase = "error";
  } else if (location.status === "empty") {
    phase = "empty";
  } else if (location.status === "not-found") {
    phase = "not-found";
  } else {
    phase = "ready";
  }

  return {
    workspaceUrlName,
    nodes,
    asyncState,
    location,
    treePending,
    phase,
  };
}
