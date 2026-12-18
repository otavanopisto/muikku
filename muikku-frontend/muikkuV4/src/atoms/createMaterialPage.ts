import { atom } from "jotai";
import { getMaterialsApi, getWorkspaceApi } from "~/api";
import type { MaterialContentNode } from "~/generated/client";
import { workspaceIdAtom } from "src/atoms/workspace";
import {
  queryClient,
  workspaceMaterialContentNodesQueryKey,
} from "src/queryClient";

const workspaceApi = getWorkspaceApi();
const materialsApi = getMaterialsApi();

/**
 * Insert a new page into the materials tree, before nextSibling if present.
 * Same placement as V3 INSERT_MATERIAL_CONTENT_NODE.
 */
function insertMaterialContentNode(
  nodes: MaterialContentNode[],
  inserted: MaterialContentNode
): MaterialContentNode[] {
  const nextSiblingId = inserted.nextSiblingId ?? null;
  let insertedInTree = false;

  /**
   * Place `inserted` before nextSibling, or append.
   * @param list - Sibling list
   */
  const spliceBeforeSibling = (list: MaterialContentNode[]) => {
    const copy = [...list];
    const index = nextSiblingId
      ? copy.findIndex((node) => node.workspaceMaterialId === nextSiblingId)
      : -1;
    if (index !== -1) {
      copy.splice(index, 0, inserted);
    } else {
      copy.push(inserted);
    }
    return copy;
  };

  /**
   * Walk until the parent folder, then splice into its children.
   * @param list - Nodes at this depth
   */
  const walk = (list: MaterialContentNode[]): MaterialContentNode[] =>
    list.map((node) => {
      if (node.workspaceMaterialId === inserted.parentId) {
        insertedInTree = true;
        return {
          ...node,
          children: spliceBeforeSibling(node.children ?? []),
        };
      }
      if (!node.children?.length) return node;
      return { ...node, children: walk(node.children) };
    });

  const next = walk(nodes);
  if (insertedInTree) return next;
  return spliceBeforeSibling(nodes);
}

/**
 * Create a blank HTML page (V3 createPage) and insert it into the tree.
 */
export const createMaterialPageAtom = atom(
  null,
  async (
    get,
    _set,
    payload: {
      parentId: number;
      nextSiblingId: number | null;
    }
  ): Promise<MaterialContentNode> => {
    const workspaceId = get(workspaceIdAtom);
    if (workspaceId == null) {
      throw new Error("Workspace-tunniste puuttuu.");
    }

    const htmlMaterial = await materialsApi.createHtmlMaterial({
      createHtmlMaterialRequest: {
        title: "Nimetön",
        contentType: "text/html;editor=CKEditor",
      },
    });

    const workspaceMaterial = await workspaceApi.createWorkspaceMaterial({
      workspaceEntityId: workspaceId,
      createWorkspaceMaterialRequest: {
        materialId: htmlMaterial.id,
        parentId: payload.parentId,
        nextSiblingId: payload.nextSiblingId ?? undefined,
      },
    });

    const node = await workspaceApi.getWorkspaceAsContentNode({
      workspaceEntityId: workspaceId,
      workspaceMaterialNodeId: workspaceMaterial.id,
    });

    queryClient.setQueryData<MaterialContentNode[]>(
      workspaceMaterialContentNodesQueryKey(workspaceId),
      (nodes = []) => insertMaterialContentNode(nodes, node)
    );

    return node;
  }
);

/**
 * Clone a copied page into this section (V3 pastePage / copyMaterialId).
 */
export const pasteMaterialPageAtom = atom(
  null,
  async (
    get,
    _set,
    payload: {
      parentId: number;
      nextSiblingId: number | null;
      copyMaterialId: number;
      copyWorkspaceId: number;
    }
  ): Promise<MaterialContentNode> => {
    const workspaceId = get(workspaceIdAtom);
    if (workspaceId == null) {
      throw new Error("Workspace-tunniste puuttuu.");
    }

    const workspaceMaterial = await workspaceApi.createWorkspaceMaterial({
      workspaceEntityId: workspaceId,
      sourceNodeId: payload.copyMaterialId,
      targetNodeId: payload.parentId,
      // V3 names these source/target workspace ids this way; Java
      // ignores them when sourceNodeId and targetNodeId are set.
      sourceWorkspaceEntityId: workspaceId,
      targetWorkspaceEntityId: payload.copyWorkspaceId,
      copyOnlyChildren: false,
      cloneMaterials: true,
      updateLinkedMaterials: true,
      createWorkspaceMaterialRequest: {
        parentId: payload.parentId,
        nextSiblingId: payload.nextSiblingId ?? undefined,
      },
    });

    const node = await workspaceApi.getWorkspaceAsContentNode({
      workspaceEntityId: workspaceId,
      workspaceMaterialNodeId: workspaceMaterial.id,
    });

    queryClient.setQueryData<MaterialContentNode[]>(
      workspaceMaterialContentNodesQueryKey(workspaceId),
      (nodes = []) => insertMaterialContentNode(nodes, node)
    );

    return node;
  }
);
