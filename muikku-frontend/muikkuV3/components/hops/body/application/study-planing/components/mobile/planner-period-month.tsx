import * as React from "react";
import Button, { IconButton } from "~/components/general/button";
import {
  StudyPlanChangeAction,
  PlannedCourseWithIdentifier,
  PlannerActivityItem,
  SelectedItem,
  StudyPlannerNoteWithIdentifier,
  DroppableCardType,
  StudyPlannerNoteNew,
  PlannedCourseNew,
} from "~/reducers/hops";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { StateType } from "~/reducers";
import { useDispatch, useSelector } from "react-redux";
import {
  clearSelectedItems,
  updateEditingStudyPlanBatch,
  updateHopsEditingPlanNotes,
  updateHopsEditingStudyPlan,
  updateSelectedPlanItem,
} from "~/actions/main-function/hops";
import moment from "moment";
import PlannerMonthEditDialog from "./planner-month-edit";
import Droppable from "../react-dnd/droppable";
import {
  isDragDropItemStudyPlannerNote,
  isDragDropItemPlannedCourse,
  isSelectedItemPlannedCourse,
  isSelectedItemStudyPlannerNote,
  getMonthDropDate,
  isSelectedItemStudyPlannerNoteNew,
} from "../../helper";
import PlannerPlannedList from "../planner-planned-list";
import { AnimatedDrawer } from "../Animated-drawer";
import PlannerActivityList from "../planner-activity-list";
import PlannerNotesList from "../planner-notes-list";
import { v4 as uuidv4 } from "uuid";
import { useHopsBasicInfo } from "~/context/hops-basic-info-context";

/**
 * PlannerPeriodMonthProps
 */
interface MobilePlannerPeriodMonthProps {
  title: string;
  monthIndex: number;
  year: number;
  courses: PlannedCourseWithIdentifier[];
  activities: PlannerActivityItem[];
  notes: StudyPlannerNoteWithIdentifier[];
  isPast: boolean;
  periodStartDate?: Date;
  periodEndDate?: Date;
}

const dropZoneVariants: Variants = {
  initial: {
    opacity: 0.7,
  },
  dropIsActive: {
    opacity: [0.7, 1, 0.7],
    transition: {
      duration: 2.0,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

/**
 * MobilePlannerPeriodMonth component
 * @param props props
 */
const MobilePlannerPeriodMonth: React.FC<MobilePlannerPeriodMonthProps> = (
  props
) => {
  const {
    monthIndex,
    title,
    year,
    courses,
    activities,
    isPast,
    notes,
    periodStartDate,
    periodEndDate,
  } = props;

  const { curriculumConfig, userStudyActivity } = useHopsBasicInfo();

  // Selectors
  const { hopsMode } = useSelector((state: StateType) => state.hopsNew);
  const {
    plannedCourses: originalPlannedCourses,
    planNotes: originalPlanNotes,
  } = useSelector((state: StateType) => state.hopsNew.hopsStudyPlanState);
  const {
    plannedCourses: editedPlannedCourses,
    planNotes: editedPlanNotes,
    selectedPlanItemIds,
  } = useSelector((state: StateType) => state.hopsNew.hopsEditing);

  // Dispatch
  const dispatch = useDispatch();

  const [isExpanded, setIsExpanded] = React.useState(true);
  const [showDropIndicator, setShowDropIndicator] = React.useState(false);

  // Create a ref to always have access to latest courses
  const coursesRef = React.useRef(courses);

  // Keep the ref updated
  React.useEffect(() => {
    coursesRef.current = courses;
  }, [courses]);

  /**
   * Handles month toggle
   */
  const handleMonthToggle = () => {
    setIsExpanded(!isExpanded);
  };

  /**
   * Handles move courses here click
   */
  const handleMoveCoursesHereClick = () => {
    // If there is no selected course, do nothing
    if (!selectedPlanItemIds.length || isPast) {
      return;
    }

    const targetDate = getMonthDropDate(
      year,
      monthIndex,
      periodStartDate,
      periodEndDate
    );

    const plannedCourses = selectedPlanItemIds
      .map((courseIdentifier) => {
        // Check if this is an existing planned course
        const existingPlannedCourse = editedPlannedCourses.find(
          (course) => course.identifier === courseIdentifier
        );

        if (existingPlannedCourse) {
          // Update the date for existing planned course
          return {
            ...existingPlannedCourse,
            startDate: targetDate,
          };
        }

        // If not found in planned courses, it must be a new course from tray
        // Find the course in curriculum config and create a new planned course
        const courseFromTray =
          curriculumConfig.strategy.findCourseByIdentifier(courseIdentifier);

        if (!courseFromTray) {
          return null;
        }

        return {
          ...curriculumConfig.strategy.createPlannedCourse(
            courseFromTray,
            targetDate
          ),
        };
      })
      .filter((c) => c !== null);

    // Create a map of the new/updated courses by identifier for efficient lookup
    const plannedCoursesMap = new Map(
      plannedCourses.map((course) => [course.identifier, course])
    );

    // Update existing courses and keep unchanged ones
    const updatedList = editedPlannedCourses.map(
      (course) => plannedCoursesMap.get(course.identifier) || course
    );

    // Add any new courses that didn't exist in the original list
    const newCourses = plannedCourses.filter(
      (course) =>
        !editedPlannedCourses.some(
          (existing) => existing.identifier === course.identifier
        )
    );

    // Update the editing study plan with batch thunk
    dispatch(
      updateEditingStudyPlanBatch({
        plannedCourses: [...updatedList, ...newCourses],
        planNotes: editedPlanNotes,
      })
    );

    // Clear the selected course
    dispatch(clearSelectedItems());
  };

  /**
   * Handles note change
   * @param note note
   * @param action action
   */
  const handleNoteChange = (
    note: StudyPlannerNoteWithIdentifier,
    action: StudyPlanChangeAction
  ) => {
    dispatch(updateHopsEditingPlanNotes({ updatedNote: note, action }));
  };

  /**
   * Handles course change
   * @param course course
   * @param action action
   */
  const handleCourseChange = (
    course: PlannedCourseWithIdentifier,
    action: StudyPlanChangeAction
  ) => {
    dispatch(
      updateHopsEditingStudyPlan({
        updatedCourse: course,
        action,
      })
    );
  };

  /**
   * Handles course select
   * @param course course
   */
  const handleSelectCourse = (course: PlannedCourseWithIdentifier) => {
    dispatch(updateSelectedPlanItem({ planItemIdentifier: course.identifier }));
  };

  /**
   * Handles note select
   * @param note note
   */
  const handleSelectNote = (note: StudyPlannerNoteWithIdentifier) => {
    dispatch(updateSelectedPlanItem({ planItemIdentifier: note.identifier }));
  };

  /**
   * Handles month edit confirm
   * @param selectedMonthItemIds selected plan item ids
   */
  const handleMonthEditConfirm = (selectedMonthItemIds: string[]) => {
    const newDate = getMonthDropDate(
      year,
      monthIndex,
      periodStartDate,
      periodEndDate
    );

    const plannedCourses = selectedMonthItemIds
      .map((planItemIdentifier) => {
        if (planItemIdentifier.startsWith("new-note-card")) {
          return null;
        }

        const course = editedPlannedCourses.find(
          (course) => course.identifier === planItemIdentifier
        );

        if (course) {
          return {
            ...course,
            startDate: newDate,
          };
        }

        return {
          ...curriculumConfig.strategy.createPlannedCourse(
            curriculumConfig.strategy.findCourseByIdentifier(
              planItemIdentifier
            ),
            newDate
          ),
        };
      })
      .filter((c) => c !== null);

    const updatedPlanNotes = [...editedPlanNotes];

    let clearSelectedItemsFlag = false;

    if (selectedMonthItemIds.includes("new-note-card")) {
      clearSelectedItemsFlag = true;
      updatedPlanNotes.push({
        id: null,
        title: "Muistiinpanon otsikko",
        identifier: `plan-note-${uuidv4()}`,
        startDate: newDate,
      });
    }

    // Create the updated full course list:
    // 1. Start with all existing courses except those from this month
    // 2. Add the new/updated courses for this month
    const updatedFullCourseList = [
      ...editedPlannedCourses.filter((course) => {
        // Keep courses that aren't in this month and aren't marked for removal
        const courseMonth = moment(course.startDate).month();
        const courseYear = moment(course.startDate).year();
        return !(courseMonth === monthIndex && courseYear === year);
      }),
      ...plannedCourses, // Add all new/updated courses for this month
    ];

    // Update the editing study plan with batch thunk
    dispatch(
      updateEditingStudyPlanBatch({
        plannedCourses: updatedFullCourseList,
        planNotes: updatedPlanNotes,
      })
    );

    // In case of new note, clear the selected item
    if (clearSelectedItemsFlag) {
      dispatch(clearSelectedItems());
    }
  };

  /**
   * Updates or adds a note
   * @param item item
   */
  const updateOrAddNote = (
    item: StudyPlannerNoteWithIdentifier | StudyPlannerNoteNew
  ) => {
    let action: StudyPlanChangeAction = "add";
    let updatedNote: StudyPlannerNoteWithIdentifier;

    const newDate = getMonthDropDate(
      year,
      monthIndex,
      periodStartDate,
      periodEndDate
    );

    if (isSelectedItemStudyPlannerNote(item)) {
      action = "update";
      updatedNote = {
        ...item,
        startDate: newDate,
      };
    } else {
      action = "add";
      updatedNote = {
        id: null,
        title: "",
        identifier: `plan-note-${uuidv4()}`,
        startDate: newDate,
      };
    }

    dispatch(
      updateHopsEditingPlanNotes({
        updatedNote,
        action,
      })
    );
  };

  /**
   * Updates or adds a course
   * @param item item
   */
  const updateOrAddCourse = (
    item: PlannedCourseWithIdentifier | PlannedCourseNew
  ) => {
    let updatedCourse: PlannedCourseWithIdentifier;
    let action: StudyPlanChangeAction = "add";

    const newDate = getMonthDropDate(
      year,
      monthIndex,
      periodStartDate,
      periodEndDate
    );

    if (isSelectedItemPlannedCourse(item)) {
      action = "update";
      updatedCourse = {
        ...item,
        startDate: newDate,
      };
    } else {
      updatedCourse = curriculumConfig.strategy.createPlannedCourse(
        item,
        newDate
      );
    }

    dispatch(
      updateHopsEditingStudyPlan({
        updatedCourse,
        action,
      })
    );
  };

  /**
   * Handles drop
   * @param item item
   * @param type type
   */
  const handleDrop = (item: SelectedItem, type: DroppableCardType) => {
    if (
      isSelectedItemStudyPlannerNoteNew(item) ||
      isSelectedItemStudyPlannerNote(item)
    ) {
      updateOrAddNote(item);
      return;
    }

    updateOrAddCourse(item);
  };

  /**
   * Finds if the course is already in the droppable area
   * @param course course
   * @returns true if the course is already in the droppable area
   */
  const isAlreadyInMonth = React.useCallback(
    (
      item:
        | PlannedCourseWithIdentifier
        | StudyPlannerNoteWithIdentifier
        | PlannedCourseNew
        | StudyPlannerNoteNew
    ) => {
      // Use coursesRef.current instead of courses
      if (
        isDragDropItemPlannedCourse(item) ||
        isDragDropItemStudyPlannerNote(item)
      ) {
        return coursesRef.current.some((c) => c.identifier === item.identifier);
      }
      return false;
    },
    []
  );

  /**
   * Handles drop hover
   * @param isOver is over
   * @param course course
   */
  const handleDropHover = React.useCallback(
    (
      isOver: boolean,
      course:
        | PlannedCourseWithIdentifier
        | StudyPlannerNoteWithIdentifier
        | PlannedCourseNew
        | StudyPlannerNoteNew
    ) => {
      if (isOver && !isAlreadyInMonth(course)) {
        setShowDropIndicator(true);
      } else {
        setShowDropIndicator(false);
      }
    },
    [isAlreadyInMonth]
  );

  // Pulse dropzone if there are selected courses or the drop indicator is shown
  const pulseDropzone =
    !isPast && (selectedPlanItemIds.length > 0 || showDropIndicator);

  return (
    <div className="study-planner__month">
      <div className="study-planner__month-header">
        <Button
          icon={isExpanded ? "arrow-down" : "arrow-right"}
          buttonModifiers={["study-planner-month-toggle"]}
          onClick={handleMonthToggle}
        >
          {title}
          <AnimatePresence>
            {showDropIndicator && (
              <motion.span
                className="drop-indicator"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1.2 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ duration: 0.2 }}
              >
                +
              </motion.span>
            )}
          </AnimatePresence>
        </Button>

        {!isPast && (
          <PlannerMonthEditDialog
            title={`${title} ${year}`}
            disabled={hopsMode === "READ"}
            onConfirm={handleMonthEditConfirm}
            plannedCourses={editedPlannedCourses}
            currentSelection={courses}
          >
            <IconButton
              icon="plus"
              buttonModifiers={["study-planner-month-selection"]}
            />
          </PlannerMonthEditDialog>
        )}
      </div>

      <AnimatedDrawer
        isOpen={isExpanded}
        className="study-planner__month-wrapper"
      >
        <Droppable<
          | PlannedCourseWithIdentifier
          | StudyPlannerNoteWithIdentifier
          | PlannedCourseNew
          | StudyPlannerNoteNew,
          DroppableCardType
        >
          accept={
            !isPast
              ? [
                  "planned-course-card",
                  "planned-course-new",
                  "note-card",
                  "new-note-card",
                ]
              : []
          }
          onDrop={handleDrop}
          onHover={handleDropHover}
          className="study-planner__month-content"
        >
          {notes.length > 0 && (
            <PlannerNotesList
              disabled={hopsMode === "READ"}
              notes={notes}
              selectedPlanItemIds={selectedPlanItemIds}
              originalNotes={originalPlanNotes}
              onNoteChange={handleNoteChange}
              onSelectNote={handleSelectNote}
            />
          )}

          {courses.length > 0 && (
            <PlannerPlannedList
              disabled={hopsMode === "READ"}
              courses={courses}
              selectedPlanItemIds={selectedPlanItemIds}
              originalPlannedCourses={originalPlannedCourses}
              studyActivity={userStudyActivity.items}
              curriculumConfig={curriculumConfig}
              onCourseChange={handleCourseChange}
              onSelectCourse={handleSelectCourse}
            />
          )}

          {activities.length > 0 && (
            <PlannerActivityList
              activities={activities}
              curriculumConfig={curriculumConfig}
            />
          )}

          <motion.div
            animate={pulseDropzone ? "dropIsActive" : "initial"}
            variants={dropZoneVariants}
            onClick={handleMoveCoursesHereClick}
            className={`study-planner__month-dropzone ${pulseDropzone ? "study-planner__month-dropzone--active" : ""}`}
          />
        </Droppable>
      </AnimatedDrawer>
    </div>
  );
};

export default MobilePlannerPeriodMonth;
