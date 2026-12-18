import { Alert, Button, Center, Loader } from "@mantine/core";
import type { AsyncState } from "~/src/types/AsyncState";
import { useTranslation } from "react-i18next";

/**
 * PanelQueryStatusProps interface for the PanelQueryState component
 * @param state - Loading, error or success state
 * @param isEmpty - Whether the query is empty
 * @param emptyComponent - Component to show when the query is empty
 * @param error - Error message
 * @param onRetry - Callback function to retry the query
 * @param children - Children components
 */
interface PanelQueryStatusProps {
  state: AsyncState;
  isEmpty?: boolean;
  emptyComponent?: React.ReactNode;
  error?: string;
  onRetry: () => void;
  children: React.ReactNode;
}

/**
 * PanelQueryState component for showing the loading, errorand success states of a query.
 * Also handles the panel empty state by passing the emptyComponent prop.
 * @param props - PanelQueryStatusProps
 * @returns PanelQueryState component
 */
export default function PanelQueryState(props: PanelQueryStatusProps) {
  const { state, isEmpty, emptyComponent, error, onRetry, children } = props;
  const { t } = useTranslation(["common"]);
  if (state === "loading") {
    return (
      <Center>
        <Loader type="dots" />
      </Center>
    );
  }
  if (state === "error") {
    return (
      <Alert color="error">
        {error}
        <Button onClick={onRetry}>{t("actions.retry")}</Button>
      </Alert>
    );
  }
  if (isEmpty) {
    return emptyComponent;
  }
  return <>{children}</>;
}
