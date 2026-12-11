import { alpha, type CSSVariablesResolver } from "@mantine/core";
import { muikkuTokens } from "./tokens";

/**
 * CSS variables resolver for the Muikku default theme.
 * @param theme - The theme to resolve the CSS variables for.
 * @returns The CSS variables resolver.
 */
export const muikkuDefaultCssVariablesResolver: CSSVariablesResolver = (
  _theme
) => {
  const error = _theme.colors.error;
  const success = _theme.colors.success;

  return {
    variables: {
      "--muikku-accent": muikkuTokens.accent,
      "--muikku-color-priority-high-bg": alpha(_theme.colors.high[6], 0.1),
      "--muikku-color-priority-medium-bg": alpha(_theme.colors.medium[6], 0.1),
      "--muikku-color-priority-low-bg": alpha(_theme.colors.low[6], 0.1),
      "--mantine-color-error-0": error[0],
      "--mantine-color-error-1": error[1],
      "--mantine-color-error-2": error[2],
      "--mantine-color-error-3": error[3],
      "--mantine-color-error-4": error[4],
      "--mantine-color-error-5": error[5],
      "--mantine-color-error-6": error[6],
      "--mantine-color-error-7": error[7],
      "--mantine-color-error-8": error[8],
      "--mantine-color-error-9": error[9],
      "--mantine-color-success-0": success[0],
      "--mantine-color-success-1": success[1],
      "--mantine-color-success-2": success[2],
      "--mantine-color-success-3": success[3],
      "--mantine-color-success-4": success[4],
      "--mantine-color-success-5": success[5],
      "--mantine-color-success-6": success[6],
      "--mantine-color-success-7": success[7],
      "--mantine-color-success-8": success[8],
      "--mantine-color-success-9": success[9],
    },
    light: {
      "--mantine-color-anchor": _theme.colors.linkPrimary[8],
      "--mantine-color-error": error[6],
      "--mantine-color-error-text": error[6],
      "--mantine-color-error-filled": error[6],
      "--mantine-color-error-filled-hover": error[7],
      "--mantine-color-error-light": error[1],
      "--mantine-color-error-light-hover": error[2],
      "--mantine-color-error-light-color": error[9],
      "--mantine-color-error-outline": error[6],
      "--mantine-color-error-outline-hover": error[6],
      "--mantine-color-success": success[6],
      "--mantine-color-success-text": success[6],
      "--mantine-color-success-filled": success[6],
      "--mantine-color-success-filled-hover": success[7],
      "--mantine-color-success-light": success[1],
      "--mantine-color-success-light-hover": success[2],
      "--mantine-color-success-light-color": success[9],
      "--mantine-color-success-outline": success[6],
      "--mantine-color-success-outline-hover": success[6],
    },
    dark: {
      "--mantine-color-error": error[6],
      "--mantine-color-error-text": error[4],
      "--mantine-color-error-filled": error[8],
      "--mantine-color-error-filled-hover": error[9],
      "--mantine-color-error-light": error[9],
      "--mantine-color-error-light-hover": error[8],
      "--mantine-color-error-light-color": error[0],
      "--mantine-color-error-outline": error[4],
      "--mantine-color-error-outline-hover": error[4],
      "--mantine-color-success": success[6],
      "--mantine-color-success-text": success[4],
      "--mantine-color-success-filled": success[8],
      "--mantine-color-success-filled-hover": success[9],
      "--mantine-color-success-light": success[9],
      "--mantine-color-success-light-hover": success[8],
      "--mantine-color-success-light-color": success[0],
      "--mantine-color-success-outline": success[4],
      "--mantine-color-success-outline-hover": success[4],
      "--mantine-color-body": muikkuTokens.dark.body,
      "--mantine-color-text": _theme.colors.textPrimary[6],
      "--mantine-color-dimmed": _theme.colors.textSecondary[6],
      "--mantine-color-anchor": _theme.colors.linkPrimary[6],
      "--mantine-color-default": muikkuTokens.dark.default,
      "--mantine-color-default-hover": muikkuTokens.dark.defaultHover,
      "--mantine-color-default-border": muikkuTokens.dark.defaultBorder,
      "--muikku-surface": muikkuTokens.dark.surface,
    },
  };
};
