"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PORTFOLIO_CONTENT } from "@/data/portfolio";
import { asset } from "@/data/ui-strings";
import { localeFromPath, localizePath } from "@/lib/i18n";
import type { Locale, ProjectItem } from "@/types/portfolio";
import { Button } from "@/components/ui/button";
import { BrandMark } from "./BrandMark";

const COPY: Record<Locale, { title: string; body: string; home: string; projects: string; suggest: string }> = {
  vi: {
    title: "Không tìm thấy trang này.",
    body: "Đường dẫn có thể đã đổi hoặc bị gõ thiếu. Bạn có thể về trang chủ, hoặc mở thẳng một dự án nổi bật.",
    home: "Về trang chủ",
    projects: "Xem tất cả dự án",
    suggest: "Dự án nổi bật",
  },
  en: {
    title: "This page can't be found.",
    body: "The link may have changed or been cut short. Head back home, or open one of the featured projects.",
    home: "Back to home",
    projects: "See all projects",
    suggest: "Featured work",
  },
};

/**
 * GitHub Pages serves this one prerendered file for every unknown URL, English
 * ones included, so it hydrates in Vietnamese and then reads the language from
 * the address.
 */
export function NotFoundClient() {
  const [locale, setLocale] = useState<Locale>("vi");
  useEffect(() => setLocale(localeFromPath(window.location.pathname)), []);

  const t = COPY[locale];
  const { projects } = PORTFOLIO_CONTENT[locale];
  const pinned: readonly string[] = projects.featured?.ids ?? [];
  const featured: ProjectItem[] = projects.items.filter((p) => pinned.includes(p.id));
  const home = localizePath("/", locale);

  return (
    <main className="container-auros flex min-h-[100svh] max-w-[1200px] flex-col py-6">
      <Link href={home} className="flex w-fit items-center gap-3 text-sm font-medium text-white">
        <BrandMark className="size-9" />
        Gia Khánh
      </Link>

      <div className="grid flex-1 content-center gap-12 py-14 lg:grid-cols-12 lg:items-center lg:gap-16">
        <div className="lg:col-span-6">
          <p className="text-[clamp(5.5rem,16vw,11rem)] leading-none font-medium tracking-[-0.05em] text-signal">404</p>
          <h1 className="mt-6 text-3xl leading-tight tracking-[-0.02em] sm:text-4xl">{t.title}</h1>
          <p className="mt-4 max-w-[46ch] text-silver sm:text-lg">{t.body}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild>
              <Link href={home}>
                <ArrowLeft />
                {t.home}
              </Link>
            </Button>
            <Button asChild variant="glass">
              <Link href={`${home}#projects`}>{t.projects}</Link>
            </Button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <h2 className="text-sm text-silver">{t.suggest}</h2>
          <ul className="mt-4 divide-y divide-mist/10 border-y border-mist/10">
            {featured.map((p) => (
              <li key={p.id}>
                <Link href={localizePath(`/projects/${p.id}/`, locale)} className="group flex items-center gap-4 py-4">
                  <span className="relative aspect-[16/10] w-28 shrink-0 overflow-hidden rounded-lg border border-mist/10 sm:w-36">
                    <Image src={asset(p.image)} alt="" fill sizes="144px" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block leading-snug font-medium text-white">{p.title}</span>
                    <span className="mt-1 block text-sm text-lavender">{p.result}</span>
                  </span>
                  <ArrowUpRight className="size-4 shrink-0 text-silver transition-colors group-hover:text-signal" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}
