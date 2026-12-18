import { type AtomWithQueryResult } from "jotai-tanstack-query";
import { isMApiError, isResponseError } from "~/api";
import type { AsyncState } from "~/src/types/AsyncState";

/** Get the loading state of a query */
export const getLoadingState = (
  query: AtomWithQueryResult<unknown, unknown>
): AsyncState => {
  if (query.isLoading) return "loading";
  if (query.isError) return "error";
  if (query.data) return "ready";
  return "idle";
};

/** Handle Atom API errors */
export function handleApiError(error: unknown, message: string): void {
  if (!isMApiError(error)) throw error;
  if (isResponseError(error)) {
    throw new Error(error.message);
  }
  throw new Error(message);
}
