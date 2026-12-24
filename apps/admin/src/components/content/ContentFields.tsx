"use client";

import { useState } from "react";
import { Button, Input, Textarea, FieldLabel } from "@nesturelabs/ui";
import { fieldConfig, itemSummary, labelFor, newItemFor } from "./contentConfig";

/**
 * A generic editor for the site-content JSON. Every leaf in `siteContentSchema`
 * is a string, arrays hold either strings or flat string objects, and nesting
 * never goes deeper than `company.social` — so walking the value itself is
 * enough to render the whole thing, and any field added to the schema later
 * shows up here automatically instead of silently staying JSON-only.
 *
 * `path` has array indices stripped (`services.description`, not
 * `services.0.description`) so one entry in FIELDS covers every item in a list.
 */
export function ValueEditor({
  path,
  value,
  onChange,
}: {
  path: string;
  value: unknown;
  onChange: (next: unknown) => void;
}) {
  if (typeof value === "string") {
    const config = fieldConfig(path);
    return (
      <>
        {config?.options ? (
          <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full rounded-lg border border-border bg-[#121214] px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-accent"
          >
            {config.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        ) : config?.multiline ? (
          <Textarea rows={3} value={value} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <Input value={value} onChange={(e) => onChange(e.target.value)} />
        )}
        {config?.help && <p className="mt-1.5 text-xs text-[#71717A]">{config.help}</p>}
      </>
    );
  }

  if (Array.isArray(value)) {
    return <ListEditor path={path} items={value} onChange={onChange} />;
  }

  if (value && typeof value === "object") {
    return <ObjectEditor path={path} value={value as Record<string, unknown>} onChange={onChange} />;
  }

  return null;
}

export function ObjectEditor({
  path,
  value,
  onChange,
}: {
  path: string;
  value: Record<string, unknown>;
  onChange: (next: Record<string, unknown>) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      {Object.entries(value).map(([key, child]) => {
        const childPath = path ? `${path}.${key}` : key;
        const isNested = child !== null && typeof child === "object";
        return (
          <div key={key}>
            <FieldLabel>{labelFor(childPath, key)}</FieldLabel>
            <div className={isNested ? "rounded-lg border border-[#26262B] p-3.5" : undefined}>
              <ValueEditor
                path={childPath}
                value={child}
                onChange={(next) => onChange({ ...value, [key]: next })}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ListEditor({
  path,
  items,
  onChange,
}: {
  path: string;
  items: unknown[];
  onChange: (next: unknown[]) => void;
}) {
  const replace = (index: number, next: unknown) =>
    onChange(items.map((item, i) => (i === index ? next : item)));
  const remove = (index: number) => onChange(items.filter((_, i) => i !== index));
  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const config = fieldConfig(path);

  return (
    <div className="flex flex-col gap-2">
      {config?.help && <p className="text-xs text-[#71717A]">{config.help}</p>}

      {items.length === 0 && <p className="text-xs text-[#71717A]">Nothing here yet.</p>}

      {items.map((item, index) => (
        <ListRow
          key={index}
          path={path}
          item={item}
          index={index}
          isFirst={index === 0}
          isLast={index === items.length - 1}
          onChange={(next) => replace(index, next)}
          onRemove={() => remove(index)}
          onMove={(delta) => move(index, delta)}
        />
      ))}

      <div>
        <Button type="button" variant="ghost" onClick={() => onChange([...items, newItemFor(path)])}>
          Add item
        </Button>
      </div>
    </div>
  );
}

function ListRow({
  path,
  item,
  index,
  isFirst,
  isLast,
  onChange,
  onRemove,
  onMove,
}: {
  path: string;
  item: unknown;
  index: number;
  isFirst: boolean;
  isLast: boolean;
  onChange: (next: unknown) => void;
  onRemove: () => void;
  onMove: (delta: number) => void;
}) {
  // Plain strings stay inline — a collapsible panel per tag would be noise.
  if (typeof item === "string") {
    return (
      <div className="flex items-center gap-2">
        <Input value={item} onChange={(e) => onChange(e.target.value)} />
        <RowControls isFirst={isFirst} isLast={isLast} onMove={onMove} onRemove={onRemove} />
      </div>
    );
  }

  return <CollapsibleRow
    path={path}
    item={item}
    index={index}
    isFirst={isFirst}
    isLast={isLast}
    onChange={onChange}
    onRemove={onRemove}
    onMove={onMove}
  />;
}

function CollapsibleRow({
  path,
  item,
  index,
  isFirst,
  isLast,
  onChange,
  onRemove,
  onMove,
}: {
  path: string;
  item: unknown;
  index: number;
  isFirst: boolean;
  isLast: boolean;
  onChange: (next: unknown) => void;
  onRemove: () => void;
  onMove: (delta: number) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-lg border border-[#26262B] bg-[#0E0E10]">
      <div className="flex items-center gap-2 px-3 py-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex min-w-0 flex-1 items-center gap-2 text-left text-sm text-[#F5F5F5]"
        >
          <span className="text-[#71717A]">{open ? "▾" : "▸"}</span>
          <span className="truncate">{itemSummary(item, index)}</span>
        </button>
        <RowControls isFirst={isFirst} isLast={isLast} onMove={onMove} onRemove={onRemove} />
      </div>
      {open && (
        <div className="border-t border-[#26262B] p-3.5">
          <ValueEditor path={path} value={item} onChange={onChange} />
        </div>
      )}
    </div>
  );
}

function RowControls({
  isFirst,
  isLast,
  onMove,
  onRemove,
}: {
  isFirst: boolean;
  isLast: boolean;
  onMove: (delta: number) => void;
  onRemove: () => void;
}) {
  const iconClass =
    "rounded-md border border-[#26262B] px-2 py-1 text-xs text-[#A1A1AA] transition-colors hover:border-[#E50914] disabled:opacity-30 disabled:hover:border-[#26262B]";
  return (
    <div className="flex flex-none items-center gap-1">
      <button type="button" className={iconClass} onClick={() => onMove(-1)} disabled={isFirst} aria-label="Move up">
        ↑
      </button>
      <button type="button" className={iconClass} onClick={() => onMove(1)} disabled={isLast} aria-label="Move down">
        ↓
      </button>
      <button
        type="button"
        className="rounded-md border border-[#4A1A1D] bg-[#2A1012] px-2 py-1 text-xs text-[#FF6B6B] transition-colors hover:bg-[#3A1317]"
        onClick={onRemove}
        aria-label="Remove"
      >
        ✕
      </button>
    </div>
  );
}
