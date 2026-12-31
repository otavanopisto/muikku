import * as React from "react";
import { useCallback, useState } from "react";
import { AnimatePresence, motion, Variants } from "framer-motion";
import { useTranslation } from "react-i18next";
import { localize } from "~/locales/i18n";
import { PeriodRange } from "../../period-view";

const periodVariants: Variants = {
  expanded: {
    width: "280px",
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
};

/**
 * PlannerPeriodBucketProps
 */
interface PlannerPeriodBucketProps {
  period: PeriodRange;
}

/**
 * PeriodButtonProps
 */
interface PeriodButtonProps {
  isCollapsed: boolean;
  setIsCollapsed: (isCollapsed: boolean) => void;
}

/**
 * Collapse button used by jakso period columns.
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
 * Jakso-style period column used by the mock period view.
 *
 * @param props props
 * @returns JSX.Element
 */
const PlannerPeriodBucket = (props: PlannerPeriodBucketProps) => {
  const { period } = props;
  const { t } = useTranslation(["hops_new"]);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const title = t("labels.studyPlannerJakso", {
    ns: "hops_new",
    number: period.labelParams?.number,
  });

  return (
    <motion.div
      className="study-planner__period study-planner__period--bucket"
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
              {title}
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
              className="study-planner__period-bucket-content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 0.2,
                ease: "easeInOut",
              }}
            >
              <div className="study-planner__period-bucket-dates">
                {`${localize.date(period.startDate)} - ${localize.date(period.endDate)}`}
              </div>
              <div className="study-planner__period-bucket-body">
                <div className="study-planner__month-dropzone" />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default PlannerPeriodBucket;
