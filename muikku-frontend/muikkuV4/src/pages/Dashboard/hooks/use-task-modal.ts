import { useReducer } from "react";
import type {
  Note,
  NoteCreationType,
  NotePriorityType,
} from "~/generated/client";
import { htmlToPlainText } from "src/utils/helpers";

/**
 * Task form fields shared by the new and edit task modals
 */
export type TaskForm = {
  title: string;
  description: string;
  priority: NotePriorityType;
  startDate: string;
  dueDate: string | null;
  type: NoteCreationType;
};

/**
 * Task form action
 */
type TaskFormAction =
  | { type: "setTitle"; title: string }
  | { type: "setDescription"; description: string }
  | { type: "setPriority"; priority: NotePriorityType }
  | { type: "setStartDate"; startDate: string }
  | { type: "setDueDate"; dueDate: string | null };

/**
 * Empty task form
 */
const emptyTaskForm: TaskForm = {
  title: "",
  description: "",
  priority: "NORMAL",
  startDate: "",
  dueDate: null,
  type: "MANUAL",
};

/**
 * Converts a task to a form
 * @param task - Task
 * @returns Form from task
 */
const formFromTask = (task: Note): TaskForm => ({
  title: task.title,
  description: htmlToPlainText(task.description ?? ""),
  priority: task.priority,
  startDate: task.startDate,
  dueDate: task.dueDate,
  type: task.type,
});

/**
 * Task form reducer
 * @param state - State
 * @param action - Action
 * @returns New state
 */
const taskFormReducer = (state: TaskForm, action: TaskFormAction): TaskForm => {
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

/**
 * Checks if a value is a priority
 * @param value - Value
 * @returns True if value is a priority, false otherwise
 */
export const isPriority = (value: string | null): value is NotePriorityType =>
  value === "LOW" || value === "NORMAL" || value === "HIGH" || value === "OWN";

/**
 * Task modal form state
 * @param task - Task to edit. Omit it to start from an empty form.
 * @returns Form state and dispatch
 */
export const useTaskModal = (task?: Note | null) =>
  useReducer(taskFormReducer, task ?? null, (note) =>
    note ? formFromTask(note) : emptyTaskForm
  );
