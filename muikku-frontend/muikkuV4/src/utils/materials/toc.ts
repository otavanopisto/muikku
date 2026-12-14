import type {
  MaterialAssigmentType,
  MaterialContentNode,
} from "~/generated/client";
import { isFolderNode } from "./node";

/**
 * Fields for different material table of contents.
 */
export interface TocItemBase {
  id: number;
  title: string;
  path: string;
  isFolder: boolean;
  assignmentType: MaterialAssigmentType | null;
}

/**
 * One folder, or a run of pages that share a rail.
 */
export type TocChildGroup<T extends { isFolder: boolean }> =
  | { type: "pages"; items: T[] }
  | { type: "folder"; item: T };

/**
 * Shared fields for one node. Screen-specific fields are added by the caller.
 * @param node - Material content node
 * @param index - Sibling index, used when the node has no material id
 */
export function tocItemBase(
  node: MaterialContentNode,
  index: number
): TocItemBase {
  return {
    id: node.workspaceMaterialId ?? index,
    title: node.title,
    path: node.path ?? "",
    isFolder: isFolderNode(node),
    assignmentType: node.assignmentType,
  };
}

/**
 * Walk the material tree. `mapNode` adds the fields for one screen.
 * @param nodes - Root material content nodes, or the children of one folder
 * @param mapNode - Build one item from a node and its already-built children
 */
export function buildTocTree<T extends { children: T[] }>(
  nodes: MaterialContentNode[],
  mapNode: (node: MaterialContentNode, index: number, children: T[]) => T
): T[] {
  return nodes.map((node, index) =>
    mapNode(node, index, buildTocTree(node.children ?? [], mapNode))
  );
}

/**
 * Group consecutive pages so they can share one rail.
 * Folders stay outside the rail.
 * @param items - Children of a folder, or the root items
 */
export function groupTocChildren<T extends { isFolder: boolean }>(
  items: T[]
): TocChildGroup<T>[] {
  const groups: TocChildGroup<T>[] = [];
  for (const item of items) {
    if (item.isFolder) {
      groups.push({ type: "folder", item });
      continue;
    }
    const last = groups.at(-1);
    if (last?.type === "pages") {
      last.items.push(item);
    } else {
      groups.push({ type: "pages", items: [item] });
    }
  }
  return groups;
}
