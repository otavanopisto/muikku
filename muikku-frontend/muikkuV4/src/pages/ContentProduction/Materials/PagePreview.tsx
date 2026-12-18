import type { MaterialContentNode } from "~/generated/client";
import { MaterialLoader } from "src/RichContentLoader";
import type { Workspace } from "src/RichContentLoader/coreMaterial/types";

const SAVED_PAGE_CONFIG = {
  enableButtons: false,
  enableAssessment: false,
  answerable: false,
  readOnly: true,
} as const;

/**
 * Props for the saved-page preview.
 */
interface PagePreviewProps {
  page: MaterialContentNode;
  folder: MaterialContentNode | null;
  workspace: Workspace;
}

/**
 * Last saved rendering of one page. Static html only — no drafts.
 */
export function PagePreview(props: PagePreviewProps) {
  const { page, folder, workspace } = props;

  return (
    <MaterialLoader
      material={page}
      workspace={workspace}
      folder={folder ?? undefined}
      config={SAVED_PAGE_CONFIG}
    />
  );
}
