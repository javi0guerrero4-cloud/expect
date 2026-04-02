export type { SavedFlow, SavedFlowStep } from "@expect/shared/models";

export interface SavedFlowFileData {
  formatVersion: number;
  title: string;
  description: string;
  slug: string;
  savedTargetScope: string;
  savedTargetDisplayName: string;
  selectedCommit?: string;
  flow: {
    title: string;
    userInstruction: string;
    steps: Array<{
      id: string;
      title: string;
      instruction: string;
      expectedOutcome: string;
    }>;
  };
  environment: {
    baseUrl: string;
    cookies: boolean;
  };
}
