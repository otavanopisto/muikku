import { useWorkspaceStudyDetails } from "../../hooks/use-workspace-study-details";
import { Paper, Title, Badge, Group, Stack } from "@mantine/core";
import { Link } from "react-router";
import { SunburstChart, Treemap } from "@mantine/charts";
import { useTranslation } from "react-i18next";
import type { WorkspaceMaterialReferenceType } from "~/src/atoms/user";
import { evaluationStateColor } from "~/src/theme/helpers/workspaceStatesColor";
import styles from "./Lastworkspace.module.css";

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
  const workspaceStudyDetails = useWorkspaceStudyDetails(workspace.workspaceId);

  if (!workspaceStudyDetails) {
    return null;
  }

  const data = [
    {
      name: t("labels.assignments"),
      color: "assignment.6",
      children: [
        {
          name: t("labels.doneCount"),
          color: "assignment.6",
          value: workspaceStudyDetails.evaluablesDone,
        },
        {
          name: t("labels.undoneCount"),
          color: "assignment.9",
          value:
            workspaceStudyDetails.evaluablesTotal -
            workspaceStudyDetails.evaluablesDone,
        },
      ],
    },
    {
      name: t("labels.exercises"),
      color: "exercise.6",
      children: [
        {
          name: t("labels.doneCount"),
          value: workspaceStudyDetails.exercisesDone,
        },
        {
          name: t("labels.undoneCount"),
          color: "exercise.9",
          value:
            workspaceStudyDetails.exercisesTotal -
            workspaceStudyDetails.exercisesDone,
        },
      ],
    },
  ];

  return (
    <Paper
      className={styles.lastWorkspace}
      variant="panel-item"
      key={workspace.workspaceId}
    >
      <Group justify="space-between">
        <Stack>
          <Title order={4} className={styles.studiesTitle}>
            {workspace.workspaceName}
          </Title>
          <Link to={workspace.url}>
            {t("labels.continueStudies", {
              location: workspace.materialName,
            })}
          </Link>
        </Stack>
        {workspaceStudyDetails && (
          <Group>
            <Badge
              size="xl"
              color={evaluationStateColor[workspaceStudyDetails.state]}
            >
              {t(`states.${workspaceStudyDetails.state}`)}
            </Badge>
            <Badge size="xl" color="green" variant="light">
              {workspaceStudyDetails.grade}
            </Badge>
            <SunburstChart data={data} innerRadius={20} size={100} />
          </Group>
        )}
      </Group>
    </Paper>
  );
}
