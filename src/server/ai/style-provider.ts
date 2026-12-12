export type TryOnJobStatus = "queued" | "processing" | "completed" | "failed";

export type TryOnRequest = {
  sourceImageKey: string;
  productImageKeys: string[];
  consentVersion: string;
};

export type TryOnJob = {
  id: string;
  status: TryOnJobStatus;
  outputImageKey?: string;
  errorCode?: "provider_unconfigured" | "invalid_image" | "provider_failed";
};

/** Provider boundary: implementations must run server-side and never expose credentials. */
export interface StyleAiProvider {
  readonly name: string;
  readonly configured: boolean;
  createTryOnJob(request: TryOnRequest): Promise<TryOnJob>;
}

/** Safe development mode. It refuses generation instead of pretending to produce AI output. */
export class DemoStyleAiProvider implements StyleAiProvider {
  readonly name = "demo-unconfigured";
  readonly configured = false;

  async createTryOnJob(_request: TryOnRequest): Promise<TryOnJob> {
    return { id: `demo-${Date.now()}`, status: "failed", errorCode: "provider_unconfigured" };
  }
}

export function getStyleAiProvider(): StyleAiProvider {
  // A real provider adapter will be selected here only after provider review and credentials.
  return new DemoStyleAiProvider();
}
