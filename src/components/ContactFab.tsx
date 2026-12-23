"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Mail } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useScrollChrome } from "@/lib/scroll-chrome";

/**
 * Phones only: a "Contact" pill once the hero is behind you. It steps aside
 * while you read downward (it used to sit on top of text and buttons) and
 * returns with the nav bar on the way up; hidden while the contact section
 * itself is on screen.
 */
export function ContactFab() {
  const { content } = useLanguage();
  const { pastHero, revealed } = useScrollChrome();
  const [atContact, setAtContact] = useState(false);

  useEffect(() => {
    const contact = document.getElementById("contact");
    if (!contact) return;
    const io = new IntersectionObserver(([e]) => setAtContact(e.isIntersecting));
    io.observe(contact);
    return () => io.disconnect();
  }, []);

  return (
    <AnimatePresence>
      {pastHero && revealed && !atContact && (
        <motion.a
          href="#contact"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.25 }}
          className="bg-signal fixed bottom-5 left-5 z-50 flex h-11 items-center gap-2 rounded-full px-5 text-[13px] font-medium tracking-[0.08em] text-abyss uppercase shadow-[0_10px_30px_-8px_rgba(62,230,212,0.6)] lg:hidden"
        >
          <Mail className="size-4" />
          {content.nav.contact}
        </motion.a>
      )}
    </AnimatePresence>
  );
}
