export type WatchDecision = "run" | "skip";

export const parseAssessmentResponse = (raw: string): WatchDecision | undefined => {
  const trimmed = raw.trim().toLowerCase();
  if (trimmed === "run") return "run";
  if (trimmed === "skip") return "skip";
  if (trimmed.startsWith("run")) return "run";
  if (trimmed.startsWith("skip")) return "skip";
  return undefined;
};
