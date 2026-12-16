import { Center, Stack, Loader } from "@mantine/core";
import { useAtomValue } from "jotai";
import { frontpageCommunicatorThreadsDataAtom } from "src/atoms/communicator";
import { Empty } from "~/src/components/Empty/empty";
import Panel from "~/src/components/Panel/Panel";
import { localize } from "~/src/locales/i18n";
import { useTranslation } from "react-i18next";
import { frontpageCommunicatorThreadsLoadingAtom } from "~/src/atoms/communicator";
import {
  queryClient,
  FRONTPAGE_COMMUNICATOR_THREADS_QUERY_KEY,
} from "~/src/queryClient";
/**
 * Messages panel
 * @returns Messages panel component
 */
export default function Messages() {
  const messages = useAtomValue(frontpageCommunicatorThreadsDataAtom);
  const loadingState = useAtomValue(frontpageCommunicatorThreadsLoadingAtom);
  const { t } = useTranslation(["messages", "common"]);

  const refetchMessages = () => {
    void queryClient.refetchQueries({
      queryKey: [...FRONTPAGE_COMMUNICATOR_THREADS_QUERY_KEY],
    });
  };

  const empty = (
    <Empty title={t("labels.empty")} description={t("content.empty")} />
  );
  return (
    <Panel title={t("label")}>
      <Stack>
        <Panel.QueryState
          state={loadingState}
          error={t("errors.load")}
          isEmpty={messages?.length === 0}
          onRetry={refetchMessages}
          emptyComponent={empty}
        >
          {messages?.map((message) => (
            <Panel.Item
              itemId={message.id}
              key={message.id}
              title={message.caption}
              date={localize.date(message.created, "DD.MM.YYYY")}
            />
          ))}
        </Panel.QueryState>
      </Stack>
    </Panel>
  );
}
