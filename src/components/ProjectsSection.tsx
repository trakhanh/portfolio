"use client";

import { ViewTransition } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Building2, Play, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { asset } from "@/data/ui-strings";
import { TECHS, hasVideo } from "@/data/project-extras";
import { PHASES, useProjectFilter, type Phase } from "@/lib/project-filter";
import type { ProjectItem } from "@/types/portfolio";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { coverName, markCoverTransition } from "@/lib/cover-transition";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SectionHeading } from "./SectionHeading";
import { GlassCard } from "./motion/GlassCard";
import { Reveal, EASE_OUT } from "./motion/Reveal";
import { FadeImage } from "./motion/FadeImage";

/** Marks covers of projects that have a recording to watch. */
function VideoMark() {
  const { ui } = useLanguage();
  return (
    <span className="absolute right-2.5 bottom-2.5 z-10 flex items-center gap-1.5 rounded-md bg-abyss/85 px-2 py-1 text-xs font-medium text-white max-sm:right-1.5 max-sm:bottom-1.5 max-sm:px-1.5">
      <Play className="size-3 fill-signal text-signal" />
      <span className="max-sm:sr-only">{ui.hasVideo}</span>
    </span>
  );
}

/**
 * One pinned project: cover beside copy. The covers are 16:10 interface drawings,
 * so every frame keeps that ratio; cropping cut words and panels in half.
 */
function FeaturedCard({ item, lead }: { item: ProjectItem; lead: boolean }) {
  const { ui, href } = useLanguage();
  return (
    <GlassCard variant="solid" className="group h-full overflow-hidden">
      <Link
        href={href(`/projects/${item.id}/`)}
        onClick={() => markCoverTransition(item.id)}
        aria-label={`${ui.openCase}: ${item.title}`}
        className={cn("flex h-full flex-col", lead ? "lg:flex-row" : "sm:flex-row sm:items-center")}
      >
        <ViewTransition name={coverName(item.id)}>
        <div
          className={cn(
            "relative aspect-[16/10] shrink-0 overflow-hidden",
            lead
              ? "border-b border-mist/10 lg:w-[58%] lg:border-r lg:border-b-0"
              : "border-b border-mist/10 sm:m-3 sm:mr-0 sm:w-[46%] sm:rounded-lg sm:border",
          )}
        >
          <FadeImage
            src={asset(item.image)}
            alt=""
            fill
            sizes={lead ? "(min-width: 1024px) 55vw, 92vw" : "(min-width: 1024px) 22vw, (min-width: 640px) 42vw, 92vw"}
            className="object-cover transition-transform duration-[1.2s] group-hover:scale-[1.04]"
          />
          {hasVideo(item) && <VideoMark />}
        </div>
        </ViewTransition>
        <div className={cn("flex min-w-0 flex-1 flex-col p-5", lead && "sm:p-8 lg:justify-center lg:p-10")}>
          <p className="flex flex-wrap items-center gap-x-2 text-xs text-silver">
            <Building2 className="size-3.5 text-slate" />
            <span className="text-mist">{item.org}</span>
            {item.period && <span className="font-mono text-slate">· {item.period}</span>}
          </p>
          <div className="mt-2.5 flex items-start justify-between gap-4">
            <h3 className={lead ? "text-xl leading-tight tracking-[-0.02em] sm:text-[28px]" : "text-lg leading-tight tracking-[-0.02em]"}>
              {item.title}
            </h3>
            <span className="grid size-8 shrink-0 place-items-center rounded-md bg-[rgba(20,56,76,0.5)] transition-all duration-300 group-hover:bg-signal group-hover:text-abyss sm:size-9">
              <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:rotate-45" />
            </span>
          </div>
          <p className={lead ? "mt-3 font-medium text-lavender" : "mt-2 text-sm font-medium text-lavender"}>{item.result}</p>
          <p className={lead ? "mt-3 text-silver max-lg:line-clamp-3 max-sm:text-sm" : "mt-2 line-clamp-2 text-sm text-silver max-sm:hidden"}>{item.description}</p>
          {lead && (
            <div className="mt-6 flex flex-wrap gap-1.5 max-sm:hidden">
              {item.tags.slice(0, 5).map((tag) => (
                <Badge key={tag} variant="outline">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </Link>
    </GlassCard>
  );
}

function FeaturedProjects({ label, items }: { label: string; items: ProjectItem[] }) {
  const [lead, ...rest] = items;
  if (!lead) return null;
  return (
    <Reveal>
      <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-signal uppercase">
        <span aria-hidden className="size-1.5 bg-signal" />
        {label}
      </p>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 lg:gap-5">
        <FeaturedCard item={lead} lead />
        {rest.length > 0 && (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2 lg:gap-5">
            {rest.map((p) => (
              <FeaturedCard key={p.id} item={p} lead={false} />
            ))}
          </div>
        )}
      </div>
    </Reveal>
  );
}

/** Grid card. On phones it lies on its side, so eleven projects stay a quick scroll. */
function ProjectCard({ item }: { item: ProjectItem }) {
  const { ui, href } = useLanguage();
  return (
    <GlassCard variant="solid" className="group h-full overflow-hidden">
      <Link
        href={href(`/projects/${item.id}/`)}
        onClick={() => markCoverTransition(item.id)}
        aria-label={`${ui.openCase}: ${item.title}`}
        className="flex h-full sm:flex-col"
      >
        <ViewTransition name={coverName(item.id)}>
          <div className="relative aspect-[16/10] shrink-0 overflow-hidden max-sm:m-3 max-sm:mr-0 max-sm:w-[34%] max-sm:self-start max-sm:rounded-md sm:border-b sm:border-mist/10">
            <FadeImage
              src={asset(item.image)}
              alt=""
              fill
              sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 34vw"
              className="object-cover transition-transform duration-[1.2s] group-hover:scale-[1.04]"
            />
            {hasVideo(item) && <VideoMark />}
          </div>
        </ViewTransition>
        <div className="flex min-w-0 flex-1 flex-col p-3.5 sm:p-5">
          <p className="flex flex-wrap items-center gap-x-2 text-xs text-silver">
            <span className="text-mist">{item.org}</span>
            {item.period && <span className="font-mono text-slate">{item.period}</span>}
          </p>
          <h3 className="mt-1.5 text-base leading-tight tracking-[-0.01em] sm:mt-2 sm:text-lg">{item.title}</h3>
          <p className="mt-1.5 text-sm leading-snug font-medium text-lavender sm:mt-2">{item.result}</p>
          <p className="mt-2 line-clamp-2 text-sm text-silver max-sm:hidden">{item.description}</p>
          <div className="mt-auto flex flex-wrap gap-1.5 pt-4 max-sm:hidden">
            {item.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      </Link>
    </GlassCard>
  );
}

function ProjectGrid({ items }: { items: readonly ProjectItem[] }) {
  return (
    <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 lg:gap-5">
      {items.map((p) => (
        <li key={p.id}>
          <ProjectCard item={p} />
        </li>
      ))}
    </ul>
  );
}

const chip =
  "h-10 shrink-0 cursor-pointer rounded-md border px-3.5 text-sm whitespace-nowrap transition-colors disabled:cursor-default disabled:opacity-40 sm:h-9";

export function ProjectsSection() {
  const { content, ui } = useLanguage();
  const { projects } = content;
  const { filter, setFilter, count, active, items } = useProjectFilter(projects.items);

  const tabs = [
    { id: "all", label: projects.filters.all, count: projects.items.length },
    ...PHASES.map((id) => ({ id, label: projects.filters[id], count: count({ phase: id, tech: null }) })),
  ];
  const current = filter.phase ?? "all";
  const featured = (projects.featured?.ids ?? [])
    .map((id) => projects.items.find((p) => p.id === id))
    .filter((p): p is ProjectItem => !!p);
  const featuredIds = new Set(featured.map((p) => p.id));

  return (
    <section id="projects" className="relative py-16 sm:py-24">
      <div className="container-auros">
        <SectionHeading eyebrow={projects.eyebrow} title={projects.title} intro={projects.intro} />

        <Reveal className="mt-10">
          <Tabs value={current} onValueChange={(v) => setFilter({ ...filter, phase: v === "all" ? null : (v as Phase) })}>
            <TabsList className="glass h-auto w-full gap-1 !rounded-xl bg-transparent p-1.5 group-data-[orientation=horizontal]/tabs:h-auto max-sm:grid max-sm:grid-cols-2 sm:w-fit">
              {tabs.map((f) => (
                <TabsTrigger
                  key={f.id}
                  value={f.id}
                  className="relative isolate h-10 min-w-0 cursor-pointer px-2 text-[11px] tracking-[0.1em] text-silver uppercase sm:px-4 sm:tracking-[0.12em] data-[state=active]:bg-transparent data-[state=active]:text-abyss data-[state=active]:shadow-none sm:text-[12px]"
                >
                  {current === f.id && (
                    <motion.span
                      layoutId="project-filter"
                      className="bg-signal absolute inset-0 -z-10 rounded-md"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  {f.label}
                  <span className="hidden text-[11px] opacity-60 sm:inline">{String(f.count).padStart(2, "0")}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {/* One swipeable row on phones, wrapping from tablets up. */}
          <div
            role="group"
            aria-label={ui.filterTech}
            className="mt-4 flex gap-2 max-sm:-mx-5 max-sm:overflow-x-auto max-sm:px-5 max-sm:pb-1 max-sm:[scrollbar-width:none] sm:flex-wrap"
          >
            <button
              type="button"
              aria-pressed={!filter.tech}
              onClick={() => setFilter({ ...filter, tech: null })}
              className={cn(chip, !filter.tech ? "border-signal/60 bg-signal/10 text-white" : "border-mist/15 text-silver hover:border-mist/35 hover:text-white")}
            >
              {ui.allTechs}
            </button>
            {TECHS.map((t) => {
              const n = count({ phase: filter.phase, tech: t.id });
              const on = filter.tech === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={on}
                  disabled={n === 0}
                  onClick={() => setFilter({ ...filter, tech: on ? null : t.id })}
                  className={cn(chip, on ? "border-signal/60 bg-signal/10 text-white" : "border-mist/15 text-silver enabled:hover:border-mist/35 enabled:hover:text-white")}
                >
                  {t.label} <span className="ml-1 text-xs tabular-nums opacity-70">{n}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex min-h-10 items-center gap-4 text-sm text-silver">
            <p aria-live="polite">
              <span className="text-white tabular-nums">{items.length}</span>
              {active && `/${projects.items.length}`} {ui.projectsShown}
            </p>
            {active && (
              <button
                type="button"
                onClick={() => setFilter({ phase: null, tech: null })}
                className="flex h-10 cursor-pointer items-center gap-1.5 text-signal hover:text-white"
              >
                <X className="size-3.5" />
                {ui.clearFilters}
              </button>
            )}
          </div>
        </Reveal>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${current}-${filter.tech}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
            className="mt-4"
          >
            {active ? (
              <ProjectGrid items={items} />
            ) : (
              <>
                <FeaturedProjects label={projects.featured?.label ?? ""} items={featured} />
                <h3 className="mt-12 mb-4 text-xl leading-tight tracking-[-0.02em]">{ui.otherProjects}</h3>
                <ProjectGrid items={items.filter((p) => !featuredIds.has(p.id))} />
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
