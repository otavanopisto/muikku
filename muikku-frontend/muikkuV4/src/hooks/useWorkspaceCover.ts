import { useEffect, useState } from "react";
import { useAtomValue } from "jotai";
import { workspaceInfoAtom } from "../atoms/workspace";

/**
 * Cover, title, and initials for the current workspace.
 * Null until the workspace name is known.
 */
export function useWorkspaceCover() {
  const info = useAtomValue(workspaceInfoAtom);
  const [coverFailed, setCoverFailed] = useState(false);

  useEffect(() => {
    setCoverFailed(false);
  }, [info?.id]);

  if (!info?.name) {
    return null;
  }

  return {
    title: info.nameExtension
      ? `${info.name} (${info.nameExtension})`
      : info.name,
    coverSrc: `/rest/workspace/workspaces/${info.id}/workspacefile/workspace-frontpage-image-cropped`,
    initials: info.name.slice(0, 2),
    coverFailed,
    onCoverError: () => setCoverFailed(true),
  };
}
