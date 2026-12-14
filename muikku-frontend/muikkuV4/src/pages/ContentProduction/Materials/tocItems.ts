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
 * Production TOC item. Includes authoring fields the student TOC does not need.
 */
export interface ProductionTocItem {
  id: number;
  title: string;
  path: string;
  isFolder: boolean;
  assignmentType: MaterialAssigmentType | null;
  hidden: boolean;
  viewRestrict: MaterialContentNode["viewRestrict"];
  children: ProductionTocItem[];
}

export type ProductionTocChildGroup = TocItemGroup<ProductionTocItem>;

/**
 * Build a production TOC tree from the full (including hidden) node list.
 * @param nodes - Root material content nodes
 */
export function buildProductionTocItems(
  nodes: MaterialContentNode[]
): ProductionTocItem[] {
  return buildTocTree(nodes, (node, index, children) => ({
    ...tocItemBase(node, index),
    hidden: Boolean(node.hidden),
    viewRestrict: node.viewRestrict,
    children,
  }));
}

/**
 * Group consecutive pages so they can share one rail.
 * @param items - Children of a folder, or the root items
 */
export function groupProductionTocChildren(
  items: ProductionTocItem[]
): ProductionTocChildGroup[] {
  return groupTocItems(items);
}
