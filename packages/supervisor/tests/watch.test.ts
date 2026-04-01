import { describe, expect, it } from "vite-plus/test";
import { Data } from "effect";
import { WatchEvent } from "../src/watch";

describe("Watch", () => {
  describe("WatchEvent", () => {
    it("builds tagged run-completed events", () => {
      const event = WatchEvent.RunCompleted({
        executedPlan: {} as never,
        fingerprint: "abc123",
      });
      expect(event._tag).toBe("RunCompleted");
      expect(event.fingerprint).toBe("abc123");
    });

    it("round-trips through Data.taggedEnum matcher", () => {
      const event = WatchEvent.Skipped({ fingerprint: "sha1" });
      const label = Data.match(event)
        .tag("Skipped", () => "skipped")
        .tag("Polling", () => "polling")
        .orElse(() => "other");
      expect(label).toBe("skipped");
    });
  });
});
