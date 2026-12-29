import { Reducer } from "redux";
import { ActionType } from "~/actions";
import {
  WorkspaceJournalEntry,
  WorkspaceJournalComment,
  EvaluationJournalFeedback,
} from "~/generated/client";
import { ReducerStatusType } from "~/reducers/types";

/**
 * WorkspaceJournalWithComments
 */
export interface WorkspaceJournalWithComments extends WorkspaceJournalEntry {
  comments?: WorkspaceJournalComment[];
}

/**
 * WorkspaceJournalFilters
 */
export interface WorkspaceJournalFilters {
  showMandatory: boolean;
  showOthers: boolean;
}

/**
 * WorkspaceJournalFeedback
 */
export interface WorkspaceJournalFeedback extends EvaluationJournalFeedback {}

/**
 * JournalsState
 */
export interface JournalsState {
  journalFeedback?: WorkspaceJournalFeedback;
  journals: WorkspaceJournalWithComments[];
  currentJournal?: WorkspaceJournalWithComments;
  hasMore: boolean;
  userEntityId?: number;
  commentsLoaded: number[];
  commentsSaving: number[];
  unreadCommentCount: number;
  unreadCommentCountByStudent: Record<string, number>;
  filters: WorkspaceJournalFilters;
  state: ReducerStatusType;
}

const initialJournalsState: JournalsState = {
  journals: [],
  hasMore: false,
  commentsLoaded: [],
  commentsSaving: [],
  unreadCommentCount: 0,
  unreadCommentCountByStudent: {},
  filters: {
    showMandatory: false,
    showOthers: false,
  },
  state: "LOADING",
};

/**
 * Reducer function for journals
 *
 * @param state state
 * @param action action
 */
export const journals: Reducer<JournalsState> = (
  state = initialJournalsState,
  action: ActionType
) => {
  switch (action.type) {
    case "JOURNALS_LOAD": {
      return {
        ...state,
        ...action.payload.updated,
      };
    }

    case "JOURNALS_COMMENTS_LOAD": {
      return {
        ...state,
        ...action.payload.updated,
      };
    }

    case "JOURNALS_SET_CURRENT": {
      return {
        ...state,
        ...action.payload.updated,
      };
    }

    case "JOURNALS_CREATE": {
      return {
        ...state,
        ...action.payload.updated,
      };
    }

    case "JOURNALS_UPDATE": {
      return {
        ...state,
        ...action.payload.updated,
      };
    }

    case "JOURNALS_DELETE": {
      return {
        ...state,
        ...action.payload.updated,
      };
    }

    case "JOURNALS_FILTTERS_CHANGE": {
      return {
        ...state,
        ...action.payload.updated,
      };
    }

    case "JOURNALS_COMMENTS_CREATE": {
      return {
        ...state,
        ...action.payload.updated,
      };
    }

    case "JOURNALS_COMMENTS_UPDATE": {
      return {
        ...state,
        ...action.payload.updated,
      };
    }

    case "JOURNALS_COMMENTS_DELETE": {
      return {
        ...state,
        ...action.payload.updated,
      };
    }

    case "JOURNALS_FEEDBACK_LOAD": {
      return {
        ...state,
        ...action.payload.updated,
      };
    }

    case "JOURNALS_UPDATE_UNREAD_COMMENT_COUNT": {
      return {
        ...state,
        ...action.payload.updated,
      };
    }

    default:
      return state;
  }
};
