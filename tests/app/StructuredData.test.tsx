import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import StructuredData from "@/app/components/StructuredData";
import { personData } from "@/shared/config/content/person";

describe("StructuredData", () => {
  it("identifies the website author and their current role from the dashboard content", () => {
    const { container } = render(<StructuredData />);
    const data = container.querySelector('script[type="application/ld+json"]')?.textContent;
    expect(data).toBeTruthy();
    const personId = `${personData.url}/#person`;
    expect(JSON.parse(data ?? "") as unknown).toMatchObject({
      "@graph": [
        {
          "@type": "Person",
          "@id": personId,
          name: personData.nameRu,
          jobTitle: "SOC-аналитик",
          worksFor: { name: "hoster.by" },
          description: personData.description,
        },
        { "@type": "WebSite", author: { "@id": personId }, url: personData.url },
      ],
    });
  });

  it("encodes a closing script tag within profile text as JSON", async () => {
    vi.resetModules();
    vi.doMock("@/shared/config/content/person", () => ({
      personData: { ...personData, description: "a</script>b" },
    }));
    try {
      const { default: ProfileData } = await import("@/app/components/StructuredData");
      const { container } = render(<ProfileData />);
      expect(container.querySelector("script")?.textContent).toContain("a\\u003c/script>b");
    } finally {
      vi.doUnmock("@/shared/config/content/person");
      vi.resetModules();
    }
  });
});
