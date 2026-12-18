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
import type {
  Note,
  NotePriorityType,
  NoteCreationType,
} from "~/generated/client";
import { useTranslation } from "react-i18next";

import styles from "./taskForm.module.css";
import { taskSchema } from "~/src/schemas/TaskSchema";

/**
 * Priorities
 */
const PRIORITIES = [
  "LOW",
  "NORMAL",
  "HIGH",
] as const satisfies readonly NotePriorityType[];

/**
 * Task form fields shared by the new and edit task modals
 */
export type TaskFormValues = {
  title: string;
  description: string;
  priority: NotePriorityType;
  startDate: string;
  dueDate: string | null;
  type: NoteCreationType;
};

/**
 * Checks if a value is a priority
 * @param value - Value
 * @returns True if value is a priority, false otherwise
 */
const isPriority = (value: string | null): value is NotePriorityType =>
  value === "LOW" || value === "NORMAL" || value === "HIGH" || value === "OWN";

/**
 * Task form props
 */
interface TaskFormProps {
  task?: Note | null;
  onClose: () => void;
  onFormSubmit: (values: TaskFormValues) => void;
}

/**
 * Shared task form
 * @param props - Optional task to edit, and submit and close handlers
 * @returns Task fields
 */
export function TaskForm({ task, onClose, onFormSubmit }: TaskFormProps) {
  const defaultFormValues: TaskFormValues = task
    ? {
        title: task.title,
        description: task.description,
        priority: task.priority,
        startDate: task.startDate,
        dueDate: task.dueDate,
        type: task.type,
      }
    : {
        title: "",
        description: "",
        priority: "LOW",
        startDate: "",
        dueDate: null,
        type: "MANUAL",
      };

  const { t, i18n } = useTranslation("tasks");

  const handleErrors = (
    errors: readonly ({ message?: string } | string | undefined)[]
  ) => (
    <>
      {errors.map((error) => {
        const message = typeof error === "string" ? error : error?.message;
        if (!message) {
          return null;
        }
        return (
          <Alert color="error" key={message}>
            {message}
          </Alert>
        );
      })}
    </>
  );

  const form = useForm({
    defaultValues: defaultFormValues,
    validators: {
      onSubmit: taskSchema,
    },
    onSubmit: ({ value }) => {
      onFormSubmit(value);
    },
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.Field name="title">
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
            {!field.state.meta.isValid && handleErrors(field.state.meta.errors)}
          </>
        )}
      </form.Field>
      <Space className={styles.space} />
      <form.Field name="description">
        {(field) => (
          <>
            <Textarea
              label={t("labels.description")}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) =>
                field.handleChange(event.currentTarget.value)
              }
            />

            {!field.state.meta.isValid && handleErrors(field.state.meta.errors)}
          </>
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
      <form.Field name="startDate">
        {(field) => (
          <>
            <DateInput
              label={t("labels.beginDate")}
              clearable
              value={field.state.value}
              locale={i18n.language}
              valueFormat="DD.MM.YYYY"
              onBlur={field.handleBlur}
              onChange={(startDate) => field.handleChange(startDate ?? "")}
            />
            {!field.state.meta.isValid && handleErrors(field.state.meta.errors)}
          </>
        )}
      </form.Field>
      <Space className={styles.space} />
      <form.Field name="dueDate">
        {(field) => (
          <DateInput
            label={t("labels.endDate")}
            clearable
            locale={i18n.language}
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
