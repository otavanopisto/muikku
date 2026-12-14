import { Box, Text, Textarea } from "@mantine/core";
import { useEffect, useMemo } from "react";
import { useNavigate, useOutletContext, useParams } from "react-router";
import { useAtomValue, useSetAtom } from "jotai";
import { workspaceInfoAtom } from "src/atoms/workspace";
import { WorkspaceContentLayout } from "src/layouts";
import {
  workspaceMaterialContentNodesAsyncStateAtom,
  workspaceMaterialContentNodesEnabledAtom,
  workspaceVisibleMaterialContentNodesAtom,
} from "src/atoms/workspaceContent";
import { Toc } from "./Toc";
import {
  resolveMaterialLocation,
  workspaceMaterialsHref,
} from "~/src/utils/materials/location";
import { SectionView } from "./SectionView";
import { MaterialsHeaderStart, MaterialsHeaderEnd } from "./MaterialsHeader";

/**
 * WorkspaceMaterials - Materials dialog content.
 */
export function WorkspaceMaterials() {
  const { workspaceUrlName, "*": splat = "" } = useParams();
  const navigate = useNavigate();
  const { onClose } = useOutletContext<{ onClose: () => void }>();
  const workspaceInfo = useAtomValue(workspaceInfoAtom);
  const setMaterialsEnabled = useSetAtom(
    workspaceMaterialContentNodesEnabledAtom
  );
  const nodes = useAtomValue(workspaceVisibleMaterialContentNodesAtom);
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
      workspaceMaterialsHref(workspaceUrlName, location.defaultPath),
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
    <Toc nodes={nodes} />
  );

  let main: React.ReactNode;

  if (treePending || (location.status === "empty" && location.defaultPath)) {
    main = (
      <Text size="sm" c="dimmed">
        Ladataan...
      </Text>
    );
  } else if (asyncState === "error") {
    main = (
      <Text size="sm" c="red">
        Materiaalien lataus epäonnistui.
      </Text>
    );
  } else if (location.status === "empty") {
    main = (
      <Text size="sm" c="dimmed">
        Ei näytettäviä materiaaleja.
      </Text>
    );
  } else if (location.status === "not-found") {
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
