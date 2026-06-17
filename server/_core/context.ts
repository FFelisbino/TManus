import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { HttpError } from "@shared/_core/errors";
import { sdk } from "./sdk";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;

  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    // Expected auth failures (no cookie, invalid session) → treat as unauthenticated.
    // Unexpected infrastructure failures → log so they are visible in server logs.
    const isExpectedAuthError =
      error instanceof HttpError && (error.statusCode === 401 || error.statusCode === 403);
    if (!isExpectedAuthError) {
      console.error("[Context] Unexpected authentication error:", error);
    }
    user = null;
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}
