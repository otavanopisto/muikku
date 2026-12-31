import { TFunction } from "i18next";
import { StudyActivityItem } from "~/generated/client";
import {
  PeriodCourseItem,
  PlannedCourseWithIdentifier,
  PlannedPeriod,
  PlannerActivityItem,
  StudentDateInfo,
  StudyPlannerNoteWithIdentifier,
} from "~/reducers/hops";
import { CurriculumStrategy } from "~/util/curriculum-config";
import {
  getPeriodItemDate,
  isPeriodCourseItemActivityCourse,
} from "./period-item-date";
import { getPeriodRangeMonths } from "./period-months";
import {
  PeriodRange,
  PeriodViewId,
  PeriodYearGroup,
  PlannerTimelinePeriod,
  PlannerTimelineYearGroup,
} from "./period-view";
import {
  buildPeriodYearGroups,
  findPeriodRangeByDate,
  isDateInPeriodRange,
  isPeriodEndDatePast,
} from "./period-ranges";
import { resolveStudyWindow } from "./study-window";

/**
 * Allocated period range with dated planner items.
 */
export interface AllocatedPeriodRange extends PeriodRange {
  items: PeriodCourseItem[];
  isPastPeriod: boolean;
}

/**
 * Allocated academic year group.
 */
export interface AllocatedPeriodYearGroup {
  id: string;
  title: string;
  periods: AllocatedPeriodRange[];
}

/**
 * Input used to allocate a study plan into period views.
 */
export interface AllocatePlanInput {
  viewId: PeriodViewId;
  studyProgramName: string;
  studentDateInfo: StudentDateInfo;
  studyActivities: StudyActivityItem[];
  plannedCourses: PlannedCourseWithIdentifier[];
  planNotes: StudyPlannerNoteWithIdentifier[];
  curriculumStrategy: CurriculumStrategy;
}

/**
 * Creates an activity-only course item from study activity and matrix.
 *
 * @param studyActivity study activity
 * @param curriculumStrategy curriculum strategy
 * @returns activity-only course item
 */
const createActivityOnlyCourseItem = (
  studyActivity: StudyActivityItem,
  curriculumStrategy: CurriculumStrategy
): PlannerActivityItem | null => {
  const matrix = curriculumStrategy.getCurriculumMatrix();
  const subject = matrix.subjects.find((s) => s.code === studyActivity.subject);

  if (!subject) {
    return null;
  }

  const course = subject.modules.find(
    (c) => c.courseNumber === studyActivity.courseNumber
  );

  if (!course) {
    return null;
  }

  return {
    identifier: "activity-course-" + studyActivity.courseId,
    course: {
      ...course,
      subjectCode: subject.code,
    },
    studyActivity,
  };
};

/**
 * Creates empty allocated periods from generated ranges.
 *
 * @param yearGroups generated year groups
 * @returns allocated year groups
 */
const createAllocatedYearGroups = (
  yearGroups: PeriodYearGroup[]
): AllocatedPeriodYearGroup[] =>
  yearGroups.map((yearGroup) => ({
    id: yearGroup.id,
    title: yearGroup.title,
    periods: yearGroup.periods.map((period) => ({
      ...period,
      items: [],
      isPastPeriod: isPeriodEndDatePast(period.endDate),
    })),
  }));

/**
 * Finds an allocated period that contains the given date.
 *
 * @param yearGroups allocated year groups
 * @param date item date
 * @returns matching period
 */
const findAllocatedPeriodByDate = (
  yearGroups: AllocatedPeriodYearGroup[],
  date: Date
): AllocatedPeriodRange | undefined => {
  for (let groupIndex = 0; groupIndex < yearGroups.length; groupIndex += 1) {
    const match = yearGroups[groupIndex].periods.find((period) =>
      isDateInPeriodRange(date, period.startDate, period.endDate)
    );

    if (match) {
      return match;
    }
  }

  return undefined;
};

/**
 * Removes leading empty periods until the current period.
 *
 * @param yearGroups allocated year groups
 * @returns trimmed year groups
 */
const trimLeadingEmptyPeriods = (
  yearGroups: AllocatedPeriodYearGroup[]
): AllocatedPeriodYearGroup[] => {
  const currentPeriod = findPeriodRangeByDate(yearGroups, new Date());
  const trimmedGroups: AllocatedPeriodYearGroup[] = [];
  let reachedCurrentOrUsedPeriod = false;

  yearGroups.forEach((yearGroup) => {
    const periods = yearGroup.periods.filter((period) => {
      if (reachedCurrentOrUsedPeriod) {
        return true;
      }

      if (
        period.items.length > 0 ||
        (currentPeriod && period.id === currentPeriod.id)
      ) {
        reachedCurrentOrUsedPeriod = true;
        return true;
      }

      return false;
    });

    if (periods.length > 0) {
      trimmedGroups.push({
        ...yearGroup,
        periods,
      });
    }
  });

  return trimmedGroups;
};

/**
 * Allocates dated plan items into generated period ranges.
 *
 * @param input allocation input
 * @returns allocated year groups
 */
export const allocatePlanToPeriodYearGroups = (
  input: AllocatePlanInput
): AllocatedPeriodYearGroup[] => {
  const studyWindow = resolveStudyWindow(
    input.studyProgramName,
    input.studentDateInfo
  );
  const yearGroups = createAllocatedYearGroups(
    buildPeriodYearGroups(input.viewId, studyWindow)
  );
  const plannedCourseKeys = new Set(
    input.plannedCourses.map(
      (course) => `${course.subjectCode}-${course.courseNumber}`
    )
  );

  input.plannedCourses.forEach((course) => {
    const period = findAllocatedPeriodByDate(
      yearGroups,
      getPeriodItemDate(course, input.studyActivities)
    );

    if (period) {
      period.items.push(course);
    }
  });

  input.studyActivities
    .filter(
      (activity) =>
        !plannedCourseKeys.has(
          `${activity.subject}-${activity.courseNumber}`
        ) &&
        (activity.state === "GRADED" ||
          activity.state === "SUPPLEMENTATIONREQUEST")
    )
    .forEach((activity) => {
      const activityItem = createActivityOnlyCourseItem(
        activity,
        input.curriculumStrategy
      );

      if (!activityItem) {
        return;
      }

      const period = findAllocatedPeriodByDate(
        yearGroups,
        new Date(activity.date)
      );

      if (period?.isPastPeriod) {
        period.items.push(activityItem);
      }
    });

  input.planNotes.forEach((note) => {
    const period = findAllocatedPeriodByDate(
      yearGroups,
      getPeriodItemDate(note, input.studyActivities)
    );

    if (period) {
      period.items.push(note);
    }
  });

  return trimLeadingEmptyPeriods(yearGroups);
};

/**
 * Builds a translated period title from a generated range.
 *
 * @param period period range
 * @param t translation function
 * @returns period title
 */
const getPeriodRangeTitle = (period: PeriodRange, t: TFunction): string => {
  if (period.labelKey === "labels.studyPlannerJakso") {
    return t("labels.studyPlannerJakso", {
      ns: "hops_new",
      number: period.labelParams?.number,
    });
  }

  if (period.labelKey === "labels.autumn") {
    return t("labels.autumn", {
      ns: "common",
      year: period.labelParams?.year,
    });
  }

  return t("labels.spring", {
    ns: "common",
    year: period.labelParams?.year,
  });
};

/**
 * Converts allocated year groups into timeline-ready period columns.
 *
 * @param yearGroups allocated year groups
 * @param t translation function
 * @returns timeline year groups
 */
export const toTimelineYearGroups = (
  yearGroups: AllocatedPeriodYearGroup[],
  t: TFunction
): PlannerTimelineYearGroup[] =>
  yearGroups.map((yearGroup) => ({
    id: yearGroup.id,
    title: yearGroup.title,
    periods: yearGroup.periods.map(
      (period): PlannerTimelinePeriod => ({
        id: period.id,
        title: getPeriodRangeTitle(period, t),
        startDate: period.startDate,
        endDate: period.endDate,
        months: getPeriodRangeMonths(period.startDate, period.endDate, t),
        items: period.items.filter(
          (item) =>
            !isPeriodCourseItemActivityCourse(item) || period.isPastPeriod
        ),
        isPastPeriod: period.isPastPeriod,
      })
    ),
  }));

/**
 * Builds allocated timeline year groups for the active planner view.
 *
 * @param input allocation input
 * @param t translation function
 * @returns timeline year groups
 */
export const buildAllocatedTimelineYearGroups = (
  input: AllocatePlanInput,
  t: TFunction
): PlannerTimelineYearGroup[] =>
  toTimelineYearGroups(allocatePlanToPeriodYearGroups(input), t);

/**
 * Maps allocated semester ranges back to the current PlannedPeriod shape.
 *
 * @param yearGroups allocated semester year groups
 * @returns planned periods
 */
export const toPlannedPeriods = (
  yearGroups: AllocatedPeriodYearGroup[]
): PlannedPeriod[] => {
  const periods: PlannedPeriod[] = [];

  yearGroups.forEach((yearGroup) => {
    yearGroup.periods.forEach((period) => {
      periods.push({
        year: period.startDate.getFullYear(),
        type: period.startDate.getMonth() >= 7 ? "AUTUMN" : "SPRING",
        items: period.items,
        isPastPeriod: period.isPastPeriod,
      });
    });
  });

  return periods.sort((a, b) => {
    if (a.year !== b.year) {
      return a.year - b.year;
    }

    if (a.type === b.type) {
      return 0;
    }

    return a.type === "SPRING" ? -1 : 1;
  });
};

/**
 * Checks whether a date belongs to any generated period.
 *
 * @param yearGroups period year groups
 * @param date item date
 * @returns true if a period contains the date
 */
const dateMatchesPeriod = (
  yearGroups: PeriodYearGroup[],
  date: Date
): boolean =>
  yearGroups.some((yearGroup) =>
    yearGroup.periods.some((period) =>
      isDateInPeriodRange(date, period.startDate, period.endDate)
    )
  );

/**
 * Finds planner items outside periods
 * @param studyProgramName study program name
 * @param studentDateInfo student date info
 * @param plannedCourses planned courses
 * @param planNotes plan notes
 * @param studyActivities study activities
 * @param curriculumStrategy curriculum strategy
 */
export const findPlannerItemsOutsidePeriods = (
  studyProgramName: string,
  studentDateInfo: StudentDateInfo,
  plannedCourses: PlannedCourseWithIdentifier[],
  planNotes: StudyPlannerNoteWithIdentifier[],
  studyActivities: StudyActivityItem[],
  curriculumStrategy: CurriculumStrategy
) => {
  void curriculumStrategy;

  const yearGroups = buildPeriodYearGroups(
    "semester",
    resolveStudyWindow(studyProgramName, studentDateInfo)
  );

  return {
    courses: plannedCourses.filter(
      (course) =>
        !dateMatchesPeriod(
          yearGroups,
          getPeriodItemDate(course, studyActivities)
        )
    ),
    notes: planNotes.filter(
      (note) =>
        !dateMatchesPeriod(yearGroups, getPeriodItemDate(note, studyActivities))
    ),
  };
};

/**
 * Creates and allocates planned courses to academic periods
 * @param studyProgramName study program name
 * @param studentDateInfo student date info
 * @param studyActivities study activities
 * @param plannedCourses List of planned courses to allocate
 * @param planNotes List of plan notes to allocate
 * @param curriculumStrategy curriculum strategy
 * @returns List of periods with allocated courses and calculated credits
 */
export const createAndAllocateCoursesToPeriods = (
  studyProgramName: string,
  studentDateInfo: StudentDateInfo,
  studyActivities: StudyActivityItem[],
  plannedCourses: PlannedCourseWithIdentifier[],
  planNotes: StudyPlannerNoteWithIdentifier[],
  curriculumStrategy: CurriculumStrategy
): PlannedPeriod[] =>
  toPlannedPeriods(
    allocatePlanToPeriodYearGroups({
      viewId: "semester",
      studyProgramName,
      studentDateInfo,
      studyActivities,
      plannedCourses,
      planNotes,
      curriculumStrategy,
    })
  );
