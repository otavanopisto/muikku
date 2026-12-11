import { useMemo } from "react";
import { studentStudyActivityDataAtom } from "~/src/atoms/hops";
import { useAtomValue } from "jotai";

/**
 * Hook to get workspace study details
 * @param workspaceId - Workspace ID
 * @returns Workspace study details
 */
export const useWorkspaceStudyDetails = (workspaceId: number) => {
  const studentStudyActivity = useAtomValue(studentStudyActivityDataAtom);

  return useMemo(() => {
    if (!studentStudyActivity) {
      return null;
    }
    return studentStudyActivity.items.find(
      (activity) => activity.courseId === workspaceId
    );
  }, [studentStudyActivity, workspaceId]);
};
