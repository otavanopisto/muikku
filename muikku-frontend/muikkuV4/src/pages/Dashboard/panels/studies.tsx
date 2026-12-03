import { Title, Stack } from "@mantine/core";
import { useAtomValue } from "jotai";
import { lastWorkspacesDataAtom, userWorkspacesDataAtom } from "src/atoms/user";
import { Empty } from "~/src/components/Empty/empty";
import Panel from "~/src/components/Panel/Panel";
import { useTranslation } from "react-i18next";
import styles from "./panels.module.css";
import Workspace, { type WorkspaceData } from "~/src/components/Workspace";

/**
 * Workspaces
 * @returns
 */
export default function Workspaces() {
  const { t } = useTranslation(["workspaces", "common"]);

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

  const allWorkspaces: WorkspaceData[] = [...lastWorkspaces, ...userWorkspaces];

  if (lastWorkspaces.length === 0 && userWorkspaces.length === 0) {
    return <Empty title={t("labels.empty")} description={t("content.empty")} />;
  }
  return (
    <Panel title={t("labels.studies")}>
      {lastWorkspaces.length > 0 && (
        <Stack>
          <Title order={3} className={styles.studiesTitle}>
            {t("labels.lastWorkspaces")}
          </Title>
          {allWorkspaces.map((workspace) => (
            <Workspace key={workspace.id} workspace={workspace} />
          ))}
        </Stack>
      )}
    </Panel>
  );
}
