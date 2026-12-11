import { useWorkspaceStudyDetails } from "./hooks/use-workspace-study-details";
import {
  Paper,
  Title,
  Badge,
  Group,
  Stack,
  Progress,
  Tooltip,
  Collapse,
  UnstyledButton,
  VisuallyHidden,
} from "@mantine/core";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { workspaceStateColor } from "~/src/theme/helpers/workspaceStatesColor";
import styles from "./Workspace.module.css";
import { useState } from "react";
import { IconChevronDown, IconChevronUp } from "@tabler/icons-react";

/**
 * Calculates the percentage of done items out of the total number of items.
 * @param done - Number of done items
 * @param total - Total number of items
 * @returns Percentage of done items out of the total number of items
 */
function percent(done: number, total: number) {
  return total > 0 ? (done / total) * 100 : 0;
}

export type WorkspaceData = {
  id: number;
  name: string;
  url: string;
  urlLabel: string;
  variant?: string;
};

/**
 * Last Workspace component
 * @param workspace - Workspace material reference type
 * @returns Last Workspace component
 */
interface WorkspaceProps {
  workspace: WorkspaceData;
}

/**
 * Last Workspace component
 * @param workspace - Workspace material reference type
 * @returns Last Workspace component
 */
export default function Workspace({ workspace }: WorkspaceProps) {
  const { id, name, url, urlLabel, variant } = workspace;
  const { t } = useTranslation(["workspaces", "common"]);
  const [expanded, setExpanded] = useState(false);
  const workspaceStudyDetails = useWorkspaceStudyDetails(id);

  const handleExpand = () => {
    setExpanded(!expanded);
  };

  const titleId = `workspace-${id}-title`;
  const detailsId = `workspace-${id}-details`;
  const detailsLabelId = `workspace-${id}-details-label`;

  return (
    <Paper
      component="article"
      variant={variant}
      className={styles.workspace}
      aria-labelledby={titleId}
    >
      <Stack>
        {workspaceStudyDetails ? (
          <Title order={4}>
            <UnstyledButton
              className={styles.expandButton}
              onClick={handleExpand}
              aria-expanded={expanded}
              aria-controls={detailsId}
            >
              <span id={titleId}>{name}</span>

              <VisuallyHidden>
                {expanded
                  ? t("labels.hideStudyDetails")
                  : t("labels.showStudyDetails")}
              </VisuallyHidden>
              <Group>
                <Badge
                  size="lg"
                  variant="outline"
                  color={workspaceStateColor[workspaceStudyDetails.state]}
                >
                  {t(`states.${workspaceStudyDetails.state}`)}
                </Badge>
                {workspaceStudyDetails.grade && (
                  <Badge size="lg" color="graded" circle>
                    {workspaceStudyDetails.grade}
                  </Badge>
                )}
                {expanded ? (
                  <IconChevronUp aria-hidden="true" />
                ) : (
                  <IconChevronDown aria-hidden="true" />
                )}
              </Group>
            </UnstyledButton>
          </Title>
        ) : (
          <Title id={titleId} order={4}>
            {name}
          </Title>
        )}
        {workspaceStudyDetails && (
          <Collapse
            id={detailsId}
            expanded={expanded}
            role="region"
            aria-labelledby={`${titleId} ${detailsLabelId}`}
          >
            <VisuallyHidden id={detailsLabelId}>
              {t("labels.studyDetails")}
            </VisuallyHidden>
            <Stack>
              <Title order={5}>
                {t("labels.assignments") +
                  ": " +
                  workspaceStudyDetails.evaluablesDone}{" "}
                / {workspaceStudyDetails.evaluablesTotal}
              </Title>
              <Progress.Root
                size="md"
                autoContrast
                role="progressbar"
                aria-label={t("labels.assignments")}
                aria-valuenow={workspaceStudyDetails.evaluablesDone}
                aria-valuetext={t("labels.progressCount")}
              >
                <Progress.Section
                  value={percent(
                    workspaceStudyDetails.evaluablesDone,
                    workspaceStudyDetails.evaluablesTotal
                  )}
                  color="assignment.6"
                />
                <Progress.Section
                  color="assignment.9"
                  value={percent(
                    workspaceStudyDetails.evaluablesTotal -
                      workspaceStudyDetails.evaluablesDone,
                    workspaceStudyDetails.evaluablesTotal
                  )}
                />
              </Progress.Root>
              <Title order={5}>
                {t("labels.exercises") +
                  ": " +
                  workspaceStudyDetails.exercisesDone}{" "}
                / {workspaceStudyDetails.exercisesTotal}
              </Title>
              <Progress.Root
                size="md"
                role="progressbar"
                aria-label={t("labels.exercises", {
                  done: workspaceStudyDetails.exercisesDone,
                  total: workspaceStudyDetails.exercisesTotal,
                })}
                aria-valuenow={workspaceStudyDetails.exercisesDone}
                aria-valuetext={t("labels.progressCount")}
              >
                <Progress.Section
                  value={percent(
                    workspaceStudyDetails.exercisesDone,
                    workspaceStudyDetails.exercisesTotal
                  )}
                  color="exercise.6"
                />
                <Progress.Section
                  color="exercise.9"
                  value={percent(
                    workspaceStudyDetails.exercisesTotal -
                      workspaceStudyDetails.exercisesDone,
                    workspaceStudyDetails.exercisesTotal
                  )}
                />
              </Progress.Root>
            </Stack>
          </Collapse>
        )}

        <Link to={url}>{urlLabel}</Link>
      </Stack>
    </Paper>
  );
}
