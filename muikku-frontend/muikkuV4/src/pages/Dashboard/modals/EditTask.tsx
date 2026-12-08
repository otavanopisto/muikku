import {
  Modal,
  TextInput,
  Textarea,
  Group,
  Button,
  Space,
} from "@mantine/core";
import { MuikkuSelect } from "~/src/components/MuikkuSelect";
import { DateInput } from "@mantine/dates";
import { useReducer } from "react";
import type {
  Note,
  NoteCreationType,
  NotePriorityType,
  UpdateNoteRequest,
} from "~/generated/client";
import { htmlToPlainText } from "src/utils/helpers";
import { localize } from "src/locales/i18n";
import { useTranslation } from "react-i18next";
import styles from "./EditTask.module.css";

const PRIORITIES = [
  "LOW",
  "NORMAL",
  "HIGH",
] as const satisfies readonly NotePriorityType[];

export type EditTaskForm = {
  title: string;
  description: string;
  priority: NotePriorityType;
  startDate: string;
  dueDate: string | null;
  type: NoteCreationType;
};

type EditTaskAction =
  | { type: "setTitle"; title: string }
  | { type: "setDescription"; description: string }
  | { type: "setPriority"; priority: NotePriorityType }
  | { type: "setStartDate"; startDate: string }
  | { type: "setDueDate"; dueDate: string | null };

const formFromTask = (task: Note): EditTaskForm => ({
  title: task.title,
  description: htmlToPlainText(task.description ?? ""),
  priority: task.priority,
  startDate: task.startDate,
  dueDate: task.dueDate,
  type: task.type,
});

const editTaskReducer = (
  state: EditTaskForm,
  action: EditTaskAction
): EditTaskForm => {
  switch (action.type) {
    case "setTitle":
      return { ...state, title: action.title };
    case "setDescription":
      return { ...state, description: action.description };
    case "setPriority":
      return { ...state, priority: action.priority };
    case "setStartDate":
      return { ...state, startDate: action.startDate };
    case "setDueDate":
      return { ...state, dueDate: action.dueDate };
  }
};

const isPriority = (value: string | null): value is NotePriorityType =>
  value === "LOW" || value === "NORMAL" || value === "HIGH" || value === "OWN";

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
 * Controlled fields for one task
 * @param props - Task used as the initial form values
 * @returns Form fields
 */
function EditTaskForm({
  task,
  onClose,
  onSave,
}: {
  task: Note;
  onClose: () => void;
  onSave: (
    taskId: number,
    request: UpdateNoteRequest,
    onClose: () => void
  ) => void;
}) {
  const [form, dispatch] = useReducer(editTaskReducer, task, formFromTask);
  const taskId = task.id;
  const { t } = useTranslation("tasks");
  if (!taskId) {
    return null;
  }

  const startDate = new Date(form.startDate);
  const dueDate = form.dueDate ? new Date(form.dueDate) : null;

  return (
    <>
      <TextInput
        label={t("labels.title")}
        value={form.title}
        onChange={(event) =>
          dispatch({ type: "setTitle", title: event.currentTarget.value })
        }
      />
      <Space h="md" />
      <Textarea
        label={t("labels.description")}
        value={form.description}
        onChange={(event) =>
          dispatch({
            type: "setDescription",
            description: event.currentTarget.value,
          })
        }
      />
      <Space h="md" />
      <MuikkuSelect
        label={t("labels.priority")}
        value={form.priority}
        options={PRIORITIES.map((priority) => ({
          label: t(`priority.${priority}`),
          value: priority,
        }))}
        onChange={(value) => {
          if (isPriority(value)) {
            dispatch({ type: "setPriority", priority: value });
          }
        }}
      />
      <Space h="md" />
      <DateInput
        label={t("labels.beginDate")}
        value={form.startDate}
        locale={localize.language}
        valueFormat="DD.MM.YYYY"
        onChange={(startDate) =>
          dispatch({ type: "setStartDate", startDate: startDate ?? "" })
        }
      />
      <Space h="md" />
      <DateInput
        label={t("labels.endDate")}
        locale={localize.language}
        valueFormat="DD.MM.YYYY"
        value={form.dueDate}
        onChange={(dueDate) => dispatch({ type: "setDueDate", dueDate })}
      />
      <Space h="md" />
      <Group justify="flex-end">
        <Button
          onClick={() =>
            onSave(
              taskId,
              {
                note: {
                  title: form.title,
                  description: form.description,
                  type: form.type,
                  priority: form.priority,
                  startDate,
                  dueDate,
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
            )
          }
        >
          {t("actions.save")}
        </Button>
        <Button onClick={onClose}>{t("actions.cancel")}</Button>
      </Group>
    </>
  );
}

/**
 * Edit task modal
 * @param props - Task being edited and modal controls
 * @returns Edit task form
 */
export function EditTask({ task, opened, onClose, onSave }: EditTaskProps) {
  const { t } = useTranslation("tasks");
  return (
    <Modal
      opened={opened}
      centered
      onClose={onClose}
      title={t("labels.edit")}
      className={styles.modal}
    >
      {task ? (
        <EditTaskForm
          onSave={onSave}
          key={task.id}
          task={task}
          onClose={onClose}
        />
      ) : null}
    </Modal>
  );
}
