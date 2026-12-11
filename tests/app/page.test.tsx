import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";

import Home from "@/app/page";

it("renders employer logos beside their company names in the experience list", () => {
  render(<Home />);
  const jobs = within(screen.getByRole("region", { name: "Опыт работы" }));
  const employers = [
    { name: "hoster.by", logo: "/companies/hoster-by.png" },
    { name: "Innowise", logo: "/companies/innowise.png" },
  ];
  for (const { name, logo } of employers) {
    const heading = jobs.getByRole("heading", { name });
    const image = within(heading).getByRole("presentation");
    expect(image).toHaveAttribute("src", logo);
    expect(image).toHaveAttribute("alt", "");
  }
});
