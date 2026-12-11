import { expect, it } from "vitest";

import manifest from "@/app/manifest";
import sitemap from "@/app/sitemap";
import { personData } from "@/shared/config/content/person";

it("uses the profile name in the installable app and lists its canonical homepage", () => {
  expect(manifest()).toMatchObject({
    name: `${personData.nameRu} — ${personData.roleLine}`,
    start_url: "/",
    lang: "ru",
  });
  expect(sitemap().map(({ url }) => url)).toEqual([personData.url]);
});
