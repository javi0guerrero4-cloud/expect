import type { Page } from "playwright";
import { Effect } from "effect";
import { evaluateRuntime } from "./utils/evaluate-runtime";
import { RecorderInjectionError } from "./errors";

export const collectAllEvents = Effect.fn("Recorder.collectAllEvents")(function* (page: Page) {
  return yield* evaluateRuntime(page, "getAllEvents").pipe(
    Effect.catchCause((cause) => new RecorderInjectionError({ cause: String(cause) }).asEffect()),
  );
});
