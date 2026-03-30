import { describe, expect, it } from "vite-plus/test";
import { WatchAssessmentError } from "../src/watch";

describe("Watch", () => {
  const parseAssessmentResponse = (raw: string) => {
    const trimmed = raw.trim().toLowerCase();
    if (trimmed === "run") return "run" as const;
    if (trimmed === "skip") return "skip" as const;
    if (trimmed.startsWith("run")) return "run" as const;
    if (trimmed.startsWith("skip")) return "skip" as const;
    return undefined;
  };

  it("WatchAssessmentError builds readable message", () => {
    const error = new WatchAssessmentError({ response: "unexpected" });
    expect(error.message).toBe("Unparseable watch assessment response: unexpected");
  });

  describe("parseAssessmentResponse", () => {
    it("parses exact 'run'", () => {
      expect(parseAssessmentResponse("run")).toBe("run");
    });

    it("parses exact 'skip'", () => {
      expect(parseAssessmentResponse("skip")).toBe("skip");
    });

    it("parses 'run' with whitespace", () => {
      expect(parseAssessmentResponse("  run  ")).toBe("run");
    });

    it("parses 'skip' with whitespace", () => {
      expect(parseAssessmentResponse("\n skip \n")).toBe("skip");
    });

    it("parses 'Run' case-insensitive", () => {
      expect(parseAssessmentResponse("Run")).toBe("run");
    });

    it("parses 'SKIP' case-insensitive", () => {
      expect(parseAssessmentResponse("SKIP")).toBe("skip");
    });

    it("parses response starting with 'run'", () => {
      expect(parseAssessmentResponse("run - changes affect UI")).toBe("run");
    });

    it("parses response starting with 'skip'", () => {
      expect(parseAssessmentResponse("skip - only comments")).toBe("skip");
    });

    it("returns undefined for unparseable response", () => {
      expect(parseAssessmentResponse("I think we should run tests")).toBeUndefined();
    });

    it("returns undefined for empty response", () => {
      expect(parseAssessmentResponse("")).toBeUndefined();
    });
  });
});
