export const muikkuTokens = {
  /* light: {
    body: "#ffffff",
    text: "#111827",
    dimmed: "#6b7280",
    default: "#ffffff",
    defaultHover: "#f3f4f6",
    defaultBorder: "#e5e7eb",
    surface: "#ffffff",
  }, */
  dark: {
    body: "#0B1120", // from mockup
    text: "#c9c9c9", // site text primary
    dimmed: "#a1bccf", // site text secondary
    link: "#64c1ff", // site link primary
    default: "#1E293B", // elevated panels
    defaultHover: "#334155",
    defaultBorder: "#334155",
    surface: "#1E293B",
  },
  accent: "#3b0a0a", // magenta; same both schemes unless design says otherwise
} as const;
