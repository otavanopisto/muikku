import { StudentDateInfo } from "~/reducers/hops";
import { StudyWindow } from "./period-view";

/**
 * Checks if the period calculation is allowed to be based on graduation goal
 * @param studyProgramName study program name
 * @returns true if the period calculation is allowed to be based on graduation goal
 */
export const isPeriodCalculationAllowedToBeBasedOnGraduationGoal = (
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
 * Resolves the inclusive study window used to generate planner periods.
 * The window stays year-based so the current semester plan keeps the same
 * Spring/Autumn coverage, including the graduation-goal exception.
 *
 * @param studyProgramName study program name
 * @param studentDateInfo student date info
 * @returns study window
 */
export const resolveStudyWindow = (
  studyProgramName: string,
  studentDateInfo: StudentDateInfo
): StudyWindow => {
  const startYear = studentDateInfo.studyStartDate.getFullYear();
  const studyEndDateYear = studentDateInfo.studyTimeEnd?.getFullYear();
  const graduationGoalYear = studentDateInfo.graduationGoal?.getFullYear();
  const allowGraduationGoal =
    isPeriodCalculationAllowedToBeBasedOnGraduationGoal(studyProgramName);

  let endYear: number;

  if (studyEndDateYear) {
    const goalIsFurtherThanStudyEndDate = graduationGoalYear > studyEndDateYear;
    endYear =
      goalIsFurtherThanStudyEndDate && allowGraduationGoal
        ? graduationGoalYear
        : studyEndDateYear;
  } else {
    const defaultEndYear = startYear + 4;
    const goalIsFurtherThanDefaultEndYear = graduationGoalYear > defaultEndYear;
    endYear =
      goalIsFurtherThanDefaultEndYear && allowGraduationGoal
        ? graduationGoalYear
        : defaultEndYear;
  }

  return {
    start: new Date(startYear, 0, 1),
    end: new Date(endYear, 11, 31),
  };
};
