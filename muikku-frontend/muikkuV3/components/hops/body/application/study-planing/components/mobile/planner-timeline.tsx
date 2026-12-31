import * as React from "react";
import { useImperativeHandle, useCallback, useEffect } from "react";
import {
  findScrollTargetPeriod,
  flattenTimelinePeriods,
} from "../../helper/timeline";
import {
  getDefaultPeriodGrouping,
  PeriodGrouping,
  PeriodSystem,
  PlannerTimelineYearGroup,
} from "../../helper/period-view";
import PlannerYearGroup from "../desktop/planner-year-group";

/**
 * PlannerTimelineProps
 */
interface PlannerTimelineMobileProps {
  periodSystem: PeriodSystem;
  grouping?: PeriodGrouping;
  yearGroups: PlannerTimelineYearGroup[];
  onEditYearGroup?: (yearGroupId: string) => void;
}

const MemoizedPlannerYearGroup = React.memo(PlannerYearGroup);

/**
 * Mobile planner timeline.
 *
 * @param props props
 * @returns JSX.Element
 */
const PlannerTimelineMobile = React.forwardRef(
  (props: PlannerTimelineMobileProps, ref) => {
    const { periodSystem, grouping, yearGroups, onEditYearGroup } = props;
    const resolvedGrouping = grouping ?? getDefaultPeriodGrouping(periodSystem);
    const showYearTitles = periodSystem === "periods";

    const timelineRef = React.useRef<HTMLDivElement>(null);
    const periodRefs = React.useRef(new Map<string, HTMLDivElement>());

    /**
     * Scrolls to next/previous period
     * @param direction direction
     */
    const scrollToAdjacentPeriod = useCallback((direction: "next" | "prev") => {
      const container = timelineRef.current;

      if (!container) return;

      const periods = Array.from(periodRefs.current.values()).sort(
        (left, right) => left.offsetLeft - right.offsetLeft
      );
      const currentScroll = container.scrollLeft;
      const containerWidth = container.clientWidth;

      let closestPeriod: HTMLDivElement | null = null;
      let minDistance = Infinity;

      periods.forEach((element) => {
        const distance = Math.abs(element.offsetLeft - currentScroll);
        if (distance < minDistance) {
          minDistance = distance;
          closestPeriod = element;
        }
      });

      if (closestPeriod) {
        const currentIndex = periods.indexOf(closestPeriod);
        const targetIndex =
          direction === "next"
            ? Math.min(currentIndex + 1, periods.length - 1)
            : Math.max(currentIndex - 1, 0);

        const targetPeriod = periods[targetIndex];

        if (targetPeriod) {
          const scrollPosition =
            targetPeriod.offsetLeft -
            (containerWidth - targetPeriod.offsetWidth) / 2;
          container.scrollTo({
            left: scrollPosition,
            behavior: "smooth",
          });
        }
      }
    }, []);

    /**
     * Stores a period column ref for timeline scrolling.
     *
     * @param periodId period id
     * @param element period element
     */
    const handlePeriodRef = useCallback(
      (periodId: string, element: HTMLDivElement | null) => {
        if (element) {
          periodRefs.current.set(periodId, element);
        } else {
          periodRefs.current.delete(periodId);
        }
      },
      []
    );

    /**
     * Scrolls to the first active period
     */
    const scrollToFirstActivePeriod = useCallback(() => {
      const container = timelineRef.current;

      if (!container) return;

      const targetPeriod = findScrollTargetPeriod(
        flattenTimelinePeriods(yearGroups),
        new Date()
      );
      const targetPeriodRef = targetPeriod
        ? periodRefs.current.get(targetPeriod.id)
        : undefined;

      if (targetPeriodRef) {
        container.scrollTo({
          left: targetPeriodRef.offsetLeft,
          behavior: "smooth",
        });
      }
    }, [yearGroups]);

    useEffect(() => {
      setTimeout(() => {
        scrollToFirstActivePeriod();
      }, 500);
    }, [scrollToFirstActivePeriod]);

    useImperativeHandle(
      ref,
      () => ({
        scrollToAdjacentPeriod,
      }),
      [scrollToAdjacentPeriod]
    );

    return (
      <div
        className="study-planner__timeline-container"
        tabIndex={0}
        ref={timelineRef}
      >
        <div className="study-planner__timeline">
          {yearGroups.map((yearGroup) => (
            <MemoizedPlannerYearGroup
              key={yearGroup.id}
              yearGroup={yearGroup}
              grouping={resolvedGrouping}
              showTitle={showYearTitles}
              renderMobile={true}
              onPeriodRef={handlePeriodRef}
              onEditYearGroup={onEditYearGroup}
            />
          ))}
        </div>
      </div>
    );
  }
);

PlannerTimelineMobile.displayName = "PlannerTimelineMobile";
export default PlannerTimelineMobile;
