"use client";

import { AnimatePresence, motion } from "motion/react";
import { GitCompareArrows, SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";
import { DOOR_TYPES, UNLOCK_METHODS, unlockLabel } from "@/lib/catalog";

export type GridItem = {
  id: string;
  name: string;
  model?: string | null;
  unlock: string[];
  doors: string[];
  connectivity?: string | null;
  power?: string | null;
  price?: number | null;
  specs: { label: string; value: string }[];
  card: React.ReactNode;
};

const CONNECTIVITY = [
  { value: "wifi", label: "Wi-Fi app" },
  { value: "bluetooth", label: "Bluetooth app" },
  { value: "none", label: "No app" },
];

const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

/** Product grid with filters (for locks) and side-by-side compare. */
export function ProductGrid({ items, filters = false, compare = false }: { items: GridItem[]; filters?: boolean; compare?: boolean }) {
  const [unlock, setUnlock] = useState<string[]>([]);
  const [doors, setDoors] = useState<string[]>([]);
  const [conn, setConn] = useState<string>("");
  const [sort, setSort] = useState("featured");
  const [picked, setPicked] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [panel, setPanel] = useState(false);

  const availableUnlock = UNLOCK_METHODS.filter((m) => items.some((i) => i.unlock.includes(m.value)));
  const availableDoors = DOOR_TYPES.filter((d) => items.some((i) => i.doors.includes(d.value)));

  const shown = useMemo(() => {
    let list = items.filter(
      (i) => unlock.every((u) => i.unlock.includes(u)) && (!doors.length || doors.some((d) => i.doors.includes(d))) && (!conn || i.connectivity === conn),
    );
    if (sort !== "featured") {
      list = [...list].sort((a, b) => {
        const pa = a.price ?? Infinity;
        const pb = b.price ?? Infinity;
        return sort === "price-asc" ? pa - pb : (b.price ?? -1) - (a.price ?? -1);
      });
    }
    return list;
  }, [items, unlock, doors, conn, sort]);

  const toggle = (list: string[], set: (v: string[]) => void, v: string) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const active = unlock.length + doors.length + (conn ? 1 : 0);
  const chip = (on: boolean) =>
    `rounded-full px-4 py-2 text-[14px] ring-1 ring-inset transition ${on ? "bg-ink text-white ring-ink" : "bg-white text-charcoal ring-line hover:ring-ink/40"}`;

  const comparing = items.filter((i) => picked.includes(i.id));
  const specLabels = Array.from(new Set(comparing.flatMap((c) => c.specs.map((s) => s.label))));

  return (
    <div>
      {filters ? (
        <div className="mb-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={() => setPanel(!panel)} className="btn-ghost !py-2" aria-expanded={panel}>
              <SlidersHorizontal className="size-4" strokeWidth={1.5} /> Filters{active ? ` (${active})` : ""}
            </button>
            <div className="flex items-center gap-3 text-sm">
              <span className="text-smoke">{shown.length} products</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-full bg-stone px-4 py-2 text-[14px] outline-none" aria-label="Sort">
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <AnimatePresence initial={false}>
            {panel ? (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="mt-5 grid gap-6 rounded-[var(--radius-card)] bg-stone p-6 lg:grid-cols-[2fr_1fr_1fr]">
                  <fieldset>
                    <legend className="mb-3 text-[14px] font-semibold">Unlock with</legend>
                    <div className="flex flex-wrap gap-2">
                      {availableUnlock.map((m) => (
                        <button key={m.value} type="button" className={chip(unlock.includes(m.value))} onClick={() => toggle(unlock, setUnlock, m.value)} aria-pressed={unlock.includes(m.value)}>
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <fieldset>
                    <legend className="mb-3 text-[14px] font-semibold">Door</legend>
                    <div className="flex flex-wrap gap-2">
                      {availableDoors.map((d) => (
                        <button key={d.value} type="button" className={chip(doors.includes(d.value))} onClick={() => toggle(doors, setDoors, d.value)} aria-pressed={doors.includes(d.value)}>
                          {d.label}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <fieldset>
                    <legend className="mb-3 text-[14px] font-semibold">App</legend>
                    <div className="flex flex-wrap gap-2">
                      {CONNECTIVITY.filter((c) => items.some((i) => i.connectivity === c.value)).map((c) => (
                        <button key={c.value} type="button" className={chip(conn === c.value)} onClick={() => setConn(conn === c.value ? "" : c.value)} aria-pressed={conn === c.value}>
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  {active ? (
                    <button type="button" className="link-lux w-fit text-smoke" onClick={() => { setUnlock([]); setDoors([]); setConn(""); }}>
                      Clear all filters
                    </button>
                  ) : null}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      ) : null}

      <motion.ul layout className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {shown.map((i) => (
            <motion.li key={i.id} layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
              {i.card}
              {compare ? (
                <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 text-[14px] text-smoke">
                  <input
                    type="checkbox"
                    className="size-4 accent-[#0071b0]"
                    checked={picked.includes(i.id)}
                    disabled={!picked.includes(i.id) && picked.length >= 3}
                    onChange={() => toggle(picked, setPicked, i.id)}
                  />
                  Compare
                </label>
              ) : null}
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      {!shown.length ? <p className="py-20 text-center text-smoke">No products match these filters.</p> : null}

      <AnimatePresence>
        {picked.length ? (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="fixed inset-x-4 bottom-20 z-40 mx-auto flex max-w-xl items-center justify-between gap-3 rounded-full glass-dark py-2 pl-5 pr-2 text-[14px] text-white shadow-2xl md:bottom-24"
          >
            <span className="truncate">{picked.length} of 3 selected</span>
            <span className="flex gap-2">
              <button type="button" onClick={() => setPicked([])} className="rounded-full px-3 py-2 text-white/70 hover:text-white">
                Clear
              </button>
              <button type="button" disabled={picked.length < 2} onClick={() => setShowCompare(true)} className="btn-light !py-2 disabled:opacity-40">
                <GitCompareArrows className="size-4" strokeWidth={1.5} /> Compare
              </button>
            </span>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {showCompare ? (
          <motion.div className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowCompare(false)}>
            <motion.div
              role="dialog"
              aria-label="Compare products"
              className="max-h-[88vh] w-full max-w-5xl overflow-auto rounded-t-[28px] bg-white p-6 sm:rounded-[28px] sm:p-10"
              initial={{ y: 40 }}
              animate={{ y: 0 }}
              exit={{ y: 40 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[32px] font-semibold tracking-[-0.025em]">Compare</h2>
                <button type="button" onClick={() => setShowCompare(false)} className="grid size-10 place-items-center rounded-full hover:bg-stone" aria-label="Close">
                  <X className="size-5" />
                </button>
              </div>
              <div className="mt-8 overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-line">
                      <th className="w-40 py-3" />
                      {comparing.map((c) => (
                        <th key={c.id} className="py-3 pr-4 font-medium">
                          <span className="eyebrow block">{c.model}</span>
                          {c.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {specLabels.map((label) => (
                      <tr key={label}>
                        <th className="py-3 pr-4 font-normal text-smoke">{label}</th>
                        {comparing.map((c) => (
                          <td key={c.id} className="py-3 pr-4">{c.specs.find((s) => s.label === label)?.value ?? "—"}</td>
                        ))}
                      </tr>
                    ))}
                    <tr>
                      <th className="py-3 pr-4 align-top font-normal text-smoke">Unlock with</th>
                      {comparing.map((c) => (
                        <td key={c.id} className="py-3 pr-4 align-top">
                          <ul className="space-y-1">
                            {c.unlock.map((u) => (
                              <li key={u}>{unlockLabel(u)}</li>
                            ))}
                          </ul>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
