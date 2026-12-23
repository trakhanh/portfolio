"use client";

import { useState, ViewTransition } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Building2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { asset } from "@/data/ui-strings";
import type { ProjectItem } from "@/types/portfolio";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { coverName, markCoverTransition } from "@/lib/cover-transition";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SectionHeading } from "./SectionHeading";
import { GlassCard } from "./motion/GlassCard";
import { Reveal, EASE_OUT } from "./motion/Reveal";
import { CarouselDeck } from "./motion/CarouselDeck";
import { FadeImage } from "./motion/FadeImage";

type Filter = "all" | "product" | "professional" | "foundation";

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
    <Reveal className="mt-12">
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

/** `shared`: this slide owns the cover hand-off (featured projects hand off from the featured block). */
function ProjectSlide({ item, index, shared }: { item: ProjectItem; index: number; shared: boolean }) {
  const { ui, href } = useLanguage();
  const cover = (
    // Slides share one height; the cover takes up the slack, so short copy leaves no hole in the card.
    <div className="relative aspect-[16/10] grow overflow-hidden border-b border-mist/10">
      <div data-parallax className="absolute inset-y-0 -right-[5%] -left-[5%]">
        <FadeImage
          src={asset(item.image)}
          alt=""
          fill
          draggable={false}
          sizes="(min-width: 1280px) 40vw, (min-width: 640px) 62vw, 90vw"
          className="object-cover transition-transform duration-[1.2s] group-hover:scale-[1.04]"
        />
      </div>
    </div>
  );
  return (
    <GlassCard variant="solid" className="group h-full overflow-hidden">
      <Link
        href={href(`/projects/${item.id}/`)}
        onClick={() => shared && markCoverTransition(item.id)}
        draggable={false}
        className="flex h-full flex-col"
        aria-label={`${ui.openCase}: ${item.title}`}
      >
        {shared ? <ViewTransition name={coverName(item.id)}>{cover}</ViewTransition> : cover}
        <div className="flex flex-col p-5 sm:p-8">
          <p className="font-mono text-[11px] tracking-[0.1em] text-signal uppercase">
            {String(index + 1).padStart(2, "0")} · {item.phaseLabel}
          </p>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-xs text-silver">
            <Building2 className="size-3.5 text-slate" />
            <span className="text-mist">{item.org}</span>
            {item.period && <span className="font-mono text-slate">· {item.period}</span>}
          </p>
          <div className="mt-3 flex items-start justify-between gap-4">
            <h3 className="text-lg leading-tight tracking-[-0.02em] sm:text-2xl">{item.title}</h3>
            <span className="grid size-8 shrink-0 place-items-center rounded-md sm:size-9 bg-[rgba(20,56,76,0.5)] transition-all duration-300 group-hover:bg-signal group-hover:text-abyss">
              <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:rotate-45" />
            </span>
          </div>
          <p className="mt-2.5 line-clamp-2 text-sm text-silver sm:mt-3 sm:line-clamp-3">{item.description}</p>
          <div className="pt-5 sm:pt-6">
            <p className="font-mono text-[11px] tracking-[0.12em] text-slate uppercase">{ui.result}</p>
            <p className="mt-1 text-sm font-medium text-lavender">{item.result}</p>
            <div className="mt-4 flex flex-wrap gap-1.5 sm:mt-5">
              {item.tags.slice(0, 4).map((tag, ti) => (
                <Badge key={tag} variant="outline" className={ti > 2 ? "max-sm:hidden" : undefined}>
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </Link>
    </GlassCard>
  );
}

export function ProjectsSection() {
  const { content } = useLanguage();
  const { projects } = content;
  const [filter, setFilter] = useState<Filter>("all");

  const filters: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: projects.filters.all, count: projects.items.length },
    { id: "product", label: projects.filters.product, count: projects.items.filter((p) => p.phase === "product").length },
    { id: "professional", label: projects.filters.professional, count: projects.items.filter((p) => p.phase === "professional").length },
    { id: "foundation", label: projects.filters.foundation, count: projects.items.filter((p) => p.phase === "foundation").length },
  ];
  const items = projects.items.filter((p) => filter === "all" || p.phase === filter);
  const featured = (projects.featured?.ids ?? [])
    .map((id) => projects.items.find((p) => p.id === id))
    .filter((p): p is ProjectItem => !!p);
  const featuredIds = new Set(featured.map((p) => p.id));

  return (
    <section id="projects" className="relative py-16 sm:py-24">
      <div className="container-auros">
        <SectionHeading eyebrow={projects.eyebrow} title={projects.title} intro={projects.intro} />

        {featured.length > 0 && <FeaturedProjects label={projects.featured!.label} items={featured} />}

        <Reveal className="mt-12">
          <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
            <TabsList className="glass h-auto w-full gap-1 !rounded-xl bg-transparent p-1.5 group-data-[orientation=horizontal]/tabs:h-auto max-sm:grid max-sm:grid-cols-2 sm:w-fit">
              {filters.map((f) => (
                <TabsTrigger
                  key={f.id}
                  value={f.id}
                  className="relative isolate h-10 min-w-0 cursor-pointer px-2 text-[11px] tracking-[0.1em] text-silver uppercase sm:px-4 sm:tracking-[0.12em] data-[state=active]:bg-transparent data-[state=active]:text-abyss data-[state=active]:shadow-none sm:text-[12px]"
                >
                  {filter === f.id && (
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
        </Reveal>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={filter}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16, filter: "blur(6px)" }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="mt-8"
        >
          <CarouselDeck
            label="projects"
            items={items}
            getKey={(p) => p.id}
            slideClassName="basis-[80%] sm:basis-[62%] lg:basis-[44%] xl:basis-[38%]"
            renderSlide={(item, i) => <ProjectSlide item={item} index={i} shared={!featuredIds.has(item.id)} />}
          />
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
