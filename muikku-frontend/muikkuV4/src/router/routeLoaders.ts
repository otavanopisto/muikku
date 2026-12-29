/* eslint-disable @typescript-eslint/only-throw-error */
import { redirect, type LoaderFunction } from "react-router";
import {
  currentStudentIdAtom,
  guiderStudentsQueryAtom,
} from "src/atoms/guider";
import { getAtomValue, setAtomValue } from "src/jotaiStore";
import { firstContentProductionKind } from "../layouts/ContentProductionLayout/kinds";
import { workspacePermissionsAtom } from "../atoms/permissions";

export const routeLoaders: Record<string, LoaderFunction> = {
  environmentLoader: () => null,
  homeLoader: () => null,
  dashboardLoader: () => null,
  calendarLoader: () => null,
  communicatorLoader: () => null,
  communicatorTagsLoader: () => null,
  communicatorThreadLoader: () => null,
  guiderLoader: ({ request }) => {
    const url = new URL(request.url);
    const query = url.searchParams.get("q") ?? "";

    // Initialize the query atom with URL parameter
    setAtomValue(guiderStudentsQueryAtom, query);

    return null;
  },
  guiderStudentLoader: ({ params }) => {
    const { studentId } = params;

    if (!studentId) {
      throw new Error("Student ID is required");
    }

    setAtomValue(currentStudentIdAtom, studentId);

    return null;
  },
  contentProductionIndexLoader: ({ params }) => {
    const kind = firstContentProductionKind(
      getAtomValue(workspacePermissionsAtom)
    );
    if (!kind || !params.workspaceUrlName) {
      throw new Response("Not found", { status: 404 });
    }
    return redirect(
      `/workspace/${params.workspaceUrlName}/contentProduction/${kind}`
    );
  },
  workspaceLoader: () => null,
  workspaceHomeLoader: () => null,
  workspaceSettingsLoader: () => null,
};
