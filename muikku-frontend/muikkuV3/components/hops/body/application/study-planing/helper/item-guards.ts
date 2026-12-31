import {
  PlannedCourseNew,
  PlannedCourseWithIdentifier,
  SelectedItem,
  StudyPlannerNoteNew,
  StudyPlannerNoteWithIdentifier,
  TimeContextSelection,
} from "~/reducers/hops";

/**
 * Type guard for check selected item is planned course
 * @param item item
 */
export const isSelectedItemPlannedCourse = (
  item: SelectedItem
): item is PlannedCourseWithIdentifier =>
  "identifier" in item && item.identifier.startsWith("planned-");

/**
 * Type guard for check selected item is study planner note
 * @param item item
 * @returns true if the item is a study planner note item
 */
export const isSelectedItemStudyPlannerNote = (
  item: SelectedItem
): item is StudyPlannerNoteWithIdentifier =>
  "identifier" in item && item.identifier.startsWith("plan-note-");

/**
 * Type guard for check selected item is study planner note new
 * @param item item
 * @returns true if the item is a study planner note new item
 */
export const isSelectedItemStudyPlannerNoteNew = (
  item: SelectedItem
): item is StudyPlannerNoteNew => "type" in item && item.type === "note-new";

/**
 * Type guard for check selected item is planned course new
 * @param item item
 * @returns true if the item is a planned course new item
 */
export const isSelectedItemPlannedCourseNew = (
  item: SelectedItem
): item is PlannedCourseNew =>
  "type" in item && item.type === "planned-course-new";

/**
 * Type guard for no selection
 * @param selection Selection
 */
export const isNoTimeContextSelection = (
  selection: TimeContextSelection
): selection is { type: null } => selection.type === null;

/**
 * Checks if the item is a planned course or study planner note
 * @param item item
 * @returns true if the course is a planned course
 */
export const isDragDropItemPlannedCourse = (
  item:
    | PlannedCourseWithIdentifier
    | StudyPlannerNoteWithIdentifier
    | PlannedCourseNew
    | StudyPlannerNoteNew
): item is PlannedCourseWithIdentifier =>
  "identifier" in item && item.identifier.startsWith("planned-");

/**
 * Type guard for check drag drop item is study planner note
 * @param item item
 * @returns true if the item is a study planner note item
 */
export const isDragDropItemStudyPlannerNote = (
  item:
    | PlannedCourseWithIdentifier
    | StudyPlannerNoteWithIdentifier
    | PlannedCourseNew
    | StudyPlannerNoteNew
): item is StudyPlannerNoteWithIdentifier =>
  "identifier" in item && item.identifier.startsWith("plan-note-");
