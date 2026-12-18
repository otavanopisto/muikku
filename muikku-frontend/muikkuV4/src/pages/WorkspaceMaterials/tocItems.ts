import type {
  MaterialAssigmentType,
  MaterialContentNode,
} from "~/generated/client";
import {
  buildTocTree,
  groupTocChildren as groupTocItems,
  tocItemBase,
  type TocChildGroup as TocItemGroup,
} from "~/src/utils/materials/toc";

/**
 * Reading table-of-contents item.
 */
export interface TocItem {
  id: number;
  title: string;
  path: string;
  isFolder: boolean;
  assignmentType: MaterialAssigmentType | null;
  maxPoints?: number;
  children: TocItem[];
}

export type TocChildGroup = TocItemGroup<TocItem>;

/**
 * Build a TOC tree from material content nodes.
 * @param nodes - Root material content nodes
 */
export function buildTocItems(nodes: MaterialContentNode[]): TocItem[] {
  return buildTocTree(nodes, (node, index, children) => ({
    ...tocItemBase(node, index),
    maxPoints: node.maxPoints,
    children,
  }));
}

/**
 * Group consecutive pages so they can share one rail.
 * @param items - Children of a folder, or the root items
 */
export function groupTocChildren(items: TocItem[]): TocChildGroup[] {
  return groupTocItems(items);
}
