import { useEffect, useMemo, useRef, useState } from "react";
import { X, Play, Pause, ChevronLeft, ChevronRight, BookOpen } from "lucide-react";
import { longChapters, type Chapter } from "@/data/longTalk";
import StoryFilm from "./StoryFilm";

export default function Teleprompter({ chapter, onClose }: { chapter: Chapter; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const close = useRef<HTMLButtonElement>(null);
  const lines = useMemo(
    () =>
      chapter.segments.flatMap((s) => [
        { time: s.t, text: s.title, heading: true },
        ...s.paras.map((text) => ({ time: s.t, text, heading: false })),
      ]),
    [chapter],
  );
  const current = lines[index];
  const end = index >= lines.length - 1;

  useEffect(() => {
    close.current?.focus();
    const hide = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, []);

  useEffect(() => {
    if (!playing || !current) return;
    const words = current.text.split(/\s+/).filter(Boolean).length;
    const timer = window.setTimeout(
      () => {
        if (end) setPlaying(false);
        else setIndex((i) => i + 1);
      },
      Math.max(2800, 1400 + words * 320),
    );
    return () => window.clearTimeout(timer);
  }, [playing, current, end]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.fullscreenElement) onClose();
      if (e.target instanceof HTMLVideoElement || e.target instanceof HTMLInputElement) return;
      if (e.key === "ArrowRight") setIndex((i) => Math.min(i + 1, lines.length - 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(i - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, lines.length]);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#061725] flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={chapter.title}
    >
      <header className="flex items-center justify-between gap-3 px-4 sm:px-8 py-3 border-b border-white/15">
        <div className="font-mono2 text-xs tracking-widest text-[#90ded7]">
          CHAPTER {chapter.n} · {chapter.span}
        </div>
        <button ref={close} onClick={onClose} className="vz-btn ghost !px-4 flex items-center gap-2">
          <X size={16} /> Close
        </button>
      </header>
      <div className="reader-scroll flex-1 overflow-y-auto overscroll-contain">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-5 md:py-12">
          <h1 className="font-display text-3xl md:text-5xl">{chapter.title}</h1>
          <p className="text-[#a6cccd] mb-5 mt-2">{chapter.why}</p>
          <div className="grid lg:grid-cols-2 items-start gap-4 md:gap-7">
            <StoryFilm chapter={chapter.n} player />
            <section
              aria-label="Presenter script"
              className="min-w-0 rounded-2xl bg-white/5 p-4 md:p-6 border border-white/15"
            >
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <span className="font-mono2 text-xs text-[#eec27b]">
                  SCRIPT · {index + 1}/{lines.length}
                </span>
                <div className="flex gap-2">
                  <button
                    aria-label="Previous line"
                    onClick={() => setIndex((i) => Math.max(0, i - 1))}
                    disabled={index === 0}
                    className="vz-btn ghost !p-3 disabled:opacity-40"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    disabled={!current}
                    onClick={() => {
                      if (!playing && end) setIndex(0);
                      setPlaying(!playing);
                    }}
                    className="vz-btn !px-4 flex items-center gap-2"
                  >
                    {playing ? <Pause size={15} /> : <Play size={15} />}
                    {playing ? "Pause" : end ? "Replay" : "Play"}
                  </button>
                  <button
                    aria-label="Next line"
                    onClick={() => setIndex((i) => Math.min(lines.length - 1, i + 1))}
                    disabled={end}
                    className="vz-btn ghost !p-3 disabled:opacity-40"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
              <input
                type="range"
                min={1}
                max={lines.length}
                value={index + 1}
                aria-label="Script line"
                onChange={(e) => {
                  setPlaying(false);
                  setIndex(e.currentTarget.valueAsNumber - 1);
                }}
                className="w-full my-3 h-6 accent-[#7fd0c4]"
              />
              <div aria-live={playing ? "off" : "polite"} className="min-h-32">
                <p className="font-mono2 text-xs text-[#8be0d3] mb-2">{current?.time}</p>
                <p
                  className={`font-display text-xl md:text-2xl leading-relaxed break-words ${current?.heading ? "text-[#eec27b]" : ""}`}
                >
                  {current?.text}
                </p>
              </div>
              <a
                href="#/story/long"
                className="mt-5 inline-flex items-center gap-2 text-[#93ded1] text-sm underline underline-offset-4"
              >
                <BookOpen size={16} /> Read the full chapter text
              </a>
            </section>
          </div>
          <nav aria-label="Chapters" className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-2">
            {longChapters.map((c) => (
              <a
                key={c.n}
                href={`#/story/long/${c.n}`}
                aria-current={chapter.n === c.n ? "page" : undefined}
                className="border border-white/15 aria-[current=page]:border-[#e3a63b] rounded-xl p-3 text-sm hover:bg-white/10"
              >
                <span className="text-[#7fd0c4] mr-2">{c.n}</span>
                {c.title}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}
