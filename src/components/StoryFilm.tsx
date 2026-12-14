import { useEffect, useRef, useState } from "react";
import { useMotion } from "@/hooks/useMotion";

const sources: Record<string, string> = {
  hero: "hero-artery",
  I: "chapter-1-family",
  II: "chapter-2-organism",
  III: "chapter-3-instrument",
  IV: "chapter-4-trust",
};

// An original, static cover remains visible during loading or a failed fetch.
// Chapter-specific curves and colours distinguish the four original scripts.
function Cover({ chapter }: { chapter: string }) {
  const n = Object.keys(sources).indexOf(chapter);
  return (
    <svg
      aria-hidden
      viewBox="0 0 400 220"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full"
    >
      <rect width="400" height="220" fill="#031327" />
      {Array.from({ length: 47 }, (_, i) => (
        <path
          key={i}
          d={`M-20 ${170 + i * 1.3} C ${70 + n * 20} ${-40 + n * 38 + i * 2} ${240 - n * 16} ${325 - i * 3} 430 ${-16 + n * 10 + i * 1.7}`}
          fill="none"
          stroke={i % 5 === 0 ? "#e9bd68" : ["#55c5cc", "#eb8879", "#68d6c8", "#83aaf4", "#c1a3ff"][n]}
          strokeWidth=".85"
          opacity={0.4 + 0.25 * Math.cos(i * 0.2)}
        />
      ))}
    </svg>
  );
}

type Props = { chapter: string; player?: boolean };

// Keep cover, playback and retry state local to one source. A poster failure
// must never disable the full player or the independently timed script.
export default function StoryFilm({ chapter, player = false }: Props) {
  const { on } = useMotion();
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (failed || ready || !player) return;
    const timer = window.setTimeout(() => setFailed(true), 15000);
    return () => window.clearTimeout(timer);
  }, [failed, ready, player]);
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    let visible = true;
    const update = () => {
      if (!on || document.hidden || !visible) el.pause();
      else if (!player)
        void el.play().catch(() => {
          /* Keep the poster when autoplay is blocked. */
        });
    };
    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (!player) update();
          })
        : null;
    observer?.observe(el);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      document.removeEventListener("visibilitychange", update);
      observer?.disconnect();
      el.pause();
    };
  }, [on, player, failed]);

  return (
    <div
      className={
        player
          ? "relative rounded-2xl overflow-hidden border border-white/15 bg-[#031327]"
          : "absolute inset-0 overflow-hidden pointer-events-none"
      }
    >
      <div className={player ? "relative aspect-video" : "absolute inset-0"}>
        <Cover chapter={chapter} />
        {!failed && (
          <video
            ref={video}
            src={import.meta.env.BASE_URL + "videos/" + sources[chapter] + ".mp4"}
            aria-hidden={!player}
            aria-label={player ? `Chapter ${chapter} teaser` : undefined}
            className={`absolute inset-0 w-full h-full ${player ? "object-contain" : "object-cover"}`}
            style={{ opacity: ready ? 1 : 0 }}
            loop={!player}
            muted={!player}
            playsInline
            controls={player}
            preload={player || on ? "auto" : "none"}
            onLoadedData={() => setReady(true)}
            onError={() => {
              setFailed(true);
              setReady(false);
            }}
          />
        )}
        {player && !ready && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#031327]/50">
            <p role="status" className="text-sm text-center px-4">
              {failed ? "Film unavailable. The script is still available." : "Loading film…"}
            </p>
            {failed && (
              <button className="vz-btn" onClick={() => setFailed(false)}>
                Retry film
              </button>
            )}
          </div>
        )}
      </div>
      {player && ready && (
        <p className="py-2 px-4 text-sm text-[#bad2d0]">AI-generated preview · Script controls are separate</p>
      )}
    </div>
  );
}
