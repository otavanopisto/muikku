import { TFunction } from "i18next";
import {
  CourseMatrixModuleEnriched,
  CourseMatrixSubjectEnriched,
} from "~/@types/course-matrix";
import { CourseFilter } from "~/@types/shared";
import { StudyActivityItemState, StudyActivityItem } from "~/generated/client";
import { MANDATORITY_MANDATORY_VALUES } from "~/helper-functions/study-matrix";
import {
  PeriodCourseItem,
  PlannedCourseNew,
  PlannedCourseWithIdentifier,
  PlannedPeriod,
  PlannerActivityItem,
  SelectedItem,
  StudentDateInfo,
  StudyPlannerNoteNew,
  StudyPlannerNoteWithIdentifier,
  TimeContextSelection,
} from "~/reducers/hops";
import { CurriculumStrategy } from "~/util/curriculum-config";
import { PeriodMonthSlot } from "./period-view";

/**
 * Checks if the period calculation is allowed to be based on graduation goal
 * @param studyProgramName study program name
 * @returns true if the period calculation is allowed to be based on graduation goal
 */
const isPeriodCalculationAllowedToBeBasedOnGraduationGoal = (
  studyProgramName: string
) => {
  const listOfExceptions = [
    "Nettilukio/yksityisopiskelu (aineopintoina)",
    "Aineopiskelu/yo-tutkinto",
    "Kahden tutkinnon opinnot",
    "Aineopiskelu/lukio (oppivelvolliset)",
    "Nettiperuskoulu/yksityisopiskelu",
  ];

  return listOfExceptions.includes(studyProgramName);
};

/**
 * Gets period type by month number
 * @param monthNumber month number
 * @returns period type
 */
const getPeriodTypeByMonthNumber = (monthNumber: number) => {
  if (monthNumber >= 0 && monthNumber <= 6) return "SPRING";
  if (monthNumber >= 7 && monthNumber <= 11) return "AUTUMN";
  return null;
};

/**
 * Gets period month names by type
 * @param type type of period
 * @param t translation function
 */
const getPeriodMonthNames = (type: "AUTUMN" | "SPRING", t: TFunction) => {
  const AUTUMN_MONTHS = [
    t("labels.month_august", { ns: "common" }),
    t("labels.month_september", { ns: "common" }),
    t("labels.month_october", { ns: "common" }),
    t("labels.month_november", { ns: "common" }),
    t("labels.month_december", { ns: "common" }),
  ];
  const SPRING_MONTHS = [
    t("labels.month_january", { ns: "common" }),
    t("labels.month_february", { ns: "common" }),
    t("labels.month_march", { ns: "common" }),
    t("labels.month_april", { ns: "common" }),
    t("labels.month_may", { ns: "common" }),
    t("labels.month_june", { ns: "common" }),
    t("labels.month_july", { ns: "common" }),
  ];

  return type === "AUTUMN" ? AUTUMN_MONTHS : SPRING_MONTHS;
};

const MONTH_LABEL_KEYS = [
  "labels.month_january",
  "labels.month_february",
  "labels.month_march",
  "labels.month_april",
  "labels.month_may",
  "labels.month_june",
  "labels.month_july",
  "labels.month_august",
  "labels.month_september",
  "labels.month_october",
  "labels.month_november",
  "labels.month_december",
] as const;

/**
 * Gets a translated month title by calendar month index.
 *
 * @param monthIndex month index from 0 to 11
 * @param t translation function
 * @returns month title
 */
const getMonthTitle = (monthIndex: number, t: TFunction): string =>
  t(MONTH_LABEL_KEYS[monthIndex], { ns: "common" });

/**
 * Builds month slots for the current semester period.
 *
 * @param period semester period
 * @param t translation function
 * @returns month slots
 */
const getSemesterPeriodMonths = (
  period: PlannedPeriod,
  t: TFunction
): PeriodMonthSlot[] => {
  const monthIndexes =
    period.type === "AUTUMN" ? [7, 8, 9, 10, 11] : [0, 1, 2, 3, 4, 5, 6];

  return monthIndexes.map((monthIndex) => ({
    monthIndex,
    year: period.year,
    title: getMonthTitle(monthIndex, t),
  }));
};

/**
 * Builds the semester period title.
 *
 * @param period semester period
 * @param t translation function
 * @returns period title
 */
const getSemesterPeriodTitle = (period: PlannedPeriod, t: TFunction): string =>
  period.type === "AUTUMN"
    ? t("labels.autumn", { ns: "common", year: period.year })
    : t("labels.spring", { ns: "common", year: period.year });

/**
 * Builds month slots that overlap a period date range.
 * Partial months are included because a period can start or end mid-month.
 *
 * @param startDate period start date
 * @param endDate period end date
 * @param t translation function
 * @returns month slots
 */
const getPeriodRangeMonths = (
  startDate: Date,
  endDate: Date,
  t: TFunction
): PeriodMonthSlot[] => {
  const months: PeriodMonthSlot[] = [];
  const cursor = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
  const lastMonth = new Date(endDate.getFullYear(), endDate.getMonth(), 1);

  while (cursor.getTime() <= lastMonth.getTime()) {
    months.push({
      monthIndex: cursor.getMonth(),
      year: cursor.getFullYear(),
      title: getMonthTitle(cursor.getMonth(), t),
    });
    cursor.setMonth(cursor.getMonth() + 1);
  }

  return months;
};

/**
 * Checks whether a date is inside an inclusive period range.
 *
 * @param date item date
 * @param startDate period start date
 * @param endDate period end date
 * @returns true if the date belongs to the period
 */
const isDateInPeriodRange = (
  date: Date,
  startDate: Date,
  endDate: Date
): boolean => {
  const rangeStart = new Date(startDate);
  rangeStart.setHours(0, 0, 0, 0);
  const rangeEnd = new Date(endDate);
  rangeEnd.setHours(23, 59, 59, 999);

  return date >= rangeStart && date <= rangeEnd;
};

/**
 * Date used to place a planner item in a period month.
 * Graded and supplementation activity dates override a planned course start date.
 *
 * @param item period item
 * @param studyActivities student study activity
 * @returns item date
 */
const getPeriodItemDate = (
  item: PeriodCourseItem,
  studyActivities: StudyActivityItem[]
): Date => {
  if (isPeriodCourseItemPlannedCourse(item)) {
    const studyActivity = studyActivities.find(
      (activity) =>
        activity.courseNumber === item.courseNumber &&
        activity.subject === item.subjectCode
    );
    const useStudyActivityDate =
      studyActivity &&
      (studyActivity.state === "GRADED" ||
        studyActivity.state === "SUPPLEMENTATIONREQUEST");

    return useStudyActivityDate
      ? new Date(studyActivity.date)
      : new Date(item.startDate);
  }

  if (isPeriodCourseItemActivityCourse(item)) {
    return new Date(item.studyActivity.date);
  }

  if (isPeriodCourseItemStudyPlannerNote(item)) {
    return new Date(item.startDate);
  }

  return new Date(0);
};

/**
 * Checks if the period is in the past
 * @param period period
 * @returns true if the period is in the past
 */
const periodIsInThePast = (period: PlannedPeriod) => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth(); // 0-11

  const { year, type } = period;

  if (year < currentYear) return true;
  if (year > currentYear) return false;

  // For same year, check if we're past the period
  if (type === "AUTUMN") {
    return currentMonth > 11; // Past December
  } else {
    // SPRING
    return currentMonth > 6; // Past July
  }
};

/**
 * Convert planned course to period
 * @param studyProgramName study program name
 * @param studentDateInfo student date info
 * @param curriculumStrategy curriculum strategy
 * @returns period
 */
const createPeriods = (
  studyProgramName: string,
  studentDateInfo: StudentDateInfo,
  curriculumStrategy: CurriculumStrategy
): PlannedPeriod[] => {
  const studyEndDateYear = studentDateInfo.studyTimeEnd?.getFullYear();
  const graduationGoalYear = studentDateInfo.graduationGoal?.getFullYear();

  // Calculate start and end years based on studentDateInfo
  const startYear = studentDateInfo.studyStartDate.getFullYear();

  let endYear: number;

  // If study end date is provided, use it to calculate the end year
  if (studyEndDateYear) {
    // If graduation goal is further than study end date, use graduation goal year instead
    const goalIsFurtherThanStudyEndDate = graduationGoalYear > studyEndDateYear;
    endYear =
      goalIsFurtherThanStudyEndDate &&
      isPeriodCalculationAllowedToBeBasedOnGraduationGoal(studyProgramName)
        ? graduationGoalYear
        : studyEndDateYear;
  } else {
    // If no study end date provided, use default end year of 4 years from start date
    const defaultEndYear = startYear + 4;

    // If graduation goal is further than default end year, use graduation goal year instead
    const goalIsFurtherThanDefaultEndYear = graduationGoalYear > defaultEndYear;

    endYear =
      goalIsFurtherThanDefaultEndYear &&
      isPeriodCalculationAllowedToBeBasedOnGraduationGoal(studyProgramName)
        ? graduationGoalYear
        : defaultEndYear;
  }
  // Generate array of years between start and end (inclusive)
  const years = Array.from(
    { length: endYear - startYear + 1 },
    (_, i) => startYear + i
  );

  const periods: PlannedPeriod[] = [];

  // Create spring and fall periods for each year
  years.forEach((year) => {
    let springPeriod = curriculumStrategy.getEmptyPeriod("SPRING", year);
    let autumnPeriod = curriculumStrategy.getEmptyPeriod("AUTUMN", year);

    // Check if the period is in the past
    springPeriod = {
      ...springPeriod,
      isPastPeriod: periodIsInThePast(springPeriod),
    };
    autumnPeriod = {
      ...autumnPeriod,
      isPastPeriod: periodIsInThePast(autumnPeriod),
    };

    periods.push(springPeriod, autumnPeriod);
  });

  // Sort periods by years
  return periods.sort((a, b) => a.year - b.year);
};

/**
 * Finds planner items outside periods
 * @param studyProgramName study program name
 * @param studentDateInfo student date info
 * @param plannedCourses planned courses
 * @param planNotes plan notes
 * @param studyActivities study activities
 * @param curriculumStrategy curriculum strategy
 */
const findPlannerItemsOutsidePeriods = (
  studyProgramName: string,
  studentDateInfo: StudentDateInfo,
  plannedCourses: PlannedCourseWithIdentifier[],
  planNotes: StudyPlannerNoteWithIdentifier[],
  studyActivities: StudyActivityItem[],
  curriculumStrategy: CurriculumStrategy
) => {
  const periods = createPeriods(
    studyProgramName,
    studentDateInfo,
    curriculumStrategy
  );

  /**
   * Checks if the date matches a period
   * @param date date
   * @returns true if the date matches a period
   */
  const matchesPeriod = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();

    return periods.some(
      (p) =>
        year === p.year &&
        ((p.type === "SPRING" && month >= 0 && month <= 6) ||
          (p.type === "AUTUMN" && month >= 7 && month <= 11))
    );
  };

  /**
   * Gets the course allocation date
   * @param course course
   * @returns course allocation date
   */
  const getCourseAllocationDate = (course: PlannedCourseWithIdentifier) => {
    const studyActivity = studyActivities.find(
      (sa) =>
        sa.courseNumber === course.courseNumber &&
        sa.subject === course.subjectCode
    );

    const useStudyActivityDate =
      studyActivity &&
      (studyActivity.state === "GRADED" ||
        studyActivity.state === "SUPPLEMENTATIONREQUEST");

    return useStudyActivityDate
      ? new Date(studyActivity.date)
      : new Date(course.startDate);
  };

  return {
    courses: plannedCourses.filter(
      (course) => !matchesPeriod(getCourseAllocationDate(course))
    ),
    notes: planNotes.filter((note) => !matchesPeriod(new Date(note.startDate))),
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
const createAndAllocateCoursesToPeriods = (
  studyProgramName: string,
  studentDateInfo: StudentDateInfo,
  studyActivities: StudyActivityItem[],
  plannedCourses: PlannedCourseWithIdentifier[],
  planNotes: StudyPlannerNoteWithIdentifier[],
  curriculumStrategy: CurriculumStrategy
): PlannedPeriod[] => {
  // Convert all planned courses to periods to get date ranges
  const periods = createPeriods(
    studyProgramName,
    studentDateInfo,
    curriculumStrategy
  );

  const plannedCourseKeys = new Set(
    plannedCourses.map((pc) => `${pc.subjectCode}-${pc.courseNumber}`)
  );

  // Allocate courses to periods
  plannedCourses.forEach((course) => {
    // Find possible study activity for the course
    const studyActivity = studyActivities.find(
      (sa) =>
        sa.courseNumber === course.courseNumber &&
        sa.subject === course.subjectCode
    );

    // If study activity is found, use the date of the study activity, otherwise use the start date of the planned course.
    // This is done because plan itself is baseline and study activity is overriding it based on how students actions
    // affect the plan.
    const useStudyActivityData =
      studyActivity &&
      (studyActivity.state === "GRADED" ||
        studyActivity.state === "SUPPLEMENTATIONREQUEST");

    const courseStartYear = useStudyActivityData
      ? new Date(studyActivity.date).getFullYear()
      : new Date(course.startDate).getFullYear();
    const courseStartMonth = useStudyActivityData
      ? new Date(studyActivity.date).getMonth()
      : new Date(course.startDate).getMonth();

    const period = periods.find(
      (p) =>
        courseStartYear === p.year &&
        ((p.type === "SPRING" &&
          courseStartMonth >= 0 &&
          courseStartMonth <= 6) ||
          (p.type === "AUTUMN" &&
            courseStartMonth >= 7 &&
            courseStartMonth <= 11))
    );

    if (period) {
      period.items.push(course);
    }
  });

  // Allocate graded activities that are NOT in planned courses
  // Only show in past periods
  studyActivities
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
        curriculumStrategy
      );

      if (!activityItem) return;

      const activityDate = new Date(activity.date);
      const activityYear = activityDate.getFullYear();
      const activityMonth = activityDate.getMonth();

      const period = periods.find(
        (p) =>
          activityYear === p.year &&
          p.isPastPeriod && // Only in past periods
          ((p.type === "SPRING" && activityMonth >= 0 && activityMonth <= 6) ||
            (p.type === "AUTUMN" && activityMonth >= 7 && activityMonth <= 11))
      );

      if (period) {
        period.items.push(activityItem);
      }
    });

  planNotes.forEach((note) => {
    const noteStartDate = new Date(note.startDate);
    const noteStartDateYear = noteStartDate.getFullYear();
    const noteStartDateMonth = noteStartDate.getMonth();

    const period = periods.find(
      (p) =>
        noteStartDateYear === p.year &&
        ((p.type === "SPRING" &&
          noteStartDateMonth >= 0 &&
          noteStartDateMonth <= 6) ||
          (p.type === "AUTUMN" &&
            noteStartDateMonth >= 7 &&
            noteStartDateMonth <= 11))
    );

    if (period) {
      period.items.push(note);
    }
  });

  // Only trim empty periods from the start
  const trimmedPeriods = [...periods];

  const currentPeriod = curriculumStrategy.getCurrentPeriod();

  // Trim from start if the period is empty
  while (
    trimmedPeriods.length > 0 &&
    !(
      trimmedPeriods[0].year === currentPeriod.year &&
      trimmedPeriods[0].type === currentPeriod.type
    ) &&
    trimmedPeriods[0].items.length === 0
  ) {
    trimmedPeriods.shift();
  }

  return trimmedPeriods;
};

/**
 * Creates an activity-only course item from study activity and matrix
 * @param studyActivity study activity
 * @param curriculumStrategy curriculum strategy
 * @returns activity-only course item
 */
const createActivityOnlyCourseItem = (
  studyActivity: StudyActivityItem,
  curriculumStrategy: CurriculumStrategy
): PlannerActivityItem | null => {
  const matrix = curriculumStrategy.getCurriculumMatrix();
  // Find course in matrix
  const subject = matrix.subjects.find((s) => s.code === studyActivity.subject);

  if (!subject) return null;

  const course = subject.modules.find(
    (c) => c.courseNumber === studyActivity.courseNumber
  );

  if (!course) return null;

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
 * Filtered course
 */
interface FilteredCourse extends CourseMatrixModuleEnriched {
  state?: StudyActivityItemState;
  planned: boolean;
  studyActivity?: StudyActivityItem;
}

/**
 * Filters subjects and courses
 * @param subjects subjects
 * @param searchTerm search term
 * @param selectedFilters selected filters
 * @param studyActivities study activities
 * @param plannedCourses planned courses
 * @returns filtered subjects and courses
 */
const filterSubjectsAndCourses = (
  subjects: CourseMatrixSubjectEnriched[],
  searchTerm: string,
  selectedFilters: CourseFilter[],
  studyActivities: StudyActivityItem[],
  plannedCourses: PlannedCourseWithIdentifier[]
) =>
  subjects
    .map((subject, i) => {
      let filteredCoursesWithStudyActivity = [
        ...subject.modules,
      ].map<FilteredCourse>((course) => {
        const studyActivity = studyActivities.find(
          (sa) =>
            sa.courseNumber === course.courseNumber &&
            sa.subject === subject.code
        );

        const plannedCourse = plannedCourses.find(
          (pc) =>
            pc.courseNumber === course.courseNumber &&
            pc.subjectCode === subject.code
        );

        let state: StudyActivityItemState = undefined;

        if (studyActivity) {
          state = studyActivity.state;
        }

        return {
          ...course,
          studyActivity,
          state,
          planned: !!plannedCourse,
        };
      });

      const skipMandatoryChecking =
        selectedFilters.includes("mandatory") &&
        selectedFilters.includes("optional");

      // Apply filters
      if (!skipMandatoryChecking && selectedFilters.includes("mandatory")) {
        filteredCoursesWithStudyActivity =
          filteredCoursesWithStudyActivity.filter((course) =>
            MANDATORITY_MANDATORY_VALUES.includes(course.mandatority)
          );
      }

      if (!skipMandatoryChecking && selectedFilters.includes("optional")) {
        filteredCoursesWithStudyActivity =
          filteredCoursesWithStudyActivity.filter(
            (course) =>
              !MANDATORITY_MANDATORY_VALUES.includes(course.mandatority)
          );
      }

      // Filter available OPS courses
      if (selectedFilters.includes("available")) {
        filteredCoursesWithStudyActivity =
          filteredCoursesWithStudyActivity.filter((course) => course.available);
      }

      filteredCoursesWithStudyActivity =
        filteredCoursesWithStudyActivity.filter(
          (course) =>
            course.state === undefined ||
            (selectedFilters.includes("planned") && course.planned) ||
            (selectedFilters.includes("GRADED") && course.state === "GRADED") ||
            (selectedFilters.includes("ONGOING") &&
              // Following states are considered as in progress
              (course.state === "ONGOING" ||
                course.state === "INTERIM_EVALUATION_REQUEST" ||
                course.state === "INTERIM_EVALUATION" ||
                course.state === "PENDING")) ||
            (selectedFilters.includes("SUPPLEMENTATIONREQUEST") &&
              course.state === "SUPPLEMENTATIONREQUEST") ||
            (selectedFilters.includes("TRANSFERRED") &&
              course.state === "TRANSFERRED") ||
            (selectedFilters.includes("SUGGESTED_NEXT") &&
              course.state === "SUGGESTED_NEXT")
        );

      // Apply search term
      if (searchTerm !== "") {
        filteredCoursesWithStudyActivity =
          filteredCoursesWithStudyActivity.filter((course) =>
            course.name.toLowerCase().includes(searchTerm.toLowerCase())
          );
      }

      return {
        ...subject,
        availableCourses: filteredCoursesWithStudyActivity,
      };
    })
    .filter((subject) => subject.availableCourses.length > 0); // Remove subjects with no matching courses

/**
 * Gets the current active period
 * @param periods periods
 * @returns current active period
 */
export const getCurrentActivePeriod = (periods: PlannedPeriod[]) => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  return periods.find(
    (period) =>
      period.year === currentYear &&
      period.type === "AUTUMN" &&
      currentMonth >= 7 &&
      currentMonth <= 11
  );
};

/**
 * Gets the current active period date range
 * @param periods periods
 * @returns current active period date range
 */
export const getCurrentActivePeriodDateRange = (periods: PlannedPeriod[]) => {
  const currentActivePeriod = getCurrentActivePeriod(periods);

  if (!currentActivePeriod) {
    return new Date();
  }

  const { year, type } = currentActivePeriod;

  return type === "AUTUMN" ? new Date(year, 7, 1) : new Date(year, 0, 0);
};

/**
 * Type guard for planned course item
 * @param item item
 * @returns true if the item is a planned course item
 */
const isPeriodCourseItemPlannedCourse = (
  item: PeriodCourseItem
): item is PlannedCourseWithIdentifier =>
  "identifier" in item && item.identifier.startsWith("planned-");

/**
 * Type guard for study planner note item
 * @param item item
 * @returns true if the item is a study planner note item
 */
const isPeriodCourseItemStudyPlannerNote = (
  item: PeriodCourseItem
): item is StudyPlannerNoteWithIdentifier =>
  "identifier" in item && item.identifier.startsWith("plan-note-");

/**
 * Type guard for activity course item
 * @param item item
 * @returns true if the item is an activity course item
 */
const isPeriodCourseItemActivityCourse = (
  item: PeriodCourseItem
): item is PlannerActivityItem =>
  "identifier" in item && item.identifier.startsWith("activity-");

/**
 * Type guard for check selected item is planned course
 * @param item item
 */
const isSelectedItemPlannedCourse = (
  item: SelectedItem
): item is PlannedCourseWithIdentifier =>
  "identifier" in item && item.identifier.startsWith("planned-");

/**
 * Type guard for check selected item is study planner note
 * @param item item
 * @returns true if the item is a study planner note item
 */
const isSelectedItemStudyPlannerNote = (
  item: SelectedItem
): item is StudyPlannerNoteWithIdentifier =>
  "identifier" in item && item.identifier.startsWith("plan-note-");

/**
 * Type guard for check selected item is study planner note new
 * @param item item
 * @returns true if the item is a study planner note new item
 */
const isSelectedItemStudyPlannerNoteNew = (
  item: SelectedItem
): item is StudyPlannerNoteNew => "type" in item && item.type === "note-new";

/**
 * Type guard for check selected item is planned course new
 * @param item item
 * @returns true if the item is a planned course new item
 */
const isSelectedItemPlannedCourseNew = (
  item: SelectedItem
): item is PlannedCourseNew =>
  "type" in item && item.type === "planned-course-new";

/**
 * Type guard for no selection
 * @param selection Selection
 */
const isNoTimeContextSelection = (
  selection: TimeContextSelection
): selection is { type: null } => selection.type === null;

/**
 * Checks if the item is a planned course or study planner note
 * @param item item
 * @returns true if the course is a planned course
 */
const isDragDropItemPlannedCourse = (
  item:
    | PlannedCourseWithIdentifier
    | StudyPlannerNoteWithIdentifier
    | PlannedCourseNew
    | StudyPlannerNoteNew
): item is PlannedCourseWithIdentifier =>
  "identifier" in item && item.identifier.startsWith("planned-");

/**
 * Type guard for check drag drop item is study planner note
 * @param item item
 * @returns true if the item is a study planner note item
 */
const isDragDropItemStudyPlannerNote = (
  item:
    | PlannedCourseWithIdentifier
    | StudyPlannerNoteWithIdentifier
    | PlannedCourseNew
    | StudyPlannerNoteNew
): item is StudyPlannerNoteWithIdentifier =>
  "identifier" in item && item.identifier.startsWith("plan-note-");

export {
  createAndAllocateCoursesToPeriods,
  filterSubjectsAndCourses,
  isPeriodCourseItemPlannedCourse,
  isPeriodCourseItemStudyPlannerNote,
  isPeriodCourseItemActivityCourse,
  isDragDropItemPlannedCourse,
  isDragDropItemStudyPlannerNote,
  isSelectedItemPlannedCourse,
  isSelectedItemStudyPlannerNote,
  isSelectedItemStudyPlannerNoteNew,
  isSelectedItemPlannedCourseNew,
  isNoTimeContextSelection,
  getPeriodMonthNames,
  getMonthTitle,
  getSemesterPeriodMonths,
  getSemesterPeriodTitle,
  getPeriodRangeMonths,
  isDateInPeriodRange,
  getPeriodItemDate,
  getPeriodTypeByMonthNumber,
  isPeriodCalculationAllowedToBeBasedOnGraduationGoal,
  findPlannerItemsOutsidePeriods,
};
