/* eslint-disable @typescript-eslint/no-explicit-any */
import { loadCurrentWorkspaceJournalsHelper } from "./helpers";
import { AnyActionType, SpecificActionType } from "~/actions";
import { StateType } from "~/reducers";
import { displayNotification } from "../base/notifications";
import {
  JournalsState,
  WorkspaceJournalFilters,
  WorkspaceJournalWithComments,
} from "~/reducers/workspaces/journals";
import { Dispatch, Action } from "redux";
import {
  CreateWorkspaceJournalCommentRequest,
  UpdateWorkspaceJournalCommentRequest,
  WorkspaceJournalComment,
  WorkspaceJournalEntry,
} from "~/generated/client";
import MApi, { isMApiError } from "~/api/api";
import i18n from "~/locales/i18n";

/**
 * JournalActionUpdate
 */
interface JournalActionUpdate {
  original: JournalsState;
  updated: Partial<JournalsState>;
}

// THIS MIGHT SEEMS THAT IT IS OVERKILL YEAH, but for development purposes
// it is easier if you can see what specific action does by reading its name

export type JOURNALS_LOAD = SpecificActionType<
  "JOURNALS_LOAD",
  JournalActionUpdate
>;

// Journals
export type JOURNALS_CREATE = SpecificActionType<
  "JOURNALS_CREATE",
  JournalActionUpdate
>;

export type JOURNALS_UPDATE = SpecificActionType<
  "JOURNALS_UPDATE",
  JournalActionUpdate
>;

export type JOURNALS_DELETE = SpecificActionType<
  "JOURNALS_DELETE",
  JournalActionUpdate
>;

export type JOURNALS_SET_CURRENT = SpecificActionType<
  "JOURNALS_SET_CURRENT",
  JournalActionUpdate
>;

export type JOURNALS_FILTTERS_CHANGE = SpecificActionType<
  "JOURNALS_FILTTERS_CHANGE",
  JournalActionUpdate
>;

// Journal comments
export type JOURNALS_COMMENTS_LOAD = SpecificActionType<
  "JOURNALS_COMMENTS_LOAD",
  JournalActionUpdate
>;

export type JOURNALS_COMMENTS_CREATE = SpecificActionType<
  "JOURNALS_COMMENTS_CREATE",
  JournalActionUpdate
>;

export type JOURNALS_COMMENTS_UPDATE = SpecificActionType<
  "JOURNALS_COMMENTS_UPDATE",
  JournalActionUpdate
>;

export type JOURNALS_COMMENTS_DELETE = SpecificActionType<
  "JOURNALS_COMMENTS_DELETE",
  JournalActionUpdate
>;

// Journals feedback
export type JOURNALS_FEEDBACK_LOAD = SpecificActionType<
  "JOURNALS_FEEDBACK_LOAD",
  JournalActionUpdate
>;

export type JOURNALS_UPDATE_UNREAD_COMMENT_COUNT = SpecificActionType<
  "JOURNALS_UPDATE_UNREAD_COMMENT_COUNT",
  JournalActionUpdate
>;

// Workspace journal loading triggers

/**
 * LoadCurrentWorkspaceJournalsFromServerTriggerType
 */
export interface LoadCurrentWorkspaceJournalsFromServerTriggerType {
  (userEntityId?: number): AnyActionType;
}

/**
 * LoadMoreCurrentWorkspaceJournalsFromServerTriggerType
 */
export interface LoadMoreCurrentWorkspaceJournalsFromServerTriggerType {
  (): AnyActionType;
}

// Workspace journal trigger types

/**
 * CreateWorkspaceJournalForCurrentWorkspaceTriggerType
 */
export interface CreateWorkspaceJournalForCurrentWorkspaceTriggerType {
  (data: {
    title: string;
    content: string;
    success?: () => void;
    fail?: () => void;
  }): AnyActionType;
}

/**
 * UpdateWorkspaceJournalInCurrentWorkspaceTriggerType
 */
export interface UpdateWorkspaceJournalInCurrentWorkspaceTriggerType {
  (data: {
    journal: WorkspaceJournalEntry;
    title: string;
    content: string;
    success?: () => void;
    fail?: () => void;
  }): AnyActionType;
}

/**
 * DeleteWorkspaceJournalInCurrentWorkspaceTriggerType
 */
export interface DeleteWorkspaceJournalInCurrentWorkspaceTriggerType {
  (data: {
    journal: WorkspaceJournalEntry;
    success?: () => void;
    fail?: () => void;
  }): AnyActionType;
}

/**
 * ChangeWorkspaceJournalFiltersTriggerType
 */
export interface ChangeWorkspaceJournalFiltersTriggerType {
  (data: {
    journalFilters: Partial<WorkspaceJournalFilters>;
    success?: () => void;
    fail?: () => void;
  }): AnyActionType;
}

/**
 * CreateWorkspaceJournalCommentInTriggerType
 */
export interface CreateWorkspaceJournalCommentTriggerType {
  (data: {
    newCommentPayload: CreateWorkspaceJournalCommentRequest;
    journalEntryId: number;
    workspaceEntityId: number;
    success?: () => void;
    fail?: () => void;
  }): AnyActionType;
}

/**
 * UpdateWorkspaceJournalCommentInTriggerType
 */
export interface UpdateWorkspaceJournalCommentTriggerType {
  (data: {
    updatedCommentPayload: UpdateWorkspaceJournalCommentRequest;
    journalEntryId: number;
    workspaceEntityId: number;
    success?: () => void;
    fail?: () => void;
  }): AnyActionType;
}

/**
 * DeleteWorkspaceJournalCommentInTriggerType
 */
export interface DeleteWorkspaceJournalCommentTriggerType {
  (data: {
    commentId: number;
    journalEntryId: number;
    workspaceEntityId: number;
    success?: () => void;
    fail?: () => void;
  }): AnyActionType;
}

/**
 * SetCurrentJournal
 */
export interface SetCurrentJournalTriggerType {
  (data: { currentJournal: WorkspaceJournalEntry }): AnyActionType;
}

// Journal feedback trigger types

/**
 * LoadWorkspaceJournalFeedbackTriggerType
 */
export interface LoadWorkspaceJournalFeedbackTriggerType {
  (data: {
    userEntityId: number;
    workspaceEntityId: number;
    success?: () => void;
    fail?: () => void;
  }): AnyActionType;
}

/**
 * LoadUnreadJournalCommentsCountTriggerType
 */
export interface LoadUnreadJournalCommentsCountTriggerType {
  (): AnyActionType;
}

/**
 * loadCurrentWorkspaceJournalsFromServer
 * @param userEntityId userEntityId
 */
const loadCurrentWorkspaceJournalsFromServer: LoadCurrentWorkspaceJournalsFromServerTriggerType =
  function loadCurrentWorkspaceJournalsFromServer(userEntityId) {
    return loadCurrentWorkspaceJournalsHelper.bind(this, userEntityId, true);
  };

/**
 * loadMoreCurrentWorkspaceJournalsFromServer
 */
const loadMoreCurrentWorkspaceJournalsFromServer: LoadMoreCurrentWorkspaceJournalsFromServerTriggerType =
  function loadMoreCurrentWorkspaceJournalsFromServer() {
    return async (
      dispatch: (arg: AnyActionType) => Dispatch<Action<AnyActionType>>,
      getState: () => StateType
    ) => {
      const currentJournalsState = getState().journals;

      dispatch(
        loadCurrentWorkspaceJournalsHelper.bind(
          this,
          currentJournalsState.userEntityId,
          false,
          dispatch,
          getState
        )
      );
    };
  };

/**
 * createWorkspaceJournalForCurrentWorkspace
 * @param data data
 */
const createWorkspaceJournalForCurrentWorkspace: CreateWorkspaceJournalForCurrentWorkspaceTriggerType =
  function createWorkspaceJournalForCurrentWorkspace(data) {
    return async (
      dispatch: (arg: AnyActionType) => Dispatch<Action<AnyActionType>>,
      getState: () => StateType
    ) => {
      const workspaceApi = MApi.getWorkspaceApi();

      try {
        const state = getState();

        const newJournal = await workspaceApi.createWorkspaceJournal({
          workspaceId: state.workspaces.currentWorkspace.id,
          createWorkspaceJournalRequest: {
            title: data.title,
            content: data.content,
          },
        });

        const currentJournalsState = state.journals;

        dispatch({
          type: "JOURNALS_CREATE",
          payload: {
            original: currentJournalsState,
            updated: {
              journals: [newJournal].concat(currentJournalsState.journals),
              hasMore: currentJournalsState.hasMore,
              userEntityId: currentJournalsState.userEntityId,
              state: currentJournalsState.state,
            },
          },
        });

        data.success && data.success();
      } catch (err) {
        if (!isMApiError(err)) {
          throw err;
        }

        dispatch(
          displayNotification(
            i18n.t("notifications.createError", {
              ns: "journal",
              context: "entry",
            }),
            "error"
          )
        );
        data.fail && data.fail();
      }
    };
  };

/**
 * updateWorkspaceJournalInCurrentWorkspace
 * @param data data
 */
const updateWorkspaceJournalInCurrentWorkspace: UpdateWorkspaceJournalInCurrentWorkspaceTriggerType =
  function updateWorkspaceJournalInCurrentWorkspace(data) {
    return async (
      dispatch: (arg: AnyActionType) => Dispatch<Action<AnyActionType>>,
      getState: () => StateType
    ) => {
      const workspaceApi = MApi.getWorkspaceApi();

      try {
        const state = getState();

        await workspaceApi.updateWorkspaceJournal({
          workspaceId: state.workspaces.currentWorkspace.id,
          journalEntryId: data.journal.id,
          updateWorkspaceJournalRequest: {
            id: data.journal.id,
            workspaceEntityId: state.workspaces.currentWorkspace.id,
            content: data.content,
            title: data.title,
          },
        });

        const currentJournalsState = state.journals;

        dispatch({
          type: "JOURNALS_UPDATE",
          payload: {
            original: currentJournalsState,
            updated: {
              journals: currentJournalsState.journals.map((j) => {
                if (j.id === data.journal.id) {
                  return { ...j, content: data.content, title: data.title };
                }
                return j;
              }),
              hasMore: currentJournalsState.hasMore,
              userEntityId: currentJournalsState.userEntityId,
              state: currentJournalsState.state,
            },
          },
        });

        data.success && data.success();
      } catch (err) {
        if (!isMApiError(err)) {
          throw err;
        }

        dispatch(
          displayNotification(
            i18n.t("notifications.updateError", {
              ns: "journal",
              context: "entry",
            }),
            "error"
          )
        );
        data.fail && data.fail();
      }
    };
  };

/**
 * deleteWorkspaceJournalInCurrentWorkspace
 * @param data data
 */
const deleteWorkspaceJournalInCurrentWorkspace: DeleteWorkspaceJournalInCurrentWorkspaceTriggerType =
  function deleteWorkspaceJournalInCurrentWorkspace(data) {
    return async (
      dispatch: (arg: AnyActionType) => Dispatch<Action<AnyActionType>>,
      getState: () => StateType
    ) => {
      const workspaceApi = MApi.getWorkspaceApi();

      try {
        const state = getState();

        await workspaceApi.deleteWorkspaceJournal({
          workspaceId: state.workspaces.currentWorkspace.id,
          journalEntryId: data.journal.id,
        });

        const currentJournalsState = state.journals;
        const deletedJournal = currentJournalsState.journals.find(
          (j) => j.id === data.journal.id
        );
        const unreadOnEntry = deletedJournal?.unreadCommentCount ?? 0;

        dispatch({
          type: "JOURNALS_DELETE",
          payload: {
            original: currentJournalsState,
            updated: {
              journals: currentJournalsState.journals.filter(
                (j) => j.id !== data.journal.id
              ),
              unreadCommentCount: Math.max(
                0,
                currentJournalsState.unreadCommentCount - unreadOnEntry
              ),
              unreadCommentCountByStudent: subtractUnreadFromStudentMap(
                currentJournalsState.unreadCommentCountByStudent,
                deletedJournal?.userEntityId,
                unreadOnEntry
              ),
              hasMore: currentJournalsState.hasMore,
              userEntityId: currentJournalsState.userEntityId,
              state: currentJournalsState.state,
            },
          },
        });

        data.success && data.success();
      } catch (err) {
        if (!isMApiError(err)) {
          throw err;
        }

        dispatch(
          displayNotification(
            i18n.t("notifications.removeError", {
              ns: "journal",
              context: "entry",
              error: err.message,
            }),
            "error"
          )
        );
        data.fail && data.fail();
      }
    };
  };

/**
 * setCurrentJournal
 * @param data data
 */
const setCurrentJournal: SetCurrentJournalTriggerType =
  function setCurrentJournal(data) {
    return async (
      dispatch: (arg: AnyActionType) => Dispatch<Action<AnyActionType>>,
      getState: () => StateType
    ) => {
      const workspaceApi = MApi.getWorkspaceApi();

      const currentJournalsState = getState().journals;

      dispatch({
        type: "JOURNALS_SET_CURRENT",
        payload: {
          original: currentJournalsState,
          updated: {
            ...currentJournalsState,
            currentJournal: data.currentJournal,
          },
        },
      });

      try {
        // Loading comments if setting currentJournal and its comments are not already loaded
        if (data.currentJournal) {
          if (
            !currentJournalsState.commentsLoaded.includes(
              data.currentJournal.id
            )
          ) {
            const journalCommentList =
              await workspaceApi.getWorkspaceJournalComments({
                workspaceId: data.currentJournal.workspaceEntityId,
                journalEntryId: data.currentJournal.id,
              });

            const currentJournalsStateAfter = getState().journals;

            const readState = applyCommentsReadToJournalsState(
              currentJournalsStateAfter,
              data.currentJournal.id,
              journalCommentList
            );

            dispatch({
              type: "JOURNALS_COMMENTS_LOAD",
              payload: {
                original: currentJournalsStateAfter,
                updated: {
                  journals: readState.journals,
                  currentJournal: readState.updatedJournal,
                  unreadCommentCount: readState.unreadCommentCount,
                  unreadCommentCountByStudent:
                    readState.unreadCommentCountByStudent,
                  commentsLoaded: [
                    ...currentJournalsStateAfter.commentsLoaded,
                    data.currentJournal.id,
                  ],
                  hasMore: currentJournalsStateAfter.hasMore,
                  userEntityId: currentJournalsStateAfter.userEntityId,
                  state: currentJournalsStateAfter.state,
                },
              },
            });
          } else {
            dispatch({
              type: "JOURNALS_SET_CURRENT",
              payload: {
                original: currentJournalsState,
                updated: {
                  ...currentJournalsState,
                  currentJournal: data.currentJournal,
                },
              },
            });
          }
        }
      } catch (err) {
        if (!isMApiError(err)) {
          throw err;
        }

        dispatch(
          displayNotification(
            i18n.t("notifications.loadError", {
              ns: "journal",
              context: "comments",
              error: err.message,
            }),
            "error"
          )
        );
      }
    };
  };

/**
 * changeWorkspaceJournalFilters
 * @param data data
 */
const changeWorkspaceJournalFilters: ChangeWorkspaceJournalFiltersTriggerType =
  function changeWorkspaceJournalFilters(data) {
    return async (
      dispatch: (arg: AnyActionType) => Dispatch<Action<AnyActionType>>,
      getState: () => StateType
    ) => {
      const { journalFilters } = data;

      const currentJournalsState = getState().journals;

      dispatch({
        type: "JOURNALS_FILTTERS_CHANGE",
        payload: {
          original: currentJournalsState,
          updated: {
            ...currentJournalsState,
            filters: {
              ...currentJournalsState.filters,
              ...journalFilters,
            },
          },
        },
      });
    };
  };

/**
 * createWorkspaceJournalComment
 * @param data data
 */
const createWorkspaceJournalComment: CreateWorkspaceJournalCommentTriggerType =
  function createWorkspaceJournalComment(data) {
    return async (
      dispatch: (arg: AnyActionType) => Dispatch<Action<AnyActionType>>,
      getState: () => StateType
    ) => {
      const {
        newCommentPayload,
        journalEntryId,
        workspaceEntityId,
        fail,
        success,
      } = data;

      const workspaceApi = MApi.getWorkspaceApi();

      const currentJournalsState = getState().journals;

      try {
        const [updated] = await Promise.all([
          (async () => {
            // New comment data
            const newComment = await workspaceApi.createWorkspaceJournalComment(
              {
                workspaceId: workspaceEntityId,
                journalEntryId,
                createWorkspaceJournalCommentRequest: newCommentPayload,
              }
            );

            // Find current journal index
            const index = currentJournalsState.journals.findIndex(
              (j) => j.id === journalEntryId
            );

            const updatedCurrentJournal = currentJournalsState.journals[index];

            // Updated current journal data
            updatedCurrentJournal.comments.push(newComment);
            updatedCurrentJournal.commentCount++;

            const updatedJournalsList = [...currentJournalsState.journals];

            // Update also journal list with updated list item, which is current now
            updatedJournalsList.splice(index, 1, updatedCurrentJournal);

            return {
              updatedCurrentJournal,
              updatedJournalsList,
            };
          })(),
        ]);

        success && success();

        dispatch({
          type: "JOURNALS_COMMENTS_CREATE",
          payload: {
            original: currentJournalsState,
            updated: {
              ...currentJournalsState,
              currentJournal: updated.updatedCurrentJournal,
              journals: updated.updatedJournalsList,
            },
          },
        });
      } catch (err) {
        if (!isMApiError(err)) {
          throw err;
        }

        dispatch(
          displayNotification(
            i18n.t("notifications.createError", {
              context: "comment",
              ns: "journal",
              error: err.message,
            }),
            "error"
          )
        );
        fail && fail();
      }
    };
  };

/**
 * createWorkspaceJournalComment
 * @param data data
 */
const updatedWorkspaceJournalComment: UpdateWorkspaceJournalCommentTriggerType =
  function updatedWorkspaceJournalComment(data) {
    return async (
      dispatch: (arg: AnyActionType) => Dispatch<Action<AnyActionType>>,
      getState: () => StateType
    ) => {
      const {
        updatedCommentPayload,
        journalEntryId,
        workspaceEntityId,
        fail,
        success,
      } = data;

      const workspaceApi = MApi.getWorkspaceApi();

      const currentJournalsState = getState().journals;

      try {
        const [updated] = await Promise.all([
          (async () => {
            // Updated comment data
            const updatedComment =
              await workspaceApi.updateWorkspaceJournalComment({
                workspaceId: workspaceEntityId,
                journalEntryId,
                journalCommentId: updatedCommentPayload.id,
                updateWorkspaceJournalCommentRequest: updatedCommentPayload,
              });

            // Find current journal index
            const index = currentJournalsState.journals.findIndex(
              (j) => j.id === journalEntryId
            );

            const updatedCurrentJournal = currentJournalsState.journals[index];

            // Find updated comment index from list
            const commentIndex = updatedCurrentJournal.comments.findIndex(
              (c) => c.id === updatedCommentPayload.id
            );

            // Updated that list with new data
            updatedCurrentJournal.comments.splice(
              commentIndex,
              1,
              updatedComment
            );

            const updatedJournalsList = [...currentJournalsState.journals];

            // Update also journal list with updated list item, which is current now
            updatedJournalsList.splice(index, 1, updatedCurrentJournal);

            return {
              updatedCurrentJournal,
              updatedJournalsList,
            };
          })(),
        ]);

        success && success();

        dispatch({
          type: "JOURNALS_COMMENTS_UPDATE",
          payload: {
            original: currentJournalsState,
            updated: {
              ...currentJournalsState,
              currentJournal: updated.updatedCurrentJournal,
              journals: updated.updatedJournalsList,
            },
          },
        });
      } catch (err) {
        if (!isMApiError(err)) {
          throw err;
        }

        dispatch(
          displayNotification(
            i18n.t("notifications.updateError", {
              context: "comment",
              ns: "journal",
            }),
            "error"
          )
        );
        fail && fail();
      }
    };
  };

/**
 * createWorkspaceJournalComment
 * @param data data
 */
const deleteWorkspaceJournalComment: DeleteWorkspaceJournalCommentTriggerType =
  function updatedWorkspaceJournalComment(data) {
    return async (
      dispatch: (arg: AnyActionType) => Dispatch<Action<AnyActionType>>,
      getState: () => StateType
    ) => {
      const { commentId, journalEntryId, workspaceEntityId, fail, success } =
        data;

      const workspaceApi = MApi.getWorkspaceApi();

      const currentJournalsState = getState().journals;

      try {
        const [updated] = await Promise.all([
          (async () => {
            await workspaceApi.deleteWorkspaceJournalComment({
              workspaceId: workspaceEntityId,
              journalEntryId,
              journalCommentId: commentId,
            });

            // Find current journal index
            const index = currentJournalsState.journals.findIndex(
              (j) => j.id === journalEntryId
            );

            const updatedCurrentJournal = currentJournalsState.journals[index];

            // Find updated comment index from list
            const commentIndex = updatedCurrentJournal.comments.findIndex(
              (c) => c.id === commentId
            );

            // Updated that list with new data
            updatedCurrentJournal.comments.splice(commentIndex, 1);
            updatedCurrentJournal.commentCount--;

            const updatedJournalsList = [...currentJournalsState.journals];

            // Update also journal list with updated list item, which is current now
            updatedJournalsList.splice(index, 1, updatedCurrentJournal);

            return {
              updatedCurrentJournal,
              updatedJournalsList,
            };
          })(),
        ]);

        success && success();

        dispatch({
          type: "JOURNALS_COMMENTS_DELETE",
          payload: {
            original: currentJournalsState,
            updated: {
              ...currentJournalsState,
              currentJournal: updated.updatedCurrentJournal,
              journals: updated.updatedJournalsList,
            },
          },
        });
      } catch (err) {
        if (!isMApiError(err)) {
          throw err;
        }

        dispatch(
          displayNotification(
            i18n.t("notifications.updateError", {
              context: "comment",
              ns: "journal",
              error: err.message,
            }),
            "error"
          )
        );
        fail && fail();
      }
    };
  };

/**
 * loadWorkspaceJournalFeedback
 * @param data data
 */
const loadWorkspaceJournalFeedback: LoadWorkspaceJournalFeedbackTriggerType =
  function loadWorkspaceJournalFeedback(data) {
    return async (
      dispatch: (arg: AnyActionType) => Dispatch<Action<AnyActionType>>,
      getState: () => StateType
    ) => {
      const { userEntityId, workspaceEntityId, fail, success } = data;

      const currentJournalsState = getState().journals;
      const evaluationApi = MApi.getEvaluationApi();

      try {
        const [updated] = await Promise.all([
          (async () => {
            const journalFeedback =
              await evaluationApi.getWorkspaceStudentJournalFeedback({
                workspaceId: workspaceEntityId,
                studentEntityId: userEntityId,
              });

            return {
              journalFeedback,
            };
          })(),
        ]);

        success && success();

        dispatch({
          type: "JOURNALS_FEEDBACK_LOAD",
          payload: {
            original: currentJournalsState,
            updated: {
              ...currentJournalsState,
              journalFeedback: updated.journalFeedback,
            },
          },
        });
      } catch (err) {
        if (!isMApiError(err)) {
          throw err;
        }
        dispatch(
          displayNotification(
            i18n.t("notifications.loadError", {
              ns: "journal",
              context: "feedback",
              error: err,
            }),
            "error"
          )
        );
        fail && fail();
      }
    };
  };

/**
 * loadUnreadJournalCommentsCount
 */
const loadUnreadJournalCommentsCount: LoadUnreadJournalCommentsCountTriggerType =
  function loadUnreadJournalCommentsCount() {
    return async (dispatch, getState) => {
      const state = getState();

      if (!state.status.loggedIn) {
        return;
      }

      const workspaceId =
        state.status.currentWorkspaceId ||
        state.workspaces.currentWorkspace?.id;

      if (!workspaceId) {
        return;
      }

      try {
        const workspaceApi = MApi.getWorkspaceApi();
        const result = await workspaceApi.countUnreadJournalCommentsByWorkspace(
          {
            workspaceId,
          }
        );

        dispatch({
          type: "JOURNALS_UPDATE_UNREAD_COMMENT_COUNT",
          payload: {
            original: state.journals,
            updated: {
              ...state.journals,
              unreadCommentCount: result.total ?? 0,
              unreadCommentCountByStudent: result.byUserEntityId ?? {},
            },
          },
        });
      } catch (err) {
        if (!isMApiError(err)) {
          throw err;
        }
        dispatch(
          displayNotification(
            i18n.t("notifications.loadError", {
              ns: "journal",
              context: "unreadCommentCount",
            }),
            "error"
          )
        );
      }
    };
  };

/**
 * Clears unread comments on one journal and subtracts them from the workspace total.
 * Backend marks comments as read when they are fetched.
 * @param journalsState journalsState
 * @param journalEntryId journalEntryId
 * @param comments comments
 */
function applyCommentsReadToJournalsState(
  journalsState: JournalsState,
  journalEntryId: number,
  comments?: WorkspaceJournalComment[]
): Pick<
  JournalsState,
  "journals" | "unreadCommentCount" | "unreadCommentCountByStudent"
> & {
  updatedJournal?: WorkspaceJournalWithComments;
} {
  const journalEntry = journalsState.journals.find(
    (j) => j.id === journalEntryId
  );

  const unreadOnEntry = journalEntry?.unreadCommentCount ?? 0;

  let updatedJournal: WorkspaceJournalWithComments | undefined;

  const journals = journalsState.journals.map((journal) => {
    if (journal.id !== journalEntryId) {
      return journal;
    }
    updatedJournal = {
      ...journal,
      comments: comments ?? journal.comments,
      unreadCommentCount: 0,
    };
    return updatedJournal;
  });

  return {
    journals,
    updatedJournal,
    unreadCommentCount: Math.max(
      0,
      journalsState.unreadCommentCount - unreadOnEntry
    ),
    unreadCommentCountByStudent: subtractUnreadFromStudentMap(
      journalsState.unreadCommentCountByStudent,
      journalEntry?.userEntityId,
      unreadOnEntry
    ),
  };
}

/**
 * Subtracts unread comments from the student map.
 * @param unreadCommentCountByStudent unreadCommentCountByStudent
 * @param userEntityId userEntityId
 * @param unreadOnEntry unreadOnEntry
 * @returns unreadCommentCountByStudent
 */
function subtractUnreadFromStudentMap(
  unreadCommentCountByStudent: JournalsState["unreadCommentCountByStudent"],
  userEntityId: number | undefined,
  unreadOnEntry: number
): JournalsState["unreadCommentCountByStudent"] {
  if (userEntityId == null || unreadOnEntry <= 0) {
    return unreadCommentCountByStudent;
  }
  return {
    ...unreadCommentCountByStudent,
    [userEntityId]: Math.max(
      0,
      (unreadCommentCountByStudent[userEntityId] || 0) - unreadOnEntry
    ),
  };
}

export {
  loadCurrentWorkspaceJournalsFromServer,
  loadMoreCurrentWorkspaceJournalsFromServer,
  createWorkspaceJournalForCurrentWorkspace,
  updateWorkspaceJournalInCurrentWorkspace,
  deleteWorkspaceJournalInCurrentWorkspace,
  changeWorkspaceJournalFilters,
  setCurrentJournal,
  createWorkspaceJournalComment,
  updatedWorkspaceJournalComment,
  deleteWorkspaceJournalComment,
  loadWorkspaceJournalFeedback,
  loadUnreadJournalCommentsCount,
};
