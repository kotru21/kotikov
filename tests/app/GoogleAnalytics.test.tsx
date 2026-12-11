import { render } from "@testing-library/react";
import Script from "next/script";
import { expect, it, vi } from "vitest";

import { GoogleAnalytics } from "@/app/components/GoogleAnalytics";

vi.mock("next/script", () => ({ default: vi.fn(() => null) }));

it("loads both analytics scripts with the measurement ID and the page nonce", () => {
  render(<GoogleAnalytics measurementId="G-TEST1234" nonce="page-nonce" />);

  const scripts = vi.mocked(Script).mock.calls.map(([props]) => props);
  expect(scripts).toEqual([
    expect.objectContaining({
      src: "https://www.googletagmanager.com/gtag/js?id=G-TEST1234",
      nonce: "page-nonce",
    }),
    expect.objectContaining({
      id: "ga-init",
      nonce: "page-nonce",
      children: expect.stringContaining("gtag('config','G-TEST1234'"),
    }),
  ]);
});
