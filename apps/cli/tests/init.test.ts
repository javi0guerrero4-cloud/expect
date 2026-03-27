import { describe, expect, it, vi, beforeEach, afterEach } from "vite-plus/test";
import { EventEmitter } from "node:events";
import { spawn } from "node:child_process";
import { runInit } from "../src/commands/init";
import { detectPackageManager } from "../src/commands/init-utils";

const succeedSpy = vi.fn();
const failSpy = vi.fn();
const mockDetectAvailableAgents = vi.fn();
const mockRunAddSkill = vi.fn().mockResolvedValue(undefined);
const mockRunAddGithubAction = vi.fn().mockResolvedValue(undefined);
const spawnExitCodes = new Map<string, number>();
const spawnErrorCommands = new Set<string>();

vi.mock("node:child_process", async () => {
  const spawnMock = vi.fn((command: string) => {
    const child = new EventEmitter();
    queueMicrotask(() => {
      if (spawnErrorCommands.has(command)) {
        child.emit("error", new Error(`spawn failed: ${command}`));
        return;
      }
      child.emit("close", spawnExitCodes.get(command) ?? 0);
    });
    return child;
  });
  return {
    spawn: spawnMock,
  };
});

vi.mock("@expect/agent", () => ({
  detectAvailableAgents: (...args: unknown[]) => mockDetectAvailableAgents(...args),
}));

vi.mock("../src/commands/add-skill", () => ({
  runAddSkill: (...args: unknown[]) => mockRunAddSkill(...args),
}));

vi.mock("../src/commands/add-github-action", () => ({
  runAddGithubAction: (...args: unknown[]) => mockRunAddGithubAction(...args),
}));

vi.mock("../src/utils/spinner", () => ({
  spinner: () => ({
    start: () => ({
      succeed: succeedSpy,
      fail: failSpy,
    }),
  }),
}));

vi.mock("../src/utils/prompts", () => ({
  prompts: vi.fn().mockResolvedValue({ installSkill: false }),
}));

const mockedSpawn = vi.mocked(spawn);

describe("init", () => {
  describe("detectPackageManager", () => {
    const originalEnv = process.env;

    beforeEach(() => {
      process.env = { ...originalEnv };
      delete process.env.VITE_PLUS_CLI_BIN;
      delete process.env.npm_config_user_agent;
    });

    afterEach(() => {
      process.env = originalEnv;
    });

    it("detects vp from VITE_PLUS_CLI_BIN", () => {
      process.env.VITE_PLUS_CLI_BIN = "/usr/local/bin/vp";
      expect(detectPackageManager()).toBe("vp");
    });

    it("prioritizes vp over npm_config_user_agent", () => {
      process.env.VITE_PLUS_CLI_BIN = "/usr/local/bin/vp";
      process.env.npm_config_user_agent = "npm/10.0.0 node/v20.0.0";
      expect(detectPackageManager()).toBe("vp");
    });

    it("detects npm from user agent", () => {
      process.env.npm_config_user_agent = "npm/10.0.0 node/v20.0.0";
      expect(detectPackageManager()).toBe("npm");
    });

    it("detects pnpm from user agent", () => {
      process.env.npm_config_user_agent = "pnpm/8.15.0 node/v20.0.0";
      expect(detectPackageManager()).toBe("pnpm");
    });

    it("detects yarn from user agent", () => {
      process.env.npm_config_user_agent = "yarn/4.0.0 node/v20.0.0";
      expect(detectPackageManager()).toBe("yarn");
    });

    it("detects bun from user agent", () => {
      process.env.npm_config_user_agent = "bun/1.0.0 node/v20.0.0";
      expect(detectPackageManager()).toBe("bun");
    });

    it("falls back to npm when no env vars set", () => {
      expect(detectPackageManager()).toBe("npm");
    });
  });

  describe("runInit", () => {
    const originalEnv = process.env;
    const exitSpy = vi.spyOn(process, "exit").mockImplementation(() => undefined as never);

    beforeEach(() => {
      process.env = { ...originalEnv };
      delete process.env.VITE_PLUS_CLI_BIN;
      delete process.env.npm_config_user_agent;
      vi.clearAllMocks();
      spawnExitCodes.clear();
      spawnErrorCommands.clear();
      mockDetectAvailableAgents.mockReturnValue(["claude"]);
    });

    afterEach(() => {
      process.env = originalEnv;
    });

    it("exits with error when no agents are detected", async () => {
      mockDetectAvailableAgents.mockReturnValue([]);

      await runInit({ yes: true });

      expect(exitSpy).toHaveBeenCalledWith(1);
    });

    it("proceeds when at least one agent is detected", async () => {
      mockDetectAvailableAgents.mockReturnValue(["claude"]);

      await runInit({ yes: true });

      expect(exitSpy).not.toHaveBeenCalled();
    });

    it("global install command uses the detected package manager binary", async () => {
      process.env.npm_config_user_agent = "pnpm/8.15.0 node/v20.0.0";

      await runInit({ yes: true });

      const installCall = mockedSpawn.mock.calls.find((call) =>
        String(call[0]).includes("expect-cli@latest"),
      );
      expect(installCall).toBeDefined();
      expect(String(installCall![0])).toMatch(/^pnpm /);
    });

    it("uses vp binary when VITE_PLUS_CLI_BIN is set", async () => {
      process.env.VITE_PLUS_CLI_BIN = "/usr/local/bin/vp";

      await runInit({ yes: true });

      const installCall = mockedSpawn.mock.calls.find((call) =>
        String(call[0]).includes("expect-cli@latest"),
      );
      expect(installCall).toBeDefined();
      expect(String(installCall![0])).toMatch(/^vp /);
    });

    it("continues to skill install even when global install fails", async () => {
      spawnExitCodes.set("npm install -g expect-cli@latest", 1);

      await runInit({ yes: true });

      expect(mockRunAddSkill).toHaveBeenCalled();
    });

    it("shows spinner fail when install throws", async () => {
      spawnErrorCommands.add("npm install -g expect-cli@latest");

      await runInit({ yes: true });

      expect(failSpy).toHaveBeenCalled();
    });

    it("does not call prompts in non-interactive mode", async () => {
      const { prompts } = await import("../src/utils/prompts");

      await runInit({ yes: true });

      expect(prompts).not.toHaveBeenCalled();
    });
  });
});
