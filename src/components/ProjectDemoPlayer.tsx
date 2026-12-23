"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import type { ProjectDemo } from "@/data/project-extras";
import { cn } from "@/lib/utils";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Screen recording with a clickable list of moments. Nothing downloads until someone presses play. */
export function ProjectDemoPlayer({ demo, title }: { demo: ProjectDemo; title: string }) {
  const { ui, locale } = useLanguage();
  const video = useRef<HTMLVideoElement>(null);
  const [time, setTime] = useState<number | null>(null);
  const active = time === null ? -1 : demo.chapters.findLastIndex((c) => c.at <= time + 0.05);

  const jump = (at: number) => {
    const v = video.current;
    if (!v) return;
    v.currentTime = at;
    setTime(at);
    v.play().catch(() => {});
  };

  return (
    <section id="demo" aria-labelledby="demo-title" className="mt-14 scroll-mt-28">
      <h2 id="demo-title" className="text-2xl leading-tight tracking-[-0.02em] sm:text-[28px]">
        {ui.demoTitle}
      </h2>
      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-8">
        <video
          ref={video}
          controls
          playsInline
          preload="none"
          poster={demo.poster}
          width={1600}
          height={1000}
          aria-label={`${ui.demoTitle}: ${title}`}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          className="aspect-[16/10] h-auto w-full rounded-2xl border border-mist/10 bg-abyss"
        >
          <source src={demo.src} type="video/mp4" />
        </video>
        <div className="flex flex-col">
          <ol className="divide-y divide-mist/10 border-y border-mist/10">
            {demo.chapters.map((c, i) => (
              <li key={c.at}>
                <button
                  type="button"
                  onClick={() => jump(c.at)}
                  aria-current={i === active ? "true" : undefined}
                  className={cn(
                    "group flex min-h-11 w-full cursor-pointer items-baseline gap-3 py-3 text-left text-[15px] leading-snug transition-colors",
                    i === active ? "text-white" : "text-silver hover:text-white",
                  )}
                >
                  <span className={cn("w-9 shrink-0 font-mono text-xs tabular-nums", i === active ? "text-signal" : "text-slate")}>{clock(c.at)}</span>
                  <span className="flex-1">{c.label[locale]}</span>
                  <Play aria-hidden className={cn("size-3 shrink-0 self-center transition-opacity", i === active ? "text-signal" : "opacity-0 group-hover:opacity-70")} />
                </button>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm leading-relaxed text-silver">{demo.note[locale]}</p>
        </div>
      </div>
    </section>
  );
}
