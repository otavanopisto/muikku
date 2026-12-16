// activities panel uses Panel component and uses userActivityLogsDataAtom as data source
import Panel from "~/src/components/Panel/Panel";
import { useTranslation } from "react-i18next";
import useTimelineEvents from "~/src/pages/Dashboard/hooks/use-timeline-events";
import { ActivityLogType } from "~/generated/client";
import styles from "./panels.module.css";
import { Box, Stack } from "@mantine/core";
import {
  IconBell,
  IconCalendarTime,
  IconChecklist,
  IconCircleCheck,
  IconCircleX,
  IconClock,
  IconDoorEnter,
  IconFileCheck,
  IconLogin,
  IconMessageCircle,
  IconMessages,
  IconPencil,
  IconSchool,
  IconSend,
  IconSendOff,
  IconUserExclamation,
} from "@tabler/icons-react";
import { ThemeIcon, Pagination, Menu } from "@mantine/core";
import { useState } from "react";
import { queryClient, USER_ACTIVITY_LOGS_QUERY_KEY } from "~/src/queryClient";
import { Empty } from "~/src/components/Empty/empty";

const activityLogTypes = Object.values(ActivityLogType);
const iconSize = 18;
const themeIconSize = "32";

/**
 * Get bullet by entry type
 * @param type - Activity log type
 * @returns Bullet icon
 */
const getBulletByEntryType = (type: ActivityLogType) => {
  switch (type) {
    case ActivityLogType.EvaluationRequested:
      return (
        <ThemeIcon color="warning" size={themeIconSize}>
          <IconSend size={iconSize} />
        </ThemeIcon>
      );
    case ActivityLogType.EvaluationGotincompleted:
      return (
        <ThemeIcon color="warning" size={themeIconSize}>
          <IconPencil size={iconSize} />
        </ThemeIcon>
      );
    case ActivityLogType.EvaluationGotfailed:
      return (
        <ThemeIcon color="error" size={themeIconSize}>
          <IconCircleX size={iconSize} />
        </ThemeIcon>
      );
    case ActivityLogType.EvaluationGotpassed:
      return (
        <ThemeIcon color="success" size={themeIconSize}>
          <IconCircleCheck size={iconSize} />
        </ThemeIcon>
      );
    case ActivityLogType.EvaluationRequestCancelled:
      return (
        <ThemeIcon color="aborted" size={themeIconSize}>
          <IconSendOff size={iconSize} />
        </ThemeIcon>
      );
    case ActivityLogType.SessionLoggedin:
      return (
        <ThemeIcon color="info" size={themeIconSize}>
          <IconLogin size={iconSize} />
        </ThemeIcon>
      );
    case ActivityLogType.WorkspaceVisit:
      return (
        <ThemeIcon color="info" size={themeIconSize}>
          <IconDoorEnter size={iconSize} />
        </ThemeIcon>
      );
    case ActivityLogType.MaterialExercisedone:
      return (
        <ThemeIcon color="success" size={themeIconSize}>
          <IconChecklist size={iconSize} />
        </ThemeIcon>
      );
    case ActivityLogType.MaterialAssignmentdone:
      return (
        <ThemeIcon color="success" size={themeIconSize}>
          <IconFileCheck size={iconSize} />
        </ThemeIcon>
      );
    case ActivityLogType.ForumNewmessage:
      return (
        <ThemeIcon color="info" size={themeIconSize}>
          <IconMessageCircle size={iconSize} />
        </ThemeIcon>
      );
    case ActivityLogType.ForumNewthread:
      return (
        <ThemeIcon color="info" size={themeIconSize}>
          <IconMessages size={iconSize} />
        </ThemeIcon>
      );
    case ActivityLogType.NotificationAssesmentrequest:
      return (
        <ThemeIcon color="warning" size={themeIconSize}>
          <IconBell size={iconSize} />
        </ThemeIcon>
      );
    case ActivityLogType.NotificationNopassedcourses:
      return (
        <ThemeIcon color="warning" size={themeIconSize}>
          <IconSchool size={iconSize} />
        </ThemeIcon>
      );
    case ActivityLogType.NotificationSupplementationrequest:
      return (
        <ThemeIcon color="warning" size={themeIconSize}>
          <IconPencil size={iconSize} />
        </ThemeIcon>
      );
    case ActivityLogType.NotificationStudytime:
      return (
        <ThemeIcon color="warning" size={themeIconSize}>
          <IconCalendarTime size={iconSize} />
        </ThemeIcon>
      );
    case ActivityLogType.NotificationNeverloggedin:
      return (
        <ThemeIcon color="error" size={themeIconSize}>
          <IconUserExclamation size={iconSize} />
        </ThemeIcon>
      );
    case ActivityLogType.NotificationNologgedinfortwomonths:
      return (
        <ThemeIcon color="warning" size={themeIconSize}>
          <IconClock size={iconSize} />
        </ThemeIcon>
      );
    default: {
      const unhandled: never = type;
      return unhandled;
    }
  }
};

const refetchEvents = () => {
  void queryClient.refetchQueries({
    queryKey: [...USER_ACTIVITY_LOGS_QUERY_KEY],
  });
};

/**
 * Dashboard activity log list
 * @returns Activity panel
 */
export default function Activities() {
  const { events, filters, setFilters, loadingState } = useTimelineEvents();
  const { t } = useTranslation("activityLogs");
  const [pageIndex, setPageIndex] = useState(1);

  const maxItems = 10;
  const page = Math.ceil(events.length / maxItems);
  const pageItems = events.slice(
    (pageIndex - 1) * maxItems,
    pageIndex * maxItems
  );

  const empty = (
    <Empty title={t("labels.empty")} description={t("content.empty")} />
  );

  const handleFilterChange = (value: string[]) => {
    setFilters(
      value.filter((type): type is ActivityLogType =>
        activityLogTypes.includes(type as ActivityLogType)
      )
    );
    setPageIndex(1);
  };

  const dropdownActions = (
    <Menu.CheckboxGroup value={filters} onChange={handleFilterChange}>
      {activityLogTypes.map((type) => (
        <Menu.CheckboxItem key={type} value={type}>
          {t(`types.${type}`)}
        </Menu.CheckboxItem>
      ))}
    </Menu.CheckboxGroup>
  );

  return (
    <Panel panelDropdownActions={dropdownActions} title={t("label")}>
      <Panel.QueryState
        state={loadingState}
        error={t("errors.load")}
        isEmpty={events.length === 0}
        onRetry={refetchEvents}
        emptyComponent={empty}
      >
        <Stack>
          <Panel.Timeline
            items={pageItems.map((event) => ({
              title: event.title,
              subtitle: event.subtitle,
              bullet: getBulletByEntryType(event.type),
              alternate: event.alternate,
              opposite: event.opposite,
              type: event.type,
              timestamp: event.timestamp,
            }))}
          />
          <Box className={styles.timelineFooter}>
            <Pagination
              value={pageIndex}
              total={page}
              onChange={setPageIndex}
            />
          </Box>
        </Stack>
      </Panel.QueryState>
    </Panel>
  );
}
