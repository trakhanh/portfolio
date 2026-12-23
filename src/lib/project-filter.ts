"use client";

import { useCallback, useSyncExternalStore } from "react";
import { TECHS, usesTech, type TechId } from "@/data/project-extras";
import type { ProjectItem } from "@/types/portfolio";

/**
 * Which projects are shown, kept in the URL (?phase=product&tech=python). That one
 * choice makes a filtered list shareable, survive a reload, and still be there when
 * the visitor steps back from a case study.
 */
export const PHASES = ["product", "professional", "foundation"] as const;
export type Phase = (typeof PHASES)[number];

export interface ProjectFilter {
  phase: Phase | null;
  tech: TechId | null;
}

const CHANGED = "projectfilterchange";

const subscribe = (cb: () => void) => {
  window.addEventListener("popstate", cb);
  window.addEventListener(CHANGED, cb);
  return () => {
    window.removeEventListener("popstate", cb);
    window.removeEventListener(CHANGED, cb);
  };
};

const matches = (p: ProjectItem, f: ProjectFilter) => (!f.phase || p.phase === f.phase) && (!f.tech || usesTech(p.id, f.tech));

export function useProjectFilter(all: readonly ProjectItem[]) {
  // The prerendered page has no query, so the first paint is always the full list.
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => "");
  const params = new URLSearchParams(search);
  const filter: ProjectFilter = {
    phase: PHASES.find((p) => p === params.get("phase")) ?? null,
    tech: TECHS.find((t) => t.id === params.get("tech"))?.id ?? null,
  };

  const count = (f: ProjectFilter) => all.filter((p) => matches(p, f)).length;

  const setFilter = useCallback(
    (next: ProjectFilter) => {
      // Switching phase must never leave an empty list behind: drop the technology instead.
      const tech = next.tech && all.some((p) => matches(p, next)) ? next.tech : null;
      const { pathname, search: current, hash } = window.location;
      const q = new URLSearchParams(current);
      for (const [k, v] of [["phase", next.phase], ["tech", tech]] as const) {
        if (v) q.set(k, v);
        else q.delete(k);
      }
      const s = q.toString();
      window.history.replaceState(null, "", pathname + (s ? `?${s}` : "") + hash);
      window.dispatchEvent(new Event(CHANGED));
    },
    [all],
  );

  return { filter, setFilter, count, active: !!(filter.phase || filter.tech), items: all.filter((p) => matches(p, filter)) };
}
