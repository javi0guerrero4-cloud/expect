import { describe, expect, it } from "vite-plus/test";
import { normalizeWatchDecision } from "../src/watch";

describe("Watch", () => {
  describe("normalizeWatchDecision", () => {
    it("parses exact 'run'", () => {
      expect(normalizeWatchDecision("run")).toBe("run");
    });

    it("parses exact 'skip'", () => {
      expect(normalizeWatchDecision("skip")).toBe("skip");
    });

    it("parses 'run' with whitespace", () => {
      expect(normalizeWatchDecision("  run  ")).toBe("run");
    });

    it("parses 'skip' with whitespace", () => {
      expect(normalizeWatchDecision("\n skip \n")).toBe("skip");
    });

    it("parses 'Run' case-insensitive", () => {
      expect(normalizeWatchDecision("Run")).toBe("run");
    });

    it("parses 'SKIP' case-insensitive", () => {
      expect(normalizeWatchDecision("SKIP")).toBe("skip");
    });

    it("parses response starting with 'run'", () => {
      expect(normalizeWatchDecision("run - changes affect UI")).toBe("run");
    });

    it("parses response starting with 'skip'", () => {
      expect(normalizeWatchDecision("skip - only comments")).toBe("skip");
    });

    it("returns undefined for unparseable response", () => {
      expect(normalizeWatchDecision("I think we should run tests")).toBeUndefined();
    });

    it("returns undefined for empty response", () => {
      expect(normalizeWatchDecision("")).toBeUndefined();
    });
  });
});
