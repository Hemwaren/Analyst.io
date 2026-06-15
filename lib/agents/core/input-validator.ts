import type {
  AgentInput,
  AgentInputField,
  FieldError,
  InputValidationResult,
} from "./agent-types";

// Validates raw user input against an agent input schema.
// Unknown fields are dropped so only declared fields ever reach a prompt.
export function validateAgentInput(
  schema: AgentInputField[],
  input: AgentInput | null | undefined
): InputValidationResult {
  const errors: FieldError[] = [];
  const cleaned: AgentInput = {};
  const source = input ?? {};

  for (const field of schema) {
    const raw = source[field.name];

    if (field.type === "json") {
      if (raw === undefined || raw === null) {
        if (field.required) {
          errors.push({ field: field.name, message: `${field.label} is required.` });
        }
        continue;
      }
      if (typeof raw !== "object") {
        errors.push({ field: field.name, message: `${field.label} must be structured data.` });
        continue;
      }
      cleaned[field.name] = raw;
      continue;
    }

    if (field.type === "number") {
      const num =
        typeof raw === "number" ? raw : typeof raw === "string" && raw.trim() !== "" ? Number(raw) : NaN;
      if (Number.isNaN(num)) {
        if (field.required) {
          errors.push({ field: field.name, message: `${field.label} is required.` });
        }
        continue;
      }
      if (field.min !== undefined && num < field.min) {
        errors.push({ field: field.name, message: `${field.label} must be at least ${field.min}.` });
        continue;
      }
      if (field.max !== undefined && num > field.max) {
        errors.push({ field: field.name, message: `${field.label} must be at most ${field.max}.` });
        continue;
      }
      cleaned[field.name] = num;
      continue;
    }

    // text, textarea, select
    const value = typeof raw === "string" ? raw.trim() : raw === undefined || raw === null ? "" : String(raw).trim();

    if (!value) {
      if (field.required) {
        errors.push({ field: field.name, message: `${field.label} is required.` });
      }
      continue;
    }

    if (field.minLength !== undefined && value.length < field.minLength) {
      errors.push({
        field: field.name,
        message: `${field.label} must be at least ${field.minLength} characters.`,
      });
      continue;
    }

    const maxLength = field.maxLength ?? 24000;
    if (value.length > maxLength) {
      errors.push({
        field: field.name,
        message: `${field.label} must be at most ${maxLength} characters.`,
      });
      continue;
    }

    if (field.type === "select" && field.options && field.options.length > 0) {
      const allowed = field.options.map((option) => option.value);
      if (!allowed.includes(value)) {
        errors.push({ field: field.name, message: `${field.label} has an invalid selection.` });
        continue;
      }
    }

    cleaned[field.name] = value;
  }

  return { valid: errors.length === 0, errors, cleaned };
}
