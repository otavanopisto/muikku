import {
  TextInput,
  Textarea,
  Group,
  Button,
  Space,
  Alert,
} from "@mantine/core";
import { useForm } from "@tanstack/react-form";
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
  const [defaultFormValues] = useTaskModal(task);
  const { t } = useTranslation("tasks");

  const form = useForm({
    defaultValues: defaultFormValues,
    onSubmit: ({ value }) => {
      console.log(value);
      onSubmit(value);
    },
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.Field
        name="title"
        validators={{
          onChange: ({ value }) => {
            if (value.length < 10) {
              return "Title must be more than 10 characters";
            }
            return undefined;
          },
        }}
      >
        {(field) => (
          <>
            <TextInput
              label={t("labels.title")}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) =>
                field.handleChange(event.currentTarget.value)
              }
            />
            {!field.state.meta.isValid && (
              <Alert color="red" title="Error">
                {field.state.meta.errors}
              </Alert>
            )}
          </>
        )}
      </form.Field>
      <Space className={styles.space} />
      <form.Field name="description">
        {(field) => (
          <Textarea
            label={t("labels.description")}
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(event) => field.handleChange(event.currentTarget.value)}
          />
        )}
      </form.Field>
      <Space className={styles.space} />
      <form.Field name="priority">
        {(field) => (
          <MuikkuSelect
            label={t("labels.priority")}
            value={field.state.value}
            options={PRIORITIES.map((priority) => ({
              label: t(`priority.${priority}`),
              value: priority,
            }))}
            onChange={(value) => {
              if (isPriority(value)) {
                field.handleChange(value);
              }
            }}
          />
        )}
      </form.Field>
      <Space className={styles.space} />
      <form.Field
        validators={{
          onSubmit: ({ value }) => {
            if (value && new Date(value) < new Date()) {
              return "Start date must be in the future";
            } else if (!value) {
              return "Start date is required";
            }
            return undefined;
          },
        }}
        name="startDate"
      >
        {(field) => (
          <>
            <DateInput
              label={t("labels.beginDate")}
              value={field.state.value}
              locale={localize.language}
              valueFormat="DD.MM.YYYY"
              onBlur={field.handleBlur}
              onChange={(startDate) => field.handleChange(startDate ?? "")}
            />
            {!field.state.meta.isValid && (
              <Alert color="red" title="Error">
                {field.state.meta.errors}
              </Alert>
            )}
          </>
        )}
      </form.Field>
      <Space className={styles.space} />
      <form.Field name="dueDate">
        {(field) => (
          <DateInput
            label={t("labels.endDate")}
            locale={localize.language}
            valueFormat="DD.MM.YYYY"
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(dueDate) => field.handleChange(dueDate)}
          />
        )}
      </form.Field>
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
