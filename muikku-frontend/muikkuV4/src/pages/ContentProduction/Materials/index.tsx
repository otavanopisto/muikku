import { Box, Text } from "@mantine/core";
import { useAtomValue, useSetAtom } from "jotai";
import { useEffect, useMemo } from "react";
import { useNavigate, useOutletContext, useParams } from "react-router";
import { workspaceInfoAtom } from "src/atoms/workspace";
import {
  workspaceMaterialContentNodesAsyncStateAtom,
  workspaceMaterialContentNodesAtom,
  workspaceMaterialContentNodesEnabledAtom,
} from "src/atoms/workspaceContent";
import {
  ContentProductionHeaderEnd,
  ContentProductionHeaderStart,
} from "src/layouts/ContentProductionLayout/ContentProductionHeader";
import {
  CONTENT_PRODUCTION_CLOSE_LABEL,
  contentProductionHref,
} from "src/layouts/ContentProductionLayout/kinds";
import { WorkspaceContentLayout } from "src/layouts";
import { resolveMaterialLocation } from "src/pages/WorkspaceMaterials/materialLoaction";
import { ProductionMaterialsToc } from "./Toc";
import { SectionGrid } from "./SectionGrid";

/**
 * Content-production materials kind. Editor/preview come in a later slice;
 * this reuses the existing read tree so routing and chrome can be verified.
 */
export function ContentProductionMaterials() {
  const { workspaceUrlName, "*": splat = "" } = useParams();
  const navigate = useNavigate();
  const { onClose } = useOutletContext<{ onClose: () => void }>();
  const workspaceInfo = useAtomValue(workspaceInfoAtom);
  const setMaterialsEnabled = useSetAtom(
    workspaceMaterialContentNodesEnabledAtom
  );
  const nodes = useAtomValue(workspaceMaterialContentNodesAtom);
  const asyncState = useAtomValue(workspaceMaterialContentNodesAsyncStateAtom);

  const location = useMemo(
    () => resolveMaterialLocation(nodes, splat),
    [nodes, splat]
  );

  useEffect(() => {
    setMaterialsEnabled(true);
  }, [setMaterialsEnabled]);

  useEffect(() => {
    if (asyncState !== "ready") return;
    if (splat !== "") return;
    if (!workspaceUrlName || !location.defaultPath) return;
    void navigate(
      contentProductionHref(
        workspaceUrlName,
        "materials",
        location.defaultPath
      ),
      { replace: true }
    );
  }, [asyncState, splat, workspaceUrlName, location.defaultPath, navigate]);

  const treePending = asyncState === "idle" || asyncState === "loading";

  const toc = treePending ? (
    <Text size="sm" c="dimmed">
      Ladataan...
    </Text>
  ) : asyncState === "error" ? (
    <Text size="sm" c="red">
      Sisällysluettelon lataus epäonnistui.
    </Text>
  ) : (
    <ProductionMaterialsToc nodes={nodes} />
  );

  const workspace = workspaceInfo
    ? { id: workspaceInfo.id, urlName: workspaceInfo.urlName }
    : null;

  let main: React.ReactNode;

  if (treePending || (location.status === "empty" && location.defaultPath)) {
    main = (
      <Box p="md">
        <Text size="sm" c="dimmed">
          Ladataan...
        </Text>
      </Box>
    );
  } else if (asyncState === "error") {
    main = (
      <Box p="md">
        <Text size="sm" c="red">
          Materiaalien lataus epäonnistui.
        </Text>
      </Box>
    );
  } else if (location.status === "empty") {
    main = (
      <Box p="md">
        <Text size="sm" c="dimmed">
          Ei näytettäviä materiaaleja.
        </Text>
      </Box>
    );
  } else if (location.status === "not-found") {
    main = (
      <Box p="md">
        <Text size="sm" c="red">
          Sivua ei löytynyt.
        </Text>
      </Box>
    );
  } else if (!workspace) {
    main = (
      <Box p="md">
        <Text size="sm" c="dimmed">
          Ladataan...
        </Text>
      </Box>
    );
  } else {
    main = (
      <SectionGrid
        section={location.section}
        pages={location.pages}
        page={location.page}
        workspace={workspace}
      />
    );
  }

  return (
    <WorkspaceContentLayout
      title={`${workspaceInfo?.name ?? workspaceUrlName} – Sisällöntuotanto`}
      closeLabel={CONTENT_PRODUCTION_CLOSE_LABEL.materials}
      onClose={onClose}
      headerStart={<ContentProductionHeaderStart />}
      headerEnd={<ContentProductionHeaderEnd />}
      toc={toc}
      asideTitle="Esikatselu"
    >
      {main}
    </WorkspaceContentLayout>
  );
}
