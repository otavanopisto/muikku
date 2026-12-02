import { Title, Stack, Anchor } from "@mantine/core";
import { useAtomValue } from "jotai";
import { lastWorkspacesDataAtom, userWorkspacesDataAtom } from "src/atoms/user";
import { Link } from "react-router";
import { Empty } from "~/src/components/Empty/empty";
import Panel from "~/src/components/Panel/Panel";
import { useTranslation } from "react-i18next";
import styles from "./panels.module.css";

import LastWorkspace from "./components/LastWorkspace";
import Workspace from "~/src/components/Workspace";

/**
 * Workspaces
 * @returns
 */
export default function Workspaces() {
  const lastWorkspaces = useAtomValue(lastWorkspacesDataAtom);
  const userWorkspaces = useAtomValue(userWorkspacesDataAtom);

  const { t } = useTranslation(["workspaces", "common"]);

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
          {lastWorkspaces.map((workspace) => (
            <LastWorkspace key={workspace.workspaceId} workspace={workspace} />
          ))}
        </Stack>
      )}
      <Stack>
        <Title order={3} className={styles.studiesTitle}>
          {t("labels.yourWorkspaces")}
        </Title>
        {userWorkspaces.map((workspace) => (
          /*           <Anchor
            key={workspace.id}
            component={Link}
            to={`/workspace/${workspace.urlName}`}
            className={styles.studiesTitle}
          >
            {workspace.name}
          </Anchor> */
          <Workspace
            key={workspace.id}
            id={workspace.id}
            name={workspace.name}
            url={workspace.urlName}
            urlLabel={t("labels.continueStudies", {
              location: workspace.name,
            })}
          />
        ))}
      </Stack>
    </Panel>
  );
}
