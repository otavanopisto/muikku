import { Text, Button, Stack, Alert, Box, Loader, Center } from "@mantine/core";

import { useAtomValue, useSetAtom } from "jotai";
import { Empty } from "~/src/components/Empty/empty";
import Panel, {
  type PanelItemBadge,
  type PanelItemVariant,
} from "~/src/components/Panel/Panel";
import { useTranslation } from "react-i18next";
import type {
  NoteStatusType,
  Note,
  UpdateNoteRequest,
} from "~/generated/client";
import { type CreateNoteRequest } from "~/generated/client";
import { localize } from "~/src/locales/i18n";
import { Group } from "@mantine/core";
import { IconArrowNarrowRight } from "@tabler/icons-react";
import { userAtom } from "~/src/atoms/auth";
import {
  frontpageTasksRecipientDataAtom,
  updateFrontpageTaskStatusAtom,
  updateFrontpageTaskAtom,
  createFrontpageTaskAtom,
  frontpageTasksRecipientLoadingAtom,
} from "~/src/atoms/tasks";
import { useState } from "react";
import { EditTask } from "../modals/EditTask/EditTask";
import { NewTask } from "../modals/NewTask/NewTask";
import { htmlToPlainText } from "src/utils/helpers";
import { queryClient, FRONTPAGE_TASKS_QUERY_KEY } from "~/src/queryClient";

/**
 * Tasks panel
 * @returns Tasks panel
 */
export default function Tasks() {
  const tasks = useAtomValue(frontpageTasksRecipientDataAtom);
  const userId = useAtomValue(userAtom)?.id;
  const createTask = useSetAtom(createFrontpageTaskAtom);
  const setUpdateTaskStatus = useSetAtom(updateFrontpageTaskStatusAtom);
  const updateTask = useSetAtom(updateFrontpageTaskAtom);
  const loadingState = useAtomValue(frontpageTasksRecipientLoadingAtom);
  const [editingTask, setEditingTask] = useState<Note | null>(null);
  const [newTaskOpened, setNewTaskOpened] = useState<boolean>(false);
  const { t } = useTranslation(["tasks", "common"]);

  if (userId === undefined || userId === null) {
    return (
      <Panel title={t("label")}>
        <Alert color="error">{t("errors.userIdentifierRequired")}</Alert>
      </Panel>
    );
  }
  /**
   * Refetch tasks function in case loading state is error
   */
  const refetchTasks = () => {
    void queryClient.refetchQueries({
      queryKey: [...FRONTPAGE_TASKS_QUERY_KEY, userId],
    });
  };

  /**
   * Handle create task
   * @param request
   */
  const handleCreateTask = (request: CreateNoteRequest) => {
    void createTask(request);
    setNewTaskOpened(false);
  };

  const empty = (
    <>
      <Empty
        title={t("labels.empty")}
        description={t("content.empty")}
        actions={
          <Button onClick={() => setNewTaskOpened(true)}>
            {t("actions.create")}
          </Button>
        }
      ></Empty>
      {userId ? (
        <NewTask
          opened={newTaskOpened}
          onClose={() => setNewTaskOpened(false)}
          onSave={handleCreateTask}
        />
      ) : (
        <Alert color="red">{t("errors.userIdRequired")}</Alert>
      )}
    </>
  );

  /**
   * Check if the user is the creator of the task
   * @param creatorId - Creator ID
   * @returns True if the user is the creator of the task, false otherwise
   */
  const isCreator = (creatorId: number) => creatorId === userId;

  /**
   * Generate task dates
   * @param task - Task
   * @returns Task dates
   */
  const generateTaskDates = (task: Note) => (
    <Group>
      <Text>{localize.date(task.startDate, "DD.MM.YYYY")}</Text>
      {task.dueDate && (
        <>
          <IconArrowNarrowRight color="gray" />
          <Text>{localize.date(task.dueDate, "DD.MM.YYYY")}</Text>
        </>
      )}
    </Group>
  );

  /**
   * Get task states
   * @param task - Task
   * @returns Task states
   */
  const getTaskStates = (task: Note): PanelItemBadge[] | undefined => {
    const currentRecipient = task.recipients.find(
      (recipient) => recipient.recipientId === userId
    );
    const badges: PanelItemBadge[] = [];

    const taskState = (status: NoteStatusType) => {
      switch (status) {
        case "ONGOING":
          return "warning";
        case "APPROVED":
          return "success";
        case "APPROVAL_PENDING":
          return "info";
        default:
          return undefined;
      }
    };
    const isOverdue = task.dueDate
      ? localize
          .getLocalizedDayjs(task.dueDate)
          .isBefore(localize.getLocalizedDayjs(), "day")
      : false;

    if (isOverdue) {
      badges.push({
        label: t("states.OVERDUE"),
        state: "warning",
      });
    }

    if (currentRecipient) {
      badges.push({
        label: t(`states.${currentRecipient.status}`),
        state: taskState(currentRecipient.status) ?? "warning",
      });
    }

    return badges;
  };

  /**
   * Get status update locale
   * @param task - Task
   * @returns Status update locale
   */
  const getStatusUpdateLocale = (task: Note) =>
    isCreator(task.creator) ? t("actions.approve") : t("actions.send");

  /**
   * Handle update task status
   * @param task - Task
   */
  const handleUpdateTaskStatus = (task: Note) => {
    if (isCreator(task.creator)) {
      void setUpdateTaskStatus(userId, task, "APPROVED");
    } else {
      void setUpdateTaskStatus(userId, task, "APPROVAL_PENDING");
    }
  };

  /**
   * Handle edit task
   * @param taskId - Task ID
   * @param request - Update note request
   * @param onClose - Callback function to close the edit task modal
   */
  const handleEditTask = (
    taskId: number,
    request: UpdateNoteRequest,
    onClose: () => void
  ) => {
    void updateTask(taskId, request);
    onClose();
  };

  /**
   * Get task variant
   * @param task - Task
   * @returns Task variant
   */
  const getTaskVariant = (task: Note): PanelItemVariant | undefined => {
    switch (task.priority) {
      case "HIGH":
        return "high";
      case "NORMAL":
        return "medium";
      case "LOW":
        return "low";
      default:
        return undefined;
    }
  };

  return (
    <Panel title={t("label")}>
      <Stack>
        <Panel.QueryState
          state={loadingState}
          error={t("errors.load")}
          isEmpty={tasks?.length === 0}
          onRetry={refetchTasks}
          emptyComponent={empty}
        >
          {tasks?.map((task, index) => (
            <Panel.CollapseItem
              variant={getTaskVariant(task)}
              title={task.title}
              date={generateTaskDates(task)}
              itemId={task.id ?? index}
              key={task.id ?? index}
              badges={getTaskStates(task)}
            >
              <Box component="article">
                <Text>{htmlToPlainText(task.description ?? "")}</Text>
                <Text>
                  {t("labels.created", {
                    date: localize.date(task.created, "DD.MM.YYYY"),
                  })}
                </Text>
              </Box>

              <Group>
                <Button onClick={() => handleUpdateTaskStatus(task)}>
                  {getStatusUpdateLocale(task)}
                </Button>
                {isCreator(task.creator) && (
                  <Button onClick={() => setEditingTask(task)}>
                    {t("actions.edit")}
                  </Button>
                )}
              </Group>
            </Panel.CollapseItem>
          ))}
          <EditTask
            task={editingTask}
            opened={editingTask !== null}
            onClose={() => setEditingTask(null)}
            onSave={handleEditTask}
          />
        </Panel.QueryState>
      </Stack>
    </Panel>
  );
}
