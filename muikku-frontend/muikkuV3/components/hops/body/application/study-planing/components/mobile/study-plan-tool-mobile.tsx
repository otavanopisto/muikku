import * as React from "react";
import { useEffect, useRef } from "react";
import { useCallback } from "react";
import { useState } from "react";
import {
  PlannedCourseWithIdentifier,
  PlannedPeriod,
  StudentDateInfo,
  StudyPlannerNoteWithIdentifier,
} from "~/reducers/hops";
import { motion } from "framer-motion";
import { AnimatePresence } from "framer-motion";
import Button from "~/components/general/button";
import Portal from "~/components/general/portal";
import {
  Provider,
  ReactReduxContext,
  useDispatch,
  useSelector,
} from "react-redux";
import { StateType } from "~/reducers";
import { savePeriodViewPreference } from "~/actions/main-function/hops";
import { useDragDropManager } from "react-dnd";
import { DndProvider } from "react-dnd";
import "~/sass/elements/study-planner.scss";
import StudyPlannerDragLayer from "../react-dnd/planner-drag-layer";
import PlannerTimelineMobile from "./planner-timeline";
import { MobilePlannerControls } from "../planner-controls";
import { useTranslation } from "react-i18next";
import { ActivePeriodProvider } from "../../context/active-period-context";
import {
  HopsBasicInfoProvider,
  useHopsBasicInfo,
} from "~/context/hops-basic-info-context";
import {
  getDefaultPeriodGrouping,
  getPeriodSystem,
  PeriodGrouping,
  PeriodViewId,
} from "../../helper/period-view";
import { buildAllocatedTimelineYearGroups } from "../../helper/allocate-plan";
import PlannerPeriodSettingsDialog from "../planner-period-settings-dialog";
import PlannerYearGroupSettingsDialog from "../planner-year-group-settings-dialog";

// Memoized components
const MemoizedMobilePlannerControls = React.memo(MobilePlannerControls);
const MemoizedPlannerTimelineMobile = React.memo(PlannerTimelineMobile);

/**
 * DesktopStudyPlannerProps
 */
interface MobileStudyPlannerProps {
  plannedCourses: PlannedCourseWithIdentifier[];
  planNotes: StudyPlannerNoteWithIdentifier[];
  calculatedPeriods: PlannedPeriod[];
  studentDateInfo: StudentDateInfo;
  studyProgramName: string;
}

/**
 * Desktop study planner
 * @param props props
 * @returns JSX.Element
 */
const MobileStudyPlanner = (props: MobileStudyPlannerProps) => {
  const {
    plannedCourses,
    planNotes,
    calculatedPeriods,
    studentDateInfo,
    studyProgramName,
  } = props;

  const manager = useDragDropManager();

  const { t } = useTranslation(["common", "hops_new"]);

  const [isOpen, setIsOpen] = useState(false);
  const periodViewPreference = useSelector(
    (state: StateType) => state.hopsNew.periodViewPreference
  );
  const periodView = periodViewPreference.activeView;
  const [periodGrouping, setPeriodGrouping] =
    useState<PeriodGrouping>("months");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editingYearGroupId, setEditingYearGroupId] = useState<string | null>(
    null
  );
  const dispatch = useDispatch();

  const timelineComponentRef = useRef<{
    scrollToAdjacentPeriod: (direction: "next" | "prev") => void;
  }>(null);

  const [shouldRenderPortal, setShouldRenderPortal] = useState(false);

  const { useCase, studentInfo, curriculumConfig, userStudyActivity } =
    useHopsBasicInfo();

  const periodSystem = getPeriodSystem(periodView);

  useEffect(() => {
    setPeriodGrouping(getDefaultPeriodGrouping(periodSystem));
  }, [periodSystem]);

  const timelineYearGroups = React.useMemo(
    () =>
      buildAllocatedTimelineYearGroups(
        {
          viewId: periodView,
          studyProgramName,
          studentDateInfo,
          studyActivities: userStudyActivity?.items ?? [],
          plannedCourses,
          planNotes,
          curriculumStrategy: curriculumConfig.strategy,
          customConfig: periodViewPreference.customConfig,
        },
        t
      ),
    [
      curriculumConfig.strategy,
      periodView,
      periodViewPreference.customConfig,
      planNotes,
      plannedCourses,
      studentDateInfo,
      studyProgramName,
      t,
      userStudyActivity?.items,
    ]
  );

  useEffect(() => {
    if (isOpen) {
      setShouldRenderPortal(true);
    } else {
      // Delay portal unmounting to allow exit animations to complete
      const timer = setTimeout(() => {
        setShouldRenderPortal(false);
      }, 300); // Match this with your exit animation duration
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  /**
   * Handles opening the planner
   */
  const handleOpenPlanner = useCallback(() => {
    setIsOpen(true);
  }, []);

  /**
   * Handles period view change
   *
   * @param newPeriodView new period view
   */
  const handlePeriodViewChange = useCallback(
    (newPeriodView: PeriodViewId) => {
      dispatch(
        savePeriodViewPreference({
          activeView: newPeriodView,
          customConfig: periodViewPreference.customConfig,
        })
      );
      setPeriodGrouping(
        getDefaultPeriodGrouping(getPeriodSystem(newPeriodView))
      );
    },
    [dispatch, periodViewPreference.customConfig]
  );

  /**
   * Handles period grouping change
   *
   * @param newPeriodGrouping new period grouping
   */
  const handlePeriodGroupingChange = useCallback(
    (newPeriodGrouping: PeriodGrouping) => {
      setPeriodGrouping(newPeriodGrouping);
    },
    []
  );

  /**
   * Handles closing the planner
   */
  const handleClosePlanner = useCallback(() => {
    setIsOpen(false);
  }, []);

  /**
   * Handles plan status toggle
   */
  const handleShowPlanStatus = useCallback(() => undefined, []);

  /**
   * Handles period change
   * @param direction direction
   */
  const handlePeriodChange = useCallback((direction: "next" | "prev") => {
    timelineComponentRef.current?.scrollToAdjacentPeriod(direction);
  }, []);

  /**
   * Opens the custom period settings dialog
   */
  const handleOpenSettings = useCallback(() => {
    setSettingsOpen(true);
  }, []);

  /**
   * Closes the custom period settings dialog
   */
  const handleCloseSettings = useCallback(() => {
    setSettingsOpen(false);
  }, []);

  /**
   * Opens the custom period settings dialog for one academic year
   *
   * @param yearGroupId academic year group id
   */
  const handleEditYearGroup = useCallback((yearGroupId: string) => {
    setEditingYearGroupId(yearGroupId);
  }, []);

  /**
   * Closes the academic year settings dialog
   */
  const handleCloseYearGroupSettings = useCallback(() => {
    setEditingYearGroupId(null);
  }, []);

  return (
    <>
      {shouldRenderPortal && (
        <ReactReduxContext.Consumer>
          {({ store }) => (
            <Portal isOpen={true}>
              <Provider store={store}>
                <DndProvider manager={manager}>
                  <HopsBasicInfoProvider
                    useCase={useCase}
                    studentInfo={studentInfo}
                    curriculumConfig={curriculumConfig}
                    userStudyActivity={userStudyActivity}
                  >
                    <ActivePeriodProvider calculatedPeriods={calculatedPeriods}>
                      <AnimatePresence>
                        {isOpen && (
                          <motion.div
                            key="study-planner-fullscreen"
                            className="study-planner study-planner--mobile-open swiper-no-swiping"
                            initial={{
                              height: "100vh",
                              width: "100%",
                              position: "fixed",
                              inset: 0,
                              zIndex: 1000,
                              scale: 0.8,
                              opacity: 0,
                            }}
                            animate={{
                              height: "100vh",
                              width: "100%",
                              position: "fixed",
                              inset: 0,
                              zIndex: 1000,
                              scale: 1,
                              opacity: 1,
                            }}
                            exit={{
                              height: "100vh",
                              width: "100%",
                              position: "fixed",
                              inset: 0,
                              zIndex: 1000,
                              scale: 0.8,
                              opacity: 0,
                            }}
                            transition={{
                              type: "tween",
                              duration: 0.3,
                            }}
                            style={{
                              transformOrigin: "center center",
                              margin: "auto",
                            }}
                          >
                            <StudyPlannerDragLayer />

                            <MemoizedMobilePlannerControls
                              periodView={periodView}
                              periodGrouping={periodGrouping}
                              onPeriodViewChange={handlePeriodViewChange}
                              onPeriodGroupingChange={
                                handlePeriodGroupingChange
                              }
                              onPeriodChange={handlePeriodChange}
                              onClose={handleClosePlanner}
                              onOpenSettings={handleOpenSettings}
                              onShowPlanStatus={handleShowPlanStatus}
                            />
                            <PlannerPeriodSettingsDialog
                              isOpen={settingsOpen}
                              studentDateInfo={studentDateInfo}
                              studyProgramName={studyProgramName}
                              onClose={handleCloseSettings}
                            />
                            <PlannerYearGroupSettingsDialog
                              isOpen={!!editingYearGroupId}
                              yearGroupId={editingYearGroupId}
                              studentDateInfo={studentDateInfo}
                              studyProgramName={studyProgramName}
                              onClose={handleCloseYearGroupSettings}
                            />

                            <div className="study-planner__content">
                              <MemoizedPlannerTimelineMobile
                                periodSystem={periodSystem}
                                grouping={periodGrouping}
                                yearGroups={timelineYearGroups}
                                onEditYearGroup={
                                  periodView === "custom"
                                    ? handleEditYearGroup
                                    : undefined
                                }
                                ref={timelineComponentRef}
                              />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </ActivePeriodProvider>
                  </HopsBasicInfoProvider>
                </DndProvider>
              </Provider>
            </Portal>
          )}
        </ReactReduxContext.Consumer>
      )}

      <motion.div
        key="study-planner"
        className="study-planner study-planner--mobile-not-open swiper-no-swiping"
      >
        <Button
          buttonModifiers={["info"]}
          onClick={handleOpenPlanner}
          disabled={isOpen}
        >
          {t("actions.openStudyPlanner", {
            ns: "hops_new",
          })}
        </Button>
      </motion.div>
    </>
  );
};

export default MobileStudyPlanner;
