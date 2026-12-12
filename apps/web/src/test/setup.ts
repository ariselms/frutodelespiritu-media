import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import axe, { type AxeResults, type RunOptions } from "axe-core";
import { afterEach, expect } from "vitest";

afterEach(() => {
  cleanup();
});

const WCAG_508_RUN_OPTIONS: RunOptions = {
  runOnly: {
    type: "tag",
    values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "section508"],
  },
};

export async function runSection508AxeAudit(
  container: Element,
): Promise<AxeResults> {
  return axe.run(container, WCAG_508_RUN_OPTIONS);
}

expect.extend({
  toHaveNoViolations(results: AxeResults) {
    const violations = results.violations ?? [];
    if (violations.length === 0) {
      return {
        pass: true,
        message: () => "Expected accessibility violations, but found none.",
      };
    }

    const formatted = violations
      .map((violation) => {
        const nodes = violation.nodes.map((node) => node.html).join("\n    ");
        return `- [${violation.id}] (${violation.impact ?? "unknown"}): ${violation.help}\n    ${nodes}`;
      })
      .join("\n");

    return {
      pass: false,
      message: () =>
        `Expected zero WCAG 2.1 AA / Section 508 axe violations, found ${violations.length}:\n${formatted}`,
    };
  },
});

declare module "vitest" {
  interface Matchers<
    R extends void | Promise<void> = void | Promise<void>,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    T = unknown,
  > {
    toHaveNoViolations(): R;
  }
}
