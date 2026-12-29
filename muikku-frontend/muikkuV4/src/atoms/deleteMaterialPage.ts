import { atom } from "jotai";
import { getWorkspaceApi, isMApiError, isResponseError } from "~/api";
import type { MaterialContentNode } from "~/generated/client";
import { workspaceIdAtom } from "src/atoms/workspace";
import { clearMaterialPageDraftAtom } from "~/src/atoms/workspaceContentDraft";
import {
  queryClient,
  workspaceMaterialContentNodesQueryKey,
} from "src/queryClient";

const workspaceApi = getWorkspaceApi();

/**
 * Server refused delete because the page has student answers.
 * Caller should confirm removeAnswers and retry.
 */
export class ContainsAnswersError extends Error {
  /**
   * Constructor for the ContainsAnswersError class.
   */
  constructor() {
    super("CONTAINS_ANSWERS");
    this.name = "ContainsAnswersError";
  }
}

/**
 * Remove a page from the materials tree and fix nextSiblingId on leftovers.
 * Same idea as V3 DELETE_MATERIAL_CONTENT_NODE.
 */
function removeMaterialContentNode(
  nodes: MaterialContentNode[],
  workspaceMaterialId: number
): MaterialContentNode[] {
  /**
   * Drop the node and re-link siblings.
   * @param list - Nodes at this depth
   */
  const filterList = (list: MaterialContentNode[]): MaterialContentNode[] =>
    list
      .filter((node) => node.workspaceMaterialId !== workspaceMaterialId)
      .map((node, index, arr) => ({
        ...node,
        nextSiblingId: arr[index + 1]?.workspaceMaterialId ?? undefined,
        children: node.children ? filterList(node.children) : node.children,
      }));

  return filterList(nodes);
}

/**
 * Delete one workspace material page (V3 deleteWorkspaceMaterialContentNode).
 */
export const deleteMaterialPageAtom = atom(
  null,
  async (
    get,
    set,
    payload: {
      page: MaterialContentNode;
      removeAnswers?: boolean;
    }
  ): Promise<void> => {
    const workspaceId = get(workspaceIdAtom);
    const workspaceMaterialId = payload.page.workspaceMaterialId;
    if (workspaceId == null || workspaceMaterialId == null) {
      throw new Error("Workspace- tai materiaalitunniste puuttuu.");
    }

    try {
      await workspaceApi.deleteWorkspaceMaterial({
        workspaceEntityId: workspaceId,
        workspaceMaterialId,
        removeAnswers: payload.removeAnswers ?? false,
        updateLinkedMaterials: true,
      });
    } catch (err) {
      if (payload.removeAnswers !== true && isResponseError(err)) {
        try {
          const body = (await err.response.json()) as { reason?: string };
          if (body?.reason === "CONTAINS_ANSWERS") {
            throw new ContainsAnswersError();
          }
        } catch (inner) {
          if (inner instanceof ContainsAnswersError) throw inner;
        }
      }
      if (!isMApiError(err)) throw err;
      throw new Error("Sivun poisto epäonnistui.");
    }

    queryClient.setQueryData<MaterialContentNode[]>(
      workspaceMaterialContentNodesQueryKey(workspaceId),
      (nodes = []) => removeMaterialContentNode(nodes, workspaceMaterialId)
    );
    set(clearMaterialPageDraftAtom, workspaceMaterialId);
  }
);
