"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Check, HeartHandshake, Send, Users } from "lucide-react";
import { WEDDING_DATA, type DuaWish } from "@/data/wedding";
import { ArabesqueDivider } from "./IslamicOrnament";

const STORAGE_KEY = "ajmal-sulthana-duas-v1";
const DUA_EVENT = "ajmal-sulthana-duas-updated";

let cachedRaw: string | null = null;
let cachedParsed: DuaWish[] = WEDDING_DATA.initialDuas;

function getDuasSnapshot(): DuaWish[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = WEDDING_DATA.initialDuas;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw) as DuaWish[];
    cachedParsed =
      Array.isArray(parsed) && parsed.length > 0
        ? parsed
        : WEDDING_DATA.initialDuas;
    return cachedParsed;
  } catch {
    return WEDDING_DATA.initialDuas;
  }
}

function getServerDuasSnapshot(): DuaWish[] {
  return WEDDING_DATA.initialDuas;
}

function subscribeDuas(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(DUA_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(DUA_EVENT, callback);
  };
}

export function RsvpSection() {
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("Family & Friends");
  const [contact, setContact] = useState("");
  const [guests, setGuests] = useState(2);
  const [attending, setAttending] = useState<string[]>([
    "Laylat Al-Henna",
    "The Sacred Nikah",
    "Grand Walima Banquet",
  ]);
  const [duaMessage, setDuaMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const duas = useSyncExternalStore(
    subscribeDuas,
    getDuasSnapshot,
    getServerDuasSnapshot
  );

  const toggleEvent = (eventTitle: string) => {
    setAttending((prev) =>
      prev.includes(eventTitle)
        ? prev.filter((item) => item !== eventTitle)
        : [...prev, eventTitle]
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    confetti({
      particleCount: 85,
      spread: 75,
      origin: { y: 0.65 },
      colors: ["#C89D28", "#ECD178", "#FBF8F1", "#0C2E26"],
    });

    if (duaMessage.trim()) {
      const newWish: DuaWish = {
        id: `wish-${Date.now()}`,
        author: name.trim(),
        relation: relation.trim() || "Honored Guest",
        message: duaMessage.trim(),
      };
      const updated = [newWish, ...duas];
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        window.dispatchEvent(new Event(DUA_EVENT));
      } catch {
        // Ignore storage write failures
      }
    }

    setSubmitted(true);
  };

  const resetForm = () => {
    setName("");
    setContact("");
    setDuaMessage("");
    setSubmitted(false);
  };

  return (
    <section
      id="rsvp"
      className="relative bg-[var(--ivory)] mashrabiya-pattern-light py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.75 }}
          className="text-center max-w-2xl mx-auto"
        >
          <p className="text-xs uppercase tracking-[0.34em] text-[var(--gold-deep)] font-semibold">
            Presence &amp; Prayers
          </p>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl font-semibold text-[var(--emerald-deep)]">
            RSVP &amp; Wall of Duas
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
            Your presence and sincere Duas are the greatest gifts to Ajmal &amp;
            Sulthana. Kindly confirm your attendance below.
          </p>
          <ArabesqueDivider className="mt-7" />
        </motion.div>

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* RSVP Form Card */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-7 rounded-3xl border border-[var(--gold)]/45 bg-white/90 backdrop-blur-md p-6 sm:p-10 shadow-[0_24px_65px_rgba(7,29,24,0.08)]"
          >
            <AnimatePresence mode="wait">
              {!submitted ? (
                <motion.form
                  key="rsvp-form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs uppercase tracking-[0.2em] text-[var(--ink-muted)] font-semibold mb-2">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Tariq Al-Mansoor"
                        className="w-full rounded-xl border border-[var(--gold)]/35 bg-[var(--ivory)]/70 px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/50 focus:border-[var(--gold)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)]/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-[0.2em] text-[var(--ink-muted)] font-semibold mb-2">
                        Phone or Email
                      </label>
                      <input
                        type="text"
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        placeholder="+971 / email@example.com"
                        className="w-full rounded-xl border border-[var(--gold)]/35 bg-[var(--ivory)]/70 px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/50 focus:border-[var(--gold)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)]/20"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs uppercase tracking-[0.2em] text-[var(--ink-muted)] font-semibold mb-2">
                        Guest Count
                      </label>
                      <div className="flex items-center justify-between rounded-xl border border-[var(--gold)]/35 bg-[var(--ivory)]/70 px-4 py-2">
                        <span className="inline-flex items-center gap-2 text-sm text-[var(--ink)]">
                          <Users className="w-4 h-4 text-[var(--gold-deep)]" />
                          <span>
                            {guests} {guests === 1 ? "Guest" : "Guests"}
                          </span>
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setGuests((g) => Math.max(1, g - 1))}
                            className="h-8 w-8 rounded-full border border-[var(--gold)]/40 text-sm font-semibold hover:bg-[var(--gold)]/15 cursor-pointer"
                          >
                            −
                          </button>
                          <button
                            type="button"
                            onClick={() => setGuests((g) => Math.min(8, g + 1))}
                            className="h-8 w-8 rounded-full border border-[var(--gold)]/40 text-sm font-semibold hover:bg-[var(--gold)]/15 cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-[0.2em] text-[var(--ink-muted)] font-semibold mb-2">
                        Side / Relation
                      </label>
                      <select
                        value={relation}
                        onChange={(e) => setRelation(e.target.value)}
                        className="w-full rounded-xl border border-[var(--gold)]/35 bg-[var(--ivory)]/70 px-4 py-3 text-sm text-[var(--ink)] focus:border-[var(--gold)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)]/20"
                      >
                        <option value="Groom's Family">
                          Groom&apos;s Family (Ajmal)
                        </option>
                        <option value="Bride's Family">
                          Bride&apos;s Family (Sulthana)
                        </option>
                        <option value="Family & Friends">
                          Family &amp; Friends
                        </option>
                        <option value="Colleagues & Guests">
                          Colleagues &amp; Guests
                        </option>
                      </select>
                    </div>
                  </div>

                  {/* Event Checkboxes */}
                  <div>
                    <label className="block text-xs uppercase tracking-[0.2em] text-[var(--ink-muted)] font-semibold mb-2.5">
                      Celebrations Attending
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {WEDDING_DATA.events.map((ev) => {
                        const checked = attending.includes(ev.title);
                        return (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => toggleEvent(ev.title)}
                            className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-xs font-medium transition-all cursor-pointer ${
                              checked
                                ? "border-[var(--gold)] bg-[var(--emerald-deep)] text-[var(--gold-bright)] shadow-sm"
                                : "border-[var(--gold)]/30 bg-[var(--ivory)]/60 text-[var(--ink-muted)] hover:border-[var(--gold)]"
                            }`}
                          >
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                checked
                                  ? "border-[var(--gold-bright)] bg-[var(--gold)] text-[var(--emerald-deep)]"
                                  : "border-[var(--gold)]/45"
                              }`}
                            >
                              {checked && <Check className="w-3 h-3 stroke-[3]" />}
                            </span>
                            <span className="truncate">{ev.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Dua / Blessing */}
                  <div>
                    <label className="block text-xs uppercase tracking-[0.2em] text-[var(--ink-muted)] font-semibold mb-2">
                      Leave a Dua or Warm Wish for the Couple
                    </label>
                    <textarea
                      rows={3}
                      value={duaMessage}
                      onChange={(e) => setDuaMessage(e.target.value)}
                      placeholder="Barakallahu lakuma... Write a blessing for Ajmal & Sulthana"
                      className="w-full rounded-xl border border-[var(--gold)]/35 bg-[var(--ivory)]/70 px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/50 focus:border-[var(--gold)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)]/20"
                    />
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[var(--emerald-deep)] via-[var(--emerald)] to-[var(--emerald-deep)] border border-[var(--gold)]/60 py-4 text-xs uppercase tracking-[0.26em] font-semibold text-[var(--gold-bright)] shadow-[0_14px_32px_rgba(7,29,24,0.2)] hover:brightness-110 transition-all cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send RSVP &amp; Blessing</span>
                  </motion.button>
                </motion.form>
              ) : (
                <motion.div
                  key="rsvp-success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-10 text-center"
                >
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--emerald-deep)] text-[var(--gold-bright)] border border-[var(--gold)] shadow-lg">
                    <Check className="w-8 h-8" />
                  </div>
                  <p className="mt-5 font-arabic text-2xl text-[var(--gold-deep)]">
                    جَزَاكُمُ ٱللَّٰهُ خَيْرًا
                  </p>
                  <h3 className="mt-2 font-serif text-3xl font-semibold text-[var(--emerald-deep)]">
                    JazakAllahu Khayran, {name}!
                  </h3>
                  <p className="mt-3 mx-auto max-w-md text-sm text-[var(--ink-muted)] leading-relaxed">
                    We have recorded your RSVP for{" "}
                    <strong>
                      {guests} {guests === 1 ? "guest" : "guests"}
                    </strong>{" "}
                    ({attending.length > 0 ? attending.join(", ") : "All events"}
                    ). We cannot wait to celebrate with you, Insha&apos;Allah!
                  </p>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="mt-7 rounded-full border border-[var(--gold)]/55 px-6 py-2.5 text-xs uppercase tracking-[0.2em] font-semibold text-[var(--emerald-deep)] hover:bg-[var(--gold)]/10 transition-colors cursor-pointer"
                  >
                    Submit Another Response
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Wall of Duas */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-5 space-y-4"
          >
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-[var(--gold-deep)] font-semibold">
                <HeartHandshake className="w-4 h-4" />
                <span>Wall of Duas</span>
              </div>
              <span className="text-xs text-[var(--ink-muted)]">
                {duas.length} blessings
              </span>
            </div>

            <div className="space-y-4 max-h-[540px] overflow-y-auto pr-1">
              <AnimatePresence initial={false}>
                {duas.map((wish) => (
                  <motion.div
                    key={wish.id}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl border border-[var(--gold)]/35 bg-white/85 p-5 shadow-[0_10px_28px_rgba(7,29,24,0.05)]"
                  >
                    <p className="font-serif italic text-base sm:text-lg text-[var(--emerald-deep)] leading-relaxed">
                      &ldquo;{wish.message}&rdquo;
                    </p>
                    <div className="mt-3 flex items-center justify-between border-t border-[var(--gold)]/20 pt-3 text-xs">
                      <span className="font-semibold text-[var(--gold-deep)]">
                        {wish.author}
                      </span>
                      <span className="text-[var(--ink-muted)]">
                        {wish.relation}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
