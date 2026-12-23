"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import type { Tutor } from "@/lib/mockData";
import { supabase } from "@/lib/supabase";

export default function BookingModal({ tutor, onClose }: { tutor: Tutor; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("18:00");
  const [mins, setMins] = useState(60);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function pay() {
    if (!tutor.real || !supabase) return setStep(2);
    setBusy(true); setError("");
    const { data: { user } } = await supabase.auth.getUser();
    const res = user ? await supabase.rpc("book_session", { p_tutor: tutor.id, p_start: new Date(`${date}T${time}`).toISOString(), p_minutes: mins }) : null;
    setBusy(false);
    if (!res) setError("Log in as a student to book.");
    else if (res.error) setError(res.error.code === "23P01" ? "That slot is already booked." : res.error.message);
    else setStep(2);
  }
  const total = Math.round((tutor.rate * mins) / 60);
  const valid = date !== "" && new Date(`${date}T${time}`) > new Date();
  const field = "w-full rounded-xl border border-white/15 bg-white/5 p-3 [color-scheme:dark]";
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
      onKeyDown={(e) => e.key === "Escape" && onClose()} className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-md">
      <motion.div role="dialog" aria-modal="true" aria-label={`Book ${tutor.name}`} onClick={(e) => e.stopPropagation()}
        initial={{ y: 60, scale: 0.95 }} animate={{ y: 0, scale: 1 }} exit={{ y: 60 }} transition={{ type: "spring", stiffness: 320, damping: 26 }}
        className="w-full max-w-md space-y-3 rounded-3xl border border-white/15 bg-obsidian p-6">
        <h2 className="text-xl font-semibold">{["Pick a slot", "Pay into escrow", "Session booked"][step]}</h2>
        {step === 0 && <>
          <input autoFocus aria-label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={field} />
          <select aria-label="Time" value={time} onChange={(e) => setTime(e.target.value)} className={field}>
            {["10:00", "14:00", "18:00", "20:00"].map((t) => <option key={t}>{t}</option>)}
          </select>
          <select aria-label="Duration" value={mins} onChange={(e) => setMins(Number(e.target.value))} className={field}>
            {[30, 60, 90].map((m) => <option key={m} value={m}>{m} minutes</option>)}
          </select>
        </>}
        {step === 1 && <p className="text-white/70">₹{total} will be marked as held until the session is completed. This is a simulation, so you won’t be charged.</p>}
        {step === 2 && <p className="text-white/70">{tutor.name}, {date} at {time}. ₹{total} is marked as held (simulated). {tutor.real ? "See it under My bookings." : "This is a sample tutor, so nothing is saved."}</p>}
        {error && <p role="alert" className="text-amber-200">{error}</p>}
        <button disabled={busy || (step === 0 && !valid)} onClick={() => (step === 2 ? onClose() : step === 1 ? pay() : setStep(1))}
          className="w-full rounded-full bg-cyan-glow py-3 font-semibold text-black disabled:opacity-40">
          {step === 0 ? `Continue, ₹${total}` : step === 1 ? "Simulate payment" : "Done"}
        </button>
        {step < 2 && <button onClick={onClose} className="w-full text-sm text-white/60">Cancel</button>}
      </motion.div>
    </motion.div>
  );
}
