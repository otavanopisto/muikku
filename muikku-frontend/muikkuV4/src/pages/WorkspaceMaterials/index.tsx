import { Box, Text, Textarea } from "@mantine/core";
import { useOutletContext } from "react-router";
import { useAtomValue } from "jotai";
import { workspaceInfoAtom } from "src/atoms/workspace";
import { WorkspaceContentLayout } from "src/layouts";
import { workspaceVisibleMaterialContentNodesAtom } from "src/atoms/workspaceContent";
import { Toc } from "./Toc";
import { workspaceMaterialsHref } from "~/src/utils/materials/location";
import { SectionView } from "./SectionView";
import { MaterialsHeaderStart, MaterialsHeaderEnd } from "./MaterialsHeader";
import { useMaterialSection } from "~/src/utils/materials/useMaterialSection";
import type { WorkspaceOverlayContextValue } from "~/src/layouts/WorkspaceOverlayLayout";

/**
 * WorkspaceMaterials - Materials dialog content.
 */
export function WorkspaceMaterials() {
  const nodes = useAtomValue(workspaceVisibleMaterialContentNodesAtom);
  const { onClose } = useOutletContext<WorkspaceOverlayContextValue>();
  const workspaceInfo = useAtomValue(workspaceInfoAtom);
  const { workspaceUrlName, asyncState, location, treePending, phase } =
    useMaterialSection({ nodes, href: workspaceMaterialsHref });

  const toc = treePending ? (
    <Text size="sm" c="dimmed">
      Ladataan...
    </Text>
  ) : asyncState === "error" ? (
    <Text size="sm" c="red">
      Sisällysluettelon lataus epäonnistui.
    </Text>
  ) : (
    <Toc nodes={nodes} />
  );

  let main: React.ReactNode;

  if (phase === "loading") {
    main = (
      <Text size="sm" c="dimmed">
        Ladataan...
      </Text>
    );
  } else if (phase === "error") {
    main = (
      <Text size="sm" c="red">
        Materiaalien lataus epäonnistui.
      </Text>
    );
  } else if (phase === "empty") {
    main = (
      <Text size="sm" c="dimmed">
        Ei näytettäviä materiaaleja.
      </Text>
    );
  } else if (phase === "not-found") {
    main = (
      <Text size="sm" c="red">
        Sivua ei löytynyt.
      </Text>
    );
  } else {
    main = (
      <SectionView
        section={location.section}
        pages={location.pages}
        page={location.page}
        workspace={
          workspaceInfo
            ? { id: workspaceInfo.id, urlName: workspaceInfo.urlName }
            : null
        }
      />
    );
  }

  return (
    <WorkspaceContentLayout
      title={`${workspaceInfo?.name ?? workspaceUrlName} – Materiaalit`}
      closeLabel="Takaisin"
      onClose={onClose}
      headerStart={<MaterialsHeaderStart />}
      headerEnd={<MaterialsHeaderEnd />}
      toc={toc}
      aside={
        <Textarea
          placeholder="Kirjoita muistiinpanoja..."
          minRows={8}
          autosize
        />
      }
    >
      <Box p="md">{main}</Box>
    </WorkspaceContentLayout>
  );
}
