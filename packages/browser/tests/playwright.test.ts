import {
  Cause,
  ConfigProvider,
  Console,
  Duration,
  Effect,
  Layer,
  Option,
} from "effect";
import { HttpClient, FetchHttpClient } from "effect/unstable/http";
import { Playwright } from "../src/playwright";
import { Artifacts } from "../src/artifacts";
import { describe, it, assert } from "vite-plus/test";
import {
  layerLiveViewerRpcServer,
  layerLiveViewerStaticServer,
} from "../../../apps/cli/src/live-viewer-server";
import { Git, LiveViewer } from "@expect/supervisor";
import { Artifact, CurrentPlanId, PlanId } from "@expect/shared/models";
import { LIVE_VIEWER_STATIC_PORT } from "@expect/shared";

const planId = PlanId.makeUnsafe(crypto.randomUUID());

const configLayer = ConfigProvider.layerAdd(
  ConfigProvider.fromUnknown({ EXPECT_PLAN_ID: planId })
);

const artifacts: Artifact[] = [];

const layerPlaywright = Layer.mergeAll(
  Playwright.layer,
  layerLiveViewerRpcServer,
  layerLiveViewerStaticServer,
  FetchHttpClient.layer
).pipe(
  Layer.provide(Artifacts.layerTest((artifact) => artifacts.push(...artifact))),
  Layer.provide(configLayer),
  Layer.provide(Git.withRepoRoot(process.cwd())),
  Layer.provide(Layer.succeed(CurrentPlanId, planId))
);

const run = <A>(
  effect: Effect.Effect<A, unknown, Playwright | HttpClient.HttpClient>
) =>
  effect.pipe(
    Effect.provide(layerPlaywright),
    Effect.catchCause((cause) =>
      Cause.hasInterruptsOnly(cause) ? Effect.void : Effect.die(cause)
    ),
    Effect.tapCause((cause) => {
      return Console.log(Cause.pretty(cause));
    }),
    Effect.runPromise
  );

describe("playwright e2e", () => {
  it(
    "viewer serves replay page",
    () =>
      Effect.gen(function* () {
        const viewerUrl = `http://localhost:${LIVE_VIEWER_STATIC_PORT}/replay/?testId=${planId}`;
        const response = yield* HttpClient.get(viewerUrl);
        assert.notStrictEqual(response.status, 404);
        const html = yield* response.text;
        assert.include(html, "<!DOCTYPE html>");
      }).pipe(run),
    60_000
  );

  it(
    "navigates to a website, and records a replay",
    () =>
      Effect.gen(function* () {
        const playwright = yield* Playwright;
        console.log(
          `Live viewer: http://localhost:${LIVE_VIEWER_STATIC_PORT}/replay/?testId=${planId}`
        );
        yield* playwright.open({
          headless: true,
          browserProfile: Option.none(),
          initialNavigation: Option.some({ url: "https://www.skosh.dev/" }),
          cdpUrl: Option.none(),
        });

        const snapshot = yield* playwright.snapshot({});
        assert.include(snapshot.tree, "Always learning.");
        assert.include(snapshot.tree, "heading");
        assert.isAbove(snapshot.stats.totalRefs, 5);

        yield* Effect.sleep("2 seconds");

        const rrwebEvents = artifacts.filter((a) => a._tag === "RrwebEvent");
        assert.isAbove(
          rrwebEvents.length,
          2,
          "expected rrweb recording events"
        );
        assert.isDefined(
          rrwebEvents[0].event,
          "rrweb event should have event data"
        );
      }).pipe(run),
    60_000
  );
});
