import { atom } from "jotai";
import { atomWithQuery } from "jotai-tanstack-query";
import { getActivitylogsApi } from "~/api";
import type { ActivityLogEntry, ActivityLogHash } from "~/generated/client";
import { localize } from "~/src/locales/i18n";
import { userAtom } from "./auth";
import i18n from "~/src/locales/i18n";
import { handleApiError } from "./helpers/error";

const activitylogsApi = getActivitylogsApi();
const { t } = i18n;

/**
 * Dated activity log entry
 */
export type DatedActivityLogEntry = Omit<ActivityLogEntry, "timestamp"> & {
  timestamp: Date;
};

/**
 * Dated activity log hash
 */
export type DatedActivityLogHash = {
  [key: string]: DatedActivityLogEntry[];
  general: DatedActivityLogEntry[];
};

/**
 * Check if the value is an activity log entry
 */
const isActivityLogEntry = (value: unknown): value is ActivityLogEntry =>
  typeof value === "object" &&
  value !== null &&
  "type" in value &&
  "timestamp" in value &&
  "contextId" in value;

/**
 * Convert an activity log entry to a dated activity log entry
 */
const toDatedEntry = (entry: ActivityLogEntry): DatedActivityLogEntry => ({
  type: entry.type,
  contextId: entry.contextId,
  timestamp: new Date(entry.timestamp),
});

/**
 * Add date timestamps to the activity log hash
 */
const withDateTimestamps = (logs: ActivityLogHash): DatedActivityLogHash => {
  const dated: DatedActivityLogHash = { general: [] };

  for (const [key, value] of Object.entries(logs)) {
    if (!Array.isArray(value)) {
      continue;
    }
    dated[key] = value.filter(isActivityLogEntry).map(toDatedEntry);
  }

  return dated;
};

/**
 * Get the current week range
 */
const getCurrentWeekRange = () => {
  const today = localize.getLocalizedDayjs();
  return {
    from: today.startOf("week").toDate(),
    to: today.endOf("week").toDate(),
  };
};

/**
 * Server cache for user activity logs, do not useAtomValue in components
 */
export const userActivityLogsQueryAtom = atomWithQuery((get) => {
  const userIdentifier = get(userAtom)?.identifier;
  const { from, to } = getCurrentWeekRange();
  return {
    queryKey: [
      "userActivityLogs",
      userIdentifier,
      from.toISOString(),
      to.toISOString(),
    ],
    queryFn: async () => {
      try {
        if (!userIdentifier) {
          throw new Error(t("errors.userIdentifierRequired"));
        }

        const result = await activitylogsApi.getUserActivityLogs({
          userIdentifier,
          from,
          to,
        });

        return withDateTimestamps(result);
      } catch (error) {
        handleApiError(error, t("errors.load", { ns: "activityLogs" }));
      }
    },
  };
});

/**
 * Data atom for user activity logs for commponents
 */
export const userActivityLogsDataAtom = atom(
  (get) => get(userActivityLogsQueryAtom).data
);
