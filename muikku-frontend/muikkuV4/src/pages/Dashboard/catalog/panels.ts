import Workspaces from "../panels/studies";
import Announcements from "../panels/announcements";
import Messages from "../panels/messages";
import Absences from "../panels/absences";
import Tasks from "../panels/tasks";
import Activities from "../panels/activities";
import Suggestions from "../panels/suggestions";
import { Role } from "~/generated/client";
import i18n from "~/src/locales/i18n";

/**
 * Panel interface
 */
export interface Panel {
  id: string;
  label: string;
  mandatory: boolean;
  component: React.ComponentType | null;
  icon?: React.ReactNode;
  access?: Role[];
}

/** Dashboard panels */
export const panels: Panel[] = [
  {
    id: "p-1",
    label: i18n.t("labels.studies"),
    mandatory: false,
    access: [Role.Student],
    component: Workspaces,
  },
  {
    id: "p-2",
    label: i18n.t("labels.messages"),
    mandatory: false,
    component: Messages,
  },
  {
    id: "p-4",
    label: i18n.t("labels.suggestions"),
    mandatory: false,
    access: [Role.Student],
    component: Suggestions,
  },
  {
    id: "p-5",
    label: i18n.t("labels.announcements"),
    mandatory: true,
    component: Announcements,
  },
  {
    id: "p-6",
    label: i18n.t("labels.absences"),
    mandatory: false,
    access: [Role.Student],
    component: Absences,
  },
  {
    id: "p-7",
    label: i18n.t("labels.tasks"),
    mandatory: false,
    access: [Role.Student],
    component: Tasks,
  },
  {
    id: "p-8",
    label: i18n.t("labels.activities"),
    mandatory: false,
    component: Activities,
  },
];
