import { useQuery } from "@tanstack/react-query";
import { detectAvailableAgents, type SupportedAgent } from "@expect/agent";
import { AGENT_PROVIDER_DISPLAY_NAMES } from "@expect/shared/models";

interface AvailableAgent {
  backend: SupportedAgent;
  displayName: string;
  isInstalled: boolean;
}

const ALL_AGENTS = Object.keys(AGENT_PROVIDER_DISPLAY_NAMES) as SupportedAgent[];

export const useAvailableAgents = () =>
  useQuery({
    queryKey: ["available-agents"],
    queryFn: (): AvailableAgent[] => {
      const installed = new Set<SupportedAgent>(detectAvailableAgents());
      return ALL_AGENTS.map((backend) => ({
        backend,
        displayName: AGENT_PROVIDER_DISPLAY_NAMES[backend],
        isInstalled: installed.has(backend),
      }));
    },
    staleTime: 30_000,
  });
