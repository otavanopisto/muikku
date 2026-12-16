import { Stack, Tooltip } from "@mantine/core";
import { Empty } from "~/src/components/Empty/empty";
import Panel from "~/src/components/Panel/Panel";
import { IconPin } from "@tabler/icons-react";
import { localize } from "~/src/locales/i18n";
import { type PanelItemBadge } from "~/src/components/Panel/Panel";
import type { Announcement } from "~/generated/client";
import { useTranslation } from "react-i18next";
import { colorIntToHex } from "~/src/utils/helpers";
import { useAnnouncementList } from "../hooks/use-annoucement-list";
import { useAtomValue } from "jotai";
import {
  queryClient,
  FRONTPAGE_ANNOUNCEMENTS_QUERY_KEY,
} from "~/src/queryClient";
import { frontpageAnnouncementsLoadingAtom } from "~/src/atoms/announcements";
/**
 * Announcements panel
 * @returns Announcements panel component
 */
export default function Announcements() {
  const { t } = useTranslation(["announcements", "common"]);
  const { announcements, setToggleRead, setPinned } = useAnnouncementList();
  const loadingState = useAtomValue(frontpageAnnouncementsLoadingAtom);

  const empty = (
    <Empty title={t("labels.empty")} description={t("content.empty")} />
  );

  /**
   * Handle mark as read toggle
   * @param announcementId - Announcement ID
   */
  const handleMarkAsReadToggle = (announcementId: number) => {
    void setToggleRead(announcementId);
  };

  /**
   * Handle set pinned toggle
   * @param announcementId - Announcement ID
   */
  const handleSetPinned = (announcementId: number) => {
    void setPinned(announcementId);
  };

  const refetchAnnouncements = () => {
    void queryClient.refetchQueries({
      queryKey: [...FRONTPAGE_ANNOUNCEMENTS_QUERY_KEY],
    });
  };

  /**
   * Generate announcement icons
   * @param announcement - Announcement
   * @returns Announcement icons
   */
  const generateAnnouncementIcons = (announcement: Announcement) => (
    <>
      {announcement.pinned && (
        <Tooltip label={t("labels.pinned")}>
          <IconPin color="pink" />
        </Tooltip>
      )}
      {announcement.pinnedToSelf && (
        <Tooltip label={t("labels.pinnedToSelf")}>
          <IconPin color="orange" />
        </Tooltip>
      )}
    </>
  );

  /**
   * Generate announcement badges
   * @param announcement - Announcement
   * @returns Announcement badges
   */
  const generateAnnouncementBadges = (
    announcement: Announcement
  ): PanelItemBadge[] => {
    const workSpaceBadges = announcement.workspaces.map((workspace) => ({
      label: workspace.name,
      color: "blue.4",
    }));

    const categoriesBadges = announcement.categories.map((category) => ({
      label: category.category,
      color: colorIntToHex(category.color),
    }));

    return [...workSpaceBadges, ...categoriesBadges];
  };

  /** Generate announcement actions
   * @param announcement - Announcement
   * @returns Announcement actions
   */
  const generateAnnouncementActions = (announcement: Announcement) => {
    const pinnedState = announcement.pinnedToSelf ? "unpin" : "pin";
    const readState = announcement.unread ? "setRead" : "setUnread";
    return [
      {
        label: t(`actions.${pinnedState}`),
        action: () => handleSetPinned(announcement.id),
      },
      {
        label: t(`actions.${readState}`),
        action: () => handleMarkAsReadToggle(announcement.id),
      },
    ];
  };

  return (
    <Panel
      countIndicator={announcements?.unreadCount}
      indicatorTooltip={t("labels.unreadCount")}
      title={t("label")}
    >
      <Stack>
        <Panel.QueryState
          state={loadingState}
          error={t("errors.load")}
          isEmpty={announcements?.announcements.length === 0}
          onRetry={refetchAnnouncements}
          emptyComponent={empty}
        >
          {announcements?.announcements.map((announcement) => (
            <Panel.Item
              itemId={announcement.id}
              key={announcement.id}
              title={announcement.caption}
              badges={generateAnnouncementBadges(announcement)}
              date={localize.date(announcement.created, "DD.MM.YYYY")}
              unseen={announcement.unread}
              icons={
                announcement.pinned || announcement.pinnedToSelf
                  ? generateAnnouncementIcons(announcement)
                  : undefined
              }
              itemActions={generateAnnouncementActions(announcement)}
            />
          ))}
        </Panel.QueryState>
      </Stack>
    </Panel>
  );
}
