"use client";

import { useLanguage } from "@/context/LanguageContext";
import type { ProjectMeasurements } from "@/data/project-extras";
import { cn } from "@/lib/utils";

/** Before / after pairs drawn to one scale per pair, always followed by how they were measured. */
export function MeasuredResults({ data }: { data: ProjectMeasurements }) {
  const { ui, locale } = useLanguage();
  return (
    <figure className="mt-8 rounded-2xl border border-mist/10 bg-deep/50 p-5 sm:p-7">
      <figcaption className="text-lg leading-snug font-medium text-white">{ui.measuredTitle}</figcaption>
      <div className="mt-5 divide-y divide-mist/10">
        {data.comparisons.map((m) => {
          const max = Math.max(m.before.value, m.after.value);
          return (
            <div key={m.label.vi} className="py-5 first:pt-0">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-base leading-snug font-medium text-mist">{m.label[locale]}</h3>
                {m.change && <span className="shrink-0 text-lg font-medium text-signal tabular-nums">{m.change}</span>}
              </div>
              <dl className="mt-3 space-y-3">
                {[
                  { side: m.before, name: ui.before, on: false },
                  { side: m.after, name: ui.after, on: true },
                ].map(({ side, name, on }) => (
                  <div key={name}>
                    <dt className="text-sm leading-snug text-silver">
                      <span className={on ? "text-white" : undefined}>{name}:</span> {side.label[locale]}
                    </dt>
                    <dd className="mt-1.5 flex items-center gap-3">
                      <span aria-hidden className="h-2.5 flex-1 overflow-hidden rounded-sm bg-mist/[0.06]">
                        <span className={cn("block h-full rounded-sm", on ? "bg-signal" : "bg-slate")} style={{ width: `${(side.value / max) * 100}%` }} />
                      </span>
                      <span className={cn("w-24 shrink-0 text-right text-[15px] leading-none tabular-nums", on ? "font-medium text-white" : "text-silver")}>
                        {side.display[locale]}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          );
        })}
        {data.stats?.map((s) => (
          <p key={s.label.vi} className="flex flex-col gap-1 py-5 sm:flex-row sm:items-baseline sm:gap-4">
            <span className="shrink-0 text-2xl leading-none font-medium text-white tabular-nums">{s.value[locale]}</span>
            <span className="text-[15px] leading-snug text-silver">{s.label[locale]}</span>
          </p>
        ))}
      </div>
      <p className="border-t border-mist/10 pt-4 text-sm leading-relaxed text-silver">
        <span className="text-mist">{ui.howMeasured}:</span> {data.method[locale]}
      </p>
    </figure>
  );
}
