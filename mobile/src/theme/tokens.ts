/**
 * Design tokens ported from src/styles/globals.css (`--tcrc-*`) and tailwind.config.ts
 * (`tcrc-*` fontSize scale) in the web app. Keep in sync with those two files.
 */

export const colors = {
  bgPrimary: "#0B0D10",
  bgInset: "#11141A",
  bgSurface: "#1A1F27",
  bgMuted: "#232932",
  line: "#2A313B",
  lineSoft: "rgba(255,255,255,0.06)",

  textPrimary: "#F4F6F8",
  textSecondary: "#B8BFC9",
  textTertiary: "#6B7480",
  textInverted: "#0B0D10",

  accent: "#C8FF3E",
  accentHover: "#A6E024",
  accentYellow: "#FFD23F",
  accentBlue: "#4F8BFF",
  accentGreen: "#2FCB6F",
  accentRed: "#FF5C4D",
  accentLime: "#C8FF3E",

  statusSuccess: "#2FCB6F",
  statusWarning: "#FFD23F",
  statusError: "#FF5C4D",

  border: "#2A313B",
  borderSubtle: "rgba(255,255,255,0.06)",
  divider: "#1A1F27",
} as const;

export const spacing = {
  xs: 2,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  "2xl": 24,
  "3xl": 32,
} as const;

export const radius = {
  xs: 4,
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  "2xl": 22,
  full: 999,
} as const;

type TypographyStyle = {
  fontSize: number;
  lineHeight: number;
  fontWeight: "400" | "600" | "700";
};

// px values converted from the web rem scale (1rem = 16px), lineHeight resolved to px.
export const typography: Record<
  "hero" | "title1" | "title2" | "title3" | "body" | "caption",
  TypographyStyle
> = {
  hero: { fontSize: 32, lineHeight: 32 * 1.2, fontWeight: "700" },
  title1: { fontSize: 24, lineHeight: 24 * 1.2, fontWeight: "700" },
  title2: { fontSize: 20, lineHeight: 20 * 1.3, fontWeight: "600" },
  title3: { fontSize: 16, lineHeight: 16 * 1.3, fontWeight: "600" },
  body: { fontSize: 14, lineHeight: 14 * 1.5, fontWeight: "400" },
  caption: { fontSize: 12, lineHeight: 12 * 1.4, fontWeight: "400" },
};

export const theme = { colors, spacing, radius, typography } as const;

export type Theme = typeof theme;
