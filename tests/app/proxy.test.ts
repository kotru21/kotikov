// @vitest-environment node
import { NextRequest } from "next/server";
import { afterEach, expect, it, vi } from "vitest";

import { proxy } from "@/proxy";

afterEach(() => vi.unstubAllEnvs());

it("sends a fresh nonce for each document and requires it in the script policy", () => {
  vi.stubEnv("NODE_ENV", "production");
  const request = new NextRequest("https://ktkv.me/");
  const response = proxy(request);
  const nonce = response.headers.get("x-middleware-request-x-nonce");
  const policy = response.headers.get("Content-Security-Policy");
  expect(nonce).toBeTruthy();
  expect(policy).toContain(`'nonce-${nonce}'`);
  expect(policy).toEqual(response.headers.get("x-middleware-request-content-security-policy"));
  expect(policy).not.toContain("'unsafe-eval'");
  expect(proxy(request).headers.get("x-middleware-request-x-nonce")).not.toEqual(nonce);
});

it("allows hot reload in development", () => {
  vi.stubEnv("NODE_ENV", "development");
  const response = proxy(new NextRequest("http://localhost:3000/"));
  const policy = response.headers.get("Content-Security-Policy");
  expect(policy).toContain("'unsafe-eval'");
  expect(policy).toContain("ws: wss:");
});
