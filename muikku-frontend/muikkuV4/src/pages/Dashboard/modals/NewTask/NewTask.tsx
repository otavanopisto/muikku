import { Modal, Alert } from "@mantine/core";
import { useTranslation } from "react-i18next";

import { TaskForm, type TaskFormValues } from "../forms/taskForm";
import styles from "./NewTask.module.css";
import { userAtom } from "~/src/atoms/auth";
import { useAtomValue } from "jotai";
import { type CreateNoteRequest } from "~/generated/client";

/**
 * New task props
 * @param opened - Opened
 * @param onSave - On save
 * @param onClose - On close
 */
type NewTaskProps = {
  opened: boolean;
  onSave: (request: CreateNoteRequest) => void;
  onClose: () => void;
};

/**
 * New task modal
 * @param props - Modal controls
 * @returns New task form
 */
export function NewTask({ opened, onClose, onSave }: NewTaskProps) {
  const { t } = useTranslation("tasks");
  const userId = useAtomValue(userAtom)?.id;

  if (!userId) {
    return;
  }

  const handleSave = (values: TaskFormValues) => {
    onSave({
      note: {
        title: values.title,
        description: values.description,
        type: values.type,
        priority: values.priority,
        startDate: new Date(values.startDate),
        dueDate: values.dueDate ? new Date(values.dueDate) : null,
      },
      pinned: false,
      recipients: {
        recipientIds: [userId],
        recipientGroupIds: [],
        recipientStudentsWorkspaceIds: [],
      },
    });
  };

  return (
    <Modal
      opened={opened}
      centered
      onClose={onClose}
      title={t("actions.create")}
      className={styles.modal}
    >
      <TaskForm onClose={onClose} onFormSubmit={handleSave} />
    </Modal>
  );
}
