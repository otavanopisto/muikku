import { Text, Stack } from "@mantine/core";
import { useAtomValue } from "jotai";
import { unresolvedAbsencesDataAtom } from "~/src/atoms/events";
import { Empty } from "~/src/components/Empty/empty";
import Panel, { type PanelItemBadge } from "~/src/components/Panel/Panel";
import { useTranslation } from "react-i18next";
import type { MuikkuEvent } from "~/generated/client";
import { localize } from "~/src/locales/i18n";
import { Group } from "@mantine/core";
import { IconArrowNarrowRight } from "@tabler/icons-react";
/**
 * Absences panel
 * @returns Absences panel component
 */
export default function Absences() {
  const absences = useAtomValue(unresolvedAbsencesDataAtom);
  const { t } = useTranslation("events");

  if (absences === undefined || absences.length === 0) {
    return (
      <Empty
        title={t("labels.empty", { context: "absences" })}
        description={t("content.empty", { context: "absences" })}
      />
    );
  }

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
      label: t(`reasons.${reason}`, { ns: "events" }),
      state: reason === "NO_REASON" ? "warning" : "success",
    };
  };
  return (
    <Panel title={t("label", { ns: "events", context: "absences" })}>
      <Stack>
        {absences.map((absence) => (
          <Panel.Item
            title={
              t(`types.${absence.title}`, { ns: "events" }) +
              "-" +
              absence.containerName
            }
            date={generateAbsenceDates(absence)}
            itemId={absence.id ?? 0}
            key={absence.id}
            badges={getAbsenceState(absence)}
          />
        ))}
      </Stack>
    </Panel>
  );
}
