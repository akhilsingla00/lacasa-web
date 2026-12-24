"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { COLOURS, ElitePanel, SCENES, type Scene } from "./ElitePanel";
import { POSITIONS, RoomRenderer, type RoomState } from "./roomRenderer";

const DIR = "/home/walk";
/* Two sets of pictures: a wide one, and one framed for upright phones. */
const SETS = {
  d: { frames: 56, aspect: 16 / 9 },
  m: { frames: 42, aspect: 9 / 16 },
} as const;
type Kind = keyof typeof SETS;

const PORTRAIT = "(max-aspect-ratio: 1/1)";
/* Where things happen along the walk, from 0 (outside) to 1 (in the room). */
const AT_LOCK = 0.37;
const UNLOCKED = 0.44;
const INSIDE = 0.985;

/** Height of the site header the scene sits under. */
const HEADER = 64;

const clamp = (x: number) => Math.min(Math.max(x, 0), 1);
const START: Scene = { ...SCENES[0].set, colour: 0 };

/** Every 8th frame first, then the gaps, so the walk works early and sharpens as it loads. */
function loadOrder(n: number, step: number) {
  const order = [n - 1];
  for (let s = 8; s >= step; s /= 2) for (let i = 0; i < n; i += s) if (!order.includes(i)) order.push(i);
  return order;
}

function loadImage(src: string) {
  const img = new Image();
  img.src = src;
  return img.decode().then(() => img);
}

/**
 * The opening of the home page: a walk from the street, through a LACASA front door, into a living room
 * the visitor can operate. Scrolling moves the camera through rendered frames; the last frame hands over
 * to a live, relightable picture of the same room.
 */
export function HouseWalk({ arrive, lock, room }: { arrive: React.ReactNode; lock: React.ReactNode; room: React.ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const film = useRef<HTMLCanvasElement>(null);
  const live = useRef<HTMLCanvasElement>(null);
  const poster = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [kind, setKind] = useState<Kind | null>(null);
  const [scene, setScene] = useState<Scene>(START);
  const [unlocked, setUnlocked] = useState(false);
  const [inside, setInside] = useState(false);
  const [operable, setOperable] = useState(true);
  const target = useRef<Scene>(START);
  const wake = useRef<() => void>(() => {});

  const change = useCallback((next: Scene) => {
    target.current = next;
    setScene(next);
    wake.current();
  }, []);

  useEffect(() => {
    const q = window.matchMedia(PORTRAIT);
    const update = () => setKind(q.matches ? "m" : "d");
    update();
    q.addEventListener("change", update);
    return () => q.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!kind || !section.current || !film.current || !live.current) return;
    const { frames: count, aspect } = SETS[kind];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    const host = section.current;
    const canvas = film.current;
    const ctx = canvas.getContext("2d");
    const renderer = RoomRenderer.create(live.current, aspect);
    const panels = [...host.querySelectorAll<HTMLElement>("[data-step]")];
    const frames: (HTMLImageElement | undefined)[] = Array(count);
    let gone = false;
    let raf = 0;
    let shown = -1; // progress currently on screen, eased towards the scroll position
    let painted = -1;
    let liveReady = false;
    let last = 0;
    let wasUnlocked = false;
    let wasInside = false;
    const now: RoomState = { ceiling: 1, lamp: 1, glow: 1, curtain: 1, tint: [...COLOURS[target.current.colour].light], exposure: 1.3 };

    const progress = () => {
      const r = host.getBoundingClientRect();
      const p = clamp((HEADER - r.top) / Math.max(1, r.height - (window.innerHeight - HEADER)));
      if (!still) return p;
      // Reduced motion: three still pictures instead of a moving camera.
      return p < 0.2 ? 0 : p < 0.55 ? AT_LOCK : 1;
    };

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { clientWidth: w, clientHeight: h } = canvas;
      const scale = Math.min(dpr, 1920 / Math.max(w, 1));
      for (const c of [canvas, live.current!]) {
        c.width = Math.round(w * scale);
        c.height = Math.round(h * scale);
      }
      painted = -1;
      request();
    };

    const paint = (p: number) => {
      const want = Math.round(p * (count - 1));
      let best = -1;
      for (let d = 0; d < count && best < 0; d++) best = frames[want - d] ? want - d : frames[want + d] ? want + d : -1;
      if (best < 0 || best === painted || !ctx) return;
      const img = frames[best]!;
      const { width: w, height: h } = canvas;
      const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const iw = img.naturalWidth * s;
      const ih = img.naturalHeight * s;
      ctx.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
      painted = best;
    };

    /* Ease the room towards the switches. Returns true while anything is still changing. */
    const settle = (dt: number) => {
      const t = target.current;
      let busy = false;
      const ease = (from: number, to: number, speed: number) => {
        if (Math.abs(to - from) < 0.002) return to;
        busy = true;
        return from + (to - from) * (1 - Math.exp(-dt * speed));
      };
      now.ceiling = ease(now.ceiling, t.ceiling, 7);
      // Switched-off opal glass still reads as pale glass, so lamps never go fully black.
      now.lamp = ease(now.lamp, Math.max(t.lamp, 0.03), 6);
      now.glow = ease(now.glow, t.glow, 6);
      now.tint = now.tint.map((v, i) => ease(v, COLOURS[t.colour].light[i], 5)) as RoomState["tint"];
      // Curtains run on a motor: a steady speed, not an ease.
      const gap = t.curtain - now.curtain;
      if (Math.abs(gap) > 0.001) {
        now.curtain += Math.sign(gap) * Math.min(Math.abs(gap), still ? 1 : dt / 2.6);
        busy = true;
      }
      // Eyes adjust as the room darkens.
      const lightLevel = Math.min(1, now.ceiling * 0.6 + now.lamp * 0.5 + now.glow * 0.35);
      now.exposure = ease(now.exposure, 1.3 + (1 - lightLevel) * 1.5, 2.2);
      return busy;
    };

    const tick = (time: number) => {
      raf = 0;
      if (gone) return;
      const dt = Math.min(0.05, (time - last) / 1000 || 0.016);
      last = time;
      const goal = progress();
      shown = shown < 0 || still ? goal : shown + (goal - shown) * (1 - Math.exp(-dt * 9));
      if (Math.abs(goal - shown) < 0.0004) shown = goal;
      let busy = shown !== goal;

      paint(shown);
      const arrived = shown >= INSIDE;
      const covered = (painted >= 0 && shown > 0.004) || (arrived && liveReady);
      if (poster.current) poster.current.style.opacity = covered ? "0" : "1";
      if (renderer && liveReady && shown > 0.9) {
        busy = settle(dt) || busy;
        renderer.draw(now);
      }
      if (live.current) live.current.style.opacity = arrived && liveReady ? "1" : "0";

      const fade = [1 - clamp((shown - 0.07) / 0.1), clamp((shown - 0.25) / 0.07) * (1 - clamp((shown - 0.47) / 0.05)), clamp((shown - 0.93) / 0.055)];
      fade.forEach((o, i) => {
        const el = panels[i];
        if (!el) return;
        el.style.opacity = String(o);
        el.style.visibility = o < 0.02 ? "hidden" : "visible";
      });
      if (bar.current) bar.current.style.transform = `scaleY(${shown})`;
      if (shown > UNLOCKED !== wasUnlocked) setUnlocked((wasUnlocked = shown > UNLOCKED));
      if (arrived !== wasInside) setInside((wasInside = arrived));
      if (busy) request();
    };
    const request = () => {
      if (!raf && !gone) raf = requestAnimationFrame(tick);
    };
    wake.current = request;

    // Pictures: the walk first, then the live room, then the curtain positions in between.
    (async () => {
      const queue = loadOrder(count, saveData ? 4 : 1);
      const wanted = still ? [0, Math.round(AT_LOCK * (count - 1)), count - 1] : queue;
      const rooms = saveData || still ? [8, 0] : [8, 0, 4, 2, 6, 1, 3, 5, 7];
      const jobs: (() => Promise<void>)[] = wanted.map((i) => async () => {
        frames[i] = await loadImage(`${DIR}/${kind}${String(i).padStart(2, "0")}.webp`);
        request();
      });
      const roomJobs = rooms.map((i) => async () => {
        const img = await loadImage(`${DIR}/room-${kind}${i}.webp`);
        if (gone || !renderer) return;
        renderer.setPicture(i, img);
        if (i === POSITIONS - 1) liveReady = true;
        request();
      });
      if (renderer) jobs.splice(Math.min(8, jobs.length), 0, ...roomJobs.slice(0, 2));
      if (renderer) jobs.push(...roomJobs.slice(2));
      const worker = async () => {
        while (!gone && jobs.length) await jobs.shift()!().catch(() => {});
      };
      await Promise.all(Array.from({ length: 5 }, worker));
    })();

    if (!renderer) setOperable(false);
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    window.addEventListener("scroll", request, { passive: true });
    size();
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", request);
    };
  }, [kind]);

  /* Walk to a point by itself, at a comfortable pace. Any touch or wheel hands control back. */
  const walkTo = (point: number, seconds: number) => {
    const host = section.current;
    if (!host) return;
    const top = window.scrollY + host.getBoundingClientRect().top - HEADER;
    const to = top + point * (host.offsetHeight - (window.innerHeight - HEADER));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return window.scrollTo(0, to);
    const from = window.scrollY;
    const start = performance.now();
    let stopped = false;
    const stop = () => (stopped = true);
    const events = ["wheel", "touchstart", "keydown"] as const;
    events.forEach((e) => window.addEventListener(e, stop, { once: true, passive: true }));
    const step = (t: number) => {
      const k = clamp((t - start) / (seconds * 1000));
      if (stopped) return;
      window.scrollTo({ top: from + (to - from) * (k * k * (3 - 2 * k)), behavior: "instant" });
      if (k < 1) requestAnimationFrame(step);
      else events.forEach((e) => window.removeEventListener(e, stop));
    };
    requestAnimationFrame(step);
  };

  return (
    <section ref={section} className="relative h-[420svh] bg-night portrait:h-[360svh]" aria-label="Walk into a LACASA home">
      <div className="sticky top-16 h-[calc(100svh-4rem)] min-h-[520px] overflow-hidden text-white">
        <canvas ref={film} className="absolute inset-0 size-full" aria-hidden />
        <canvas ref={live} className="absolute inset-0 size-full opacity-0" aria-hidden />
        {/* The first picture arrives with the page, before any script. */}
        <div ref={poster} className="absolute inset-0">
          <picture>
            <source media={PORTRAIT} srcSet={`${DIR}/first-m.webp`} />
            <img src={`${DIR}/first-d.webp`} alt="A LACASA front door at dusk, with an LC820 smart lock on a walnut door" className="size-full object-cover" fetchPriority="high" />
          </picture>
        </div>

        {/* 1. Outside */}
        <div data-step="0" className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-night/75 via-night/15 to-transparent pb-24 landscape:bg-gradient-to-r landscape:from-night/65 landscape:via-night/20 md:pb-16">
          <div className="container-lux">
            {arrive}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => walkTo(1, 9)} className="btn-light">
                Unlock the door
              </button>
              <span className="px-2 text-[15px] text-white/80">or scroll to walk in</span>
            </div>
          </div>
        </div>

        {/* 2. At the lock */}
        <div data-step="1" className="invisible absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-night/90 via-night/35 to-transparent to-65% pb-24 opacity-0 landscape:bg-gradient-to-r landscape:from-night/75 landscape:via-night/25 md:pb-16">
          <div className="container-lux">
            <p className="mb-5 inline-flex items-center gap-2.5 rounded-full max-lg:portrait:absolute max-lg:portrait:top-7 bg-night/70 px-4 py-2 text-[15px] backdrop-blur" aria-live="polite">
              <span className={`size-2 rounded-full transition-colors duration-300 ${unlocked ? "bg-[#5fdc93]" : "bg-accent-light"}`} />
              {unlocked ? "Unlocked. Welcome home." : "Looking for a face it knows"}
            </p>
            {lock}
          </div>
        </div>

        {/* 3. In the room */}
        <div data-step="2" className="pointer-events-none invisible absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-night/75 to-transparent to-50% pb-20 opacity-0 max-lg:portrait:bg-gradient-to-b max-lg:portrait:to-35% max-lg:portrait:pt-7 md:pb-12">
          <div className="container-lux flex flex-col gap-6 max-lg:portrait:h-full max-lg:portrait:justify-between lg:flex-row lg:items-end lg:justify-between">
            <div className="pointer-events-auto">{room}</div>
            {operable ? (
              <div className="pointer-events-auto w-full max-w-[460px] lg:mr-16 min-[1440px]:mr-0" inert={!inside}>
                <ElitePanel scene={scene} onChange={change} />
              </div>
            ) : null}
          </div>
        </div>

        <span className="absolute right-0 top-0 h-full w-[3px] bg-white/10" aria-hidden>
          <span ref={bar} className="block size-full origin-top bg-lamp" style={{ transform: "scaleY(0)" }} />
        </span>
      </div>
    </section>
  );
}
