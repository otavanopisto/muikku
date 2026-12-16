import { Timeline } from "@mantine/core";
import { localize } from "~/src/locales/i18n";
import styles from "./Subcomponents.module.css";
export type PanelTimelineItem = {
  title: React.ReactNode;
  type: string;
  timestamp: Date;
  bullet?: React.ReactNode;
  alternate?: boolean;
  opposite?: React.ReactNode;
  subtitle?: React.ReactNode;
};

/**
 * Panel timeline props
 * @param items - Panel timeline items
 */
interface PanelTimelineProps {
  items: PanelTimelineItem[];
}

// Used elsewhere too, needs to be in utils
const isToday = (timestamp: Date): boolean =>
  localize
    .getLocalizedDayjs(timestamp)
    .isSame(localize.getLocalizedDayjs(), "day");

/**
 * Timeline reads `active` and `lineActive` from its child, then Timeline.Item
 * copies unknown props onto the DOM node. Keep the booleans here.
 */
function TimelineEntry({
  active,
  lineActive,
  ...props
}: React.ComponentProps<typeof Timeline.Item> & {
  active?: boolean;
  lineActive?: boolean;
}) {
  return (
    <Timeline.Item {...props} __active={active} __lineActive={lineActive} />
  );
}

/**
 * Panel timeline component
 * @param props - PanelTimelineProps
 * @returns - PanelTimeline component
 */
export default function PanelTimeline(props: PanelTimelineProps) {
  const { items } = props;

  return (
    <Timeline className={styles.timeline}>
      {items.map((item, index) => {
        const nextItem = items[index + 1];
        return (
          <TimelineEntry
            key={`${item.type}-${item.timestamp.toISOString()}-${String(item.alternate)}`}
            title={item.title}
            bullet={item.bullet}
            alternate={item.alternate}
            opposite={item.opposite}
            active={isToday(item.timestamp)}
            lineActive={nextItem !== undefined && isToday(nextItem.timestamp)}
          >
            {item.subtitle}
          </TimelineEntry>
        );
      })}
    </Timeline>
  );
}
