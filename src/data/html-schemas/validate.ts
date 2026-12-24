/**
 * Structural validation for HTML template editing schemas (Phase 3.2).
 *
 * Used by the template registry at load time, so an invalid schema fails
 * the dev server / production build instead of shipping a broken editor.
 * Pure and dependency-free: returns a list of human-readable errors.
 */

import type {
  HtmlField,
  HtmlRepeatSection,
  HtmlSchemaSection,
  HtmlTemplateSchema,
} from "@/data/html-schemas/haveli";

const checkFields = (fields: readonly HtmlField[], group: string, errors: string[]): Set<string> => {
  const paths = new Set<string>();
  for (const field of fields) {
    const where = `${group}.${field.path || "(no path)"}`;
    if (!field.path) errors.push(`${group}: field without a path`);
    else if (paths.has(field.path)) errors.push(`${where}: duplicate field path`);
    if (field.path) paths.add(field.path);
    if (!field.label) errors.push(`${where}: missing label`);
    if (!field.group) errors.push(`${where}: missing group`);

    switch (field.type) {
      case "select":
        if (!field.options.length) errors.push(`${where}: select without options`);
        else if (
          field.default !== undefined &&
          !field.options.some((option) => option.value === field.default)
        )
          errors.push(`${where}: default is not one of the options`);
        break;
      case "toggle":
        if (field.default !== undefined && typeof field.default !== "boolean")
          errors.push(`${where}: toggle default must be a boolean`);
        break;
      case "number":
        if (field.default !== undefined && typeof field.default !== "number")
          errors.push(`${where}: number default must be a number`);
        if (field.min !== undefined && field.max !== undefined && field.min > field.max)
          errors.push(`${where}: min is greater than max`);
        break;
      default:
        if (field.default !== undefined && typeof field.default !== "string")
          errors.push(`${where}: ${field.type} default must be a string`);
    }

    if (field.when && field.when.equals === undefined && field.when.notEquals === undefined)
      errors.push(`${where}: when needs equals or notEquals`);
  }
  return paths;
};

const checkSection = (section: HtmlSchemaSection, errors: string[]) => {
  if (!section.group) errors.push("section without a group");

  if (section.kind === "fields") {
    if (!section.fields.length) errors.push(`${section.group}: no fields`);
    const paths = checkFields(section.fields, section.group, errors);
    for (const field of section.fields) {
      if (field.when && !paths.has(field.when.path))
        errors.push(
          `${section.group}.${field.path}: when target "${field.when.path}" is not a field in the same section`,
        );
    }
    return;
  }

  checkRepeat(section, errors);
};

const checkRepeat = (section: HtmlRepeatSection, errors: string[]) => {
  const where = `repeat ${section.group}`;
  if (!section.path) errors.push(`${where}: missing path`);
  if (!section.label) errors.push(`${where}: missing label`);
  if (!section.itemLabel) errors.push(`${where}: missing itemLabel`);
  if (!section.itemFields.length) errors.push(`${where}: no item fields`);
  checkFields(section.itemFields, section.group, errors);
  for (const item of section.defaultItems ?? []) {
    if (!item || typeof item !== "object" || Array.isArray(item))
      errors.push(`${where}: defaultItems must contain objects`);
  }
  if (!section.newItem || typeof section.newItem !== "object" || Array.isArray(section.newItem))
    errors.push(`${where}: newItem must be an object`);
  if (section.minItems !== undefined && section.maxItems !== undefined && section.minItems > section.maxItems)
    errors.push(`${where}: minItems is greater than maxItems`);
  for (const nested of section.itemRepeats ?? []) checkRepeat(nested, errors);
};

export function validateHtmlTemplateSchema(schema: HtmlTemplateSchema): string[] {
  const errors: string[] = [];
  if (!schema.sections.length) errors.push("schema has no sections");
  for (const section of schema.sections) checkSection(section, errors);
  return errors;
}
