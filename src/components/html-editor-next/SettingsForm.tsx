"use client";

/**
 * Dark settings renderer for the new editor's Contents panel.
 *
 * It renders the same schema model as the old editor's SchemaForm and calls
 * the same draft handlers; only the presentation is new. No schema fields
 * are invented: everything comes from the template schema.
 */

import { Plus, Trash2 } from "lucide-react";
import type {
  HtmlField,
  HtmlRepeatSection,
  HtmlSchemaSection,
  HtmlTemplateSchema,
} from "@/data/html-schemas/haveli";
import { isFieldVisible, isPlainObject } from "@/lib/html-draft";
import { getJsonPath } from "@/lib/json-path";
import type { JsonObject, JsonValue } from "@/lib/json-path";
import { cn } from "@/lib/utils";

type OnField = (path: string, value: JsonValue) => void;
type OnAdd = (path: string, item: JsonObject) => void;
type OnRemove = (path: string, index: number) => void;

const inputClass =
  "w-full rounded-lg border border-white/12 bg-[#1f1b17] px-3 py-2 text-[0.72rem] text-ivory placeholder:text-ivory/25 outline-none transition focus:border-[#D9A441]/60 disabled:opacity-50";

function FieldRow({
  field,
  container,
  idBase,
  fullPath,
  onField,
}: {
  field: HtmlField;
  container: JsonValue;
  idBase: string;
  fullPath: string;
  onField: OnField;
}) {
  if (!isFieldVisible(field, container)) return null;
  const raw = getJsonPath(container, field.path);
  const id = `${idBase}-${field.path.replace(/[^a-zA-Z0-9]+/g, "-")}`;
  const textValue = typeof raw === "string" ? raw : raw === null || raw === undefined ? "" : String(raw);

  if (field.type === "toggle") {
    const on = raw === true;
    return (
      <div className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2">
        <label htmlFor={id} className="cursor-pointer text-[0.68rem] font-light text-ivory/75">
          {field.label}
        </label>
        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={on}
          onClick={() => onField(fullPath, !on)}
          className={cn(
            "relative h-[20px] w-9 shrink-0 rounded-full border transition-colors duration-300",
            on ? "border-[#D9A441] bg-[#D9A441]" : "border-white/25 bg-white/10",
          )}
        >
          <span
            className={cn(
              "absolute top-[2px] h-3.5 w-3.5 rounded-full bg-white shadow transition-all duration-300",
              on ? "left-[calc(100%-16px)]" : "left-[2px]",
            )}
          />
        </button>
      </div>
    );
  }

  if (field.type === "select") {
    return (
      <label htmlFor={id} className="block">
        <span className="mb-1 block text-[0.5rem] uppercase tracking-[0.14em] text-ivory/40">{field.label}</span>
        <select id={id} value={textValue} onChange={(event) => onField(fullPath, event.target.value)} className={inputClass}>
          {field.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    );
  }

  if (field.type === "textarea") {
    return (
      <label htmlFor={id} className="block">
        <span className="mb-1 block text-[0.5rem] uppercase tracking-[0.14em] text-ivory/40">{field.label}</span>
        <textarea
          id={id}
          rows={3}
          maxLength={field.max}
          placeholder={field.placeholder}
          value={textValue}
          onChange={(event) => onField(fullPath, event.target.value)}
          className={`${inputClass} resize-y`}
        />
      </label>
    );
  }

  if (field.type === "number") {
    return (
      <label htmlFor={id} className="block">
        <span className="mb-1 block text-[0.5rem] uppercase tracking-[0.14em] text-ivory/40">{field.label}</span>
        <input
          id={id}
          type="number"
          min={field.min}
          max={field.max}
          step={field.step}
          value={typeof raw === "number" ? String(raw) : typeof raw === "string" ? raw : ""}
          onChange={(event) => {
            const next = event.target.value;
            const parsed = Number(next);
            onField(fullPath, next === "" ? "" : Number.isFinite(parsed) ? parsed : "");
          }}
          className={inputClass}
        />
      </label>
    );
  }

  if (field.type === "color") {
    const swatch = /^#[0-9a-f]{6}$/i.test(textValue) ? textValue : "#000000";
    return (
      <label htmlFor={id} className="block">
        <span className="mb-1 block text-[0.5rem] uppercase tracking-[0.14em] text-ivory/40">{field.label}</span>
        <span className="flex items-center gap-2">
          <input id={id} type="color" value={swatch} onChange={(event) => onField(fullPath, event.target.value)} className="h-[34px] w-10 shrink-0 cursor-pointer rounded border border-white/12 bg-transparent p-0.5" />
          <input type="text" value={textValue} placeholder="#8E1B3A" maxLength={7} onChange={(event) => onField(fullPath, event.target.value)} className={inputClass} />
        </span>
      </label>
    );
  }

  if (field.type === "image") {
    return (
      <label htmlFor={id} className="block">
        <span className="mb-1 block text-[0.5rem] uppercase tracking-[0.14em] text-ivory/40">{field.label}</span>
        <span className="flex items-center gap-2">
          {textValue ? (
            // eslint-disable-next-line @next/next/no-img-element -- arbitrary template asset path
            <img src={textValue} alt="" className="h-[34px] w-[34px] shrink-0 rounded border border-white/12 bg-white/5 object-cover" />
          ) : null}
          <input id={id} type="text" maxLength={field.max} placeholder={field.placeholder ?? "/images/…"} value={textValue} onChange={(event) => onField(fullPath, event.target.value)} className={inputClass} />
        </span>
      </label>
    );
  }

  // text | date | time | phone | font
  const inputType = field.type === "phone" ? "tel" : field.type === "font" ? "text" : field.type;
  return (
    <label htmlFor={id} className="block">
      <span className="mb-1 block text-[0.5rem] uppercase tracking-[0.14em] text-ivory/40">{field.label}</span>
      <input
        id={id}
        type={inputType}
        maxLength={field.max}
        placeholder={field.placeholder}
        value={textValue}
        onChange={(event) => onField(fullPath, event.target.value)}
        className={inputClass}
      />
    </label>
  );
}

function RepeatBlock({
  section,
  basePath,
  items,
  onField,
  onAdd,
  onRemove,
  nested = false,
}: {
  section: HtmlRepeatSection;
  basePath: string;
  items: JsonValue[];
  onField: OnField;
  onAdd: OnAdd;
  onRemove: OnRemove;
  nested?: boolean;
}) {
  const min = section.minItems ?? 0;
  const atMax = section.maxItems !== undefined && items.length >= section.maxItems;
  const addLabel = `Add ${section.itemLabel.toLowerCase()}`;
  return (
    <div className={cn("rounded-xl border border-white/10 bg-white/[0.02] p-2.5", nested && "mt-2.5 border-white/8")}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-[0.5rem] uppercase tracking-[0.16em] text-ivory/40">
          {section.label} {items.length > 0 && <span className="text-ivory/25">{items.length}</span>}
        </p>
        <button
          type="button"
          onClick={() => onAdd(basePath, section.newItem)}
          disabled={atMax}
          className="flex items-center gap-1 rounded-md border border-white/15 px-2 py-1 text-[0.5rem] uppercase tracking-[0.1em] text-ivory/60 transition hover:border-[#D9A441]/50 hover:text-ivory disabled:opacity-30"
        >
          <Plus className="h-2.5 w-2.5" /> {addLabel}
        </button>
      </div>
      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-white/12 px-3 py-3 text-center text-[0.6rem] italic text-ivory/30">
          No {section.label.toLowerCase()} yet.
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((item, index) => {
            const itemPath = `${basePath}[${index}]`;
            const itemObject: JsonObject = isPlainObject(item) ? item : {};
            return (
              <div key={index} className="rounded-lg border border-white/10 bg-[#1b1713] p-2.5">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[0.48rem] uppercase tracking-[0.14em] text-[#D9A441]/80">
                    {section.itemLabel} {index + 1}
                  </p>
                  <button
                    type="button"
                    aria-label={`Remove ${section.itemLabel} ${index + 1}`}
                    disabled={items.length <= min}
                    onClick={() => onRemove(basePath, index)}
                    className="flex h-5 w-5 items-center justify-center rounded border border-white/10 text-ivory/35 transition hover:border-[#9b3f33] hover:text-[#c05a4c] disabled:opacity-30"
                  >
                    <Trash2 className="h-2.5 w-2.5" />
                  </button>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {section.itemFields.map((field) => (
                    <FieldRow key={field.path} field={field} container={itemObject} idBase={`${section.path}-${index}`} fullPath={`${itemPath}.${field.path}`} onField={onField} />
                  ))}
                </div>
                {section.itemRepeats?.map((child) => {
                  const childValue = getJsonPath(itemObject, child.path);
                  return (
                    <RepeatBlock
                      key={child.path}
                      section={child}
                      basePath={`${itemPath}.${child.path}`}
                      items={Array.isArray(childValue) ? childValue : []}
                      onField={onField}
                      onAdd={onAdd}
                      onRemove={onRemove}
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

export function SettingsForm({
  schema,
  draft,
  onField,
  onAdd,
  onRemove,
}: {
  schema: HtmlTemplateSchema;
  draft: JsonObject;
  onField: OnField;
  onAdd: OnAdd;
  onRemove: OnRemove;
}) {
  return (
    <div className="space-y-4">
      {schema.sections.map((section: HtmlSchemaSection, index) =>
        section.kind === "fields" ? (
          <div key={index} className="space-y-2">
            {section.fields.map((field) => (
              <FieldRow key={field.path} field={field} container={draft} idBase={`s${index}`} fullPath={field.path} onField={onField} />
            ))}
          </div>
        ) : (
          <RepeatBlock
            key={index}
            section={section}
            basePath={section.path}
            items={(() => {
              const value = getJsonPath(draft, section.path);
              return Array.isArray(value) ? value : [];
            })()}
            onField={onField}
            onAdd={onAdd}
            onRemove={onRemove}
          />
        ),
      )}
    </div>
  );
}
