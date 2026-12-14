import { Box, Text } from "@mantine/core";
import { useAtomValue } from "jotai";
import { useOutletContext } from "react-router";
import { workspaceInfoAtom } from "src/atoms/workspace";
import { workspaceMaterialContentNodesAtom } from "src/atoms/workspaceContent";
import {
  ContentProductionHeaderEnd,
  ContentProductionHeaderStart,
} from "src/layouts/ContentProductionLayout/ContentProductionHeader";
import {
  CONTENT_PRODUCTION_CLOSE_LABEL,
  contentProductionHref,
} from "src/layouts/ContentProductionLayout/kinds";
import { WorkspaceContentLayout } from "src/layouts";
import { ProductionMaterialsToc } from "./Toc";
import { SectionGrid } from "./SectionGrid";
import { useMaterialSection } from "~/src/utils/materials/useMaterialSection";

/**
 * Editor URL for a material path. Component specific helper function.
 * @param workspaceUrlName - Workspace urlName
 * @param path - Material path
 */
function contentProductionMaterialsHref(
  workspaceUrlName: string,
  path: string
) {
  return contentProductionHref(workspaceUrlName, "materials", path);
}

/**
 * Content-production materials kind. Editor/preview come in a later slice;
 * this reuses the existing read tree so routing and chrome can be verified.
 */
export function ContentProductionMaterials() {
  const nodes = useAtomValue(workspaceMaterialContentNodesAtom);
  const { onClose } = useOutletContext<{ onClose: () => void }>();
  const workspaceInfo = useAtomValue(workspaceInfoAtom);
  const { workspaceUrlName, asyncState, location, treePending, phase } =
    useMaterialSection({
      nodes,
      href: contentProductionMaterialsHref,
    });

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

  if (phase === "loading") {
    main = (
      <Box p="md">
        <Text size="sm" c="dimmed">
          Ladataan...
        </Text>
      </Box>
    );
  } else if (phase === "error") {
    main = (
      <Box p="md">
        <Text size="sm" c="red">
          Materiaalien lataus epäonnistui.
        </Text>
      </Box>
    );
  } else if (phase === "empty") {
    main = (
      <Box p="md">
        <Text size="sm" c="dimmed">
          Ei näytettäviä materiaaleja.
        </Text>
      </Box>
    );
  } else if (phase === "not-found") {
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
    >
      {main}
    </WorkspaceContentLayout>
  );
}
