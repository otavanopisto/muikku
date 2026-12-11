import { z } from "zod";
import type { NoteCreationType, NotePriorityType } from "~/generated/client";
import i18n from "~/src/locales/i18n";

const { t } = i18n;

const PRIORITIES = [
  "OWN",
  "LOW",
  "NORMAL",
  "HIGH",
] as const satisfies readonly NotePriorityType[];

const TYPES = [
  "MANUAL",
  "AUTOMATIC",
] as const satisfies readonly NoteCreationType[];

export const taskSchema = z.object({
  title: z.string().nonempty(t("validation.title", { ns: "task" })),
  description: z.string().nonempty(t("validation.description", { ns: "task" })),
  type: z.enum(TYPES),
  priority: z.enum(PRIORITIES),
  startDate: z.string().nonempty(t("validation.startDate", { ns: "task" })),
  dueDate: z.string().nullable(),
});
