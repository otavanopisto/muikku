import {
  TextInput,
  Textarea,
  Group,
  Button,
  Space,
  Alert,
} from "@mantine/core";
import { MuikkuSelect } from "~/src/components/MuikkuSelect";
import { DateInput } from "@mantine/dates";
import type { Note, NotePriorityType } from "~/generated/client";
import { localize } from "src/locales/i18n";
import { useTranslation } from "react-i18next";
import {
  isPriority,
  useTaskModal,
  type TaskForm as TaskFormValues,
} from "../../../hooks/use-task-modal";
import styles from "./taskForm.module.css";
import { useForm, type SubmitHandler } from "react-hook-form";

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
  const [formValues, dispatch] = useTaskModal(task);
  const { t } = useTranslation("tasks");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskFormValues>({
    defaultValues: formValues,
    mode: "onChange",
  });

  const onFormSubmit: SubmitHandler<TaskFormValues> = (
    data: TaskFormValues
  ) => {
    onSubmit(data);
  };

  /*   const onFormSubmit: SubmitHandler<TaskFormValues> = (
    event: React.SubmitEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    void  (data: TaskFormValues) => form.getValues());
  };
 */
  return (
    <form
      onSubmit={(event) => {
        void handleSubmit(onFormSubmit)(event);
      }}
    >
      <TextInput
        label={t("labels.title")}
        value={formValues.title}
        {...register("title", { required: true })}
        onChange={(event) =>
          dispatch({ type: "setTitle", title: event.currentTarget.value })
        }
      />
      {errors.title && (
        <Alert color="red" title="Error">
          {errors.title.message}
        </Alert>
      )}
      <Space className={styles.space} />
      <Textarea
        label={t("labels.description")}
        value={formValues.description}
        {...register("description", { required: true })}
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
        value={formValues.priority}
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
        {...register("startDate", { required: true })}
        value={formValues.startDate}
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
        value={formValues.dueDate}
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
