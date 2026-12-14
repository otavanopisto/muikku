import {
  toggleAnnouncementReadAtom,
  toggleAnnouncementPinnedAtom,
} from "src/atoms/announcements";
import { useSetAtom } from "jotai";
import { useAtomValue } from "jotai";
import { frontpageAnnouncementsDataAtom } from "~/src/atoms/announcements";

/**
 * Use announcement list
 * @returns Use announcement list
 */
export const useAnnouncementList = () => {
  const announcements = useAtomValue(frontpageAnnouncementsDataAtom);
  const setToggleRead = useSetAtom(toggleAnnouncementReadAtom);
  const setPinned = useSetAtom(toggleAnnouncementPinnedAtom);

  return {
    announcements,
    setToggleRead,
    setPinned,
  };
};
