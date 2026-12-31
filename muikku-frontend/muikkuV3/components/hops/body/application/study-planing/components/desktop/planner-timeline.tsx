import * as React from "react";
import { useCallback, useImperativeHandle, useState, useEffect } from "react";
import { getPeriodTypeByMonthNumber } from "../../helper";
import {
  getDefaultPeriodGrouping,
  PeriodGrouping,
  PeriodSystem,
  PlannerTimelineYearGroup,
} from "../../helper/period-view";
import PlannerYearGroup from "./planner-year-group";

// Scroll control constants
const SCROLL_CONTROLS = {
  // Initial velocity and immediate scrolling
  VELOCITY_MULTIPLIER: 5, // Controls how strong the momentum is based on mouse movement
  IMMEDIATE_SCROLL_SPEED: 4, // Controls how fast the timeline follows the mouse during drag

  // Momentum scrolling
  MOMENTUM_MULTIPLIER: 32, // Controls how fast the momentum scrolling moves
  MOMENTUM_DECAY: 0.97, // Controls how quickly the momentum dies off (closer to 1 = longer scroll)
  MOMENTUM_STOP_THRESHOLD: 0.01, // Controls when to stop the momentum scrolling
};

const MemoizedPlannerYearGroup = React.memo(PlannerYearGroup);

/**
 * StudyPlanTimelineProps
 */
interface PlannerTimelineProps {
  periodSystem: PeriodSystem;
  grouping?: PeriodGrouping;
  yearGroups: PlannerTimelineYearGroup[];
}

/**
 * PlannerTimeline
 * @param props props
 * @returns JSX.Element
 */
const PlannerTimeline = React.forwardRef((props: PlannerTimelineProps, ref) => {
  const { periodSystem, grouping, yearGroups } = props;
  const resolvedGrouping = grouping ?? getDefaultPeriodGrouping(periodSystem);
  const showYearTitles = periodSystem === "periods";

  // Add state for overlay width
  const [overlayWidth, setOverlayWidth] = useState(0);
  const [isDraggingTimeline, setIsDraggingTimeline] = useState(false);

  const timelineRef = React.useRef<HTMLDivElement>(null);
  const periodRefs = React.useRef<Map<string, HTMLDivElement>>(new Map());

  // Add ref for the timeline content
  const timelineContentRef = React.useRef<HTMLDivElement>(null);

  // Replace state with refs
  const isMouseOverTimelineRef = React.useRef(false);
  const mousePositionRef = React.useRef({ x: 0 });

  // Add velocity tracking
  const velocityRef = React.useRef(0);
  const lastMouseXRef = React.useRef(0);
  const lastTimeRef = React.useRef(0);
  const animationFrameRef = React.useRef<number>();

  // Update dragStart to include timestamp
  const dragStart = React.useRef<{
    mouseX: number;
    scrollLeft: number;
    timestamp: number;
  } | null>(null);

  // Add effect to update overlay width when content changes
  useEffect(() => {
    if (timelineContentRef.current) {
      setOverlayWidth(timelineContentRef.current.scrollWidth);
    }
  }, [resolvedGrouping, yearGroups]); // Update when periods change

  /**
   * Handles mouse leave
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleMouseLeave = () => {
    isMouseOverTimelineRef.current = false;
    setIsDraggingTimeline(false);
  };

  /**
   * Handles mouse enter
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleMouseEnter = () => {
    isMouseOverTimelineRef.current = true;
  };

  /**
   * Handles mouse position update
   * @param e event
   */
  const handleMousePositionUpdate = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      mousePositionRef.current.x = e.clientX;
    },
    []
  );

  /**
   * Handles mouse move. Scroll timeline when dragging
   * @param event event
   */
  const handleMouseMove = useCallback(
    (event: MouseEvent) => {
      if (
        isDraggingTimeline &&
        timelineContentRef.current &&
        dragStart.current
      ) {
        const deltaX = event.clientX - lastMouseXRef.current;
        const currentTime = Date.now();
        const deltaTime = currentTime - lastTimeRef.current;

        if (deltaTime > 0) {
          velocityRef.current =
            (deltaX / deltaTime) * SCROLL_CONTROLS.VELOCITY_MULTIPLIER;
        }

        const dx = event.clientX - dragStart.current.mouseX;
        const newScrollLeft =
          dragStart.current.scrollLeft -
          dx * SCROLL_CONTROLS.IMMEDIATE_SCROLL_SPEED;
        timelineContentRef.current.scrollLeft = newScrollLeft;

        lastMouseXRef.current = event.clientX;
        lastTimeRef.current = currentTime;
      }
    },
    [isDraggingTimeline]
  );

  /**
   * Applies momentum
   */
  const applyMomentum = useCallback(() => {
    if (
      !timelineContentRef.current ||
      Math.abs(velocityRef.current) < SCROLL_CONTROLS.MOMENTUM_STOP_THRESHOLD
    ) {
      velocityRef.current = 0;
      return;
    }

    timelineContentRef.current.scrollLeft -=
      velocityRef.current * SCROLL_CONTROLS.MOMENTUM_MULTIPLIER;
    velocityRef.current *= SCROLL_CONTROLS.MOMENTUM_DECAY;

    animationFrameRef.current = requestAnimationFrame(applyMomentum);
  }, []);

  /**
   * Handles key down. Start dragging when space is pressed
   * @param event event
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (isMouseOverTimelineRef.current && event.key === " ") {
      event.preventDefault();
      setIsDraggingTimeline(true);

      if (timelineContentRef.current) {
        dragStart.current = {
          mouseX: mousePositionRef.current.x,
          scrollLeft: timelineContentRef.current.scrollLeft,
          timestamp: Date.now(),
        };
        lastMouseXRef.current = mousePositionRef.current.x;
        lastTimeRef.current = Date.now();
        velocityRef.current = 0;

        // Cancel any ongoing momentum scrolling
        cancelAnimationFrame(animationFrameRef.current!);
      }

      document.addEventListener("mousemove", handleMouseMove);
    }
  };

  /**
   * Handles key up. Clear dragging state when space is released
   * @param event event
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleKeyUp = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === " ") {
      setIsDraggingTimeline(false);
      dragStart.current = null;

      document.removeEventListener("mousemove", handleMouseMove);

      // Start momentum scrolling
      applyMomentum();
    }
  };

  /**
   * Scrolls to the adjacent period
   * @param direction direction
   */
  const scrollToAdjacentPeriod = useCallback((direction: "next" | "prev") => {
    const container = timelineContentRef.current;
    if (!container) return;

    const activeRefs = periodRefs.current;
    const currentScroll = container.scrollLeft;

    // Find the period closest to the left edge of the viewport
    let closestPeriod: HTMLDivElement | null = null;
    let minDistance = Infinity;

    activeRefs.forEach((element) => {
      const distance = Math.abs(element.offsetLeft - currentScroll);
      if (distance < minDistance) {
        minDistance = distance;
        closestPeriod = element;
      }
    });

    if (closestPeriod) {
      const periods = Array.from(activeRefs.values());
      const currentIndex = periods.indexOf(closestPeriod);
      const targetIndex =
        direction === "next"
          ? Math.min(currentIndex + 1, periods.length - 1)
          : Math.max(currentIndex - 1, 0);

      const targetPeriod = periods[targetIndex];

      if (targetPeriod) {
        // Scroll to align with the left edge
        container.scrollTo({
          left: targetPeriod.offsetLeft,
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
    const container = timelineContentRef.current;

    if (!container) return;

    const date = new Date();
    const currentPeriod = yearGroups
      .reduce<
        PlannerTimelineYearGroup["periods"]
      >((periods, yearGroup) => periods.concat(yearGroup.periods), [])
      .find((period) => date >= period.startDate && date <= period.endDate);

    const fallbackPeriodKey = `${getPeriodTypeByMonthNumber(date.getMonth())}-${date.getFullYear()}`;
    const targetPeriodRef = periodRefs.current.get(
      currentPeriod?.id ?? fallbackPeriodKey
    );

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

  // Expose the scroll method via ref
  useImperativeHandle(
    ref,
    () => ({
      scrollToAdjacentPeriod,
    }),
    [scrollToAdjacentPeriod]
  );

  // Clean up event listeners and animation frames when component unmounts
  useEffect(
    () => () => {
      document.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(animationFrameRef.current!);
    },
    [handleMouseMove]
  );

  return (
    <div
      className="study-planner__timeline-container"
      // These are disabled for time being because they conflict with note editing
      // onKeyDown={handleKeyDown}
      // onKeyUp={handleKeyUp}
      // onMouseEnter={handleMouseEnter}
      // onMouseLeave={handleMouseLeave}
      tabIndex={0}
      ref={timelineContentRef}
      onMouseMove={handleMousePositionUpdate}
    >
      {isDraggingTimeline && (
        <div
          className="study-planner__timeline-overlay"
          style={{ width: `${overlayWidth}px` }}
        />
      )}
      <div className="study-planner__timeline" ref={timelineRef}>
        {yearGroups.map((yearGroup) => (
          <MemoizedPlannerYearGroup
            key={yearGroup.id}
            yearGroup={yearGroup}
            grouping={resolvedGrouping}
            showTitle={showYearTitles}
            onPeriodRef={handlePeriodRef}
          />
        ))}
      </div>
    </div>
  );
});

PlannerTimeline.displayName = "PlannerTimeline";

export default PlannerTimeline;
