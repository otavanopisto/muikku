import { atom } from "jotai";
import { atomWithQuery } from "jotai-tanstack-query";
import { getAnnouncerApi } from "~/api";
import type { GetAnnouncementsRequest } from "~/generated/client";
import {
  queryClient,
  FRONTPAGE_ANNOUNCEMENTS_QUERY_KEY,
} from "src/queryClient";
import i18n from "~/src/locales/i18n";
import { handleApiError, getLoadingState } from "./helpers";

const announcerApi = getAnnouncerApi();
const { t } = i18n;

/**
 * Server cache for frontpage announcements, do not useAtomValue in components
 */
export const frontpageAnnouncementsQueryAtom = atomWithQuery(() => {
  const params: GetAnnouncementsRequest = {
    maxResults: 10,
  };

  return {
    queryKey: FRONTPAGE_ANNOUNCEMENTS_QUERY_KEY,
    queryFn: async () => {
      try {
        return await announcerApi.getAnnouncements(params);
      } catch (error) {
        handleApiError(error, t("errors.load", { ns: "announcements" }));
      }
    },
  };
});

/**
 * Atom to toggle the read state of an announcement
 */
export const toggleAnnouncementReadAtom = atom(
  null,
  async (_get, _set, announcementId: number) => {
    try {
      await announcerApi.markAnnouncementAsRead({
        announcementId,
      });

      const currentAnnouncements = _get(frontpageAnnouncementsDataAtom);

      if (!currentAnnouncements) {
        return;
      }

      const announcementIndex = currentAnnouncements.announcements.findIndex(
        (announcement) => announcement.id === announcementId
      );

      if (announcementIndex === -1) {
        return;
      }

      const newAnnouncements = [...currentAnnouncements.announcements];
      const announcementUnreadState =
        newAnnouncements[announcementIndex].unread;

      newAnnouncements[announcementIndex].unread = !announcementUnreadState;

      queryClient.setQueryData(FRONTPAGE_ANNOUNCEMENTS_QUERY_KEY, {
        ...currentAnnouncements,
        announcements: newAnnouncements,
        unreadCount:
          currentAnnouncements.unreadCount + (announcementUnreadState ? -1 : 1),
      });
    } catch (error) {
      handleApiError(error, t("errors.toggleRead", { ns: "announcements" }));
    }
  }
);

/**
 * Atom to toggle the pinned state of an announcement
 */
export const toggleAnnouncementPinnedAtom = atom(
  null,
  async (_get, _set, announcementId: number) => {
    try {
      const recipient = await announcerApi.pinAnnouncement({
        announcementId,
      });

      const currentAnnouncements = _get(frontpageAnnouncementsDataAtom);

      if (!currentAnnouncements) {
        return;
      }

      queryClient.setQueryData(FRONTPAGE_ANNOUNCEMENTS_QUERY_KEY, {
        ...currentAnnouncements,
        announcements: currentAnnouncements.announcements.map((announcement) =>
          announcement.id === announcementId
            ? { ...announcement, pinnedToSelf: recipient.pinned }
            : announcement
        ),
      });
    } catch (error) {
      handleApiError(error, t("errors.togglePin", { ns: "announcements" }));
    }
  }
);

// LOADING ATOMS
/**
 * Loading atom for frontpage announcements
 */
export const frontpageAnnouncementsLoadingAtom = atom((get) => {
  const query = get(frontpageAnnouncementsQueryAtom);
  return getLoadingState(query);
});

// DATA ATOMS
/**
 * Data atom for frontpage announcements for components
 */
export const frontpageAnnouncementsDataAtom = atom(
  (get) => get(frontpageAnnouncementsQueryAtom).data
);
