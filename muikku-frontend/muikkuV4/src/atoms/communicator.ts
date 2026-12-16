import { atom } from "jotai";
import { atomWithQuery } from "jotai-tanstack-query";
import { getCommunicatorApi } from "~/api";
import type { GetCommunicatorThreadsRequest } from "~/generated/client";
import i18n from "~/src/locales/i18n";
import { handleApiError, getLoadingState } from "./helpers";
import { FRONTPAGE_COMMUNICATOR_THREADS_QUERY_KEY } from "~/src/queryClient";

const communicatorApi = getCommunicatorApi();
const { t } = i18n;

/**
 * Server cache for frontpage communicator threads, do not useAtomValue in components
 */
export const frontpageCommunicatorThreadsQueryAtom = atomWithQuery(() => {
  const params: GetCommunicatorThreadsRequest = {
    firstResult: 0,
    maxResults: 10,
  };

  return {
    queryKey: FRONTPAGE_COMMUNICATOR_THREADS_QUERY_KEY,
    queryFn: async () => {
      try {
        return await communicatorApi.getCommunicatorThreads(params);
      } catch (error) {
        handleApiError(error, t("errors.load", { ns: "messages" }));
      }
    },
  };
});

// LOADING ATOMS
/**
 * Loading atom for frontpage communicator threads
 */
export const frontpageCommunicatorThreadsLoadingAtom = atom((get) => {
  const query = get(frontpageCommunicatorThreadsQueryAtom);
  return getLoadingState(query);
});

// DATA ATOMS
/**
 * Data atom for frontpage communicator threads for components
 */
export const frontpageCommunicatorThreadsDataAtom = atom(
  (get) => get(frontpageCommunicatorThreadsQueryAtom).data
);
