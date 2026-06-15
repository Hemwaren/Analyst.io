// Core type system for the Analyst.io multi-agent architecture.
//
// Every feature in Analyst.io is powered by a specialised agent module that
// declares its identity, role, goal, input schema, prompt planning logic,
// output structure, and quality checklist. The shared agent runner executes
// the full pipeline:
//
//   User Input -> Input Validation -> Prompt Builder -> Model Call ->
//   Output Validation -> Quality Checker -> Structured Formatter ->
//   Save Agent Run -> Return Final Output

export type AgentId =
  | "brd"
  | "user-story"
  | "gap-analysis"
  | "acceptance-criteria"
  | "rtm"
  | "use-case"
  | "copilot"
  | "slides"
  | "diagram"
  | "datalens"
  | "workspace";

export type AgentInputValue = string | number | boolean | null | undefined | object;
export type AgentInput = Record<string, AgentInputValue>;

export type FieldType = "text" | "textarea" | "select" | "number" | "json";

export interface AgentInputField {
  name: string;
  label: string;
  type: FieldType;
  required: boolean;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  options?: { value: string; label: string }[];
  placeholder?: string;
  helpText?: string;
  rows?: number;
}

export type OutputFormat = "markdown" | "json" | "mermaid" | "drawio-xml";

export interface AgentOutputSpec {
  format: OutputFormat;
  // Markdown: headings that must be present in the response.
  requiredSections?: string[];
  // JSON: top level keys that must be present after parsing.
  requiredKeys?: string[];
  // Minimum length of the trimmed output in characters.
  minLength?: number;
}

export type QualitySeverity = "error" | "warning";

export interface QualityRule {
  id: string;
  description: string;
  severity: QualitySeverity;
  // Returns true when the output passes this rule.
  test: (output: string, input: AgentInput) => boolean;
}

export interface AgentDefinition {
  id: AgentId;
  name: string;
  role: string;
  goal: string;
  // Document type used when the output is saved to the workspace.
  documentType: string;
  estimatedTime: string;
  inputSchema: AgentInputField[];
  // Agent specific prompt planning logic. The shared prompt builder wraps
  // these with the agent identity and global writing standards.
  systemInstructions: (input: AgentInput) => string;
  userPrompt: (input: AgentInput) => string;
  outputSpec: AgentOutputSpec;
  qualityChecklist: QualityRule[];
  temperature?: number;
  maxOutputTokens?: number;
  // Optional structured formatter applied after validation, for example
  // parsing a slide deck JSON payload into a typed object.
  formatOutput?: (normalized: string) => unknown;
}

export interface FieldError {
  field: string;
  message: string;
}

export interface InputValidationResult {
  valid: boolean;
  errors: FieldError[];
  cleaned: AgentInput;
}

export interface OutputValidationResult {
  valid: boolean;
  errors: string[];
  normalized: string;
}

export interface QualityCheckResult {
  passed: boolean;
  failures: string[];
  warnings: string[];
}

export interface AgentRunSuccess {
  success: true;
  output: string;
  formatted?: unknown;
  warnings: string[];
  runId: string | null;
  model: string;
  tokenInput: number | null;
  tokenOutput: number | null;
}

export interface AgentRunFailure {
  success: false;
  error: string;
  statusCode: number;
  fieldErrors?: FieldError[];
  validationErrors?: string[];
  runId?: string | null;
}

export type AgentRunResult = AgentRunSuccess | AgentRunFailure;

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}
