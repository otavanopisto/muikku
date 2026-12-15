import { Outlet, useMatch, useOutletContext } from "react-router";
import { isContentProductionKind, type ContentProductionKind } from "./kinds";
import {
  ContentProductionLayoutProvider,
  type ContentProductionLayoutContextValue,
} from "./ContentProductionLayoutContext";
import { useMemo } from "react";
import type { WorkspaceOverlayContextValue } from "../WorkspaceOverlayLayout";

/**
 * Resolve the content-production kind from the URL.
 */
function useContentProductionKind(): ContentProductionKind | null {
  const nested = useMatch(
    "/workspace/:workspaceUrlName/contentProduction/:kind/*"
  );
  const exact = useMatch({
    path: "/workspace/:workspaceUrlName/contentProduction/:kind",
    end: true,
  });
  const kind = nested?.params.kind ?? exact?.params.kind;
  return isContentProductionKind(kind) ? kind : null;
}

/**
 * Pathless production layout: keeps overlay onClose and current kind
 * available to header + kind pages.
 */
export function ContentProductionLayout() {
  const { onClose } = useOutletContext<WorkspaceOverlayContextValue>();
  const kind = useContentProductionKind();

  const value = useMemo<ContentProductionLayoutContextValue>(
    () => ({ onClose, kind }),
    [onClose, kind]
  );

  return (
    <ContentProductionLayoutProvider value={value}>
      <Outlet />
    </ContentProductionLayoutProvider>
  );
}
