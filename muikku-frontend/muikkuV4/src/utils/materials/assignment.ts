import type { MaterialAssigmentType } from "~/generated/client";

/**
 * Rail color and Finnish kind label for an assignment type.
 */
export interface AssignmentChrome {
  color?: string;
  kindLabel?: string;
}

/**
 * Map assignment type to a rail color and a Finnish label.
 * A page with no assignment type is teal and has no kind label.
 * @param assignmentType - Node assignment type
 */
export function getAssignmentChrome(
  assignmentType: MaterialAssigmentType | null
): AssignmentChrome {
  switch (assignmentType) {
    case "EXERCISE":
      return { color: "pink", kindLabel: "Harjoitustehtävä" };
    case "EVALUATED":
      return { color: "violet", kindLabel: "Arvioitava tehtävä" };
    case "JOURNAL":
      return { color: "blue", kindLabel: "Oppimispäiväkirja" };
    case "INTERIM_EVALUATION":
      return { color: "orange", kindLabel: "Välipalautetehtävä" };
    default:
      return { color: "teal" };
  }
}
