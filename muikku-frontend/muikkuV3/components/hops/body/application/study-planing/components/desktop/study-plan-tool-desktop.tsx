import * as React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { PlannerControls } from "../planner-controls";
import {
  PlannedCourseWithIdentifier,
  PlannedPeriod,
  StudentDateInfo,
  StudyPlannerNoteWithIdentifier,
} from "~/reducers/hops";
import { motion, Variants } from "framer-motion";
import PlannerCourseTray from "../planner-course-tray";
import {
  savePeriodViewPreference,
  updateSelectedPlanItem,
} from "~/actions/main-function/hops";
import StudyPlannerDragLayer from "../react-dnd/planner-drag-layer";
import PlannerTimeline from "./planner-timeline";
import { StateType } from "~/reducers";
import { useDispatch, useSelector } from "react-redux";
import { ActivePeriodProvider } from "../../context/active-period-context";
import PlannerAddNote from "../planner-add-note";
import { CourseMatrixModuleEnriched } from "~/@types/course-matrix";
import { useHopsBasicInfo } from "~/context/hops-basic-info-context";
import { useTranslation } from "react-i18next";
import {
  getDefaultPeriodGrouping,
  getPeriodSystem,
  PeriodGrouping,
  PeriodViewId,
} from "../../helper/period-view";
import { buildAllocatedTimelineYearGroups } from "../../helper/allocate-plan";
import PlannerPeriodSettingsDialog from "../planner-period-settings-dialog";
import PlannerYearGroupSettingsDialog from "../planner-year-group-settings-dialog";

/**
 * DesktopStudyPlannerProps
 */
interface DesktopStudyPlannerProps {
  plannedCourses: PlannedCourseWithIdentifier[];
  planNotes: StudyPlannerNoteWithIdentifier[];
  calculatedPeriods: PlannedPeriod[];
  studentDateInfo: StudentDateInfo;
  studyProgramName: string;
}

const variants: Variants = {
  fullScreen: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
    height: "100vh",
  },
  default: {
    height: "900px",
  },
};

// Memoized components
const MemoizedPlannerControls = React.memo(PlannerControls);
const MemoizedPlannerCourseTray = React.memo(PlannerCourseTray);
const MemoizedPlannerAddNote = React.memo(PlannerAddNote);
const MemoizedPlannerTimeline = React.memo(PlannerTimeline);

/**
 * Desktop study planner
 * @param props props
 * @returns JSX.Element
 */
const DesktopStudyPlanner = (props: DesktopStudyPlannerProps) => {
  const {
    plannedCourses,
    planNotes,
    calculatedPeriods,
    studentDateInfo,
    studyProgramName,
  } = props;

  const { selectedPlanItemIds } = useSelector(
    (state: StateType) => state.hopsNew.hopsEditing
  );
  const periodViewPreference = useSelector(
    (state: StateType) => state.hopsNew.periodViewPreference
  );

  const disabled = useSelector(
    (state: StateType) => state.hopsNew.hopsMode === "READ"
  );

  const dispatch = useDispatch();
  const { t } = useTranslation(["common", "hops_new"]);
  const { userStudyActivity, curriculumConfig } = useHopsBasicInfo();

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [view, setView] = useState<"list" | "table">("list");
  const periodView = periodViewPreference.activeView;
  const [periodGrouping, setPeriodGrouping] =
    useState<PeriodGrouping>("months");
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editingYearGroupId, setEditingYearGroupId] = useState<string | null>(
    null
  );

  const memoizedCalculatedPeriods = React.useMemo(
    () => calculatedPeriods,
    [calculatedPeriods]
  );

  const memoizedPlannedCourses = React.useMemo(
    () => plannedCourses,
    [plannedCourses]
  );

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
          plannedCourses: memoizedPlannedCourses,
          planNotes,
          curriculumStrategy: curriculumConfig.strategy,
          customConfig: periodViewPreference.customConfig,
        },
        t
      ),
    [
      curriculumConfig.strategy,
      memoizedPlannedCourses,
      periodView,
      periodViewPreference.customConfig,
      planNotes,
      studentDateInfo,
      studyProgramName,
      t,
      userStudyActivity?.items,
    ]
  );

  // Get the ref to the timeline component
  const timelineComponentRef = useRef<{
    scrollToAdjacentPeriod: (direction: "next" | "prev") => void;
  }>(null);

  /**
   * Handles course click
   * @param course course
   */
  const handleCourseSelectClick = useCallback(
    (course: CourseMatrixModuleEnriched & { subjectCode: string }) => {
      if (!disabled) {
        dispatch(
          updateSelectedPlanItem({ planItemIdentifier: course.identifier })
        );
      }
    },
    [disabled, dispatch]
  );

  /**
   * Handles activate add note
   */
  const handleActivateAddNote = useCallback(() => {
    if (!disabled) {
      dispatch(updateSelectedPlanItem({ planItemIdentifier: "new-note-card" }));
    }
  }, [disabled, dispatch]);

  /**
   * Checks if a course is selected
   * @param course course
   * @returns boolean
   */
  const isSelected = useCallback(
    (course: CourseMatrixModuleEnriched & { subjectCode: string }) =>
      selectedPlanItemIds.some(
        (courseIdentifier) => courseIdentifier === course.identifier
      ),
    [selectedPlanItemIds]
  );

  /**
   * Handles view change
   * @param newView new view
   */
  const handleViewChange = useCallback((newView: "list" | "table") => {
    setView(newView);
  }, []);

  /**
   * Handles period view change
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
   * @param newPeriodGrouping new period grouping
   */
  const handlePeriodGroupingChange = useCallback(
    (newPeriodGrouping: PeriodGrouping) => {
      setPeriodGrouping(newPeriodGrouping);
    },
    []
  );

  /**
   * Handles full screen
   */
  const handleFullScreen = useCallback(() => {
    setIsFullScreen((prev) => !prev);
  }, []);

  /**
   * Handles period change
   * @param direction direction
   */
  const handlePeriodChange = useCallback((direction: "next" | "prev") => {
    // Call the timeline's scroll method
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
    <ActivePeriodProvider calculatedPeriods={memoizedCalculatedPeriods}>
      <motion.div
        className={`study-planner ${isFullScreen ? "study-planner--full-screen" : ""}`}
        variants={variants}
        animate={isFullScreen ? "fullScreen" : "default"}
      >
        <StudyPlannerDragLayer />
        <MemoizedPlannerControls
          fullScreen={isFullScreen}
          periodView={periodView}
          periodGrouping={periodGrouping}
          onViewChange={handleViewChange}
          onPeriodViewChange={handlePeriodViewChange}
          onPeriodGroupingChange={handlePeriodGroupingChange}
          onPeriodChange={handlePeriodChange}
          onFullScreen={handleFullScreen}
          onOpenSettings={handleOpenSettings}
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
          <div className="study-planner__sidebar">
            <MemoizedPlannerAddNote
              disabled={disabled}
              activated={selectedPlanItemIds.includes("new-note-card")}
              onActivateNewNote={handleActivateAddNote}
            />
            <MemoizedPlannerCourseTray
              plannedCourses={memoizedPlannedCourses}
              onCourseClick={handleCourseSelectClick}
              isCourseSelected={isSelected}
            />
          </div>

          <MemoizedPlannerTimeline
            ref={timelineComponentRef}
            periodSystem={periodSystem}
            grouping={periodGrouping}
            yearGroups={timelineYearGroups}
            onEditYearGroup={
              periodView === "custom" ? handleEditYearGroup : undefined
            }
          />
        </div>
      </motion.div>
    </ActivePeriodProvider>
  );
};

export default React.memo(DesktopStudyPlanner);
