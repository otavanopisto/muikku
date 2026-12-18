import { Text, Stack } from "@mantine/core";
import { useAtomValue } from "jotai";
import {
  unresolvedAbsencesDataAtom,
  absencesLoadingAtom,
} from "~/src/atoms/events";
import { Empty } from "~/src/components/Empty/empty";
import Panel, { type PanelItemBadge } from "~/src/components/Panel/Panel";
import { useTranslation } from "react-i18next";
import type { MuikkuEvent } from "~/generated/client";
import { localize } from "~/src/locales/i18n";
import { Group } from "@mantine/core";
import { IconArrowNarrowRight } from "@tabler/icons-react";
import { queryClient, ABSENCES_QUERY_KEY } from "~/src/queryClient";
/**
 * Absences panel
 * @returns Absences panel component
 */
export default function Absences() {
  const absences = useAtomValue(unresolvedAbsencesDataAtom);
  const loadingState = useAtomValue(absencesLoadingAtom);
  const { t } = useTranslation("events");

  const refetchAbsences = () => {
    void queryClient.refetchQueries({
      queryKey: [...ABSENCES_QUERY_KEY],
    });
  };

  const empty = (
    <Empty
      title={t("labels.empty", { context: "absences" })}
      description={t("content.empty", { context: "absences" })}
    />
  );

  /**
   * Generate absence dates
   * @param absence - Absence event
   * @returns Absence dates
   */
  const generateAbsenceDates = (absence: MuikkuEvent) => (
    <Group>
      <Text>{localize.date(absence.start, "DD.MM.YYYY")}</Text>
      <IconArrowNarrowRight color="gray" />
      <Text>{localize.date(absence.end, "DD.MM.YYYY")}</Text>
    </Group>
  );

  /**
   * Get absence state
   * @param absence - Absence event
   * @returns Absence state
   */
  const getAbsenceState = (absence: MuikkuEvent): PanelItemBadge => {
    const reason =
      absence.properties?.find((property) => property.name === "ABSENCE_REASON")
        ?.value ?? "NO_REASON";

    return {
      label: t(`reasons.${reason}`),
      state: reason === "NO_REASON" ? "warning" : "success",
    };
  };
  return (
    <Panel title={t("label", { context: "absences" })}>
      <Stack>
        <Panel.QueryState
          state={loadingState}
          error={t("errors.load")}
          isEmpty={absences?.length === 0}
          onRetry={refetchAbsences}
          emptyComponent={empty}
        >
          {absences?.map((absence) => (
            <Panel.Item
              title={t(`types.${absence.title}`) + "-" + absence.containerName}
              date={generateAbsenceDates(absence)}
              itemId={absence.id ?? 0}
              key={absence.id}
              badges={getAbsenceState(absence)}
            />
          ))}
        </Panel.QueryState>
      </Stack>
    </Panel>
  );
}
