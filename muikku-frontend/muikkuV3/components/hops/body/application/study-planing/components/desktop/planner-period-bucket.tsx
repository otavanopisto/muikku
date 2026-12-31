import * as React from "react";
import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { motion, Variants } from "framer-motion";
import { localize } from "~/locales/i18n";
import { StateType } from "~/reducers";
import {
  DroppableCardType,
  PeriodCourseItem,
  PlannedCourseNew,
  PlannedCourseWithIdentifier,
  SelectedItem,
  StudyPlanChangeAction,
  StudyPlannerNoteNew,
  StudyPlannerNoteWithIdentifier,
} from "~/reducers/hops";
import {
  clearSelectedItems,
  updateEditingStudyPlanBatch,
  updateHopsEditingPlanNotes,
  updateHopsEditingStudyPlan,
  updateSelectedPlanItem,
} from "~/actions/main-function/hops";
import { useHopsBasicInfo } from "~/context/hops-basic-info-context";
import { v4 as uuidv4 } from "uuid";
import { IconButton } from "~/components/general/button";
import { PlannerTimelinePeriod } from "../../helper/period-view";
import PlannerMonthEditDialog from "../mobile/planner-month-edit";
import {
  hasMovablePeriodCourses,
  isPeriodCourseItemActivityCourse,
  isPeriodCourseItemPlannedCourse,
  isPeriodCourseItemStudyPlannerNote,
  isSelectedItemPlannedCourse,
  isSelectedItemStudyPlannerNote,
  isSelectedItemStudyPlannerNoteNew,
} from "../../helper";
import PlannerPeriodShell from "../planner-period-shell";
import PlannerPeriodTitle from "../planner-period-title";
import PlannerPlannedList from "../planner-planned-list";
import PlannerActivityList from "../planner-activity-list";
import PlannerNotesList from "../planner-notes-list";
import Droppable from "../react-dnd/droppable";

/**
 * PlannerPeriodBucketProps
 */
interface PlannerPeriodBucketProps {
  period: PlannerTimelinePeriod;
  renderMobile?: boolean;
}

const defaultProps: Partial<PlannerPeriodBucketProps> = {
  renderMobile: false,
};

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
 * Period column whose body is the period itself.
 *
 * @param props props
 * @returns JSX.Element
 */
const PlannerPeriodBucket = React.forwardRef<
  HTMLDivElement,
  PlannerPeriodBucketProps
>((props, ref) => {
  props = { ...defaultProps, ...props };
  const { period, renderMobile } = props;
  const dispatch = useDispatch();
  const { t } = useTranslation(["hops_new"]);
  const { curriculumConfig, userStudyActivity } = useHopsBasicInfo();
  const [showDropIndicator, setShowDropIndicator] = useState(false);
  const hopsMode = useSelector((state: StateType) => state.hopsNew.hopsMode);
  const {
    plannedCourses: originalPlannedCourses,
    planNotes: originalPlanNotes,
  } = useSelector((state: StateType) => state.hopsNew.hopsStudyPlanState);
  const {
    plannedCourses: editedPlannedCourses,
    planNotes: editedPlanNotes,
    selectedPlanItemIds,
  } = useSelector((state: StateType) => state.hopsNew.hopsEditing);

  const plannedCourses = useMemo(
    () => period.items.filter(isPeriodCourseItemPlannedCourse),
    [period.items]
  );
  const planNotes = useMemo(
    () => period.items.filter(isPeriodCourseItemStudyPlannerNote),
    [period.items]
  );
  const activityCourses = useMemo(
    () => period.items.filter(isPeriodCourseItemActivityCourse),
    [period.items]
  );

  const hasMovablePlannedCourses = useMemo(
    () => hasMovablePeriodCourses(plannedCourses, userStudyActivity.items),
    [plannedCourses, userStudyActivity.items]
  );
  const disabled =
    hopsMode === "READ" || (period.isPastPeriod && !hasMovablePlannedCourses);
  const workload = curriculumConfig.strategy.calculatePeriodWorkload(
    plannedCourses,
    activityCourses,
    t
  );
  const periodTitle = (
    <PlannerPeriodTitle
      title={period.title}
      isPastPeriod={period.isPastPeriod}
      workloadLabel={workload.displayValue}
    />
  );
  const pulseDropzone =
    !period.isPastPeriod &&
    (selectedPlanItemIds.length > 0 || showDropIndicator);

  /**
   * Date used when an item is placed into this period.
   *
   * @returns period start date
   */
  const getPeriodDropDate = useCallback(() => {
    const targetDate = new Date(period.startDate);
    targetDate.setMinutes(-targetDate.getTimezoneOffset());
    return targetDate;
  }, [period.startDate]);

  /**
   * Updates or adds a note in this period.
   *
   * @param item note item
   */
  const updateOrAddNote = useCallback(
    (item: StudyPlannerNoteWithIdentifier | StudyPlannerNoteNew) => {
      const newDate = getPeriodDropDate();
      let action: StudyPlanChangeAction = "add";
      let updatedNote: StudyPlannerNoteWithIdentifier;

      if (isSelectedItemStudyPlannerNote(item)) {
        action = "update";
        updatedNote = {
          ...item,
          startDate: newDate,
        };
      } else {
        updatedNote = {
          id: null,
          title: "Muistiinpanon otsikko",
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
    },
    [dispatch, getPeriodDropDate]
  );

  /**
   * Updates or adds a course in this period.
   *
   * @param item course item
   */
  const updateOrAddCourse = useCallback(
    (item: PlannedCourseWithIdentifier | PlannedCourseNew) => {
      const newDate = getPeriodDropDate();
      let updatedCourse: PlannedCourseWithIdentifier;
      let action: StudyPlanChangeAction = "add";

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
    },
    [curriculumConfig.strategy, dispatch, getPeriodDropDate]
  );

  /**
   * Handles drop onto the period.
   *
   * @param item dropped item
   */
  const handleDrop = useCallback(
    (item: SelectedItem, type: DroppableCardType) => {
      void type;

      if (
        isSelectedItemStudyPlannerNoteNew(item) ||
        isSelectedItemStudyPlannerNote(item)
      ) {
        updateOrAddNote(item);
      } else {
        updateOrAddCourse(item);
      }
    },
    [updateOrAddCourse, updateOrAddNote]
  );

  /**
   * Finds whether the dragged item is already in this period.
   *
   * @param item dragged item
   * @returns true if the item is already in the period
   */
  const isAlreadyInPeriod = useCallback(
    (item: SelectedItem) => {
      if (
        isSelectedItemPlannedCourse(item) ||
        isSelectedItemStudyPlannerNote(item)
      ) {
        return period.items.some(
          (periodItem) =>
            "identifier" in periodItem &&
            periodItem.identifier === item.identifier
        );
      }

      return false;
    },
    [period.items]
  );

  /**
   * Shows a drop indicator when a new item is hovered over the period.
   *
   * @param isOver is over
   * @param item dragged item
   */
  const handleDropHover = useCallback(
    (isOver: boolean, item: SelectedItem | null) => {
      if (isOver && item && !isAlreadyInPeriod(item)) {
        setShowDropIndicator(true);
      } else {
        setShowDropIndicator(false);
      }
    },
    [isAlreadyInPeriod]
  );

  /**
   * Handles course change.
   *
   * @param course course
   * @param action action
   */
  const handleCourseChange = useCallback(
    (course: PlannedCourseWithIdentifier, action: StudyPlanChangeAction) => {
      dispatch(
        updateHopsEditingStudyPlan({
          updatedCourse: course,
          action,
        })
      );
    },
    [dispatch]
  );

  /**
   * Handles note change.
   *
   * @param note note
   * @param action action
   */
  const handleNoteChange = useCallback(
    (note: StudyPlannerNoteWithIdentifier, action: StudyPlanChangeAction) => {
      dispatch(updateHopsEditingPlanNotes({ updatedNote: note, action }));
    },
    [dispatch]
  );

  /**
   * Handles course select.
   *
   * @param course course
   */
  const handleSelectCourse = useCallback(
    (course: PlannedCourseWithIdentifier) => {
      dispatch(
        updateSelectedPlanItem({ planItemIdentifier: course.identifier })
      );
    },
    [dispatch]
  );

  /**
   * Handles note select.
   *
   * @param note note
   */
  const handleSelectNote = useCallback(
    (note: StudyPlannerNoteWithIdentifier) => {
      dispatch(updateSelectedPlanItem({ planItemIdentifier: note.identifier }));
    },
    [dispatch]
  );

  /**
   * Moves selected items into this period.
   */
  const handleMoveHereClick = useCallback(() => {
    if (!selectedPlanItemIds.length || disabled) {
      return;
    }

    const targetDate = getPeriodDropDate();
    const selectedCourseIds: string[] = [];
    const selectedNoteIds: string[] = [];

    selectedPlanItemIds.forEach((identifier) => {
      if (
        identifier.startsWith("ops-module-") ||
        identifier.startsWith("planned-course-")
      ) {
        selectedCourseIds.push(identifier);
      } else if (
        identifier.startsWith("plan-note-") ||
        identifier === "new-note-card"
      ) {
        selectedNoteIds.push(identifier);
      }
    });

    const updatedPlannedCourses = selectedCourseIds
      .map((courseIdentifier) => {
        const existingPlannedCourse = editedPlannedCourses.find(
          (course) => course.identifier === courseIdentifier
        );

        if (existingPlannedCourse) {
          return {
            ...existingPlannedCourse,
            startDate: targetDate,
          };
        }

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
      .filter((course) => course !== null);

    const updatedPlanNotes =
      selectedNoteIds.map<StudyPlannerNoteWithIdentifier>((noteIdentifier) => {
        const existingPlanNote = editedPlanNotes.find(
          (note) => note.identifier === noteIdentifier
        );

        if (existingPlanNote) {
          return {
            ...existingPlanNote,
            startDate: targetDate,
          };
        }

        return {
          id: null,
          title: "Muistiinpanon otsikko",
          identifier: `plan-note-${uuidv4()}`,
          startDate: targetDate,
        };
      });

    const plannedCoursesMap = new Map(
      updatedPlannedCourses.map((course) => [course.identifier, course])
    );
    const planNotesMap = new Map(
      updatedPlanNotes.map((note) => [note.identifier, note])
    );

    const updatedList = editedPlannedCourses.map(
      (course) => plannedCoursesMap.get(course.identifier) || course
    );
    const updatedNotes = editedPlanNotes.map(
      (note) => planNotesMap.get(note.identifier) || note
    );
    const newCourses = updatedPlannedCourses.filter(
      (course) =>
        !editedPlannedCourses.some(
          (existing) => existing.identifier === course.identifier
        )
    );
    const newNotes = updatedPlanNotes.filter(
      (note) =>
        !editedPlanNotes.some(
          (existing) => existing.identifier === note.identifier
        )
    );

    dispatch(
      updateEditingStudyPlanBatch({
        plannedCourses: [...updatedList, ...newCourses],
        planNotes: [...updatedNotes, ...newNotes],
      })
    );
    dispatch(clearSelectedItems());
  }, [
    curriculumConfig.strategy,
    disabled,
    dispatch,
    editedPlanNotes,
    editedPlannedCourses,
    getPeriodDropDate,
    selectedPlanItemIds,
  ]);

  /**
   * Places the mobile period selection into this period.
   *
   * @param selectedPeriodItemIds selected plan item ids
   */
  const handlePeriodEditConfirm = useCallback(
    (selectedPeriodItemIds: string[]) => {
      const targetDate = getPeriodDropDate();
      const plannedCoursesForPeriod = selectedPeriodItemIds
        .map((planItemIdentifier) => {
          if (planItemIdentifier.startsWith("new-note-card")) {
            return null;
          }

          const course = editedPlannedCourses.find(
            (plannedCourse) => plannedCourse.identifier === planItemIdentifier
          );

          if (course) {
            return {
              ...course,
              startDate: targetDate,
            };
          }

          const courseFromTray =
            curriculumConfig.strategy.findCourseByIdentifier(
              planItemIdentifier
            );

          if (!courseFromTray) {
            return null;
          }

          return curriculumConfig.strategy.createPlannedCourse(
            courseFromTray,
            targetDate
          );
        })
        .filter((course) => course !== null);

      const updatedPlanNotes = [...editedPlanNotes];
      let clearSelectedItemsFlag = false;

      if (selectedPeriodItemIds.includes("new-note-card")) {
        clearSelectedItemsFlag = true;
        updatedPlanNotes.push({
          id: null,
          title: "Muistiinpanon otsikko",
          identifier: `plan-note-${uuidv4()}`,
          startDate: targetDate,
        });
      }

      const periodCourseIds = new Set(
        plannedCourses.map((course) => course.identifier)
      );
      const updatedFullCourseList = [
        ...editedPlannedCourses.filter(
          (course) => !periodCourseIds.has(course.identifier)
        ),
        ...plannedCoursesForPeriod,
      ];

      dispatch(
        updateEditingStudyPlanBatch({
          plannedCourses: updatedFullCourseList,
          planNotes: updatedPlanNotes,
        })
      );

      if (clearSelectedItemsFlag) {
        dispatch(clearSelectedItems());
      }
    },
    [
      curriculumConfig.strategy,
      dispatch,
      editedPlanNotes,
      editedPlannedCourses,
      getPeriodDropDate,
      plannedCourses,
    ]
  );

  return (
    <PlannerPeriodShell
      ref={ref}
      title={periodTitle}
      expandedWidth="280px"
      className={`study-planner__period--bucket${
        period.isPastPeriod && !hasMovablePlannedCourses
          ? " study-planner__period--past"
          : ""
      }`}
      bodyClassName="study-planner__period-bucket-content"
    >
      <div className="study-planner__period-bucket-dates">
        {`${localize.date(period.startDate)} - ${localize.date(period.endDate)}`}
        {renderMobile && !period.isPastPeriod && (
          <PlannerMonthEditDialog
            title={period.title}
            disabled={hopsMode === "READ"}
            onConfirm={handlePeriodEditConfirm}
            plannedCourses={editedPlannedCourses}
            currentSelection={plannedCourses}
          >
            <IconButton
              icon="plus"
              buttonModifiers={["study-planner-month-selection"]}
            />
          </PlannerMonthEditDialog>
        )}
      </div>
      <Droppable<
        PeriodCourseItem | PlannedCourseNew | StudyPlannerNoteNew,
        DroppableCardType
      >
        accept={
          !period.isPastPeriod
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
        className="study-planner__period-bucket-body"
      >
        {planNotes.length > 0 && (
          <PlannerNotesList
            disabled={disabled}
            notes={planNotes}
            selectedPlanItemIds={selectedPlanItemIds}
            originalNotes={originalPlanNotes}
            onNoteChange={handleNoteChange}
            onSelectNote={handleSelectNote}
          />
        )}
        {plannedCourses.length > 0 && (
          <PlannerPlannedList
            disabled={disabled}
            courses={plannedCourses}
            selectedPlanItemIds={selectedPlanItemIds}
            originalPlannedCourses={originalPlannedCourses}
            studyActivity={userStudyActivity.items}
            curriculumConfig={curriculumConfig}
            onCourseChange={handleCourseChange}
            onSelectCourse={handleSelectCourse}
          />
        )}
        {activityCourses.length > 0 && (
          <PlannerActivityList
            activities={activityCourses}
            curriculumConfig={curriculumConfig}
          />
        )}
        <motion.div
          variants={dropZoneVariants}
          animate={pulseDropzone ? "dropIsActive" : "initial"}
          className={`study-planner__month-dropzone ${
            pulseDropzone ? "study-planner__month-dropzone--active" : ""
          }`}
          onClick={handleMoveHereClick}
        />
      </Droppable>
    </PlannerPeriodShell>
  );
});

PlannerPeriodBucket.displayName = "PlannerPeriodBucket";

export default PlannerPeriodBucket;
