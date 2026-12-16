import { Stack } from "@mantine/core";
import { Empty } from "~/src/components/Empty/empty";
import Panel from "~/src/components/Panel/Panel";
import { useTranslation } from "react-i18next";
import Workspace from "~/src/components/Workspace";
import useWorkspaceStudies from "../hooks/use-workspace-studies";
import { queryClient, USER_WORKSPACES_QUERY_KEY } from "~/src/queryClient";
/**
 * Studies panel
 * @returns Studies panel component
 */
export default function Workspaces() {
  const { t } = useTranslation(["workspaces", "common"]);
  const { allWorkspaces, loadingState } = useWorkspaceStudies();

  const empty = (
    <Empty title={t("labels.empty")} description={t("content.empty")} />
  );

  const refetchWorkspaces = () => {
    void queryClient.refetchQueries({
      queryKey: [...USER_WORKSPACES_QUERY_KEY],
    });
  };

  return (
    <Panel title={t("labels.studies")}>
      <Panel.QueryState
        state={loadingState}
        error={t("errors.load")}
        isEmpty={allWorkspaces.length === 0}
        onRetry={refetchWorkspaces}
        emptyComponent={empty}
      >
        <Stack>
          {allWorkspaces.map((workspace) => (
            <Workspace key={workspace.id} workspace={workspace} />
          ))}
        </Stack>
      </Panel.QueryState>
    </Panel>
  );
}
