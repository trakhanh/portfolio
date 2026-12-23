"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { LoaderCircle, Maximize, Minimize, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import type { ProjectDemo } from "@/data/project-extras";
import { cn } from "@/lib/utils";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** iPhones can only put the video element itself in fullscreen. */
type AppleVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

function Control({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-mist outline-none transition-colors hover:bg-mist/10 hover:text-white focus-visible:ring-2 focus-visible:ring-signal [&_svg]:size-5"
    >
      {children}
    </button>
  );
}

/**
 * Screen recording whose timeline is cut into the same chapters as the list beside it.
 * Nothing downloads until someone presses play.
 *
 * The position is written to `--t` (seconds) on the section every frame, and both the
 * timeline and the list draw themselves from it, so playback never re-renders React.
 */
export function ProjectDemoPlayer({ demo, title }: { demo: ProjectDemo; title: string }) {
  const { ui, locale } = useLanguage();
  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<AppleVideo>(null);
  const track = useRef<HTMLDivElement>(null);
  const idleTimer = useRef(0);
  const resumeAfterDrag = useRef(false);

  const [time, setTime] = useState<number | null>(null);
  const [duration, setDuration] = useState(demo.seconds);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [idle, setIdle] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [hover, setHover] = useState<number | null>(null);

  const chapterAt = (t: number) => demo.chapters.findLastIndex((c) => c.at <= t + 0.05);
  const active = time === null ? -1 : chapterAt(time);
  const segments = demo.chapters.map((c, i) => ({ ...c, end: demo.chapters[i + 1]?.at ?? duration }));

  const paint = (t: number) => root.current?.style.setProperty("--t", String(t));

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      if (video.current) paint(video.current.currentTime);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === frame.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      clearTimeout(idleTimer.current);
    };
  }, []);

  const seek = (to: number) => {
    const v = video.current;
    if (!v) return;
    const t = Math.min(Math.max(to, 0), duration - 0.05);
    v.currentTime = t;
    setTime(t);
    setEnded(false);
    paint(t);
  };
  const play = () => void video.current?.play().catch(() => {});
  const toggle = () => {
    if (video.current?.paused) play();
    else video.current?.pause();
  };
  const jump = (at: number) => {
    seek(at);
    play();
  };
  const toggleMute = () => {
    if (video.current) video.current.muted = !video.current.muted;
  };
  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (frame.current?.requestFullscreen) void frame.current.requestFullscreen().catch(() => {});
    else video.current?.webkitEnterFullscreen?.();
  };

  /** In fullscreen the controls sit over the picture, so they step aside when the pointer rests. */
  const wake = () => {
    setIdle(false);
    clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => setIdle(true), 2500);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    wake();
    const now = video.current?.currentTime ?? 0;
    const onButton = e.target instanceof HTMLButtonElement;
    if (e.key === "ArrowLeft") seek(now - 5);
    else if (e.key === "ArrowRight") seek(now + 5);
    else if (e.key === "Home") seek(0);
    else if (e.key === "End") seek(duration);
    else if (e.key === "k" || (e.key === " " && !onButton)) toggle();
    else if (e.key === "m") toggleMute();
    else if (e.key === "f") toggleFullscreen();
    else return;
    e.preventDefault();
  };

  const timeAt = (e: PointerEvent) => {
    const r = track.current!.getBoundingClientRect();
    return (Math.min(Math.max(e.clientX - r.left, 0), r.width) / r.width) * duration;
  };
  const endDrag = () => {
    if (!dragging) return;
    setDragging(false);
    setHover(null);
    if (resumeAfterDrag.current) play();
  };

  const playLabel = playing ? ui.pause : ended ? ui.replay : ui.play;
  const PlayIcon = playing ? Pause : ended ? RotateCcw : Play;
  const hideControls = fullscreen && idle && playing && !dragging;

  return (
    <section ref={root} id="demo" aria-labelledby="demo-title" className="mt-14 scroll-mt-28">
      <h2 id="demo-title" className="text-2xl leading-tight tracking-[-0.02em] sm:text-[28px]">
        {ui.demoTitle}
      </h2>
      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start lg:gap-8">
        <div
          ref={frame}
          role="group"
          aria-label={`${ui.demoTitle}: ${title}`}
          onKeyDown={onKeyDown}
          onPointerMove={wake}
          className={cn(
            "relative overflow-hidden bg-deep",
            fullscreen ? "flex h-full w-full items-center" : "rounded-2xl border border-mist/12 shadow-[0_32px_80px_-40px_rgba(10,108,138,0.9)]",
            hideControls && "cursor-none",
          )}
        >
          <div className={cn("relative w-full", fullscreen && "h-full")}>
            <video
              ref={video}
              playsInline
              preload="none"
              poster={demo.poster}
              width={1600}
              height={1000}
              onClick={toggle}
              onPlay={() => {
                setPlaying(true);
                setEnded(false);
                setTime(video.current?.currentTime ?? 0);
                wake();
              }}
              onPause={() => setPlaying(false)}
              onEnded={() => {
                setPlaying(false);
                setEnded(true);
                paint(duration);
              }}
              onWaiting={() => setWaiting(true)}
              onPlaying={() => setWaiting(false)}
              onCanPlay={() => setWaiting(false)}
              onError={() => setWaiting(false)}
              onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
              onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
              onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
              className={cn("block w-full cursor-pointer", fullscreen ? "h-full object-contain" : "aspect-[16/10] h-auto")}
            >
              <source src={demo.src} type="video/mp4" />
            </video>

            {/* Before the first play and after the last frame: one obvious thing to press. */}
            {(time === null || ended) && !playing && (
              <button
                type="button"
                aria-label={playLabel}
                onClick={toggle}
                className="group absolute inset-0 grid cursor-pointer place-items-center bg-abyss/45 outline-none transition-colors duration-300 hover:bg-abyss/30"
              >
                <span className="grid size-16 place-items-center rounded-full bg-signal text-abyss shadow-[0_12px_40px_-8px_rgba(5,13,20,0.9)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-108 group-focus-visible:ring-4 group-focus-visible:ring-white group-active:scale-95 motion-reduce:transition-none sm:size-20">
                  {ended ? <RotateCcw aria-hidden className="size-7 sm:size-8" /> : <Play aria-hidden className="ml-1 size-7 fill-current sm:size-8" />}
                </span>
              </button>
            )}
            {waiting && playing && (
              <LoaderCircle aria-hidden className="pointer-events-none absolute inset-0 m-auto size-12 animate-spin text-signal drop-shadow-[0_2px_8px_rgba(5,13,20,0.9)]" />
            )}
          </div>

          <div
            className={cn(
              "px-3 pt-2 pb-2 transition-opacity duration-300 sm:px-4",
              fullscreen ? "absolute inset-x-0 bottom-0 bg-gradient-to-t from-deep via-deep/85 to-transparent pt-12 pb-4 sm:px-8" : "border-t border-mist/10",
              hideControls && "opacity-0",
            )}
          >
            <div
              ref={track}
              role="slider"
              tabIndex={0}
              aria-label={ui.seek}
              aria-valuemin={0}
              aria-valuemax={Math.round(duration)}
              aria-valuenow={Math.round(time ?? 0)}
              aria-valuetext={`${clock(time ?? 0)}, ${demo.chapters[Math.max(active, 0)].label[locale]}`}
              onPointerDown={(e) => {
                if (e.button !== 0) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                resumeAfterDrag.current = time === null || playing;
                video.current?.pause();
                setDragging(true);
                setHover(timeAt(e));
                seek(timeAt(e));
              }}
              onPointerMove={(e) => {
                setHover(timeAt(e));
                if (dragging) seek(timeAt(e));
              }}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onPointerLeave={() => !dragging && setHover(null)}
              className="group/track relative h-7 cursor-pointer touch-none rounded-md outline-none focus-visible:ring-2 focus-visible:ring-signal"
            >
              {segments.map((s) => (
                <span
                  key={s.at}
                  className={cn(
                    "absolute top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-mist/20 transition-[height,background-color] duration-200 group-hover/track:h-1.5",
                    hover !== null && hover >= s.at && hover < s.end && "h-2! bg-mist/35",
                  )}
                  style={{ left: `${(s.at / duration) * 100}%`, width: `calc(${((s.end - s.at) / duration) * 100}% - ${s.end === duration ? 0 : 4}px)` }}
                >
                  <span
                    className="absolute inset-0 origin-left bg-signal"
                    style={{ transform: `scaleX(clamp(0, (var(--t, 0) - ${s.at}) / ${s.end - s.at}, 1))` }}
                  />
                </span>
              ))}
              <span
                aria-hidden
                className={cn(
                  "pointer-events-none absolute top-1/2 size-3.5 -translate-1/2 rounded-full bg-white shadow-[0_0_0_4px_rgba(62,230,212,0.25)] transition-[opacity,scale] duration-200",
                  dragging ? "scale-115" : "pointer-fine:scale-0 pointer-fine:opacity-0 group-hover/track:scale-100 group-hover/track:opacity-100 group-focus-visible/track:scale-100 group-focus-visible/track:opacity-100",
                )}
                style={{ left: `calc(var(--t, 0) / ${duration} * 100%)` }}
              />
              {hover !== null && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute bottom-full z-10 mb-1 flex items-baseline gap-2 rounded-md bg-kelp px-2.5 py-1.5 text-[13px] leading-none whitespace-nowrap text-white shadow-lg"
                  style={{ left: `${(hover / duration) * 100}%`, transform: `translateX(-${(hover / duration) * 100}%)` }}
                >
                  <span className="text-signal tabular-nums">{clock(hover)}</span>
                  {demo.chapters[Math.max(chapterAt(hover), 0)].label[locale]}
                </span>
              )}
            </div>

            <div className="-mx-1.5 flex items-center gap-1">
              <Control label={playLabel} onClick={toggle}>
                <PlayIcon aria-hidden className={cn(!ended && "fill-current")} />
              </Control>
              <span className="px-1.5 text-sm whitespace-nowrap text-silver tabular-nums">
                <span className="text-white">{clock(time ?? 0)}</span> / {clock(duration)}
              </span>
              {/* On the page the list right next to the video already names the chapter. */}
              <span className="min-w-0 flex-1 truncate px-2 text-sm text-mist">
                {fullscreen && active >= 0 && demo.chapters[active].label[locale]}
              </span>
              <Control label={muted ? ui.unmute : ui.mute} onClick={toggleMute}>
                {muted ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}
              </Control>
              <Control label={fullscreen ? ui.exitFullscreen : ui.fullscreen} onClick={toggleFullscreen}>
                {fullscreen ? <Minimize aria-hidden /> : <Maximize aria-hidden />}
              </Control>
            </div>
          </div>
        </div>

        <div className="flex flex-col">
          <ol>
            {segments.map((c, i) => (
              <li key={c.at} className="relative">
                <button
                  type="button"
                  onClick={() => jump(c.at)}
                  aria-current={i === active ? "true" : undefined}
                  className={cn(
                    "flex min-h-12 w-full cursor-pointer items-baseline gap-3 rounded-sm py-3.5 text-left text-[15px] leading-snug outline-none transition-colors focus-visible:ring-2 focus-visible:ring-signal",
                    i === active ? "text-white" : "text-silver hover:text-white",
                  )}
                >
                  <span className={cn("w-9 shrink-0 text-[13px] tabular-nums", i === active ? "text-signal" : "text-slate")}>{clock(c.at)}</span>
                  <span className="flex-1">{c.label[locale]}</span>
                </button>
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-mist/12">
                  <span
                    className={cn("absolute inset-0 origin-left bg-signal transition-opacity duration-500", i !== active && "opacity-0")}
                    style={{ transform: `scaleX(clamp(0, (var(--t, 0) - ${c.at}) / ${c.end - c.at}, 1))` }}
                  />
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm leading-relaxed text-silver">{demo.note[locale]}</p>
        </div>
      </div>
    </section>
  );
}
