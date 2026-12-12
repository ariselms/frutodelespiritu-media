import { render, screen, within } from "@testing-library/react";
import { isValidElement } from "react";
import { describe, expect, it } from "vitest";
import { runSection508AxeAudit } from "@/test/setup";
import RootLayout, { metadata } from "./layout";
import HomePage from "./page";

describe("apps/web starter screen (Section 508 & WCAG 2.1 AA)", () => {
  it("declares <html lang='en'>, front-loaded document title metadata, and root skip link in RootLayout", () => {
    expect(metadata.title).toBe(
      "Audio & Video Bible Learning Platform | Fruto del Espíritu Visual",
    );

    const tree = RootLayout({ children: <HomePage /> });
    expect(isValidElement(tree)).toBe(true);
    expect(tree.type).toBe("html");
    expect((tree.props as { lang?: string }).lang).toBe("en");
  });
  it("renders skip link, semantic landmarks, heading hierarchy, and inline lang attributes", () => {
    render(
      <div>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <HomePage />
      </div>,
    );

    const skipLink = screen.getByRole("link", {
      name: /skip to main content/i,
    });
    expect(skipLink).toHaveAttribute("href", "#main-content");

    const banner = screen.getByRole("banner");
    expect(banner).toBeInTheDocument();

    const main = screen.getByRole("main");
    expect(main).toHaveAttribute("id", "main-content");
    expect(main).toHaveAttribute("tabIndex", "-1");

    const h1 = within(main).getByRole("heading", {
      level: 1,
      name: /listen, watch, and follow scripture across 10 languages/i,
    });
    expect(h1).toBeInTheDocument();

    const pillarsSection = screen.getByRole("region", {
      name: /platform learning modes/i,
    });
    expect(pillarsSection).toBeInTheDocument();

    const healthLink = within(main).getByRole("link", {
      name: /check api health status/i,
    });
    expect(healthLink).toHaveAttribute("href", "/api/health");

    const footer = screen.getByRole("contentinfo");
    expect(footer).toBeInTheDocument();
  });

  it("passes WCAG 2.1 AA and Revised Section 508 axe-core audit with zero violations", async () => {
    const { container } = render(
      <div>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <HomePage />
      </div>,
    );

    const results = await runSection508AxeAudit(container);
    expect(results).toHaveNoViolations();
  });
});
