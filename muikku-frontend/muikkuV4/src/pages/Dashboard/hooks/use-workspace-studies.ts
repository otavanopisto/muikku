import { useAtomValue } from "jotai";
import {
  lastWorkspacesDataAtom,
  userWorkspacesDataAtom,
  lastWorkspacesLoadingAtom,
  userWorkspacesLoadingAtom,
} from "src/atoms/user";
import type { WorkspaceData } from "~/src/components/Workspace";
import { useTranslation } from "react-i18next";
import type { AsyncState } from "~/src/types/AsyncState";
import { queryClient } from "~/src/queryClient";

/**
 * useWorkspaceStudies hook
 * @returns Last workspaces and user workspaces
 */
const useWorkspaceStudies = () => {
  const { t } = useTranslation(["workspaces", "common"]);

  const refetchWorkspaces = () => {
    void queryClient.refetchQueries({
      queryKey: ["studiesPanel"],
    });
  };

  const lastWorkspaces: WorkspaceData[] = useAtomValue(
    lastWorkspacesDataAtom
  ).map((workspace) => ({
    id: workspace.workspaceId,
    name: workspace.workspaceName,
    variant: "active",
    url: workspace.url,
    urlLabel: t("labels.continueStudies", {
      location: workspace.workspaceName,
    }),
  }));

  const userWorkspaces: WorkspaceData[] = useAtomValue(userWorkspacesDataAtom)
    // Filter out workspaces that are already in the last workspaces
    .filter(
      (workspace) =>
        !lastWorkspaces.some(
          (lastWorkspace) => lastWorkspace.id === workspace.id
        )
    )
    .map((workspace) => ({
      id: workspace.id,
      name: workspace.name,
      url: `/workspace/${workspace.urlName}`,
      urlLabel: t("labels.goToWorkspace", {
        location: workspace.name,
      }),
    }));

  const userWorkspacesLoading = useAtomValue(userWorkspacesLoadingAtom);
  const lastWorkspacesLoading = useAtomValue(lastWorkspacesLoadingAtom);

  const loadingState: AsyncState =
    lastWorkspacesLoading === "loading" || userWorkspacesLoading === "loading"
      ? "loading"
      : lastWorkspacesLoading === "error" || userWorkspacesLoading === "error"
        ? "error"
        : lastWorkspacesLoading === "ready" && userWorkspacesLoading === "ready"
          ? "ready"
          : "idle";
  const allWorkspaces: WorkspaceData[] = [...lastWorkspaces, ...userWorkspaces];

  return {
    allWorkspaces,
    loadingState,
    refetchWorkspaces,
  };
};

export default useWorkspaceStudies;
