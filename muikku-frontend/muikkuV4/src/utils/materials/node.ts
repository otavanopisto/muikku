import type { MaterialContentNode } from "~/generated/client";

/**
 * Whether the node is a folder.
 * @param node - Material content node
 */
export function isFolderNode(node: MaterialContentNode) {
  return node.type === "folder" || (node.children?.length ?? 0) > 0;
}

/**
 * Leaf pages among these nodes. Folders, including pages that still have children, are left out.
 * @param nodes - Siblings, or the children of one folder
 */
export function getPageNodes(nodes: MaterialContentNode[]) {
  return nodes.filter((node) => !isFolderNode(node));
}
