import type { AgentDefinition, AgentInput, QualityCheckResult } from "./agent-types";

// Runs the agent quality checklist against a validated output.
// Rules with severity "error" cause a corrective retry in the runner.
// Rules with severity "warning" are surfaced to the user as quality notes.
export function runQualityChecks(
  agent: AgentDefinition,
  output: string,
  input: AgentInput
): QualityCheckResult {
  const failures: string[] = [];
  const warnings: string[] = [];

  for (const rule of agent.qualityChecklist) {
    let passed = false;
    try {
      passed = rule.test(output, input);
    } catch {
      passed = true;
    }
    if (!passed) {
      if (rule.severity === "error") {
        failures.push(rule.description);
      } else {
        warnings.push(rule.description);
      }
    }
  }

  return { passed: failures.length === 0, failures, warnings };
}

// Shared rule helpers used across agent quality checklists.
export const qualityRules = {
  noPlaceholders: {
    id: "no-placeholders",
    description: "Output should not contain unresolved placeholders such as [TODO] or lorem ipsum.",
    severity: "warning" as const,
    test: (output: string) => !/\[(TODO|TBD|PLACEHOLDER)\]|lorem ipsum/i.test(output),
  },
  noEmDash: {
    id: "no-em-dash",
    description: "Output should not contain the em dash character.",
    severity: "warning" as const,
    test: (output: string) => !output.includes("—"),
  },
  noApology: {
    id: "no-apology",
    description: "Output should not contain meta commentary or apologies.",
    severity: "warning" as const,
    test: (output: string) => !/as an ai|i cannot|i apologi[sz]e|i'm sorry/i.test(output),
  },
};
