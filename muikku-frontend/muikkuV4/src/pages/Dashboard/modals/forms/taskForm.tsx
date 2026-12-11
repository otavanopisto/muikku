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
import { z } from "zod";

/**
 * Priorities
 */
const PRIORITIES = [
  "LOW",
  "NORMAL",
  "HIGH",
] as const satisfies readonly NotePriorityType[];

const taskFormSchema = z.object({
  title: z.string().nonempty("Title is required"),
  description: z.string().nonempty("Description is required"),
  priority: z.enum(PRIORITIES),
  startDate: z.string().nonempty("Start date is required"),
  dueDate: z.string().nullable(),
});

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
  const defaultFormValues = task
    ? {
        title: task.title,
        description: task.description,
        priority: task.priority,
        startDate: task.startDate,
        dueDate: task.dueDate,
      }
    : {
        title: "",
        description: "",
        priority: "LOW",
        startDate: "",
        dueDate: null,
      };

  const { t } = useTranslation("tasks");

  const getErrors = (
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
      onChange: taskFormSchema,
    },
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
            {!field.state.meta.isValid && getErrors(field.state.meta.errors)}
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

            {!field.state.meta.isValid && getErrors(field.state.meta.errors)}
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
              <Alert color="red" title="Error"></Alert>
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
