export const colors = {
  black: "#0a0a0a",
  white: "#ffffff",
  ink: "#141414",
  muted: "#6b6b6b",
  line: "#e8e8e8",
  soft: "#f4f4f4",
  sale: "#c2261c",
  success: "#1f7a3a",
};

export const radius = { sm: 8, md: 12, lg: 18, pill: 999 };
export const space = (n: number) => n * 4;
export const font = {
  h1: { fontSize: 28, fontWeight: "800" as const, letterSpacing: -0.6, color: colors.ink },
  h2: { fontSize: 20, fontWeight: "700" as const, letterSpacing: -0.3, color: colors.ink },
  body: { fontSize: 15, color: colors.ink },
  small: { fontSize: 12, color: colors.muted },
  eyebrow: { fontSize: 11, fontWeight: "700" as const, letterSpacing: 2.4, textTransform: "uppercase" as const, color: colors.muted },
};
