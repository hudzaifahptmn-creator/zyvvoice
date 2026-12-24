import React, { useState, useEffect } from "react";
import { Mic, Sparkles, Maximize2, FolderOpen, Settings } from "lucide-react";

const STORAGE_KEY = "zyv_voice_projects_v1";

export default function App() {
  const [tab, setTab] = useState("landing");
  const [text, setText] = useState("");
  const [projects, setProjects] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch {}
  }, [projects]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {}
  };

  const saveProject = () => {
    if (!text.trim()) return;
    const item = {
      id: Date.now(),
      title: text.trim().slice(0, 32),
      script: text.trim(),
      createdAt: new Date().toLocaleDateString("id-ID"),
    };
    setProjects((prev) => [item, ...prev]);
    setText("");
    setTab("projects");
  };

  return (
    <div className="min-h-screen bg-[#111111] text-white flex flex-col">
      <header className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-[#222222] border-b border-white/10">
        <button
          onClick={() => setTab("landing")}
          className="flex items-center gap-2 text-left"
        >
          <span className="w-9 h-9 rounded-xl bg-[#89E900] text-[#111111] font-black flex items-center justify-center">
            ZV
          </span>
          <div>
            <div className="font-bold leading-none">ZYV VOICE</div>
            <div className="text-[11px] text-[#A0A0A0]">Studio Kreatif AI</div>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-xl bg-[#111111] text-[#89E900] border border-white/10"
            title="Layar Penuh"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setTab("tts")}
            className="px-3 py-2 rounded-xl bg-[#89E900] text-[#111111] font-semibold text-sm"
          >
            Buka Studio
          </button>
        </div>
      </header>

      <main className="flex-1 p-4 max-w-2xl w-full mx-auto">
        {tab === "landing" && (
          <section className="py-10 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#222222] text-[#89E900] text-xs">
              <Sparkles className="w-3.5 h-3.5" /> PWA Siap Deploy
            </div>
            <h1 className="text-4xl font-black leading-tight">
              SUARAMU. <span className="text-[#89E900]">KEKUATANMU.</span>
            </h1>
            <p className="text-[#A0A0A0]">
              Ubah ide, foto produk, dan kata-katamu menjadi sulih suara AI profesional.
            </p>
            <button
              onClick={() => setTab("tts")}
              className="px-5 py-3 rounded-2xl bg-[#89E900] text-[#111111] font-bold"
            >
              Mulai Berkreasi
            </button>
          </section>
        )}

        {tab === "tts" && (
          <section className="bg-[#222222] rounded-2xl p-4 space-y-3 border border-white/10">
            <h2 className="font-bold text-lg flex items-center gap-2">
              <Mic className="w-5 h-5 text-[#89E900]" /> AI Voice Over
            </h2>
            <textarea
              rows={5}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Tulis naskah sulih suara di sini..."
              className="w-full rounded-xl bg-[#111111] border border-white/10 p-3 text-sm outline-none focus:border-[#89E900]"
            />
            <button
              onClick={saveProject}
              className="w-full py-3 rounded-xl bg-[#89E900] text-[#111111] font-bold"
            >
              Simpan ke Proyek Saya
            </button>
          </section>
        )}

        {tab === "projects" && (
          <section className="space-y-3">
            <h2 className="font-bold text-lg flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-[#89E900]" /> Proyek Saya
            </h2>
            {projects.length === 0 ? (
              <div className="bg-[#222222] rounded-2xl p-6 text-center text-[#A0A0A0] text-sm">
                Belum ada proyek tersimpan.
              </div>
            ) : (
              projects.map((p) => (
                <div
                  key={p.id}
                  className="bg-[#222222] rounded-2xl p-4 border border-white/10"
                >
                  <div className="font-semibold">{p.title}</div>
                  <div className="text-xs text-[#A0A0A0] mt-1">{p.createdAt}</div>
                  <p className="text-sm text-white/80 mt-2">{p.script}</p>
                </div>
              ))
            )}
          </section>
        )}

        {tab === "settings" && (
          <section className="bg-[#222222] rounded-2xl p-4 space-y-2 border border-white/10 text-sm">
            <h2 className="font-bold text-lg flex items-center gap-2">
              <Settings className="w-5 h-5 text-[#89E900]" /> Pengaturan PWA
            </h2>
            <p className="text-[#A0A0A0]">
              Pastikan <code>manifest.json</code>, <code>sw.js</code>,{" "}
              <code>icon-192.png</code>, dan <code>icon-512.png</code> ada di folder{" "}
              <code>public/</code>.
            </p>
          </section>
        )}
      </main>

      <nav className="sticky bottom-0 grid grid-cols-4 bg-[#222222] border-t border-white/10 text-xs">
        {[
          ["landing", "Beranda"],
          ["tts", "Voice Over"],
          ["projects", "Proyek"],
          ["settings", "Setelan"],
        ].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`py-3 font-medium ${
              tab === key ? "text-[#89E900]" : "text-[#A0A0A0]"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}
