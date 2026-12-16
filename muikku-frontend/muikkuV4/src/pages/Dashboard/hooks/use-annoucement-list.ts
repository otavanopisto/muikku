import {
  toggleAnnouncementReadAtom,
  toggleAnnouncementPinnedAtom,
} from "src/atoms/announcements";
import { useSetAtom } from "jotai";
import { useAtomValue } from "jotai";
import { frontpageAnnouncementsDataAtom } from "~/src/atoms/announcements";
import {
  queryClient,
  FRONTPAGE_ANNOUNCEMENTS_QUERY_KEY,
} from "~/src/queryClient";
/**
 * Use announcement list
 * @returns Use announcement list, refetch announcements
 */
export const useAnnouncementList = () => {
  const announcements = useAtomValue(frontpageAnnouncementsDataAtom);
  const setToggleRead = useSetAtom(toggleAnnouncementReadAtom);
  const setPinned = useSetAtom(toggleAnnouncementPinnedAtom);

  const refetchAnnouncements = () => {
    void queryClient.refetchQueries({
      queryKey: [...FRONTPAGE_ANNOUNCEMENTS_QUERY_KEY],
    });
  };
  return {
    announcements,
    setToggleRead,
    setPinned,
    refetchAnnouncements,
  };
};
