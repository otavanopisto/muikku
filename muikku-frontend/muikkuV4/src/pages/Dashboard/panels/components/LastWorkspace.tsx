import { useTranslation } from "react-i18next";
import type { WorkspaceMaterialReferenceType } from "~/src/atoms/user";
import Workspace from "~/src/components/Workspace";

/**
 * Last Workspace component
 * @param workspace - Workspace material reference type
 * @returns Last Workspace component
 */
interface LastWorkspaceProps {
  workspace: WorkspaceMaterialReferenceType;
}

/**
 * Last Workspace component
 * @param workspace - Workspace material reference type
 * @returns Last Workspace component
 */
export default function LastWorkspace({ workspace }: LastWorkspaceProps) {
  const { t } = useTranslation(["workspaces", "common"]);

  return (
    <Workspace
      id={workspace.workspaceId}
      name={workspace.workspaceName}
      url={workspace.url}
      urlLabel={t("labels.continueStudies", {
        location: workspace.workspaceName,
      })}
    />
  );
}
