"use client";
import { forwardRef } from "react";
import { motion, useMotionTemplate, useMotionValue } from "framer-motion";
import { Star } from "lucide-react";
import type { Tutor } from "@/lib/mockData";

const GlassTutorCard = forwardRef<HTMLElement, { tutor: Tutor; onBook: () => void }>(({ tutor, onBook }, ref) => {
  const x = useMotionValue(0), y = useMotionValue(0);
  const glow = useMotionTemplate`radial-gradient(260px at ${x}px ${y}px, #06B6D4aa, #8B5CF655 45%, #ffffff1a 80%)`;
  return (
    <motion.article ref={ref} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      whileHover={{ y: -10, scale: 1.02 }} style={{ background: glow }} className="rounded-3xl p-px"
      onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); x.set(e.clientX - r.left); y.set(e.clientY - r.top); }}>
      <div className="h-full rounded-[23px] bg-obsidian/90 p-3 backdrop-blur-xl">
        <video src={tutor.video} controls muted playsInline preload="metadata" className="aspect-video w-full rounded-2xl bg-black" />
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="flex items-center gap-1 rounded-full bg-white/10 px-2 py-1"><Star size={12} className="fill-amber-300 text-amber-300" />{tutor.reviews ? `${tutor.rating} (${tutor.reviews})` : "New"}</span>
          <span className="rounded-full bg-white/10 px-2 py-1">₹{tutor.rate}/hr</span>
          <span className="rounded-full bg-violet-glow/25 px-2 py-1">{tutor.subject}</span>
          {!tutor.real && <span className="rounded-full bg-cyan-glow/20 px-2 py-1">Sample profile</span>}
        </div>
        <h2 className="mt-3 text-lg font-semibold">{tutor.name}</h2>
        <p className="text-sm text-white/70">{tutor.headline}</p>
        {tutor.quote && <p className="mt-2 text-sm text-white/50">“{tutor.quote}”</p>}
        <button onClick={onBook} className="mt-4 w-full rounded-full bg-cyan-glow py-2 font-semibold text-black">Book a session</button>
      </div>
    </motion.article>
  );
});
GlassTutorCard.displayName = "GlassTutorCard";
export default GlassTutorCard;
