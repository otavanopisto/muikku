import { StudyActivityItemState } from "~/generated/client";

export type WorkspaceState =
  (typeof StudyActivityItemState)[keyof typeof StudyActivityItemState];

/**
 * Study activity state to the evaluation color registered on the theme.
 * Shade 6 of that color is the status swatch.
 */
export const evaluationStateColor = {
  ONGOING: "ongoing",
  GRADED: "graded",
  PENDING: "pending",
  SUPPLEMENTATIONREQUEST: "supplementationRequest",
  TRANSFERRED: "transferred",
  SUGGESTED_NEXT: "suggestedNext",
  INTERIM_EVALUATION_REQUEST: "interimEvaluationRequest",
  INTERIM_EVALUATION: "interimEvaluation",
} as const satisfies Record<WorkspaceState, string>;
