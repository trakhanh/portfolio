"use client";

import { Mail } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { CONTACT } from "@/data/ui-strings";
import { BrandMark } from "./BrandMark";
import { SOCIAL_ICONS } from "./icons/SocialIcons";

const LINK =
  "grid size-11 place-items-center rounded-md border border-mist/10 text-silver transition-colors hover:border-signal/50 hover:text-signal";

export function Footer() {
  const { content } = useLanguage();

  return (
    <footer className="border-t border-mist/10 bg-deep/80 py-10 backdrop-blur-xl">
      {/* Right padding keeps the row clear of the back-to-top button. */}
      <div className="container-auros flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between sm:!pr-28">
        <div className="flex items-center gap-3 text-sm text-silver">
          <BrandMark className="size-7 shrink-0" />
          <span>
            © {new Date().getFullYear()} {content.footer}
          </span>
        </div>
        <ul className="flex gap-2">
          <li>
            <a href={`mailto:${CONTACT.email}`} aria-label={`Email: ${CONTACT.email}`} className={LINK}>
              <Mail className="size-[18px]" />
            </a>
          </li>
          {CONTACT.socials.map((s) => {
            const Icon = SOCIAL_ICONS[s.name];
            return (
              <li key={s.name}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name} className={LINK}>
                  <Icon className="size-[18px]" />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </footer>
  );
}
