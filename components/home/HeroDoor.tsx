"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { UnlockIcon } from "@/components/UnlockIcons";

const EASE = [0.22, 0.7, 0.2, 1] as const;

/** The unlock methods the door can act out, in the order they are offered. */
const METHODS = [
  { id: "face", chip: "Face", busy: "Recognising your face" },
  { id: "fingerprint", chip: "Fingerprint", busy: "Reading your fingerprint" },
  { id: "pin", chip: "PIN", busy: "Checking your PIN" },
  { id: "rfid", chip: "Card", busy: "Reading your card" },
  { id: "wifi-app", chip: "App", busy: "Unlocking from your phone" },
] as const;
type MethodId = (typeof METHODS)[number]["id"];
type Phase = "locked" | "reading" | "open";

/*
  Where things sit on the LC820's front plate, as a share of the image (162 x 786).
  The camera window at the top, the keypad below it, then the fingerprint reader.
*/
const SPOT = {
  camera: { x: 62, y: 6.2 },
  keypad: { x: 71, y: 23 },
  finger: { x: 69, y: 42 },
  keys: [
    { x: 59, y: 18.4 },
    { x: 83, y: 21.6 },
    { x: 71, y: 24.8 },
    { x: 59, y: 28 },
  ],
};

function Overlay({ method }: { method: MethodId }) {
  if (method === "face") {
    return (
      <span className="absolute h-[8%] w-[50%] -translate-x-1/2 -translate-y-1/2" style={{ left: `${SPOT.camera.x}%`, top: `${SPOT.camera.y}%` }}>
        <motion.span
          className="absolute -inset-[8%] block rounded-[8px] border-2 border-accent-light/90"
          initial={{ opacity: 0, scale: 1.6 }}
          animate={{ opacity: [0, 1, 1], scale: [1.6, 1, 1] }}
          transition={{ duration: 0.9, ease: EASE }}
        />
        <motion.span
          className="absolute inset-x-0 block h-[2px] bg-accent-light shadow-[0_0_12px_2px_var(--color-accent-light)]"
          initial={{ top: "0%", opacity: 0 }}
          animate={{ top: ["0%", "100%", "0%"], opacity: [0, 1, 0] }}
          transition={{ duration: 1.1, delay: 0.3, ease: "easeInOut" }}
        />
      </span>
    );
  }
  if (method === "fingerprint") {
    return (
      <span className="absolute aspect-square w-[24%] -translate-x-1/2 -translate-y-1/2" style={{ left: `${SPOT.finger.x}%`, top: `${SPOT.finger.y}%` }}>
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute inset-0 block rounded-full border-2 border-accent-light"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 2.4, opacity: [0, 0.9, 0] }}
            transition={{ duration: 1.1, delay: i * 0.28, ease: "easeOut" }}
          />
        ))}
      </span>
    );
  }
  if (method === "pin") {
    return (
      <>
        {SPOT.keys.map((k, i) => (
          <motion.span
            key={i}
            className="absolute block aspect-square w-[9%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-light shadow-[0_0_14px_3px_var(--color-accent-light)]"
            style={{ left: `${k.x}%`, top: `${k.y}%` }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0.15] }}
            transition={{ duration: 0.5, delay: 0.15 + i * 0.3 }}
          />
        ))}
      </>
    );
  }
  if (method === "rfid") {
    return (
      <span className="absolute aspect-[82/52] w-[62%] -translate-x-1/2 -translate-y-1/2" style={{ left: `${SPOT.keypad.x}%`, top: `${SPOT.keypad.y}%` }}>
        <motion.span
          className="absolute inset-0 block rounded-[6px] bg-white/95 shadow-[0_10px_30px_-8px_rgb(0_0_0/0.6)] ring-1 ring-black/10"
          initial={{ x: "160%", opacity: 0, rotate: 8 }}
          animate={{ x: ["160%", "0%", "0%", "160%"], opacity: [0, 1, 1, 0], rotate: [8, 0, 0, 8] }}
          transition={{ duration: 1.5, times: [0, 0.35, 0.7, 1], ease: EASE }}
        >
          <span className="absolute left-[14%] top-[20%] block h-[22%] w-[20%] rounded-[2px] bg-[#c9a557]" />
          <span className="absolute bottom-[20%] left-[14%] block h-[8%] w-1/2 rounded bg-ink/15" />
        </motion.span>
      </span>
    );
  }
  return (
    <motion.span
      className="absolute right-[115%] top-[46%] flex w-[168px] items-center gap-2.5 rounded-[12px] bg-white/95 p-2.5 text-left shadow-[0_14px_40px_-12px_rgb(0_0_0/0.55)] ring-1 ring-black/5"
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: [0, 1, 1, 0], y: [12, 0, 0, -6], scale: [0.96, 1, 1, 1] }}
      transition={{ duration: 1.6, times: [0, 0.2, 0.8, 1], ease: EASE }}
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-accent text-white">
        <UnlockIcon method="wifi-app" className="size-4" />
      </span>
      <span className="text-[12px] leading-tight text-ink">
        <span className="block font-semibold">Unlock front door?</span>
        <span className="block text-smoke">Tapped Unlock</span>
      </span>
    </motion.span>
  );
}

/**
 * The home page's opening scene: a teak front door with the LC820 on it.
 * Pick a way in and the lock acts it out, the bolt draws back and the door swings open
 * onto a living room. It plays once on its own; after that, only when someone asks.
 */
export function HeroDoor({
  lockImage,
  lockAlt,
  insideImage,
  insideAlt,
  methods,
  children,
}: {
  lockImage: string;
  lockAlt: string;
  insideImage: string | null;
  insideAlt: string;
  methods: string[];
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  const offered = METHODS.filter((m) => methods.includes(m.id));
  const [method, setMethod] = useState<MethodId>(offered[0]?.id ?? "fingerprint");
  const [phase, setPhase] = useState<Phase>("locked");
  const [run, setRun] = useState(0);
  const timers = useRef<number[]>([]);

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  const play = useCallback(
    (m: MethodId) => {
      clear();
      setMethod(m);
      setRun((r) => r + 1);
      setPhase("reading");
      const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, reduce ? 0 : ms));
      at(1500, () => setPhase("open"));
      at(5200, () => setPhase("locked"));
    },
    [reduce],
  );

  // Play the first method once, shortly after the page settles.
  useEffect(() => {
    if (reduce || !offered[0]) return;
    const first = offered[0].id;
    const t = window.setTimeout(() => play(first), 1100);
    return () => {
      window.clearTimeout(t);
      clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const busy = METHODS.find((m) => m.id === method)?.busy ?? "Unlocking";
  const status = phase === "reading" ? `${busy}…` : phase === "open" ? "Unlocked. Welcome home." : "Locked";

  return (
    <section className="relative overflow-hidden">
      <div className="container-lux grid items-center gap-8 pb-14 pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:gap-16 lg:pb-20 lg:pt-12">
        <div className="order-2 lg:order-1">
          {children}

          {offered.length ? (
            <div className="mt-10 border-t border-line pt-6">
              <p id="door-methods" className="text-[15px] text-smoke">
                Open the door with
              </p>
              <div role="group" aria-labelledby="door-methods" className="mt-3 flex flex-wrap gap-2">
                {offered.map((m) => {
                  const on = method === m.id && phase !== "locked";
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => play(m.id)}
                      aria-pressed={on}
                      className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[15px] font-medium ring-1 ring-inset transition-colors ${
                        on ? "bg-ink text-white ring-ink" : "bg-white/50 text-ink ring-ink/15 hover:bg-white hover:ring-ink/40"
                      }`}
                    >
                      <UnlockIcon method={m.id} className={`size-4 ${on ? "text-accent-light" : "text-accent"}`} />
                      {m.chip}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>

        {/* The doorway */}
        <div className="order-1 lg:order-2">
          <div className="relative mx-auto aspect-[5/7] w-full max-w-[270px] sm:max-w-[400px] lg:max-w-none">
            {/* Slate frame set into the wall */}
            <div className="absolute inset-0 rounded-t-[3px] bg-ink p-[3.2%] pb-0 shadow-[0_40px_80px_-40px_rgb(24_33_31/0.6)]">
              <div className="relative h-full w-full overflow-hidden bg-[#2b2622] [perspective:1800px]">
                {/* What waits inside */}
                {insideImage ? (
                  <motion.div
                    className="absolute inset-0"
                    animate={{ scale: phase === "open" ? 1.04 : 1.12 }}
                    transition={{ duration: reduce ? 0 : 2.4, ease: EASE }}
                  >
                    <Image src={insideImage} alt={insideAlt} fill sizes="(min-width:1024px) 500px, 90vw" className="object-cover object-[30%_50%]" />
                  </motion.div>
                ) : null}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/35 to-transparent" />

                {/* The door leaf, hinged on the left */}
                <motion.div
                  className="teak absolute inset-0 origin-left shadow-[inset_0_0_0_1px_rgb(0_0_0/0.25)] [transform-style:preserve-3d]"
                  animate={{ rotateY: phase === "open" ? -78 : 0 }}
                  transition={{ duration: reduce ? 0 : phase === "open" ? 1.6 : 1.2, ease: EASE }}
                >
                  {/* Recessed vertical grooves, as on a modern teak door */}
                  <span className="absolute inset-y-[6%] left-[16%] w-px bg-black/30 shadow-[1px_0_0_rgb(255_255_255/0.06)]" />
                  <span className="absolute inset-y-[6%] left-[32%] w-px bg-black/30 shadow-[1px_0_0_rgb(255_255_255/0.06)]" />
                  <span className="absolute inset-y-[6%] left-[48%] w-px bg-black/30 shadow-[1px_0_0_rgb(255_255_255/0.06)]" />

                  {/* The lock, mounted where a handle would be */}
                  <div className="absolute right-[9%] top-[23%] h-[54%] aspect-[162/786]">
                    <span className="absolute inset-y-[2%] -left-[6%] -right-[2%] rounded-[6px] bg-black/40 blur-[6px]" />
                    <Image src={lockImage} alt={lockAlt} fill sizes="120px" preload className="object-contain" />
                    <AnimatePresence>
                      {phase === "reading" ? (
                        <motion.div key={run} className="absolute inset-0" exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                          <Overlay method={method} />
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                </motion.div>

                {/* Light that falls out of the open door */}
                <motion.div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#ffd9a0]/35 to-transparent mix-blend-screen"
                  animate={{ opacity: phase === "open" ? 1 : 0 }}
                  transition={{ duration: reduce ? 0 : 1.2 }}
                />
              </div>
            </div>
          </div>

          {/* Threshold and status */}
          <div className="relative mx-auto h-3 w-full max-w-[294px] rounded-[2px] bg-steel/70 sm:max-w-[424px] lg:w-[calc(100%+24px)] lg:max-w-none lg:-translate-x-3" />
          <p className="mx-auto mt-4 flex max-w-[400px] items-center justify-center gap-2.5 text-[15px] text-smoke lg:max-w-none" aria-live="polite">
            <span
              className={`size-2 rounded-full transition-colors ${phase === "open" ? "bg-[#1f9d55]" : phase === "reading" ? "bg-accent animate-pulse" : "bg-mist"}`}
              aria-hidden
            />
            {status}
          </p>
        </div>
      </div>
    </section>
  );
}
