import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { playlist, playlistName } from "../data.js";

// ---- Spotify iFrame API (official) -------------------------------------
// Builds a real Spotify player inside a hidden host element and hands back a
// controller we drive from our own skinned UI. One shared loader so the
// <script> is only added once.
const API_SRC = "https://open.spotify.com/embed/iframe-api/v1";
let apiPromise = null;
function loadSpotifyApi() {
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve) => {
    if (window.__spotifyIframeApi) {
      resolve(window.__spotifyIframeApi);
      return;
    }
    const prev = window.onSpotifyIframeApiReady;
    window.onSpotifyIframeApiReady = (IFrameAPI) => {
      window.__spotifyIframeApi = IFrameAPI;
      prev?.(IFrameAPI);
      resolve(IFrameAPI);
    };
    if (!document.querySelector(`script[src="${API_SRC}"]`)) {
      const s = document.createElement("script");
      s.src = API_SRC;
      s.async = true;
      document.body.appendChild(s);
    }
  });
  return apiPromise;
}

// Turn the playlist's share links into the {url, uri} the API and the oEmbed
// lookup each need. Anything that isn't a track link is dropped.
const TRACKS = playlist
  .map((url) => {
    const m = String(url).match(/track\/([A-Za-z0-9]+)/);
    return m ? { url, uri: `spotify:track:${m[1]}` } : null;
  })
  .filter(Boolean);

function fmt(ms) {
  if (!ms || ms < 0) return "0:00";
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

// ---- Transport icons (hand-drawn, relevant to the control they mark) ----
const Icon = {
  prev: (p) => (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...p}>
      <path d="M7 5v14M19 5L9 12l10 7z" fill="currentColor" />
    </svg>
  ),
  next: (p) => (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...p}>
      <path d="M17 5v14M5 5l10 7L5 19z" fill="currentColor" />
    </svg>
  ),
  play: (p) => (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...p}>
      <path d="M7 4.5l13 7.5-13 7.5z" fill="currentColor" />
    </svg>
  ),
  pause: (p) => (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...p}>
      <path d="M7 4h4v16H7zM13 4h4v16h-4z" fill="currentColor" />
    </svg>
  ),
  shuffle: (p) => (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M3 6h3.8l9.4 12H21M3 18h3.8l2.6-3.3M14.2 9.3L16.2 6H21" />
      <path d="M18 3l3 3-3 3M18 15l3 3-3 3" />
    </svg>
  ),
  repeat: (p) => (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M4 9a4 4 0 0 1 4-4h10M4 15a4 4 0 0 0 4 4h10" />
      <path d="M15 2l3 3-3 3M9 22l-3-3 3-3" />
    </svg>
  ),
  close: (p) => (
    <svg viewBox="0 0 16 16" aria-hidden="true" {...p}>
      <path d="M2 2l12 12M14 2L2 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
};

export default function MusicPlayer({ open, onClose }) {
  const reduced = useReducedMotion();
  const hostRef = useRef(null);
  const controllerRef = useRef(null);
  const ready = useRef(false);

  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState("off"); // off | all | one
  const [meta, setMeta] = useState({}); // index -> { title, cover }
  const [seeking, setSeeking] = useState(false);
  const [status, setStatus] = useState(null); // user-facing playback problem

  // Mirrors so the once-registered Spotify listener always reads fresh values.
  const indexRef = useRef(index);
  indexRef.current = index;
  const repeatRef = useRef(repeat);
  repeatRef.current = repeat;
  const shuffleRef = useRef(shuffle);
  shuffleRef.current = shuffle;
  const seekingRef = useRef(seeking);
  seekingRef.current = seeking;
  const endedRef = useRef(false);

  // Real title + cover for each track, straight from Spotify's public oEmbed
  // (no auth, CORS-open). On failure, fall back to an honest numbered label.
  useEffect(() => {
    let alive = true;
    TRACKS.forEach((t, i) => {
      fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(t.url)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          if (!alive) return;
          setMeta((m) => ({
            ...m,
            [i]: j
              ? { title: j.title, cover: j.thumbnail_url }
              : { title: `Track ${i + 1}`, cover: null },
          }));
        })
        .catch(() => {
          if (alive) setMeta((m) => ({ ...m, [i]: { title: `Track ${i + 1}`, cover: null } }));
        });
    });
    return () => {
      alive = false;
    };
  }, []);

  const playIndex = useCallback((i) => {
    const t = TRACKS[i];
    if (!t || !controllerRef.current) return;
    endedRef.current = false;
    setIndex(i);
    controllerRef.current.loadUri(t.uri);
    controllerRef.current.play();
  }, []);

  const nextIndex = useCallback(() => {
    if (shuffleRef.current && TRACKS.length > 1) {
      let n;
      do {
        n = Math.floor(Math.random() * TRACKS.length);
      } while (n === indexRef.current);
      return n;
    }
    return (indexRef.current + 1) % TRACKS.length;
  }, []);

  const prevIndex = useCallback(
    () => (indexRef.current - 1 + TRACKS.length) % TRACKS.length,
    []
  );

  // What happens when a track reaches its end, honouring repeat + shuffle.
  const handleEnd = useCallback(() => {
    const c = controllerRef.current;
    if (!c) return;
    if (repeatRef.current === "one") {
      c.seek(0);
      c.play();
      return;
    }
    const atListEnd =
      repeatRef.current === "off" &&
      !shuffleRef.current &&
      indexRef.current === TRACKS.length - 1;
    if (atListEnd) {
      c.seek(0);
      c.pause();
      setIsPlaying(false);
      return;
    }
    playIndex(nextIndex());
  }, [playIndex, nextIndex]);

  // Build the controller once; wire its playback events to our state.
  useEffect(() => {
    if (TRACKS.length === 0) return;
    let cancelled = false;
    loadSpotifyApi().then((IFrameAPI) => {
      if (cancelled || !hostRef.current) return;
      IFrameAPI.createController(
        hostRef.current,
        { uri: TRACKS[0].uri, width: 300, height: 80 },
        (controller) => {
          controllerRef.current = controller;
          ready.current = true;
          controller.addListener("ready", () => setStatus(null));
          controller.addListener("autoplay_failed", () =>
            setStatus("Press play to start (your browser paused autoplay).")
          );
          controller.addListener("account_error", () =>
            setStatus("Spotify couldn't start this track in the browser.")
          );
          controller.addListener("playback_update", (e) => {
            const d = e?.data || {};
            if (d.position > 0 || !d.isPaused) setStatus(null);
            if (!seekingRef.current) setPosition(d.position ?? 0);
            setDuration(d.duration ?? 0);
            setIsPlaying(!d.isPaused);
            if (d.duration > 0 && d.duration - d.position <= 1000 && !d.isPaused) {
              if (!endedRef.current) {
                endedRef.current = true;
                handleEnd();
              }
            } else if (d.duration - d.position > 1500) {
              endedRef.current = false;
            }
          });
        }
      );
    });
    return () => {
      cancelled = true;
      controllerRef.current?.destroy?.();
      controllerRef.current = null;
      ready.current = false;
    };
  }, [handleEnd]);

  const togglePlay = () => controllerRef.current?.togglePlay();
  const cycleRepeat = () =>
    setRepeat((r) => (r === "off" ? "all" : r === "all" ? "one" : "off"));
  const commitSeek = (ms) => {
    controllerRef.current?.seek(ms / 1000);
    setPosition(ms);
    setSeeking(false);
  };

  if (TRACKS.length === 0) return null;

  const cur = meta[index] || {};
  const title = cur.title || "Loading…";
  const cover = cur.cover || null;
  const multi = TRACKS.length > 1;
  const repeatLabel =
    repeat === "one" ? "Repeat one" : repeat === "all" ? "Repeat all" : "Repeat off";

  return (
    <>
      {/* Always mounted so audio survives while the skin is hidden. Kept at the
          iframe's real size and inside the viewport (not clipped to 1px, which
          stops Spotify initialising) but fully transparent and click-through, so
          it's invisible while still able to play. */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          left: 0,
          bottom: 0,
          width: 300,
          height: 80,
          opacity: 0,
          pointerEvents: "none",
          zIndex: 0,
          overflow: "hidden",
        }}
      >
        <div ref={hostRef} />
      </div>

      <AnimatePresence>
        {open && (
          <motion.section
            id="music-player"
            aria-label="Record player"
            initial={{ opacity: 0, y: reduced ? 0 : 18, scale: reduced ? 1 : 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduced ? 0 : 18, scale: reduced ? 1 : 0.97 }}
            transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
            className="fixed z-40 bottom-4 left-4 w-[min(92vw,420px)] font-body"
          >
            <div
              className="relative rounded-2xl border-2 border-accentPink/80 bg-bgSecondary/95 p-3 sm:p-4"
              style={{ boxShadow: "0 0 26px rgba(242,138,203,0.4), 0 12px 40px rgba(0,0,0,0.5)" }}
            >
              <button
                type="button"
                onClick={onClose}
                aria-label="Close record player"
                className="absolute top-2 right-2 z-10 grid h-11 w-11 place-items-center rounded-full text-textMuted hover:text-textMain active:text-accentPink"
              >
                {Icon.close({ width: 14, height: 14 })}
              </button>

              <div className="flex items-stretch gap-3 sm:gap-4">
                {/* Turntable */}
                <div className="relative aspect-square w-24 shrink-0 self-center sm:w-28">
                  <div
                    className={`absolute inset-0 rounded-full bg-black ${
                      isPlaying && !reduced ? "vinyl-spin" : ""
                    }`}
                    style={{
                      boxShadow:
                        "inset 0 0 0 2px rgba(255,255,255,0.06), inset 0 0 0 10px rgba(255,255,255,0.04), inset 0 0 0 18px rgba(255,255,255,0.05)",
                    }}
                  >
                    <div className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full ring-2 ring-black/60 sm:h-12 sm:w-12">
                      {cover ? (
                        <img
                          src={cover}
                          alt={`Cover art for ${title}`}
                          width="48"
                          height="48"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full bg-accentPurple/70" />
                      )}
                      <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-bgPrimary" />
                    </div>
                  </div>
                  {/* Tonearm: swings onto the record while playing, rests off it
                      when paused. Transform-only, and the transition is dropped
                      under reduced motion. */}
                  <div
                    className="absolute -right-1 -top-1 h-1.5 w-12 origin-right rounded-full bg-textMuted"
                    style={{
                      transform: `rotate(${isPlaying ? 28 : 8}deg)`,
                      transition: reduced ? "none" : "transform 400ms cubic-bezier(0.23,1,0.32,1)",
                    }}
                  >
                    <span className="absolute -left-1 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-sm bg-accentPink" />
                  </div>
                </div>

                {/* Info + transport */}
                <div className="flex min-w-0 flex-1 flex-col justify-center">
                  <div
                    className={`mb-1 flex items-end gap-[3px] ${
                      isPlaying && !reduced ? "eq-playing" : ""
                    }`}
                    aria-hidden="true"
                  >
                    {[0, 120, 240, 90, 200].map((delay, i) => (
                      <span
                        key={i}
                        className="eq-bar w-[3px] rounded-sm bg-accentOrange"
                        style={{ height: 14, animationDelay: `${delay}ms` }}
                      />
                    ))}
                  </div>

                  <h3 className="truncate font-heading text-base font-semibold text-textMain">
                    {title}
                  </h3>
                  <p className="truncate text-sm text-accentPink">{playlistName}</p>
                  <p
                    className="mb-2 min-h-[1rem] text-xs text-accentOrange"
                    role="status"
                    aria-live="polite"
                  >
                    {status}
                  </p>

                  <div className="mb-1 flex items-center gap-2">
                    <input
                      type="range"
                      min={0}
                      max={duration || 0}
                      value={Math.min(position, duration || 0)}
                      onChange={(e) => {
                        setSeeking(true);
                        setPosition(Number(e.target.value));
                      }}
                      onPointerUp={(e) => commitSeek(Number(e.currentTarget.value))}
                      onKeyUp={(e) => commitSeek(Number(e.currentTarget.value))}
                      aria-label="Seek within the track"
                      className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15"
                      style={{ accentColor: "#F28ACB" }}
                    />
                  </div>
                  <div className="mb-3 flex justify-between text-xs tabular-nums text-textMuted">
                    <span>{fmt(position)}</span>
                    <span>{fmt(duration)}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setShuffle((s) => !s)}
                      aria-pressed={shuffle}
                      aria-label={shuffle ? "Shuffle on" : "Shuffle off"}
                      className={`grid h-11 w-11 place-items-center rounded-full transition-colors ${
                        shuffle ? "text-accentPink" : "text-textMuted hover:text-textMain"
                      }`}
                    >
                      {Icon.shuffle({ width: 18, height: 18 })}
                      <span className={`mt-0.5 h-1 w-1 rounded-full ${shuffle ? "bg-accentPink" : "bg-transparent"}`} />
                    </button>

                    <button
                      type="button"
                      onClick={() => playIndex(prevIndex())}
                      disabled={!multi}
                      aria-label="Previous track"
                      className="grid h-11 w-11 place-items-center rounded-full text-textMain hover:text-accentPink disabled:cursor-not-allowed disabled:text-textMuted/40"
                    >
                      {Icon.prev({ width: 20, height: 20 })}
                    </button>

                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={isPlaying ? "Pause" : "Play"}
                      className="grid h-14 w-14 place-items-center rounded-full bg-accentPink text-bgPrimary transition-transform hover:scale-105 active:scale-95"
                      style={{ boxShadow: "0 0 18px rgba(242,138,203,0.5)" }}
                    >
                      {isPlaying
                        ? Icon.pause({ width: 22, height: 22 })
                        : Icon.play({ width: 22, height: 22 })}
                    </button>

                    <button
                      type="button"
                      onClick={() => playIndex(nextIndex())}
                      disabled={!multi}
                      aria-label="Next track"
                      className="grid h-11 w-11 place-items-center rounded-full text-textMain hover:text-accentPink disabled:cursor-not-allowed disabled:text-textMuted/40"
                    >
                      {Icon.next({ width: 20, height: 20 })}
                    </button>

                    <button
                      type="button"
                      onClick={cycleRepeat}
                      aria-pressed={repeat !== "off"}
                      aria-label={repeatLabel}
                      className={`relative grid h-11 w-11 place-items-center rounded-full transition-colors ${
                        repeat !== "off" ? "text-accentPink" : "text-textMuted hover:text-textMain"
                      }`}
                    >
                      {Icon.repeat({ width: 18, height: 18 })}
                      {repeat === "one" && (
                        <span className="absolute right-1.5 top-1 text-[9px] font-bold leading-none text-accentPink">
                          1
                        </span>
                      )}
                      <span className={`mt-0.5 h-1 w-1 rounded-full ${repeat !== "off" ? "bg-accentPink" : "bg-transparent"}`} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
