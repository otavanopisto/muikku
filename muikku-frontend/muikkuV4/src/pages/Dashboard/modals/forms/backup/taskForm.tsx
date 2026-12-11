import { TextInput, Textarea, Group, Button, Space } from "@mantine/core";
import { MuikkuSelect } from "~/src/components/MuikkuSelect";
import { DateInput } from "@mantine/dates";
import type { Note, NotePriorityType } from "~/generated/client";
import { localize } from "src/locales/i18n";
import { useTranslation } from "react-i18next";
import {
  isPriority,
  useTaskModal,
  type TaskForm as TaskFormValues,
} from "../../hooks/use-task-modal";
import styles from "./taskForm.module.css";

/**
 * Priorities
 */
const PRIORITIES = [
  "LOW",
  "NORMAL",
  "HIGH",
] as const satisfies readonly NotePriorityType[];

/**
 * Shared task form
 * @param props - Optional task to edit, and submit and close handlers
 * @returns Task fields
 */
export function TaskForm({
  task,
  onClose,
  onSubmit,
}: {
  task?: Note | null;
  onClose: () => void;
  onSubmit: (values: TaskFormValues) => void;
}) {
  const [form, dispatch] = useTaskModal(task);
  const { t } = useTranslation("tasks");

  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit}>
      <TextInput
        label={t("labels.title")}
        value={form.title}
        onChange={(event) =>
          dispatch({ type: "setTitle", title: event.currentTarget.value })
        }
      />
      <Space className={styles.space} />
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
      <Space className={styles.space} />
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
      <Space className={styles.space} />
      <DateInput
        label={t("labels.beginDate")}
        value={form.startDate}
        locale={localize.language}
        valueFormat="DD.MM.YYYY"
        onChange={(startDate) =>
          dispatch({ type: "setStartDate", startDate: startDate ?? "" })
        }
      />
      <Space className={styles.space} />
      <DateInput
        label={t("labels.endDate")}
        locale={localize.language}
        valueFormat="DD.MM.YYYY"
        value={form.dueDate}
        onChange={(dueDate) => dispatch({ type: "setDueDate", dueDate })}
      />
      <Space className={styles.space} />
      <Group className={styles.group}>
        <Button type="submit">{t("actions.save")}</Button>
        <Button type="button" onClick={onClose}>
          {t("actions.cancel")}
        </Button>
      </Group>
    </form>
  );
}
