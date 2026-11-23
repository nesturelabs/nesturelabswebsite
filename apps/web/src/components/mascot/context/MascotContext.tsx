"use client";

import { useEffect, useState } from "react";
import { mascotBus } from "../engine/bus";

/**
 * Lets a section push live state (filter, open-accordion id, ...) into the
 * mascot engine without the engine reaching into component internals.
 */
export function useMascotSection(id: string, meta?: Record<string, unknown>) {
  useEffect(() => {
    mascotBus.setMeta(id, meta);
    return () => mascotBus.setMeta(id, undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, JSON.stringify(meta)]);
}

/** Reads live state the mascot engine publishes (e.g. the bug-catch counter). */
export function useMascotMeta<T>(id: string): T | undefined {
  const [meta, setMeta] = useState<T | undefined>(() => mascotBus.getMeta<T>(id));
  useEffect(() => mascotBus.subscribe(() => setMeta(mascotBus.getMeta<T>(id))), [id]);
  return meta;
}
