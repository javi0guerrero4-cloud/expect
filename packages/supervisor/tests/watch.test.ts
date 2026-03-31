import { describe, expect, it } from "vite-plus/test";
import { watchTest } from "../src/watch";

describe("Watch", () => {
  describe("parseAssessmentResponse", () => {
    it("parses exact 'run'", () => {
      expect(watchTest.parseAssessmentResponse("run")).toBe("run");
    });

    it("parses exact 'skip'", () => {
      expect(watchTest.parseAssessmentResponse("skip")).toBe("skip");
    });

    it("parses 'run' with whitespace", () => {
      expect(watchTest.parseAssessmentResponse("  run  ")).toBe("run");
    });

    it("parses 'skip' with whitespace", () => {
      expect(watchTest.parseAssessmentResponse("\n skip \n")).toBe("skip");
    });

    it("parses 'Run' case-insensitive", () => {
      expect(watchTest.parseAssessmentResponse("Run")).toBe("run");
    });

    it("parses 'SKIP' case-insensitive", () => {
      expect(watchTest.parseAssessmentResponse("SKIP")).toBe("skip");
    });

    it("parses response starting with 'run'", () => {
      expect(watchTest.parseAssessmentResponse("run - changes affect UI")).toBe("run");
    });

    it("parses response starting with 'skip'", () => {
      expect(watchTest.parseAssessmentResponse("skip - only comments")).toBe("skip");
    });

    it("returns undefined for unparseable response", () => {
      expect(watchTest.parseAssessmentResponse("I think we should run tests")).toBeUndefined();
    });

    it("returns undefined for empty response", () => {
      expect(watchTest.parseAssessmentResponse("")).toBeUndefined();
    });
  });
});
