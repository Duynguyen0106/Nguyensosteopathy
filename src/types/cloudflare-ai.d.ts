/**
 * Minimal Workers AI binding typing for the patient Ask route.
 * Full generated types live in gitignored `cloudflare-env.d.ts`
 * (`npm run cf-typegen`).
 */
interface AiBinding {
  run(
    model: string,
    input: Record<string, unknown>,
    options?: { gateway?: { id: string }; returnRawResponse?: boolean },
  ): Promise<unknown>;
}

declare global {
  interface CloudflareEnv {
    AI?: AiBinding;
  }
}

export {};
