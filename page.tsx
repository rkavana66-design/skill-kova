"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import AmbientBackground from "@/components/ui/AmbientBackground";
import { supabase } from "@/lib/supabase";

const subjects = ["Coding", "Math", "Languages", "Design", "Music"];
const field = "w-full rounded-xl border border-white/15 bg-white/5 p-3 [color-scheme:dark]";
const btn = "rounded-full bg-cyan-glow px-5 py-3 font-semibold text-black disabled:opacity-40";

function seconds(file: File) {
  return new Promise<number>((resolve, reject) => {
    const v = document.createElement("video");
    v.preload = "metadata";
    v.onloadedmetadata = () => { URL.revokeObjectURL(v.src); resolve(Math.round(v.duration)); };
    v.onerror = () => reject(new Error("This video could not be read. Try an MP4."));
    v.src = URL.createObjectURL(file);
  });
}

export default function Profile() {
  const [uid, setUid] = useState("");
  const [p, setP] = useState({ name: "", headline: "", bio: "", skills: "", hourly_rate: 0 });
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState(subjects[0]);
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState("Loading…");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      if (!supabase) return setMsg("Supabase keys are missing.");
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return setMsg("Please log in as a tutor first.");
      const { data, error } = await supabase.from("profiles").select("*").eq("id", user.id).single();
      if (error) return setMsg(error.message);
      if (data.role !== "tutor") return setMsg("This page is for tutor accounts.");
      setP({ name: data.name, headline: data.headline, bio: data.bio, skills: data.skills.join(", "), hourly_rate: data.hourly_rate });
      setUid(user.id); setMsg("");
    })();
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    const skills = p.skills.split(",").map((s) => s.trim()).filter(Boolean);
    const { error } = await supabase!.from("profiles").update({ ...p, skills }).eq("id", uid);
    setMsg(error ? error.message : "Profile saved."); setBusy(false);
  }

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setBusy(true); setMsg("Uploading…");
    try {
      const duration = await seconds(file);
      if (duration < 60 || duration > 90) throw new Error(`Video is ${duration} seconds. It must be 60 to 90.`);
      if (file.size > 50 * 1024 * 1024) throw new Error("Video must be under 50 MB.");
      const path = `${uid}/${crypto.randomUUID()}.${file.type === "video/webm" ? "webm" : "mp4"}`;
      const up = await supabase!.storage.from("demo-videos").upload(path, file);
      if (up.error) throw up.error;
      const row = await supabase!.from("demo_videos").insert({ tutor_id: uid, title, subject, path, duration });
      if (row.error) throw new Error(row.error.message);
      setMsg("Video uploaded. You now appear on the home page.");
    } catch (err) { setMsg((err as Error).message); }
    setBusy(false);
  }

  return (
    <main className="mx-auto max-w-xl space-y-6 px-4 py-12">
      <AmbientBackground />
      <Link href="/" className="text-sm text-white/60">Back to tutors</Link>
      <h1 className="text-3xl font-bold">Your tutor profile</h1>
      {msg && <p role="status" className="text-amber-200">{msg}</p>}
      {uid && <>
        <form onSubmit={save} className="space-y-3">
          {(["name", "headline", "bio", "skills"] as const).map((k) => (
            <label key={k} className="block text-sm capitalize">{k === "skills" ? "Skills (comma separated)" : k}
              <input required={k === "name"} value={p[k]} onChange={(e) => setP({ ...p, [k]: e.target.value })} className={field} />
            </label>
          ))}
          <label className="block text-sm">Hourly rate (₹)
            <input type="number" min={1} required value={p.hourly_rate} onChange={(e) => setP({ ...p, hourly_rate: Number(e.target.value) })} className={field} />
          </label>
          <button disabled={busy} className={btn}>Save profile</button>
        </form>
        <form onSubmit={upload} className="space-y-3">
          <h2 className="text-xl font-semibold">Demo video (60 to 90 seconds)</h2>
          <input required aria-label="Title" placeholder="Video title" value={title} onChange={(e) => setTitle(e.target.value)} className={field} />
          <select aria-label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} className={field}>
            {subjects.map((s) => <option key={s} className="bg-obsidian">{s}</option>)}
          </select>
          <input required type="file" accept="video/mp4,video/webm" aria-label="Video file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          <button disabled={busy} className={`${btn} block`}>Upload video</button>
        </form>
      </>}
    </main>
  );
}
