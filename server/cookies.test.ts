import { describe, expect, it } from "vitest";
import { getSessionCookieOptions } from "./_core/cookies";
import type { Request } from "express";

function fakeReq(overrides: {
  protocol?: string;
  headers?: Record<string, string | string[]>;
}): Request {
  return {
    protocol: overrides.protocol ?? "http",
    headers: overrides.headers ?? {},
  } as Request;
}

describe("getSessionCookieOptions", () => {
  it("sets secure=true for https protocol", () => {
    const opts = getSessionCookieOptions(fakeReq({ protocol: "https" }));
    expect(opts.secure).toBe(true);
  });

  it("sets secure=false for plain http without forwarded header", () => {
    const opts = getSessionCookieOptions(fakeReq({ protocol: "http" }));
    expect(opts.secure).toBe(false);
  });

  it("detects https from x-forwarded-proto header (string)", () => {
    const opts = getSessionCookieOptions(
      fakeReq({
        protocol: "http",
        headers: { "x-forwarded-proto": "https" },
      }),
    );
    expect(opts.secure).toBe(true);
  });

  it("detects https from x-forwarded-proto with comma-separated list", () => {
    const opts = getSessionCookieOptions(
      fakeReq({
        protocol: "http",
        headers: { "x-forwarded-proto": "https, http" },
      }),
    );
    expect(opts.secure).toBe(true);
  });

  it("returns false when x-forwarded-proto is only http", () => {
    const opts = getSessionCookieOptions(
      fakeReq({
        protocol: "http",
        headers: { "x-forwarded-proto": "http" },
      }),
    );
    expect(opts.secure).toBe(false);
  });

  it("always sets httpOnly, path, and sameSite", () => {
    const opts = getSessionCookieOptions(fakeReq({ protocol: "http" }));
    expect(opts.httpOnly).toBe(true);
    expect(opts.path).toBe("/");
    expect(opts.sameSite).toBe("none");
  });
});
