import { describe, expect, it } from "vitest";
import {
  HttpError,
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
} from "./errors";

describe("HttpError", () => {
  it("stores status code and message", () => {
    const err = new HttpError(418, "I'm a teapot");
    expect(err.statusCode).toBe(418);
    expect(err.message).toBe("I'm a teapot");
  });

  it("sets name to HttpError", () => {
    const err = new HttpError(500, "fail");
    expect(err.name).toBe("HttpError");
  });

  it("is an instance of Error", () => {
    const err = new HttpError(404, "not found");
    expect(err).toBeInstanceOf(Error);
  });
});

describe("convenience constructors", () => {
  it("BadRequestError creates 400", () => {
    const err = BadRequestError("bad input");
    expect(err).toBeInstanceOf(HttpError);
    expect(err.statusCode).toBe(400);
    expect(err.message).toBe("bad input");
  });

  it("UnauthorizedError creates 401", () => {
    const err = UnauthorizedError("no auth");
    expect(err.statusCode).toBe(401);
    expect(err.message).toBe("no auth");
  });

  it("ForbiddenError creates 403", () => {
    const err = ForbiddenError("denied");
    expect(err.statusCode).toBe(403);
    expect(err.message).toBe("denied");
  });

  it("NotFoundError creates 404", () => {
    const err = NotFoundError("missing");
    expect(err.statusCode).toBe(404);
    expect(err.message).toBe("missing");
  });
});
