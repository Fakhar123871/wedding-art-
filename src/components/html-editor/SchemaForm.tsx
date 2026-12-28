"use client";

/**
 * Schema-driven form renderer for the HTML invitation editor.
 * Everything — sections, fields, conditionals, repeatable rows and the
 * nested schedule repeat — is derived from the template schema; there is
 * no Haveli-specific form code here.
 */

import { Plus, Trash2 } from "lucide-react";
import type {
  HtmlField,
  HtmlRepeatSection,
  HtmlSchemaSection,
  HtmlTemplateSchema,
} from "@/data/html-schemas/haveli";
import { getJsonPath } from "@/lib/json-path";
import type { JsonObject, JsonValue } from "@/lib/json-path";
import {
  isFieldVisible,
  isPlainObject,
  sectionNavLabels,
  sectionProgress,
} from "@/lib/html-draft";
import { cn } from "@/lib/utils";
import { Field } from "@/components/ui/Field";

type ChangeHandler = (path: string, value: JsonValue) => void;
type ItemHandler = (path: string, newItem: JsonObject) => void;
type RemoveHandler = (path: string, index: number) => void;

type SchemaFormProps = {
  schema: HtmlTemplateSchema;
  draft: JsonObject;
  onFieldChange: ChangeHandler;
  onAddItem: ItemHandler;
  onRemoveItem: RemoveHandler;
};

/* ------------------------------------------------------------------ */
/* Field row                                                           */
/* ------------------------------------------------------------------ */

type FieldRowProps = {
  field: HtmlField;
  container: JsonValue;
  idBase: string;
  fullPath: string;
  onChange: ChangeHandler;
};

function fieldId(idBase: string, path: string): string {
  return `${idBase}-${path.replace(/[^a-zA-Z0-9]+/g, "-")}`;
}

function FieldRow({ field, container, idBase, fullPath, onChange }: FieldRowProps) {
  if (!isFieldVisible(field, container)) return null;

  const raw = getJsonPath(container, field.path);
  const id = fieldId(idBase, field.path);
  const textValue =
    typeof raw === "string" ? raw : raw === null || raw === undefined ? "" : String(raw);
  const optional = field.default === "";

  if (field.type === "toggle") {
    const on = raw === true;
    return (
      <div className="flex items-center justify-between gap-3 border border-ink/10 bg-white/60 px-3.5 py-2.5">
        <label htmlFor={id} className="cursor-pointer font-sans text-[0.78rem] font-light text-ink">
          {field.label}
        </label>
        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={on}
          onClick={() => onChange(fullPath, !on)}
          className={cn(
            "relative h-[22px] w-10 shrink-0 rounded-full border transition-colors duration-300",
            on ? "border-gold-deep bg-gold" : "border-ink/25 bg-cream",
          )}
        >
          <span
            className={cn(
              "absolute top-[2px] h-4 w-4 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.25)] transition-all duration-300",
              on ? "left-[calc(100%-18px)]" : "left-[2px]",
            )}
          />
        </button>
      </div>
    );
  }

  if (field.type === "select") {
    return (
      <Field label={field.label} htmlFor={id}>
        <select
          id={id}
          className="input-lux"
          value={textValue}
          onChange={(event) => onChange(fullPath, event.target.value)}
        >
          {field.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </Field>
    );
  }

  if (field.type === "textarea") {
    return (
      <Field label={field.label} htmlFor={id} optional={optional}>
        <textarea
          id={id}
          rows={3}
          maxLength={field.max}
          placeholder={field.placeholder}
          className="input-lux resize-y"
          value={textValue}
          onChange={(event) => onChange(fullPath, event.target.value)}
        />
      </Field>
    );
  }

  if (field.type === "number") {
    return (
      <Field label={field.label} htmlFor={id}>
        <input
          id={id}
          type="number"
          className="input-lux"
          min={field.min}
          max={field.max}
          step={field.step}
          value={typeof raw === "number" ? String(raw) : typeof raw === "string" ? raw : ""}
          onChange={(event) => {
            const next = event.target.value;
            if (next === "") {
              onChange(fullPath, "");
              return;
            }
            const parsed = Number(next);
            onChange(fullPath, Number.isFinite(parsed) ? parsed : "");
          }}
          onBlur={(event) => {
            // An emptied numeric field falls back to the template default.
            if (event.target.value === "" && typeof field.default === "number") {
              onChange(fullPath, field.default);
            }
          }}
        />
      </Field>
    );
  }

  if (field.type === "color") {
    const swatch = /^#[0-9a-f]{6}$/i.test(textValue) ? textValue : "#000000";
    return (
      <Field label={field.label} htmlFor={id} optional={optional}>
        <div className="flex items-center gap-2">
          <input
            id={id}
            type="color"
            value={swatch}
            onChange={(event) => onChange(fullPath, event.target.value)}
            className="h-[42px] w-12 shrink-0 cursor-pointer border border-ink/15 bg-white p-1"
          />
          <input
            type="text"
            className="input-lux"
            value={textValue}
            placeholder="#8E1B3A"
            maxLength={7}
            onChange={(event) => onChange(fullPath, event.target.value)}
          />
        </div>
      </Field>
    );
  }

  if (field.type === "image") {
    return (
      <Field label={field.label} htmlFor={id} optional={optional}>
        <div className="flex items-center gap-2">
          {textValue ? (
            <span
              aria-hidden
              className="h-[42px] w-[42px] shrink-0 rounded border border-ink/10 bg-cream bg-cover bg-center"
              style={{ backgroundImage: `url(${textValue})` }}
            />
          ) : null}
          <input
            id={id}
            type="text"
            className="input-lux"
            maxLength={field.max}
            placeholder={field.placeholder ?? "/images/…"}
            value={textValue}
            onChange={(event) => onChange(fullPath, event.target.value)}
          />
        </div>
      </Field>
    );
  }

  // text | date | time | phone | font
  const dateInvalid =
    field.type === "date" && textValue !== "" && !/^\d{4}-\d{2}-\d{2}$/.test(textValue);
  const mapInvalid =
    field.path === "map" &&
    textValue !== "" &&
    !/^https:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl\/maps)\//i.test(textValue) &&
    !/^https:\/\/(www\.)?google\.[a-z.]+\/maps\?/i.test(textValue);
  const inputType = field.type === "phone" ? "tel" : field.type === "font" ? "text" : field.type;

  return (
    <Field
      label={field.label}
      htmlFor={id}
      optional={optional}
      error={
        dateInvalid
          ? "Enter a valid date (YYYY-MM-DD)."
          : mapInvalid
            ? "Use a valid https Google Maps link (maps.google.com / google.com/maps / maps.app.goo.gl)."
            : undefined
      }
    >
      <input
        id={id}
        type={inputType}
        className="input-lux"
        maxLength={field.max}
        placeholder={field.placeholder}
        value={textValue}
        onChange={(event) => onChange(fullPath, event.target.value)}
      />
    </Field>
  );
}

/* ------------------------------------------------------------------ */
/* Repeatable block (top-level and nested, e.g. events → schedule)     */
/* ------------------------------------------------------------------ */

type RepeatBlockProps = {
  section: HtmlRepeatSection;
  basePath: string;
  idBase: string;
  items: JsonValue[];
  onFieldChange: ChangeHandler;
  onAddItem: ItemHandler;
  onRemoveItem: RemoveHandler;
  nested?: boolean;
};

function AddButton({
  label,
  onClick,
  disabled,
  className,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex items-center justify-center gap-1.5 border border-ink/20 px-3 py-1.5 font-sans text-[0.55rem] uppercase tracking-[0.14em] text-stone transition hover:border-ink hover:bg-ink hover:text-ivory disabled:pointer-events-none disabled:opacity-40",
        className,
      )}
    >
      <Plus className="h-3 w-3" /> {label}
    </button>
  );
}

function RepeatBlock({
  section,
  basePath,
  idBase,
  items,
  onFieldChange,
  onAddItem,
  onRemoveItem,
  nested = false,
}: RepeatBlockProps) {
  const min = section.minItems ?? 0;
  const max = section.maxItems;
  const atMax = max !== undefined && items.length >= max;
  const addLabel = `Add ${section.itemLabel.toLowerCase()}`;

  return (
    <div className={cn(nested && "mt-4 border-t border-ink/10 pt-3.5")}>
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <p className="font-sans text-[0.58rem] uppercase tracking-[0.18em] text-stone">
          {section.label}
          {items.length > 0 && <span className="ml-1.5 text-mist">{items.length}</span>}
        </p>
        <AddButton label={addLabel} onClick={() => onAddItem(basePath, section.newItem)} disabled={atMax} />
      </div>

      {items.length === 0 ? (
        <div className="border border-dashed border-ink/20 bg-white/40 px-4 py-6 text-center">
          <p className="font-serif text-sm italic text-mist">
            No {section.label.toLowerCase()} yet.
          </p>
          <div className="mt-3 flex justify-center">
            <AddButton
              label={addLabel}
              onClick={() => onAddItem(basePath, section.newItem)}
              disabled={atMax}
              className="px-5 py-2"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, index) => {
            const itemPath = `${basePath}[${index}]`;
            const itemObject: JsonObject = isPlainObject(item) ? item : {};
            return (
              <div key={index} className="border border-ink/10 bg-white/70 p-3.5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <p className="font-sans text-[0.55rem] uppercase tracking-[0.16em] text-gold-deep">
                    {section.itemLabel} {index + 1}
                  </p>
                  <button
                    type="button"
                    aria-label={`Remove ${section.itemLabel} ${index + 1}`}
                    disabled={items.length <= min}
                    onClick={() => onRemoveItem(basePath, index)}
                    className="flex h-6 w-6 items-center justify-center border border-ink/10 text-mist transition hover:border-[#9b3f33] hover:text-[#9b3f33] disabled:pointer-events-none disabled:opacity-30"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {section.itemFields.map((field) => (
                    <FieldRow
                      key={field.path}
                      field={field}
                      container={itemObject}
                      idBase={`${idBase}-i${index}`}
                      fullPath={`${itemPath}.${field.path}`}
                      onChange={onFieldChange}
                    />
                  ))}
                </div>

                {section.itemRepeats?.map((childRepeat) => {
                  const childValue = getJsonPath(itemObject, childRepeat.path);
                  return (
                    <RepeatBlock
                      key={childRepeat.path}
                      section={childRepeat}
                      basePath={`${itemPath}.${childRepeat.path}`}
                      idBase={`${idBase}-i${index}-${childRepeat.path}`}
                      items={Array.isArray(childValue) ? childValue : []}
                      onFieldChange={onFieldChange}
                      onAddItem={onAddItem}
                      onRemoveItem={onRemoveItem}
                      nested
                    />
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Form                                                                */
/* ------------------------------------------------------------------ */

function FormSection({
  section,
  label,
  index,
  draft,
  onFieldChange,
  onAddItem,
  onRemoveItem,
}: {
  section: HtmlSchemaSection;
  label: string;
  index: number;
  draft: JsonObject;
  onFieldChange: ChangeHandler;
  onAddItem: ItemHandler;
  onRemoveItem: RemoveHandler;
}) {
  const progress = sectionProgress(section, draft);
  let countLabel: string;
  if (section.kind === "fields") {
    countLabel = `${progress.filled}/${progress.total}`;
  } else {
    const value = getJsonPath(draft, section.path);
    const count = Array.isArray(value) ? value.length : 0;
    countLabel = `${count} added`;
  }

  return (
    <section id={`html-sec-${index}`} className="scroll-mt-2">
      <div className="mb-3.5 flex items-baseline justify-between gap-3 border-b border-ink/15 pb-2">
        <h2 className="font-serif text-lg leading-none text-ink">{label}</h2>
        <span className="shrink-0 font-sans text-[0.52rem] uppercase tracking-[0.16em] text-mist tabular-nums">
          {countLabel}
        </span>
      </div>

      {section.kind === "fields" ? (
        <div className="grid gap-3.5">
          {section.fields.map((field) => (
            <FieldRow
              key={field.path}
              field={field}
              container={draft}
              idBase={`sec${index}`}
              fullPath={field.path}
              onChange={onFieldChange}
            />
          ))}
        </div>
      ) : (
        <RepeatBlock
          section={section}
          basePath={section.path}
          idBase={`sec${index}`}
          items={(() => {
            const value = getJsonPath(draft, section.path);
            return Array.isArray(value) ? value : [];
          })()}
          onFieldChange={onFieldChange}
          onAddItem={onAddItem}
          onRemoveItem={onRemoveItem}
        />
      )}
    </section>
  );
}

export function SchemaForm({
  schema,
  draft,
  onFieldChange,
  onAddItem,
  onRemoveItem,
}: SchemaFormProps) {
  const labels = sectionNavLabels(schema);
  return (
    <div className="space-y-9">
      {schema.sections.map((section, index) => (
        <FormSection
          key={index}
          section={section}
          label={labels[index]}
          index={index}
          draft={draft}
          onFieldChange={onFieldChange}
          onAddItem={onAddItem}
          onRemoveItem={onRemoveItem}
        />
      ))}
    </div>
  );
}
