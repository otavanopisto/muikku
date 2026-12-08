/* eslint-disable @typescript-eslint/no-explicit-any */
import type { MaterialPageDraft } from "~/src/atoms/workspaceContentDrafts";
import type { RichContentProcessingContext } from "../core/types";
import type {
  MaterialAnswerSnapshot,
  MaterialAssigmentType,
  MaterialCompositeReply,
  MaterialCompositeReplyStateType,
  MaterialContentNode,
  WorkspaceMaterial,
} from "~/generated/client";
import type { Editor } from "@tiptap/core";

/**
 * Optional material editing/authoring capability.
 * Omit on loaders that don't edit pages (e.g. evaluation).
 *
 * Used both as toolbar chrome flags and as the editor-init baseline
 * (same role as V3 editing config when starting the material editor).
 */
export interface MaterialEditingConfig {
  enabled: boolean;
  /** In-place editor open. Student and preview omit this (false/undefined). */
  active?: boolean;
  publishing?: boolean;
  /** Last-saved html. TipTap initial content; do not pass draft html. */
  savedHtml?: string;
  /** Last-saved node. Toolbar dirty-check; context.material may already be the draft. */
  savedPage?: MaterialContentNode;
  canDelete?: boolean;
  canHide?: boolean;
  canPublish?: boolean;
  canRevert?: boolean;
  canRestrictView?: boolean;
  canCopy?: boolean;
  canChangePageType?: boolean;
  canChangeExerciseType?: boolean;
  canAddAttachments?: boolean;
  canEditContent?: boolean;
  canSetTitle?: boolean;
  canSetLicense?: boolean;
  canSetProducers?: boolean;
}

/**
 * Context passed to editing actions (toolbar → parent).
 * Includes the resolved editing settings used as editor baseline.
 */
export interface MaterialEditingActionContext {
  material: MaterialContentNode;
  workspace: Workspace;
  /** Resolved capability flags (editor init baseline) */
  editing: MaterialEditingConfig;
}
/**
 * Parent-supplied editing actions.
 * Prefer these over closing over material/workspace yourself.
 */
export interface MaterialEditingHandlers {
  onEdit?: (ctx: MaterialEditingActionContext) => void;
  onStopEditing?: (ctx: MaterialEditingActionContext) => void;
  onPublish?: (ctx: MaterialEditingActionContext) => void | Promise<void>;
  onRevert?: (ctx: MaterialEditingActionContext) => void;
  onTitleChange?: (title: string) => void;
  onHtmlChange?: (html: string) => void;
  onPatch?: (patch: MaterialPageDraft) => void;
  onEditorReady?: (editor: Editor | null) => void;
  onToggleHidden?: (ctx: MaterialEditingActionContext) => void;
  onCopyPage?: (ctx: MaterialEditingActionContext) => void;
  onDelete?: (
    ctx: MaterialEditingActionContext,
    removeAnswers?: boolean
  ) => void | Promise<void>;
}
/**
 * Resolved editing capability on MaterialContentLoaderValue.
 * Handlers receive the same action context as above.
 */
export interface MaterialEditingCapability
  extends MaterialEditingConfig, MaterialEditingHandlers {}

/**
 * Optional snapshot capability — omit on loaders that don't use snapshots
 */
export interface MaterialSnapshotCapability {
  enabled: boolean;
  canView: boolean;
  canTake: boolean;
  canDelete: boolean;
  /** Snapshots for a field (from composite reply answers) */
  getSnapshots: (fieldName: string) => MaterialAnswerSnapshot[];
  onTake?: (fieldName: string) => void;
  onDelete?: (fieldName: string, snapshotId: number) => void;
}

/**
 * Field snapshot capabilities
 */
export interface FieldSnapshotCapabilities {
  enabled: boolean;
  canView: boolean;
  canTake: boolean;
  canDelete: boolean;
}

/**
 * Field snapshot policy context
 */
export interface FieldSnapshotPolicyContext {
  compositeReply?: MaterialCompositeReply;
  lock?: MaterialCompositeReply["lock"];
}

/**
 * Field snapshot policy
 */
export type FieldSnapshotPolicy =
  | FieldSnapshotCapabilities
  | ((ctx: FieldSnapshotPolicyContext) => FieldSnapshotCapabilities);

/**
 * MaterialContentLoaderValue
 */
export interface MaterialContentLoaderValue {
  // --- required core ---
  material: MaterialContentNode;
  workspace: Workspace;
  processedContent: React.ReactNode[];
  config: MaterialLoaderConfig;

  /** Always meaningful for field rendering / processing */
  readOnly: boolean;
  answerable: boolean;

  /** Used by content rules (exercise boxes, field check UI) */
  answersVisible: boolean;
  answersChecked: boolean;
  answerRegistry: Record<string, any>;

  // --- optional data ---
  compositeReplies?: MaterialCompositeReply;
  assignment?: WorkspaceMaterial;

  // --- optional assignment-state machine (materials submit/withdraw) ---
  currentState?: MaterialCompositeReplyStateType;
  stateConfig?: AssignmentStateConfig | null;
  buttonConfig?: ButtonConfig | null;
  onPushAnswer?: (newState: MaterialCompositeReplyStateType) => void;

  // --- optional answer UI helpers ---
  answerCheckable?: boolean;
  onAnswerChange?: (name: string, value: boolean | null) => void;
  onToggleAnswersVisible?: () => void;

  // --- optional field sync ---
  fieldManager?: FieldManagerReturn | null;

  // --- optional capabilities ---
  snapshots?: MaterialSnapshotCapability;

  // --- optional editing capability ---
  editing?: MaterialEditingCapability;
}

/**
 * Workspace
 */
export interface Workspace {
  id: number;
  urlName: string;
}

/**
 * Material-domain processing context (extends core's open context)
 */
export interface MaterialProcessingContext {
  material: MaterialContentNode;
  workspace: Workspace;
  compositeReplies?: MaterialCompositeReply;
  invisible: boolean;

  // --- optional snapshot capabilities ---
  //snapshots?: MaterialSnapshotCapability;
}

export type MaterialRichContentContext =
  | MaterialProcessingContext
  | RichContentProcessingContext;

/**
 * MaterialLoaderConfig
 */
export interface MaterialLoaderConfig {
  readOnly?: boolean;
  answerable?: boolean;
  showAnswers?: boolean;
  checkAnswers?: boolean;
  enableButtons?: boolean;
  enableAssessment?: boolean;
  modifiers?: string | string[];
  className?: string;
}

/**
 * Base field content interface
 */
export interface BaseFieldContent {
  name: string;
  fieldName: string;
}

/**
 * Text field content interface
 */
export interface TextFieldContent extends BaseFieldContent {
  fieldName: "text";
  autogrow: boolean;
  columns: string;
  hint: string;
  name: string;
  rightAnswers: {
    caseSensitive: boolean;
    correct: boolean;
    normalizeWhitespace: boolean;
    text: string;
  }[];
}

/**
 * Select / multiselect option
 */
export interface SelectFieldOption {
  name: string;
  text: string;
  correct: boolean;
}

/**
 * Select field content interface
 */
export interface SelectFieldContent extends BaseFieldContent {
  fieldName: "select";
  name: string;
  explanation: string;
  listType: "dropdown" | "list" | "radio-horizontal" | "radio-vertical";
  options: SelectFieldOption[];
}

/**
 * Multi select field content interface
 */
export interface MultiSelectFieldContent extends BaseFieldContent {
  fieldName: "multiselect";
  name: string;
  explanation: string;
  listType: "checkbox-horizontal" | "checkbox-vertical";
  options: SelectFieldOption[];
}

/**
 * Memo field content interface
 */
export interface MemoFieldContent extends BaseFieldContent {
  fieldName: "memo";
  example: string;
  columns: string;
  rows: string;
  name: string;
  richedit: boolean;
  maxChars: string;
  maxWords: string;
}

/**
 * File field content interface
 */
export interface FileFieldContent extends BaseFieldContent {
  fieldName: "file";
  name: string;
}

/**
 * Connect field term or counterpart
 */
export interface ConnectFieldItem {
  name: string;
  text: string;
}

/**
 * Connect field content interface
 */
export interface ConnectFieldContent extends BaseFieldContent {
  fieldName: "connect";
  name: string;
  fields: ConnectFieldItem[];
  counterparts: ConnectFieldItem[];
  connections: {
    field: string;
    counterpart: string;
  }[];
}

/**
 * Organizer field term
 */
export interface OrganizerTerm {
  id: string;
  name: string;
}
/**
 * Organizer field category
 */
export interface OrganizerCategory {
  id: string;
  name: string;
}
/**
 * Correct terms for one category
 */
export interface OrganizerCategoryTerms {
  category: string;
  terms: string[];
}

/**
 * Organizer field content interface
 */
export interface OrganizerFieldContent extends BaseFieldContent {
  fieldName: "organizer";
  name: string;
  termTitle: string;
  terms: OrganizerTerm[];
  categories: OrganizerCategory[];
  categoryTerms: OrganizerCategoryTerms[];
}

/**
 * Sorter field item
 */
export interface SorterFieldItem {
  id: string;
  name: string;
}

/**
 * Sorter field content interface
 */
export interface SorterFieldContent extends BaseFieldContent {
  fieldName: "sorter";
  name: string;
  orientation: "vertical" | "horizontal";
  capitalize: boolean;
  items: SorterFieldItem[];
}

/**
 * Math field content interface
 */
export interface MathFieldContent extends BaseFieldContent {
  fieldName: "math";
  name: string;
}

/**
 * Journal field content interface
 */
export interface JournalFieldContent extends BaseFieldContent {
  fieldName: "journal";
  name: string;
}

/**
 * Audio field content interface
 */
export interface AudioFieldContent extends BaseFieldContent {
  fieldName: "audio";
  name: string;
}

/**
 * Union type for all field content types
 */
export type FieldContent =
  | TextFieldContent
  | SelectFieldContent
  | MultiSelectFieldContent
  | MemoFieldContent
  | FileFieldContent
  | ConnectFieldContent
  | OrganizerFieldContent
  | SorterFieldContent
  | MathFieldContent
  | JournalFieldContent
  | AudioFieldContent;

export type FieldTypeName =
  | "application/vnd.muikku.field.text"
  | "application/vnd.muikku.field.select"
  | "application/vnd.muikku.field.multiselect"
  | "application/vnd.muikku.field.memo"
  | "application/vnd.muikku.field.file"
  | "application/vnd.muikku.field.connect"
  | "application/vnd.muikku.field.organizer"
  | "application/vnd.muikku.field.sorter"
  | "application/vnd.muikku.field.math"
  | "application/vnd.muikku.field.journal";

/**
 * FieldComponentProps
 */
export interface FieldComponentProps<TContent = FieldContent> {
  content: TContent | null;
  readOnly?: boolean;
  initialValue?: string;
  invisible?: boolean;
  displayCorrectAnswers?: boolean;
  checkAnswers?: boolean;
  onAnswerChange?: (name: string, value: boolean | null) => void;
  onChange?: (context: any, name: string, newValue: any) => void;
  userId?: number;
  status?: any;
}

/**
 * FieldParameters
 */
export interface FieldParameters {
  content: FieldContent | null;
  initialValue?: string;
  invisible?: boolean;
  displayCorrectAnswers?: boolean;
  checkAnswers?: boolean;
}

/**
 * FieldRegistryEntry
 */
export interface FieldRegistryEntry<TContent = unknown> {
  component: React.ComponentType<FieldComponentProps<TContent>>;
  processor: (
    element: HTMLElement,
    context: MaterialProcessingContext
  ) => FieldParameters;
  canCheckAnswers: (content: TContent) => boolean;
}

export type FieldRegistry = Partial<
  Record<FieldTypeName, FieldRegistryEntry<any>>
> &
  Record<string, FieldRegistryEntry<any>>;

/**
 * ButtonConfig
 */
export interface ButtonConfig {
  className: string;
  text: string;
  disabled: boolean;
  successState?: MaterialCompositeReplyStateType;
  successText?: string;
  displaysHideShowAnswersOnRequestButtonIfAllowed?: boolean;
}

/**
 * AssignmentStateConfig
 */
export interface AssignmentStateConfig {
  assignmentType: MaterialAssigmentType;
  states: MaterialCompositeReplyStateType[] | MaterialCompositeReplyStateType;
  displaysHideShowAnswersOnRequestButtonIfAllowed?: boolean;
  buttonClass?: string;
  buttonText?: string;
  buttonDisabled?: boolean;
  successState?: MaterialCompositeReplyStateType;
  successText?: string;
  fieldsReadOnly?: boolean;
  checksAnswers?: boolean;
  modifyState?: MaterialCompositeReplyStateType;
}

/**
 * AssignmentStateReturn
 */
export interface AssignmentStateReturn {
  currentState: MaterialCompositeReplyStateType;
  stateConfig: AssignmentStateConfig | null;
  readOnly: boolean;
  answerable: boolean;
  buttonConfig: ButtonConfig | null;
  handleStateTransition: (newState: MaterialCompositeReplyStateType) => void;
}

/**
 * AnswerManagerReturn
 */
export interface AnswerManagerReturn {
  answersVisible: boolean;
  answersChecked: boolean;
  answerCheckable: boolean;
  answerRegistry: Record<string, any>;
  handleAnswerChange: (name: string, value: boolean | null) => void;
  toggleAnswersVisible: () => void;
  handleAnswerCheckableChange: (checkable: boolean) => void;
}

/**
 * FieldManagerReturn
 */
export interface FieldManagerReturn {
  fieldAllSynced: boolean;
  handleValueChange: (
    context: any,
    name: string,
    newValue: any,
    onModification?: () => void
  ) => void;
}
