import {
  Paper,
  Title,
  Box,
  Menu,
  ColorSwatch,
  Tooltip,
  ActionIcon,
} from "@mantine/core";
import { IconDotsVertical } from "@tabler/icons-react";
import styles from "./Panel.module.css";
import PanelItem from "./subcomponents/PanelItem";
import PanelTimeline from "./subcomponents/PanelTimeline";
import PanelCollapseItem from "./subcomponents/PanelCollapseItem";
import PanelQueryState from "./subcomponents/PanelQuery";

export type {
  PanelItemBadge,
  PanelItemState,
  PanelItemVariant,
  PanelMenuItem,
} from "./subcomponents/types";

/**
 * A basic Panel component used mainly in the dashboard
 * Contains a title and children
 */
interface PanelProps {
  title: string;
  panelDropdownActions?: React.ReactNode;
  countIndicator?: number;
  indicatorTooltip?: string;
  children: React.ReactNode;
  loadingState?: "loading" | "error" | "success";
  isEmpty?: boolean;
}

/**
 * @param props PanelProps
 * @returns Panel component
 */
export default function Panel(props: PanelProps) {
  const {
    title,
    countIndicator,
    indicatorTooltip,
    children,
    panelDropdownActions,
  } = props;
  return (
    <Paper className={styles.panel}>
      <Box className={styles.header}>
        <Title order={2}>{title}</Title>
        {countIndicator !== undefined && countIndicator > 0 && (
          <Tooltip label={indicatorTooltip}>
            <ColorSwatch withShadow color="red">
              {countIndicator}
            </ColorSwatch>
          </Tooltip>
        )}
        {panelDropdownActions && (
          <Menu position="bottom-end">
            <Menu.Target>
              <ActionIcon variant="subtle" aria-label="Dashboard actions">
                <IconDotsVertical />
              </ActionIcon>
            </Menu.Target>
            <Menu.Dropdown>{panelDropdownActions}</Menu.Dropdown>
          </Menu>
        )}
      </Box>
      <Box>{children}</Box>
    </Paper>
  );
}

Panel.Item = PanelItem;
Panel.CollapseItem = PanelCollapseItem;
Panel.Timeline = PanelTimeline;
Panel.QueryState = PanelQueryState;
