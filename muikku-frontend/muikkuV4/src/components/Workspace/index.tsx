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
import { evaluationStateColor } from "~/src/theme/helpers/workspaceStatesColor";
import styles from "./Workspace.module.css";
import { useState } from "react";
import { IconChevronDown, IconChevronRight } from "@tabler/icons-react";

function percent(done: number, total: number) {
  return total > 0 ? (done / total) * 100 : 0;
}

/**
 * Last Workspace component
 * @param workspace - Workspace material reference type
 * @returns Last Workspace component
 */
interface WorkspaceProps {
  id: number;
  name: string;
  url: string;
  urlLabel: string;
  variant?: string;
}

/**
 * Last Workspace component
 * @param workspace - Workspace material reference type
 * @returns Last Workspace component
 */
export default function Workspace({
  id,
  name,
  url,
  urlLabel,
  variant,
}: WorkspaceProps) {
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
              {expanded ? (
                <IconChevronDown aria-hidden="true" />
              ) : (
                <IconChevronRight aria-hidden="true" />
              )}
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
            <Group>
              <Badge
                size="xl"
                color={evaluationStateColor[workspaceStudyDetails.state]}
              >
                {t(`states.${workspaceStudyDetails.state}`)}
              </Badge>
              {workspaceStudyDetails.grade && (
                <Badge size="xl" color="green" variant="light">
                  {workspaceStudyDetails.grade}
                </Badge>
              )}
              <Group>
                <Tooltip label={t("labels.assignments")}>
                  <Progress.Root
                    size="md"
                    autoContrast
                    orientation="vertical"
                    h={50}
                    role="progressbar"
                    aria-label={t("labels.assignments")}
                    aria-valuemin={0}
                    aria-valuemax={Math.max(
                      workspaceStudyDetails.evaluablesTotal,
                      1
                    )}
                    aria-valuenow={workspaceStudyDetails.evaluablesDone}
                    aria-valuetext={t("labels.progressCount", {
                      done: workspaceStudyDetails.evaluablesDone,
                      total: workspaceStudyDetails.evaluablesTotal,
                    })}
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
                </Tooltip>
                <Tooltip label={t("labels.exercises")}>
                  <Progress.Root
                    size="md"
                    autoContrast
                    orientation="vertical"
                    h={50}
                    role="progressbar"
                    aria-label={t("labels.exercises")}
                    aria-valuemin={0}
                    aria-valuemax={Math.max(
                      workspaceStudyDetails.exercisesTotal,
                      1
                    )}
                    aria-valuenow={workspaceStudyDetails.exercisesDone}
                    aria-valuetext={t("labels.progressCount", {
                      done: workspaceStudyDetails.exercisesDone,
                      total: workspaceStudyDetails.exercisesTotal,
                    })}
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
                </Tooltip>
              </Group>
            </Group>
          </Collapse>
        )}

        <Link to={url}>{urlLabel}</Link>
      </Stack>
    </Paper>
  );
}
