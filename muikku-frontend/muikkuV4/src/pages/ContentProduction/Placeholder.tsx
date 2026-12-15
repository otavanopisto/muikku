import { Box, Text } from "@mantine/core";
import { useAtomValue } from "jotai";
import { useParams } from "react-router";
import { workspaceInfoAtom } from "src/atoms/workspace";
import {
  ContentProductionHeaderEnd,
  ContentProductionHeaderStart,
} from "src/layouts/ContentProductionLayout/ContentProductionHeader";
import { useContentProductionLayout } from "src/layouts/ContentProductionLayout/ContentProductionLayoutContext";
import {
  CONTENT_PRODUCTION_CLOSE_LABEL,
  CONTENT_PRODUCTION_KIND_LABEL,
} from "src/layouts/ContentProductionLayout/kinds";
import { WorkspaceContentLayout } from "src/layouts";

/**
 * Stub kind page (exams / description / help) so the header select can navigate.
 */
export function ContentProductionPlaceholder() {
  const { workspaceUrlName } = useParams();
  const { onClose, kind } = useContentProductionLayout();
  const workspaceInfo = useAtomValue(workspaceInfoAtom);

  if (kind == null) {
    return null;
  }

  const kindLabel = CONTENT_PRODUCTION_KIND_LABEL[kind];

  return (
    <WorkspaceContentLayout
      title={`${workspaceInfo?.name ?? workspaceUrlName} – ${kindLabel}`}
      closeLabel={CONTENT_PRODUCTION_CLOSE_LABEL[kind]}
      onClose={onClose}
      headerStart={<ContentProductionHeaderStart />}
      headerEnd={<ContentProductionHeaderEnd />}
      toc={
        <Text size="sm" c="dimmed">
          Sisällysluettelo kytketään myöhemmin.
        </Text>
      }
    >
      <Box p="md">
        <Text size="sm" c="dimmed">
          {kindLabel} – sisältö kytketään myöhemmin.
        </Text>
      </Box>
    </WorkspaceContentLayout>
  );
}
