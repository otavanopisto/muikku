import { type MantineColorsTuple } from "@mantine/core";
export {
  archive,
  archiveInactive,
  cancel,
  cancelInactive,
  open,
  openInactive,
  remove,
  removeInactive,
  save,
  saveInactive,
} from "./actions";
export { assignment, exercise } from "./materials";
export { workspace, diary, message, user, usergroup } from "./resource";
export { linkPrimary, textPrimary, textSecondary } from "./site";
export {
  aborted,
  error,
  high,
  info,
  low,
  medium,
  success,
  warning,
} from "./status";
export {
  failed,
  graded,
  interimEvaluation,
  interimEvaluationRequest,
  ongoing,
  passed,
  pending,
  suggestedNext,
  supplementationRequest,
  transferred,
} from "./workspaceStates";

export const brand: MantineColorsTuple = [
  "oklch(96.59% 0.0209 227.52)",
  "oklch(90.41% 0.0570 231.46)",
  "oklch(84.28% 0.0903 236.43)",
  "oklch(77.86% 0.1236 242.11)",
  "oklch(71.39% 0.1576 247.28)",
  "oklch(65.12% 0.1910 252.78)",
  "oklch(68.47% 0.1479 237.32)", // 6 — #0ea5e9
  "oklch(58.82% 0.1381 242.30)",
  "oklch(50.11% 0.1143 240.92)",
  "oklch(41.58% 0.0891 237.07)",
];

// Shade 0 is the lightest and shade 9 is the darkest, matching Mantine.
// Menus use dark-6 for the surface and dark-4 for the hover and border.
export const dark: MantineColorsTuple = [
  "oklch(98.42% 0.0034 247.86)", // 0 — #f8fafc
  "oklch(96.83% 0.0069 247.90)", // 1 — #f1f5f9
  "oklch(92.88% 0.0126 255.51)", // 2 — #e2e8f0
  "oklch(86.90% 0.0198 252.89)", // 3 — #cbd5e1
  "oklch(71.07% 0.0351 256.79)", // 4 — #94a3b8
  "oklch(55.44% 0.0407 257.42)", // 5 — #64748b
  "oklch(44.55% 0.0374 257.28)", // 6 — #475569
  "oklch(37.17% 0.0392 257.29)", // 7 — #334155
  "oklch(27.95% 0.0368 260.03)", // 8 — #1e293b
  "oklch(18.02% 0.0325 266.62)", // 9 — #0b1120
];
