import { Collapse, Box, Paper } from "@mantine/core";
import styles from "./Subcomponents.module.css";
import PanelItemHeader from "./PanelItemHeader";
import { panelItemTextColors } from "./util";
import type { PanelItemProps } from "./types";
import { useState } from "react";
/**
 * Panel item for accordion container
 * @param props - PanelItemProps
 * @returns - PanelAccordionItem component
 */
export default function PanelCollapseItem(props: PanelItemProps) {
  const { title, date, variant, itemId, unseen, badges, icons, children } =
    props;
  const [expanded, setExpanded] = useState(false);

  return (
    <Paper
      className={styles.collapseItem}
      variant={variant ?? "panel-item"}
      key={itemId}
      withBorder
    >
      <PanelItemHeader
        onClick={() => setExpanded(!expanded)}
        title={title}
        itemId={itemId}
        unseen={unseen}
        badges={badges}
        icons={icons}
      />
      <Box c={panelItemTextColors(unseen).textColor}>{date}</Box>
      <Collapse expanded={expanded}>{children}</Collapse>
    </Paper>
  );
}
