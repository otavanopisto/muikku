import { IconDotsVertical } from "@tabler/icons-react";
import { Menu, Group, ActionIcon } from "@mantine/core";
import classes from "./ActionBar.module.css";
import type { User } from "~/src/services/auth";
import useActionBarItems from "./hooks/useActionBarItems";
import { useState } from "react";
import { useTranslation } from "react-i18next";

/**
 * Dashboard actions
 * Dashboard view actions consisting of mantine Group component */
interface DashboardActionsProps {
  user: User;
  onItemClick: (panelId: number) => void;
  userPanelIds: number[];
}

/**
 * @param props - DashboardActionsProps
 * @returns - DashboardActions component
 */
export function DashboardActions(props: DashboardActionsProps) {
  const { t } = useTranslation();
  const [filterValue, setFilterValue] = useState("");
  const { mandatoryItems, optionalItems } = useActionBarItems(filterValue);
  const { onItemClick, userPanelIds } = props;

  return (
    <Group className={classes.actionBar}>
      <Menu closeOnItemClick={false}>
        <Menu.Target>
          <ActionIcon
            variant="subtle"
            aria-label={t("labels.dashboardActions")}
          >
            <IconDotsVertical />
          </ActionIcon>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Search
            placeholder={t("labels.searchPanels")}
            value={filterValue}
            onChange={(event) => setFilterValue(event.currentTarget.value)}
          />
          {optionalItems.map((panel) => (
            <Menu.CheckboxItem
              checked={userPanelIds.includes(panel.id)}
              className={userPanelIds.includes(panel.id) ? classes.active : ""}
              onClick={() => onItemClick(panel.id)}
              key={panel.id}
            >
              {panel.label}
            </Menu.CheckboxItem>
          ))}
          {mandatoryItems.map((panel) => (
            <Menu.CheckboxItem
              checked={true}
              disabled={true}
              className={userPanelIds.includes(panel.id) ? classes.active : ""}
              key={panel.id}
            >
              {panel.label}
            </Menu.CheckboxItem>
          ))}
        </Menu.Dropdown>
      </Menu>
    </Group>
  );
}
