import { atom } from "jotai";
import { atomWithQuery } from "jotai-tanstack-query";
import { userAtom } from "./auth";
import { getEventsApi } from "~/api";
import { ListEventsTypeEnum } from "~/generated/client";
import { FRONTPAGE_ABSENCES_QUERY_KEY } from "~/src/queryClient";
import i18n from "~/src/locales/i18n";
import { handleApiError } from "./helpers/error";

const eventsApi = getEventsApi();
const { t } = i18n;
const absencesStartDate = new Date();
absencesStartDate.setMonth(absencesStartDate.getMonth() - 12);
const absencesEndDate = new Date();
absencesEndDate.setMonth(absencesStartDate.getMonth() + 6);

/**
 * Server cache for absences, do not useAtomValue in components
 */
export const absencesQueryAtom = atomWithQuery((get) => {
  const userId = get(userAtom)?.id;

  if (!userId) {
    throw new Error("User ID is required");
  }
  return {
    queryKey: [...FRONTPAGE_ABSENCES_QUERY_KEY, userId],
    enabled: typeof userId === "number",
    queryFn: async () => {
      try {
        return await eventsApi.listEvents({
          type: ListEventsTypeEnum.Absence,
          user: userId,
          start: absencesStartDate,
          end: absencesEndDate,
        });
      } catch (error) {
        handleApiError(
          error,
          t("errors.load", { ns: "events", context: "absences" })
        );
      }
    },
  };
});

/**
 * Data atom for absences for components
 */
export const absencesDataAtom = atom((get) => get(absencesQueryAtom).data);

/**
 * Data atom for unresolved absences for components
 */
export const unresolvedAbsencesDataAtom = atom((get) =>
  get(absencesQueryAtom).data?.filter(
    (absence) =>
      (absence.properties?.length ?? -1) === 0 ||
      absence.properties?.some(
        (property) => !(property.name === "ABSENCE_REASON")
      )
  )
);
