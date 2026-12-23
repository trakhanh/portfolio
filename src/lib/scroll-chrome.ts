"use client";

import { useSyncExternalStore } from "react";

/**
 * What the floating controls (nav bar, contact pill, back-to-top) need to know
 * about scrolling. They all read this one store, so they appear and leave
 * together and the page carries a single scroll listener for them.
 */
export interface ScrollChrome {
  /** The page has left its very top (the nav gets its glass backing). */
  scrolled: boolean;
  /** The first screen is behind the visitor. */
  pastHero: boolean;
  /** Controls may show: near the top, or the visitor last scrolled up. */
  revealed: boolean;
  /** The end of the page is on screen. */
  atEnd: boolean;
}

/** Always revealed this close to the top. */
const TOP_ZONE = 480;
/** Travel in one direction before it counts as a change of direction. */
const TURN = 12;

const INITIAL: ScrollChrome = { scrolled: false, pastHero: false, revealed: true, atEnd: false };

let state = INITIAL;
/** Furthest point reached in the current direction. */
let pivot = 0;
const listeners = new Set<() => void>();

function measure() {
  const y = window.scrollY;
  const view = window.innerHeight;

  let revealed = state.revealed;
  if (y <= TOP_ZONE) {
    revealed = true;
    pivot = y;
  } else if (revealed) {
    // Showing: the pivot follows upward travel, so TURN px down from it hides.
    pivot = Math.min(pivot, y);
    if (y - pivot > TURN) {
      revealed = false;
      pivot = y;
    }
  } else {
    pivot = Math.max(pivot, y);
    if (pivot - y > TURN) {
      revealed = true;
      pivot = y;
    }
  }

  const next: ScrollChrome = {
    scrolled: y > 24,
    pastHero: y > view * 0.9,
    revealed,
    atEnd: y + view >= document.documentElement.scrollHeight - 80,
  };
  if ((Object.keys(next) as (keyof ScrollChrome)[]).every((k) => next[k] === state[k])) return;
  state = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) {
    window.addEventListener("scroll", measure, { passive: true });
    pivot = window.scrollY;
  }
  listeners.add(listener);
  measure();
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    window.removeEventListener("scroll", measure);
    state = INITIAL;
  };
}

export function useScrollChrome(): ScrollChrome {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => INITIAL,
  );
}
