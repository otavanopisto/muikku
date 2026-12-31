import * as React from "react";
import { useCallback, useMemo, useState } from "react";
import { AnimatePresence, motion, Variants } from "framer-motion";

/**
 * PlannerPeriodShellProps
 */
export interface PlannerPeriodShellProps {
  title: React.ReactNode;
  collapsedTitle?: React.ReactNode;
  expandedWidth?: string;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}

/**
 * PeriodButtonProps
 */
interface PeriodButtonProps {
  isCollapsed: boolean;
  setIsCollapsed: (isCollapsed: boolean) => void;
}

/**
 * Collapse button used by planner period columns.
 *
 * @param props props
 * @returns JSX.Element
 */
const PeriodButton = (props: PeriodButtonProps) => {
  const { isCollapsed, setIsCollapsed } = props;

  /**
   * Toggles the collapsed state of the period.
   */
  const handleClick = useCallback(() => {
    setIsCollapsed(!isCollapsed);
  }, [isCollapsed, setIsCollapsed]);

  return (
    <motion.button
      className={`study-planner__collapse-button ${isCollapsed ? "icon-arrow-right" : "icon-arrow-left"}`}
      onClick={handleClick}
    ></motion.button>
  );
};

/**
 * Shared period column shell with collapse, header, and title.
 *
 * @param props props
 * @returns JSX.Element
 */
const PlannerPeriodShell = React.forwardRef<
  HTMLDivElement,
  PlannerPeriodShellProps
>((props, ref) => {
  const {
    title,
    collapsedTitle,
    expandedWidth = "350px",
    className,
    bodyClassName = "study-planner__scrollable-container",
    children,
  } = props;

  const [isCollapsed, setIsCollapsed] = useState(false);

  const periodVariants: Variants = useMemo(
    () => ({
      expanded: {
        width: expandedWidth,
        transition: {
          duration: 0.4,
          type: "tween",
          ease: "easeInOut",
        },
      },
      collapsed: {
        width: "36px",
        transition: {
          duration: 0.4,
          type: "tween",
          ease: "easeInOut",
        },
      },
    }),
    [expandedWidth]
  );

  return (
    <motion.div
      className={`study-planner__period ${className ?? ""}`}
      ref={ref}
      variants={periodVariants}
      animate={isCollapsed ? "collapsed" : "expanded"}
    >
      <AnimatePresence initial={false}>
        {isCollapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: 0.2,
              ease: "easeInOut",
            }}
            className="study-planner__period-header study-planner__period-header--collapsed"
          >
            <PeriodButton
              isCollapsed={isCollapsed}
              setIsCollapsed={setIsCollapsed}
            />
            <motion.div className="study-planner__period-title study-planner__period-title--collapsed">
              {collapsedTitle ?? title}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {!isCollapsed && (
          <>
            <motion.div
              className="study-planner__period-header"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 0.2,
                ease: "easeInOut",
              }}
            >
              <PeriodButton
                isCollapsed={isCollapsed}
                setIsCollapsed={setIsCollapsed}
              />
              <motion.div
                className="study-planner__period-title"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 0.4,
                  ease: "easeInOut",
                }}
              >
                {title}
              </motion.div>
            </motion.div>

            <motion.div
              className={bodyClassName}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 0.2,
                ease: "easeInOut",
              }}
            >
              {children}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
});

PlannerPeriodShell.displayName = "PlannerPeriodShell";

export default PlannerPeriodShell;
