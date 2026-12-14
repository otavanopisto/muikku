import type { TocItem } from "./tocItems";
import type { TocReplyChrome } from "~/src/atoms/workspaceContent";
import { getAssignmentChrome } from "~/src/utils/materials/assignment";

/**
 * Chrome for a TOC item.
 */
export interface TocItemChrome {
  color?: string;
  kindLabel?: string;
  done: boolean;
  meta: string[];
}

/**
 * Presentation for a TOC page. Reply can be omitted until that API is wired.
 * @param item - Numbered TOC item
 * @param reply - Composite reply for this page, if loaded
 */
export function getTocItemChrome(
  item: TocItem,
  reply?: TocReplyChrome
): TocItemChrome {
  const { color, kindLabel } = getAssignmentChrome(item.assignmentType);
  const done = reply?.done ?? false;

  const meta: string[] = [];
  if (reply?.submitted) {
    meta.push(`Tehty: ${reply.submitted.toLocaleDateString("fi-FI")}`);
  }
  if (reply?.evaluationInfo?.points != null) {
    if (item.maxPoints != null) {
      meta.push(`Pisteet: ${reply.evaluationInfo.points}/${item.maxPoints}`);
    } else {
      meta.push(`Pisteet: ${reply.evaluationInfo.points}`);
    }
  }
  if (reply?.evaluationInfo?.grade) {
    meta.push(`Arvosana: ${reply.evaluationInfo.grade}`);
  }

  return { color, kindLabel, done, meta };
}
