import { Modal } from "@mantine/core";
import type { Note, UpdateNoteRequest } from "~/generated/client";
import { useTranslation } from "react-i18next";
import { TaskForm } from "../forms/taskForm";
import styles from "./EditTask.module.css";
import { type TaskForm as TaskFormValues } from "../../hooks/use-task-modal";

/**
 * Edit task props
 * @param task - Task
 * @param opened - Opened
 * @param onSave - On save
 * @param onClose - On close
 */
type EditTaskProps = {
  task: Note | null;
  opened: boolean;
  onSave: (
    taskId: number,
    request: UpdateNoteRequest,
    onClose: () => void
  ) => void;
  onClose: () => void;
};

/**
 * Edit task modal
 * @param props - Task being edited and modal controls
 * @returns Edit task form
 */
export function EditTask({ task, opened, onClose, onSave }: EditTaskProps) {
  const { t } = useTranslation("tasks");
  const taskId = task?.id;

  const handleSave = (values: TaskFormValues) => {
    if (!taskId) {
      return;
    }

    onSave(
      taskId,
      {
        note: {
          title: values.title,
          description: values.description,
          type: values.type,
          priority: values.priority,
          startDate: new Date(values.startDate),
          dueDate: values.dueDate ? new Date(values.dueDate) : null,
        },
        // A non-empty list is a recipient change. The backend only
        // accepts students there and returns 400 otherwise. Empty
        // lists update the note and leave current recipients in place.
        recipients: {
          recipientIds: [],
          recipientGroupIds: [],
          recipientStudentsWorkspaceIds: [],
        },
      },
      onClose
    );
  };

  return (
    <Modal
      opened={opened}
      centered
      onClose={onClose}
      title={t("labels.edit")}
      className={styles.modal}
    >
      {task && taskId != null ? (
        <TaskForm
          key={taskId}
          task={task}
          onClose={onClose}
          onFormSubmit={handleSave}
        />
      ) : null}
    </Modal>
  );
}
