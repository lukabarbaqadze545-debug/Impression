import { getCloudflareContext } from "@opennextjs/cloudflare";

type WorkerBindings = {
  INQUIRY_LIMITER?: {
    limit(input: { key: string }): Promise<{ success: boolean }>;
  };
  SITE_ANALYTICS?: {
    writeDataPoint(point: { blobs: string[] }): void;
  };
};

export function workerBindings(): WorkerBindings | undefined {
  try {
    return getCloudflareContext().env as WorkerBindings;
  } catch {
    return undefined;
  }
}
