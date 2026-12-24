import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  Sparkles,
  Image as ImageIcon,
  FileText,
  FolderOpen,
  Library,
  Sliders,
  Settings,
  LayoutDashboard,
  Play,
  Pause,
  Download,
  Copy,
  Trash2,
  Edit3,
  Plus,
  Search,
  Heart,
  Upload,
  Square,
  CheckCircle2,
  AlertTriangle,
  Maximize2,
  Minimize2,
  Menu,
  X,
  Volume2,
  Wand2,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  Music,
  Scissors,
  Smartphone,
  Clock,
  Check,
} from "lucide-react";

// ============================================================================
// KONSTANTA & KATALOG SUARA AKTUAL GEMINI TTS
// ============================================================================
const STORAGE_KEYS = {
  PROJECTS: "zyv_voice_projects_v2",
  CLONED: "zyv_voice_cloned_v2",
  FAVORITES: "zyv_voice_favorites_v2",
  RECENT: "zyv_voice_recent_v2",
  API_KEY: "zyv_voice_temp_api_key",
};

const GEMINI_VOICES = [
  {
    id: "Aoede",
    name: "Aoede",
    gender: "Perempuan",
    age: "Dewasa",
    character: "Hangat, jernih, dan elegan",
    category: "Professional Narrator",
    languages: ["Indonesia", "Inggris", "Multibahasa"],
    accent: "Netral",
    style: "Profesional & Ramah",
    provider: "Google Gemini TTS",
  },
  {
    id: "Puck",
    name: "Puck",
    gender: "Laki-laki",
    age: "Anak Muda",
    character: "Ceria, dinamis, dan ekspresif",
    category: "Social Media",
    languages: ["Indonesia", "Inggris", "Multibahasa"],
    accent: "Modern",
    style: "Energetik",
    provider: "Google Gemini TTS",
  },
  {
    id: "Charon",
    name: "Charon",
    gender: "Laki-laki",
    age: "Dewasa",
    character: "Berat, berwibawa, dan mendalam",
    category: "Cinematic",
    languages: ["Indonesia", "Inggris", "Multibahasa"],
    accent: "Tegas",
    style: "Sinematik & Dokumenter",
    provider: "Google Gemini TTS",
  },
  {
    id: "Kore",
    name: "Kore",
    gender: "Perempuan",
    age: "Dewasa",
    character: "Tegas, rapi, dan informatif",
    category: "News Anchor",
    languages: ["Indonesia", "Inggris", "Multibahasa"],
    accent: "Formal",
    style: "Berita & Presentasi",
    provider: "Google Gemini TTS",
  },
  {
    id: "Fenrir",
    name: "Fenrir",
    gender: "Laki-laki",
    age: "Dewasa",
    character: "Kuat, penuh semangat, dan meyakinkan",
    category: "Commercial Voice",
    languages: ["Indonesia", "Inggris", "Multibahasa"],
    accent: "Komersial",
    style: "Iklan & Promosi",
    provider: "Google Gemini TTS",
  },
  {
    id: "Leda",
    name: "Leda",
    gender: "Perempuan",
    age: "Anak Muda",
    character: "Lembut, ramah, dan natural",
    category: "Friendly",
    languages: ["Indonesia", "Inggris", "Multibahasa"],
    accent: "Kasual",
    style: "Podcast & Vlog",
    provider: "Google Gemini TTS",
  },
  {
    id: "Orus",
    name: "Orus",
    gender: "Laki-laki",
    age: "Dewasa",
    character: "Stabil, tenang, dan terstruktur",
    category: "Documentary",
    languages: ["Indonesia", "Inggris", "Multibahasa"],
    accent: "Netral",
    style: "Edukasi & Audiobook",
    provider: "Google Gemini TTS",
  },
  {
    id: "Zephyr",
    name: "Zephyr",
    gender: "Perempuan",
    age: "Anak Muda",
    character: "Segar, ringan, dan santai",
    category: "Storytelling",
    languages: ["Indonesia", "Inggris", "Multibahasa"],
    accent: "Santai",
    style: "Bercerita & Calm",
    provider: "Google Gemini TTS",
  },
];

const VOICE_CATEGORIES = [
  "Semua",
  "Professional Narrator",
  "Commercial Voice",
  "Storytelling",
  "Cinematic",
  "News Anchor",
  "Friendly",
  "Energetic",
  "Calm",
  "Documentary",
  "Social Media",
  "Podcast",
  "Audiobook",
];

const SCRIPT_TYPES = [
  "Iklan produk",
  "Promosi bisnis",
  "Konten TikTok",
  "Instagram Reels",
  "YouTube Shorts",
  "YouTube video",
  "Storytelling",
  "Review produk",
  "Video edukasi",
  "Konten motivasi",
  "Iklan profesional",
  "Narasi cinematic",
];

const SCRIPT_STYLES = [
  "Formal",
  "Santai",
  "Persuasif",
  "Lucu",
  "Profesional",
  "Emosional",
  "Storytelling",
];

const PROMO_STYLES = [
  "Hard Selling",
  "Soft Selling",
  "Cinematic",
  "Storytelling",
  "Viral TikTok",
  "Professional Commercial",
  "Luxury Advertisement",
  "Funny Advertisement",
];

// ============================================================================
// HELPER: KONVERSI PCM KE WAV (UNTUK GEMINI TTS)
// ============================================================================
function base64ToUint8Array(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function pcm16ToWavBlob(pcmBytes, sampleRate = 24000, numChannels = 1) {
  const buffer = new ArrayBuffer(44 + pcmBytes.length);
  const view = new DataView(buffer);
  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + pcmBytes.length, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, pcmBytes.length, true);
  new Uint8Array(buffer, 44).set(pcmBytes);
  return new Blob([buffer], { type: "audio/wav" });
}

// ============================================================================
// HELPER: GENERATOR IKON PWA & UNDUH FILE
// ============================================================================
function generateIconDataUrl(size) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#111111";
  ctx.fillRect(0, 0, size, size);

  const pad = size * 0.1;
  const radius = size * 0.22;
  ctx.fillStyle = "#89E900";
  ctx.beginPath();
  ctx.roundRect(pad, pad, size - pad * 2, size - pad * 2, radius);
  ctx.fill();

  ctx.fillStyle = "#111111";
  ctx.font = `900 ${Math.round(size * 0.42)}px Inter, Poppins, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("ZV", size / 2, size / 2 + size * 0.03);

  return canvas.toDataURL("image/png");
}

function downloadFile(content, filename, type = "text/plain") {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ============================================================================
// KOMPONEN UTAMA ZYV VOICE
// ============================================================================
export default function App() {
  const [activeTab, setActiveTab] = useState("landing");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [toast, setToast] = useState(null);

  // API Key: utamakan environment variable Vite, fallback ke input sesi di Pengaturan
  const envApiKey =
    (typeof import.meta !== "undefined" &&
      import.meta.env &&
      import.meta.env.VITE_GEMINI_API_KEY) ||
    "";
  const [tempApiKey, setTempApiKey] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.API_KEY) || "";
    } catch {
      return "";
    }
  });
  const activeApiKey = envApiKey || tempApiKey;

  // Data Persisten
  const [projects, setProjects] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.PROJECTS) || "[]");
    } catch {
      return [];
    }
  });
  const [clonedVoices, setClonedVoices] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.CLONED) || "[]");
    } catch {
      return [];
    }
  });
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.FAVORITES) || '["Aoede","Fenrir"]');
    } catch {
      return ["Aoede", "Fenrir"];
    }
  });
  const [recentVoices, setRecentVoices] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.RECENT) || '["Aoede"]');
    } catch {
      return ["Aoede"];
    }
  });

  // State: AI Voice Over (TTS)
  const [ttsText, setTtsText] = useState(
    "Selamat datang di ZYV VOICE. Ubah ide, foto produk, dan kata-katamu menjadi sulih suara AI profesional dalam hitungan detik."
  );
  const [selectedVoice, setSelectedVoice] = useState("Aoede");
  const [ttsLanguage, setTtsLanguage] = useState("Bahasa Indonesia");
  const [ttsStyle, setTtsStyle] = useState("Profesional & Meyakinkan");
  const [ttsSpeed, setTtsSpeed] = useState(1.0);
  const [ttsPitch, setTtsPitch] = useState(0);
  const [ttsIntonation, setTtsIntonation] = useState("Seimbang");
  const [ttsVolume, setTtsVolume] = useState(100);
  const [ttsPause, setTtsPause] = useState(0.5);
  const [ttsLoading, setTtsLoading] = useState(false);
  const [generatedAudioUrl, setGeneratedAudioUrl] = useState(null);
  const [generatedAudioDuration, setGeneratedAudioDuration] = useState(0);
  const [ttsProjectName, setTtsProjectName] = useState("");

  // State: Voice Cloning
  const [cloneName, setCloneName] = useState("");
  const [cloneConsent, setCloneConsent] = useState(false);
  const [cloneFile, setCloneFile] = useState(null);
  const [cloneSampleUrl, setCloneSampleUrl] = useState(null);
  const [cloneDuration, setCloneDuration] = useState(null);
  const [cloneQuality, setCloneQuality] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [cloneEndpoint, setCloneEndpoint] = useState("");
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);

  // State: AI Script Generator
  const [scriptTopic, setScriptTopic] = useState("");
  const [scriptType, setScriptType] = useState(SCRIPT_TYPES[0]);
  const [scriptLang, setScriptLang] = useState("Bahasa Indonesia");
  const [scriptStyle, setScriptStyle] = useState(SCRIPT_STYLES[2]);
  const [scriptDuration, setScriptDuration] = useState("30 detik");
  const [scriptCustomDuration, setScriptCustomDuration] = useState("");
  const [scriptLoading, setScriptLoading] = useState(false);
  const [scriptResult, setScriptResult] = useState(null);

  // State: Photo to Advertisement
  const [adPhotos, setAdPhotos] = useState([]);
  const [adProductName, setAdProductName] = useState("");
  const [adPrice, setAdPrice] = useState("");
  const [adBenefits, setAdBenefits] = useState("");
  const [adPlatform, setAdPlatform] = useState("TikTok / Reels");
  const [adStyle, setAdStyle] = useState(PROMO_STYLES[4]);
  const [adDuration, setAdDuration] = useState("30 detik");
  const [adLoading, setAdLoading] = useState(false);
  const [adAnalysis, setAdAnalysis] = useState(null);

  // State: Advanced Voice Studio
  const [studioAudioUrl, setStudioAudioUrl] = useState(null);
  const [studioBgmUrl, setStudioBgmUrl] = useState(null);
  const [studioPlaying, setStudioPlaying] = useState(false);
  const [studioVoiceVol, setStudioVoiceVol] = useState(100);
  const [studioBgmVol, setStudioBgmVol] = useState(30);
  const [studioSpeed, setStudioSpeed] = useState(1.0);
  const [studioFadeIn, setStudioFadeIn] = useState(1);
  const [studioFadeOut, setStudioFadeOut] = useState(1);
  const [studioSilenceRemoval, setStudioSilenceRemoval] = useState(false);
  const [studioTrimStart, setStudioTrimStart] = useState(0);
  const [studioTrimEnd, setStudioTrimEnd] = useState(100);
  const voiceAudioRef = useRef(null);
  const bgmAudioRef = useRef(null);

  // State: Voice Library & Projects Filter
  const [libTab, setLibTab] = useState("ai");
  const [libSearch, setLibSearch] = useState("");
  const [libGender, setLibGender] = useState("Semua");
  const [libCategory, setLibCategory] = useState("Semua");
  const [projectSearch, setProjectSearch] = useState("");

  // Simpan otomatis ke localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
    } catch {}
  }, [projects]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CLONED, JSON.stringify(clonedVoices));
    } catch {}
  }, [clonedVoices]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.RECENT, JSON.stringify(recentVoices));
    } catch {}
  }, [recentVoices]);

  // PWA Install Prompt & Fullscreen Listener
  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    document.addEventListener("fullscreenchange", onFsChange);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      document.removeEventListener("fullscreenchange", onFsChange);
    };
  }, []);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      showToast("Mode layar penuh tidak didukung di browser ini.", "error");
    }
  };

  const handleInstallPwa = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        showToast("ZYV VOICE berhasil dipasang!");
      }
      setDeferredPrompt(null);
    } else {
      showToast("Ketuk menu titik tiga Chrome (⋮) lalu pilih 'Instal aplikasi'.", "info");
    }
  };

  const toggleFavorite = (voiceId) => {
    setFavorites((prev) =>
      prev.includes(voiceId) ? prev.filter((id) => id !== voiceId) : [...prev, voiceId]
    );
  };

  const markVoiceUsed = (voiceId) => {
    setSelectedVoice(voiceId);
    setRecentVoices((prev) => [voiceId, ...prev.filter((v) => v !== voiceId)].slice(0, 8));
  };

  // ============================================================================
  // API 1: GEMINI TEXT-TO-SPEECH (AI VOICE OVER)
  // ============================================================================
  const previewBrowserVoice = (voiceName) => {
    if (!("speechSynthesis" in window)) {
      showToast("Browser tidak mendukung pratinjau suara cepat.", "error");
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(
      `Halo, ini pratinjau cepat untuk karakter suara ${voiceName} di ZYV VOICE.`
    );
    utter.lang = "id-ID";
    utter.rate = ttsSpeed;
    window.speechSynthesis.speak(utter);
    showToast(`Memutar pratinjau lokal (${voiceName}). Untuk suara AI asli, klik Hasilkan Audio.`, "info");
  };

  const handleGenerateTts = async () => {
    if (!ttsText.trim()) {
      showToast("Masukkan naskah terlebih dahulu.", "error");
      return;
    }
    if (!activeApiKey) {
      showToast("API Key Gemini belum diatur. Masuk ke menu Pengaturan.", "error");
      setActiveTab("settings");
      return;
    }

    setTtsLoading(true);
    try {
      const stylePrompt = `Bacakan naskah berikut dalam ${ttsLanguage} dengan gaya ${ttsStyle}, intonasi ${ttsIntonation}, kecepatan sekitar ${ttsSpeed}x, dan jeda antar kalimat ${ttsPause} detik:\n\n${ttsText}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(
          activeApiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: stylePrompt }] }],
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: selectedVoice },
                },
              },
            },
          }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error?.message || "Gagal menghasilkan audio dari Gemini TTS.");
      }

      const inlineData = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (!inlineData?.data) {
        throw new Error("Respons audio kosong dari provider.");
      }

      const pcmBytes = base64ToUint8Array(inlineData.data);
      const wavBlob = pcm16ToWavBlob(pcmBytes, 24000, 1);
      const audioUrl = URL.createObjectURL(wavBlob);
      const estDuration = Math.max(1, Math.round(pcmBytes.length / (24000 * 2)));

      setGeneratedAudioUrl(audioUrl);
      setGeneratedAudioDuration(estDuration);
      setStudioAudioUrl(audioUrl);
      markVoiceUsed(selectedVoice);

      const newProj = {
        id: Date.now(),
        name: ttsProjectName.trim() || `Sulih Suara - ${selectedVoice}`,
        type: "AI Voice Over",
        voice: selectedVoice,
        script: ttsText.trim(),
        duration: estDuration,
        status: "Selesai",
        createdAt: new Date().toLocaleDateString("id-ID"),
        thumbnail: null,
      };
      setProjects((prev) => [newProj, ...prev]);
      showToast("Audio AI berhasil dibuat dan disimpan ke Proyek Saya!");
    } catch (err) {
      showToast(err.message || "Terjadi kesalahan saat memproses TTS.", "error");
    } finally {
      setTtsLoading(false);
    }
  };

  // ============================================================================
  // API 2: GEMINI SCRIPT GENERATOR
  // ============================================================================
  const handleGenerateScript = async () => {
    if (!scriptTopic.trim()) {
      showToast("Isi deskripsi produk atau topik terlebih dahulu.", "error");
      return;
    }
    if (!activeApiKey) {
      showToast("API Key Gemini belum diatur. Masuk ke menu Pengaturan.", "error");
      setActiveTab("settings");
      return;
    }

    setScriptLoading(true);
    try {
      const targetDur =
        scriptDuration === "Custom" ? scriptCustomDuration || "45 detik" : scriptDuration;
      const prompt = `Buat naskah sulih suara profesional dalam ${scriptLang}.
Jenis naskah: ${scriptType}
Gaya bahasa: ${scriptStyle}
Target durasi: ${targetDur}
Informasi produk/konten: ${scriptTopic}

Kembalikan HANYA JSON valid tanpa markdown dengan struktur:
{
  "hook": "...",
  "isiUtama": "...",
  "keunggulan": "...",
  "kalimatPersuasif": "...",
  "cta": "...",
  "estimasiDurasi": "...",
  "naskahLengkap": "..."
}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          activeApiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message || "Gagal membuat naskah.");
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
      const parsed = JSON.parse(rawText);
      setScriptResult(parsed);
      showToast("Naskah AI berhasil dibuat!");
    } catch (err) {
      showToast(err.message || "Gagal memproses naskah AI.", "error");
    } finally {
      setScriptLoading(false);
    }
  };

  // ============================================================================
  // API 3: PHOTO TO ADVERTISEMENT (GEMINI VISION)
  // ============================================================================
  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files || []).slice(0, 4);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        setAdPhotos((prev) => [
          ...prev.slice(0, 3),
          {
            id: Date.now() + Math.random(),
            name: file.name,
            mimeType: file.type || "image/jpeg",
            dataUrl: reader.result,
            base64: String(reader.result).split(",")[1],
          },
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleGenerateAd = async () => {
    if (adPhotos.length === 0) {
      showToast("Unggah minimal 1 foto produk.", "error");
      return;
    }
    if (!activeApiKey) {
      showToast("API Key Gemini belum diatur. Masuk ke menu Pengaturan.", "error");
      setActiveTab("settings");
      return;
    }

    setAdLoading(true);
    try {
      const prompt = `Analisis foto produk ini secara objektif dalam Bahasa Indonesia.
ATURAN KETAT: Jangan mengarang harga, spesifikasi teknis, bahan, atau klaim manfaat yang tidak terlihat di gambar dan tidak diberikan pengguna. Jika informasi belum tersedia, tandai dengan [ISI HARGA] atau [ISI KEUNGGULAN].

Info dari pengguna:
- Nama produk: ${adProductName || "(belum diisi)"}
- Harga: ${adPrice || "(belum diisi)"}
- Keunggulan tambahan: ${adBenefits || "(belum diisi)"}
- Platform tujuan: ${adPlatform}
- Gaya promosi: ${adStyle}
- Target durasi: ${adDuration}

Kembalikan HANYA JSON valid:
{
  "jenisProduk": "...",
  "karakteristikVisual": ["...", "..."],
  "informasiPerluDilengkapi": ["..."],
  "naskahPromosi": "...",
  "estimasiDurasi": "..."
}`;

      const parts = [
        { text: prompt },
        ...adPhotos.map((p) => ({
          inlineData: { mimeType: p.mimeType, data: p.base64 },
        })),
      ];

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          activeApiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message || "Gagal menganalisis foto.");
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
      const parsed = JSON.parse(rawText);
      setAdAnalysis(parsed);
      showToast("Analisis foto & naskah iklan berhasil dibuat!");
    } catch (err) {
      showToast(err.message || "Gagal memproses foto produk.", "error");
    } finally {
      setAdLoading(false);
    }
  };

  // ============================================================================
  // VOICE CLONING: UPLOAD / REKAM & VALIDASI IZIN
  // ============================================================================
  const inspectSampleMedia = (fileOrBlob, fileName) => {
    const url = URL.createObjectURL(fileOrBlob);
    setCloneSampleUrl(url);
    setCloneFile({ name: fileName, size: fileOrBlob.size, type: fileOrBlob.type });

    const media = document.createElement(
      fileOrBlob.type.startsWith("video/") ? "video" : "audio"
    );
    media.preload = "metadata";
    media.src = url;
    media.onloadedmetadata = () => {
      const dur = Math.round(media.duration || 0);
      setCloneDuration(dur);
      if (dur < 10) {
        setCloneQuality("Durasi terlalu pendek (<10 dtk). Disarankan 15–60 detik.");
      } else if (dur <= 90) {
        setCloneQuality("Kualitas durasi ideal untuk pelatihan sampel suara.");
      } else {
        setCloneQuality("Durasi cukup panjang. Sistem akan memotong segmen terbaik.");
      }
    };
  };

  const toggleRecording = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      recordedChunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) recordedChunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: "audio/webm" });
        inspectSampleMedia(blob, `rekaman-mikrofon-${Date.now()}.webm`);
        stream.getTracks().forEach((t) => t.stop());
      };
      mr.start();
      mediaRecorderRef.current = mr;
      setIsRecording(true);
    } catch {
      showToast("Izin mikrofon ditolak atau tidak tersedia.", "error");
    }
  };

  const handleSaveCloneProfile = () => {
    if (!cloneName.trim()) {
      showToast("Masukkan nama model suara.", "error");
      return;
    }
    if (!cloneFile) {
      showToast("Unggah file audio/video atau rekam suara terlebih dahulu.", "error");
      return;
    }
    if (!cloneConsent) {
      showToast("Wajib menyetujui verifikasi kepemilikan / izin eksplisit pemilik suara.", "error");
      return;
    }

    const item = {
      id: `clone-${Date.now()}`,
      name: cloneName.trim(),
      sampleName: cloneFile.name,
      duration: cloneDuration || 0,
      status: cloneEndpoint ? "Menunggu Sinkronisasi API" : "Draft Lokal (Butuh API Kloning)",
      consentVerified: true,
      createdAt: new Date().toLocaleDateString("id-ID"),
    };
    setClonedVoices((prev) => [item, ...prev]);
    setCloneName("");
    setCloneFile(null);
    setCloneSampleUrl(null);
    setCloneConsent(false);
    showToast("Profil sampel suara disimpan. Hubungkan API provider kloning untuk sintesis penuh.");
  };

  // ============================================================================
  // STUDIO AUDIO PLAYBACK
  // ============================================================================
  const toggleStudioPlay = () => {
    if (!studioAudioUrl) {
      showToast("Buat audio di AI Voice Over atau unggah audio terlebih dahulu.", "info");
      return;
    }
    if (studioPlaying) {
      voiceAudioRef.current?.pause();
      bgmAudioRef.current?.pause();
      setStudioPlaying(false);
    } else {
      if (voiceAudioRef.current) {
        voiceAudioRef.current.volume = studioVoiceVol / 100;
        voiceAudioRef.current.playbackRate = studioSpeed;
        voiceAudioRef.current.play();
      }
      if (bgmAudioRef.current && studioBgmUrl) {
        bgmAudioRef.current.volume = studioBgmVol / 100;
        bgmAudioRef.current.play();
      }
      setStudioPlaying(true);
    }
  };

  // ============================================================================
  // NAVIGASI & STATISTIK
  // ============================================================================
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "tts", label: "AI Voice Over", icon: Mic },
    { id: "cloning", label: "Voice Cloning", icon: ShieldCheck },
    { id: "script", label: "AI Script", icon: FileText },
    { id: "photo", label: "Foto ke Iklan", icon: ImageIcon },
    { id: "studio", label: "Studio Audio", icon: Sliders },
    { id: "library", label: "Perpustakaan", icon: Library },
    { id: "projects", label: "Proyek Saya", icon: FolderOpen },
    { id: "settings", label: "Pengaturan", icon: Settings },
  ];

  const totalAudioCount = projects.filter((p) => p.type === "AI Voice Over").length;
  const totalDurationSec = projects.reduce((sum, p) => sum + (p.duration || 0), 0);

  const filteredVoices = GEMINI_VOICES.filter((v) => {
    const matchSearch =
      v.name.toLowerCase().includes(libSearch.toLowerCase()) ||
      v.character.toLowerCase().includes(libSearch.toLowerCase());
    const matchGender = libGender === "Semua" || v.gender === libGender;
    const matchCat = libCategory === "Semua" || v.category === libCategory;
    if (libTab === "fav") return matchSearch && favorites.includes(v.id);
    if (libTab === "recent") return matchSearch && recentVoices.includes(v.id);
    return matchSearch && matchGender && matchCat;
  });

  // ============================================================================
  // RENDER UI
  // ============================================================================
  return (
    <div className="min-h-screen bg-[#111111] text-white flex flex-col md:flex-row overflow-x-hidden font-sans">
      {/* NOTIFIKASI TOAST */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 max-w-sm px-4 py-3 rounded-2xl shadow-xl border text-sm font-medium flex items-center gap-2 ${
            toast.type === "error"
              ? "bg-red-950/95 border-red-500/40 text-red-100"
              : toast.type === "info"
              ? "bg-[#222222] border-[#89E900]/40 text-white"
              : "bg-[#89E900] border-[#89E900] text-[#111111]"
          }`}
        >
          {toast.type === "error" ? (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* SIDEBAR DESKTOP */}
      {activeTab !== "landing" && (
        <aside className="hidden md:flex md:w-64 md:flex-col bg-[#181818] border-r border-white/10 p-4 shrink-0">
          <button
            onClick={() => setActiveTab("landing")}
            className="flex items-center gap-3 mb-6 text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-[#89E900] text-[#111111] font-black text-lg flex items-center justify-center">
              ZV
            </div>
            <div>
              <div className="font-extrabold tracking-tight leading-none">ZYV VOICE</div>
              <div className="text-[11px] text-[#A0A0A0] mt-0.5">Studio Kreatif AI</div>
            </div>
          </button>

          <nav className="space-y-1 flex-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    active
                      ? "bg-[#89E900] text-[#111111] font-bold"
                      : "text-[#A0A0A0] hover:bg-[#222222] hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            onClick={handleInstallPwa}
            className="mt-4 w-full py-2.5 px-3 rounded-xl bg-[#222222] border border-[#89E900]/40 text-[#89E900] text-xs font-semibold flex items-center justify-center gap-2 hover:bg-[#89E900] hover:text-[#111111] transition"
          >
            <Smartphone className="w-4 h-4" /> Pasang Aplikasi (PWA)
          </button>
        </aside>
      )}

      {/* DRAWER MOBILE */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <div className="w-72 bg-[#181818] border-r border-white/10 p-4 flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-[#89E900] text-[#111111] font-black flex items-center justify-center">
                  ZV
                </span>
                <span className="font-extrabold">ZYV VOICE</span>
              </div>
              <button onClick={() => setDrawerOpen(false)} className="p-2 text-[#A0A0A0]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-1 flex-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setDrawerOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                      activeTab === item.id
                        ? "bg-[#89E900] text-[#111111] font-bold"
                        : "text-[#A0A0A0] hover:bg-[#222222]"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex-1 bg-black/60" onClick={() => setDrawerOpen(false)} />
        </div>
      )}

      {/* AREA KONTEN UTAMA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* HEADER ATAS */}
        <header className="sticky top-0 z-30 bg-[#111111]/90 backdrop-blur border-b border-white/10 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {activeTab !== "landing" && (
              <button
                onClick={() => setDrawerOpen(true)}
                className="md:hidden p-2 rounded-xl bg-[#222222] text-white"
                aria-label="Menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={() => setActiveTab("landing")}
              className="flex items-center gap-2.5 text-left"
            >
              <span className="w-9 h-9 rounded-xl bg-[#89E900] text-[#111111] font-black flex items-center justify-center">
                ZV
              </span>
              <div>
                <div className="font-extrabold text-sm leading-none">ZYV VOICE</div>
                <div className="text-[11px] text-[#A0A0A0]">STUDIO KREATIF AI</div>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleFullscreen}
              className="p-2 rounded-xl bg-[#222222] text-[#89E900] border border-white/10"
              title="Layar Penuh"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            {activeTab === "landing" ? (
              <button
                onClick={() => setActiveTab("dashboard")}
                className="px-4 py-2 rounded-xl bg-[#89E900] text-[#111111] font-bold text-sm"
              >
                Buka Studio
              </button>
            ) : (
              <button
                onClick={() => setActiveTab("tts")}
                className="px-3.5 py-2 rounded-xl bg-[#89E900] text-[#111111] font-bold text-xs flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Proyek Baru
              </button>
            )}
          </div>
        </header>

        {/* ISI HALAMAN */}
        <main className="flex-1 p-4 md:p-6 pb-24 md:pb-8 max-w-6xl w-full mx-auto">
          {/* ==================== LANDING PAGE ==================== */}
          {activeTab === "landing" && (
            <div className="space-y-12 py-6">
              <section className="text-center max-w-3xl mx-auto space-y-5">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#222222] border border-[#89E900]/30 text-[#89E900] text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5" /> Didukung Teknologi Suara & Visi AI Gemini
                </div>
                <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight">
                  SUARAMU. <span className="text-[#89E900]">KEKUATANMU.</span>
                </h1>
                <p className="text-[#A0A0A0] text-base md:text-lg">
                  Ubah ide, foto produk, dan kata-katamu menjadi sulih suara AI profesional.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button
                    onClick={() => setActiveTab("dashboard")}
                    className="px-6 py-3.5 rounded-2xl bg-[#89E900] text-[#111111] font-bold flex items-center gap-2"
                  >
                    Mulai Berkreasi <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setActiveTab("library")}
                    className="px-6 py-3.5 rounded-2xl bg-[#222222] border border-white/15 font-semibold"
                  >
                    Jelajahi Suara AI
                  </button>
                </div>
              </section>

              <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    icon: Mic,
                    title: "AI Voice Over",
                    desc: "Ubah teks jadi suara natural dengan katalog suara resmi Gemini TTS & ekspor WAV.",
                    tab: "tts",
                  },
                  {
                    icon: ImageIcon,
                    title: "Foto ke Iklan",
                    desc: "Unggah foto produk, AI Vision menganalisis visual dan membuat naskah promosi akurat.",
                    tab: "photo",
                  },
                  {
                    icon: FileText,
                    title: "AI Script Generator",
                    desc: "Buat naskah TikTok, Reels, hingga iklan komersial lengkap dengan Hook & CTA.",
                    tab: "script",
                  },
                  {
                    icon: ShieldCheck,
                    title: "Voice Cloning Berizin",
                    desc: "Rekam atau unggah sampel audio/video dengan verifikasi persetujuan pemilik suara.",
                    tab: "cloning",
                  },
                ].map((f) => {
                  const Icon = f.icon;
                  return (
                    <div
                      key={f.title}
                      onClick={() => setActiveTab(f.tab)}
                      className="bg-[#222222] rounded-2xl p-5 border border-white/10 hover:border-[#89E900]/50 transition cursor-pointer space-y-3"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#89E900]/15 text-[#89E900] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="font-bold text-base">{f.title}</h3>
                      <p className="text-xs text-[#A0A0A0] leading-relaxed">{f.desc}</p>
                    </div>
                  );
                })}
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-extrabold text-center">Paket Harga</h2>
                <div className="grid md:grid-cols-3 gap-4">
                  {[
                    {
                      name: "Gratis",
                      price: "Rp 0",
                      perks: ["Akses AI Voice Over dasar", "AI Script Generator", "Penyimpanan lokal"],
                    },
                    {
                      name: "Kreator Pro",
                      price: "Rp 99.000/bln",
                      highlight: true,
                      perks: [
                        "Semua suara premium",
                        "Foto ke Iklan tanpa batas",
                        "Advanced Voice Studio & Mixing",
                      ],
                    },
                    {
                      name: "Agensi & Bisnis",
                      price: "Rp 299.000/bln",
                      perks: ["Integrasi API Voice Cloning", "Ekspor WAV kualitas studio", "Prioritas antrean"],
                    },
                  ].map((plan) => (
                    <div
                      key={plan.name}
                      className={`rounded-2xl p-6 border space-y-4 ${
                        plan.highlight
                          ? "bg-[#222222] border-[#89E900]"
                          : "bg-[#1a1a1a] border-white/10"
                      }`}
                    >
                      <div className="font-bold text-lg">{plan.name}</div>
                      <div className="text-3xl font-black text-[#89E900]">{plan.price}</div>
                      <ul className="space-y-2 text-sm text-[#A0A0A0]">
                        {plan.perks.map((p) => (
                          <li key={p} className="flex items-center gap-2">
                            <Check className="w-4 h-4 text-[#89E900]" /> {p}
                          </li>
                        ))}
                      </ul>
                      <button
                        onClick={() => setActiveTab("dashboard")}
                        className={`w-full py-2.5 rounded-xl font-bold text-sm ${
                          plan.highlight
                            ? "bg-[#89E900] text-[#111111]"
                            : "bg-[#111111] border border-white/15"
                        }`}
                      >
                        Pilih Paket
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* ==================== DASHBOARD ==================== */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#222222] rounded-2xl p-5 border border-white/10">
                <div>
                  <h1 className="text-2xl font-extrabold">Selamat datang di ZYV VOICE</h1>
                  <p className="text-sm text-[#A0A0A0] mt-1">
                    Siap membuat narasi AI, naskah iklan, atau sulih suara hari ini?
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("tts")}
                  className="px-5 py-3 rounded-xl bg-[#89E900] text-[#111111] font-bold text-sm flex items-center justify-center gap-2 shrink-0"
                >
                  <Plus className="w-4 h-4" /> Buat Proyek Baru
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-[#222222] rounded-2xl p-5 border border-white/10">
                  <div className="text-xs text-[#A0A0A0]">Total Proyek</div>
                  <div className="text-3xl font-black text-[#89E900] mt-1">{projects.length}</div>
                </div>
                <div className="bg-[#222222] rounded-2xl p-5 border border-white/10">
                  <div className="text-xs text-[#A0A0A0]">Total Audio Dibuat</div>
                  <div className="text-3xl font-black text-white mt-1">{totalAudioCount}</div>
                </div>
                <div className="bg-[#222222] rounded-2xl p-5 border border-white/10">
                  <div className="text-xs text-[#A0A0A0]">Total Durasi Audio</div>
                  <div className="text-3xl font-black text-white mt-1">{totalDurationSec} dtk</div>
                </div>
              </div>

              <div className="bg-[#222222] rounded-2xl p-5 border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-base">Riwayat Proyek Terakhir</h2>
                  <button
                    onClick={() => setActiveTab("projects")}
                    className="text-xs text-[#89E900] font-semibold"
                  >
                    Lihat Semua
                  </button>
                </div>
                {projects.length === 0 ? (
                  <div className="text-center py-8 text-sm text-[#A0A0A0]">
                    Belum ada proyek. Mulai buat sulih suara atau naskah iklan pertamamu!
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {projects.slice(0, 5).map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between bg-[#111111] rounded-xl p-3.5 border border-white/5"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-sm truncate">{p.name}</div>
                          <div className="text-xs text-[#A0A0A0]">
                            {p.type} • {p.createdAt} • {p.duration || 0} dtk
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setTtsText(p.script || "");
                            setActiveTab("tts");
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#222222] text-[#89E900] text-xs font-semibold"
                        >
                          Buka
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== AI VOICE OVER (TTS) ==================== */}
          {activeTab === "tts" && (
            <div className="grid lg:grid-cols-3 gap-5">
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-[#222222] rounded-2xl p-5 border border-white/10 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-bold text-lg flex items-center gap-2">
                      <Mic className="w-5 h-5 text-[#89E900]" /> AI Voice Over (Text-to-Speech)
                    </h2>
                    <span className="text-xs px-2.5 py-1 rounded-full bg-[#111111] text-[#89E900]">
                      Suara: {selectedVoice}
                    </span>
                  </div>

                  <input
                    type="text"
                    value={ttsProjectName}
                    onChange={(e) => setTtsProjectName(e.target.value)}
                    placeholder="Nama proyek (opsional)..."
                    className="w-full rounded-xl bg-[#111111] border border-white/10 px-3.5 py-2.5 text-sm outline-none focus:border-[#89E900]"
                  />

                  <textarea
                    rows={6}
                    value={ttsText}
                    onChange={(e) => setTtsText(e.target.value)}
                    placeholder="Ketik atau tempel naskah sulih suara di sini..."
                    className="w-full rounded-xl bg-[#111111] border border-white/10 p-3.5 text-sm outline-none focus:border-[#89E900]"
                  />

                  <div className="grid sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs text-[#A0A0A0]">Bahasa</label>
                      <select
                        value={ttsLanguage}
                        onChange={(e) => setTtsLanguage(e.target.value)}
                        className="mt-1 w-full rounded-xl bg-[#111111] border border-white/10 px-3 py-2 text-sm"
                      >
                        <option>Bahasa Indonesia</option>
                        <option>Bahasa Inggris</option>
                        <option>Bahasa Jepang</option>
                        <option>Bahasa Arab</option>
                        <option>Bahasa Melayu</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-[#A0A0A0]">Gaya Bicara</label>
                      <select
                        value={ttsStyle}
                        onChange={(e) => setTtsStyle(e.target.value)}
                        className="mt-1 w-full rounded-xl bg-[#111111] border border-white/10 px-3 py-2 text-sm"
                      >
                        <option>Profesional & Meyakinkan</option>
                        <option>Ramah & Santai</option>
                        <option>Energetik / Promosi</option>
                        <option>Sinematik & Dramatis</option>
                        <option>Tenang & Dokumenter</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-[#A0A0A0]">Intonasi</label>
                      <select
                        value={ttsIntonation}
                        onChange={(e) => setTtsIntonation(e.target.value)}
                        className="mt-1 w-full rounded-xl bg-[#111111] border border-white/10 px-3 py-2 text-sm"
                      >
                        <option>Seimbang</option>
                        <option>Ekspresif</option>
                        <option>Datar / Berita</option>
                        <option>Hangat / Bercerita</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4 pt-1">
                    <div>
                      <div className="flex justify-between text-xs text-[#A0A0A0]">
                        <span>Kecepatan</span>
                        <span>{ttsSpeed}x</span>
                      </div>
                      <input
                        type="range"
                        min="0.6"
                        max="1.5"
                        step="0.1"
                        value={ttsSpeed}
                        onChange={(e) => setTtsSpeed(parseFloat(e.target.value))}
                        className="w-full accent-[#89E900]"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs text-[#A0A0A0]">
                        <span>Pitch</span>
                        <span>{ttsPitch}</span>
                      </div>
                      <input
                        type="range"
                        min="-5"
                        max="5"
                        step="1"
                        value={ttsPitch}
                        onChange={(e) => setTtsPitch(parseInt(e.target.value, 10))}
                        className="w-full accent-[#89E900]"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs text-[#A0A0A0]">
                        <span>Volume</span>
                        <span>{ttsVolume}%</span>
                      </div>
                      <input
                        type="range"
                        min="20"
                        max="100"
                        value={ttsVolume}
                        onChange={(e) => setTtsVolume(parseInt(e.target.value, 10))}
                        className="w-full accent-[#89E900]"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs text-[#A0A0A0]">
                        <span>Jeda Antar Kalimat</span>
                        <span>{ttsPause} dtk</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="2"
                        step="0.1"
                        value={ttsPause}
                        onChange={(e) => setTtsPause(parseFloat(e.target.value))}
                        className="w-full accent-[#89E900]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      onClick={() => previewBrowserVoice(selectedVoice)}
                      className="px-4 py-3 rounded-xl bg-[#111111] border border-white/15 text-sm font-semibold flex items-center gap-2"
                    >
                      <Volume2 className="w-4 h-4 text-[#89E900]" /> Pratinjau Cepat
                    </button>
                    <button
                      onClick={handleGenerateTts}
                      disabled={ttsLoading}
                      className="flex-1 py-3 px-5 rounded-xl bg-[#89E900] text-[#111111] font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {ttsLoading ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" /> Memproses Audio AI...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" /> Hasilkan Audio AI
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {generatedAudioUrl && (
                  <div className="bg-[#222222] rounded-2xl p-5 border border-[#89E900]/40 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-sm text-[#89E900]">
                        Audio AI Siap Diputar ({generatedAudioDuration} dtk)
                      </div>
                      <div className="flex gap-2">
                        <a
                          href={generatedAudioUrl}
                          download={`zyv-voice-${selectedVoice.toLowerCase()}.wav`}
                          className="px-3 py-1.5 rounded-lg bg-[#89E900] text-[#111111] font-bold text-xs flex items-center gap-1"
                        >
                          <Download className="w-3.5 h-3.5" /> Unduh WAV
                        </a>
                        <button
                          onClick={() => setActiveTab("studio")}
                          className="px-3 py-1.5 rounded-lg bg-[#111111] text-white text-xs font-semibold"
                        >
                          Edit di Studio
                        </button>
                      </div>
                    </div>
                    <audio controls src={generatedAudioUrl} className="w-full" />
                  </div>
                )}
              </div>

              {/* Katalog Suara Cepat */}
              <div className="bg-[#222222] rounded-2xl p-4 border border-white/10 space-y-3 h-fit">
                <h3 className="font-bold text-sm">Pilih Karakter Suara (Gemini TTS)</h3>
                <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
                  {GEMINI_VOICES.map((v) => (
                    <div
                      key={v.id}
                      onClick={() => setSelectedVoice(v.id)}
                      className={`p-3 rounded-xl border cursor-pointer transition ${
                        selectedVoice === v.id
                          ? "bg-[#89E900]/15 border-[#89E900]"
                          : "bg-[#111111] border-white/5 hover:border-white/20"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm">{v.name}</span>
                        <span className="text-[11px] text-[#A0A0A0]">
                          {v.gender} • {v.age}
                        </span>
                      </div>
                      <p className="text-xs text-[#A0A0A0] mt-1">{v.character}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#222222] text-[#89E900]">
                          {v.category}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(v.id);
                          }}
                          className={favorites.includes(v.id) ? "text-[#89E900]" : "text-[#A0A0A0]"}
                        >
                          <Heart className="w-3.5 h-3.5 fill-current" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================== VOICE CLONING AI ==================== */}
          {activeTab === "cloning" && (
            <div className="space-y-5">
              <div className="bg-[#222222] border border-[#89E900]/40 rounded-2xl p-4 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#89E900] shrink-0 mt-0.5" />
                <div className="text-xs text-[#A0A0A0] leading-relaxed">
                  <strong className="text-white">Kepatuhan & Verifikasi Wajib:</strong> Voice
                  Cloning hanya diperbolehkan untuk suara Anda sendiri atau dengan izin eksplisit
                  dari pemilik suara. Semua audio hasil kloning diberi penanda sebagai{" "}
                  <strong className="text-[#89E900]">suara sintetis AI</strong>.
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-5">
                <div className="bg-[#222222] rounded-2xl p-5 border border-white/10 space-y-4">
                  <h2 className="font-bold text-lg">Buat Model Suara Baru</h2>

                  <div>
                    <label className="text-xs text-[#A0A0A0]">Nama Model Suara</label>
                    <input
                      type="text"
                      value={cloneName}
                      onChange={(e) => setCloneName(e.target.value)}
                      placeholder="Contoh: Suara Narasi Saya"
                      className="mt-1 w-full rounded-xl bg-[#111111] border border-white/10 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <label className="cursor-pointer bg-[#111111] border border-dashed border-white/20 rounded-xl p-4 text-center hover:border-[#89E900]">
                      <Upload className="w-5 h-5 text-[#89E900] mx-auto mb-1.5" />
                      <div className="text-xs font-semibold">Unggah Audio / Video</div>
                      <div className="text-[11px] text-[#A0A0A0] mt-0.5">
                        MP3, WAV, M4A, MP4, MOV
                      </div>
                      <input
                        type="file"
                        accept="audio/*,video/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) inspectSampleMedia(f, f.name);
                        }}
                      />
                    </label>

                    <button
                      onClick={toggleRecording}
                      className={`rounded-xl p-4 border text-center flex flex-col items-center justify-center ${
                        isRecording
                          ? "bg-red-950/60 border-red-500 text-red-200"
                          : "bg-[#111111] border-white/15 hover:border-[#89E900]"
                      }`}
                    >
                      {isRecording ? (
                        <Square className="w-5 h-5 mb-1.5" />
                      ) : (
                        <Mic className="w-5 h-5 text-[#89E900] mb-1.5" />
                      )}
                      <div className="text-xs font-semibold">
                        {isRecording ? "Hentikan Rekaman" : "Rekam Langsung"}
                      </div>
                      <div className="text-[11px] text-[#A0A0A0] mt-0.5">Via Mikrofon HP/PC</div>
                    </button>
                  </div>

                  {cloneSampleUrl && (
                    <div className="bg-[#111111] rounded-xl p-3.5 border border-white/10 space-y-2">
                      <div className="text-xs font-semibold text-[#89E900]">{cloneFile?.name}</div>
                      <div className="text-xs text-[#A0A0A0]">
                        Durasi: {cloneDuration ?? "-"} detik • {cloneQuality}
                      </div>
                      <audio controls src={cloneSampleUrl} className="w-full" />
                    </div>
                  )}

                  <label className="flex items-start gap-2.5 text-xs text-[#A0A0A0] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cloneConsent}
                      onChange={(e) => setCloneConsent(e.target.checked)}
                      className="mt-0.5 accent-[#89E900]"
                    />
                    <span>
                      Saya menyatakan bahwa saya adalah pemilik suara ini atau memiliki izin
                      eksplisit tertulis dari pemilik suara untuk memproses sampel ini.
                    </span>
                  </label>

                  <button
                    onClick={handleSaveCloneProfile}
                    className="w-full py-3 rounded-xl bg-[#89E900] text-[#111111] font-bold text-sm"
                  >
                    Simpan Profil Sampel Suara
                  </button>
                </div>

                <div className="bg-[#222222] rounded-2xl p-5 border border-white/10 space-y-4">
                  <h2 className="font-bold text-lg">Daftar Model Suara Saya</h2>
                  <div className="text-xs bg-[#111111] border border-white/10 rounded-xl p-3 text-[#A0A0A0]">
                    Status API Kloning:{" "}
                    <strong className="text-amber-400">
                      {cloneEndpoint ? "Endpoint Terisi" : "Belum Terhubung Provider Eksternal"}
                    </strong>
                    . Untuk sintesis suara kloning sungguhan, hubungkan endpoint backend provider
                    voice cloning resmi di Pengaturan.
                  </div>
                  {clonedVoices.length === 0 ? (
                    <div className="text-center py-8 text-sm text-[#A0A0A0]">
                      Belum ada model suara kloning tersimpan.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {clonedVoices.map((cv) => (
                        <div
                          key={cv.id}
                          className="bg-[#111111] rounded-xl p-3.5 border border-white/10 flex items-center justify-between gap-3"
                        >
                          <div>
                            <div className="font-bold text-sm">{cv.name}</div>
                            <div className="text-xs text-[#A0A0A0]">
                              {cv.duration} dtk • {cv.status}
                            </div>
                          </div>
                          <button
                            onClick={() =>
                              setClonedVoices((prev) => prev.filter((x) => x.id !== cv.id))
                            }
                            className="p-2 text-red-400 hover:bg-red-950/40 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==================== AI SCRIPT GENERATOR ==================== */}
          {activeTab === "script" && (
            <div className="grid lg:grid-cols-2 gap-5">
              <div className="bg-[#222222] rounded-2xl p-5 border border-white/10 space-y-4">
                <h2 className="font-bold text-lg flex items-center gap-2">
                  <Wand2 className="w-5 h-5 text-[#89E900]" /> AI Script Generator
                </h2>

                <textarea
                  rows={4}
                  value={scriptTopic}
                  onChange={(e) => setScriptTopic(e.target.value)}
                  placeholder="Jelaskan produk, target audiens, atau ide konten kamu..."
                  className="w-full rounded-xl bg-[#111111] border border-white/10 p-3.5 text-sm outline-none focus:border-[#89E900]"
                />

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-[#A0A0A0]">Jenis Naskah</label>
                    <select
                      value={scriptType}
                      onChange={(e) => setScriptType(e.target.value)}
                      className="mt-1 w-full rounded-xl bg-[#111111] border border-white/10 px-3 py-2 text-sm"
                    >
                      {SCRIPT_TYPES.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-[#A0A0A0]">Gaya Naskah</label>
                    <select
                      value={scriptStyle}
                      onChange={(e) => setScriptStyle(e.target.value)}
                      className="mt-1 w-full rounded-xl bg-[#111111] border border-white/10 px-3 py-2 text-sm"
                    >
                      {SCRIPT_STYLES.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-[#A0A0A0]">Bahasa</label>
                    <select
                      value={scriptLang}
                      onChange={(e) => setScriptLang(e.target.value)}
                      className="mt-1 w-full rounded-xl bg-[#111111] border border-white/10 px-3 py-2 text-sm"
                    >
                      <option>Bahasa Indonesia</option>
                      <option>Bahasa Inggris</option>
                      <option>Bahasa Melayu</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-[#A0A0A0]">Durasi</label>
                    <select
                      value={scriptDuration}
                      onChange={(e) => setScriptDuration(e.target.value)}
                      className="mt-1 w-full rounded-xl bg-[#111111] border border-white/10 px-3 py-2 text-sm"
                    >
                      <option>15 detik</option>
                      <option>30 detik</option>
                      <option>60 detik</option>
                      <option>90 detik</option>
                      <option>2 menit</option>
                      <option>Custom</option>
                    </select>
                  </div>
                </div>

                {scriptDuration === "Custom" && (
                  <input
                    type="text"
                    value={scriptCustomDuration}
                    onChange={(e) => setScriptCustomDuration(e.target.value)}
                    placeholder="Contoh: 45 detik"
                    className="w-full rounded-xl bg-[#111111] border border-white/10 px-3.5 py-2 text-sm"
                  />
                )}

                <button
                  onClick={handleGenerateScript}
                  disabled={scriptLoading}
                  className="w-full py-3 rounded-xl bg-[#89E900] text-[#111111] font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {scriptLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Menulis Naskah...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" /> Buat Naskah Otomatis
                    </>
                  )}
                </button>
              </div>

              <div className="bg-[#222222] rounded-2xl p-5 border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base">Hasil Naskah</h3>
                  {scriptResult?.estimasiDurasi && (
                    <span className="text-xs text-[#89E900] flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {scriptResult.estimasiDurasi}
                    </span>
                  )}
                </div>

                {!scriptResult ? (
                  <div className="text-center py-12 text-sm text-[#A0A0A0]">
                    Hasil naskah (Hook, Isi Utama, Keunggulan, Kalimat Persuasif, CTA) akan muncul
                    di sini.
                  </div>
                ) : (
                  <div className="space-y-3 text-sm">
                    {[
                      ["Hook Pembuka", scriptResult.hook],
                      ["Isi Utama", scriptResult.isiUtama],
                      ["Keunggulan Produk", scriptResult.keunggulan],
                      ["Kalimat Persuasif", scriptResult.kalimatPersuasif],
                      ["Call to Action (CTA)", scriptResult.cta],
                    ].map(([label, val]) => (
                      <div key={label} className="bg-[#111111] rounded-xl p-3 border border-white/5">
                        <div className="text-[11px] font-bold text-[#89E900] uppercase">
                          {label}
                        </div>
                        <p className="mt-1 text-white/90">{val}</p>
                      </div>
                    ))}

                    <div className="flex flex-wrap gap-2 pt-2">
                      <button
                        onClick={() => {
                          navigator.clipboard?.writeText(scriptResult.naskahLengkap || "");
                          showToast("Naskah disalin!");
                        }}
                        className="px-3.5 py-2 rounded-xl bg-[#111111] border border-white/15 text-xs font-semibold flex items-center gap-1.5"
                      >
                        <Copy className="w-3.5 h-3.5" /> Salin
                      </button>
                      <button
                        onClick={() => {
                          setProjects((prev) => [
                            {
                              id: Date.now(),
                              name: `Naskah ${scriptType}`,
                              type: "AI Script",
                              script: scriptResult.naskahLengkap,
                              duration: 30,
                              status: "Tersimpan",
                              createdAt: new Date().toLocaleDateString("id-ID"),
                            },
                            ...prev,
                          ]);
                          showToast("Naskah disimpan ke Proyek Saya!");
                        }}
                        className="px-3.5 py-2 rounded-xl bg-[#111111] border border-white/15 text-xs font-semibold"
                      >
                        Simpan
                      </button>
                      <button
                        onClick={() => {
                          setTtsText(scriptResult.naskahLengkap || "");
                          setActiveTab("tts");
                          showToast("Naskah dipindahkan ke AI Voice Over!");
                        }}
                        className="flex-1 py-2 px-4 rounded-xl bg-[#89E900] text-[#111111] font-bold text-xs"
                      >
                        Ubah ke Voice Over
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== PHOTO TO ADVERTISEMENT ==================== */}
          {activeTab === "photo" && (
            <div className="grid lg:grid-cols-2 gap-5">
              <div className="bg-[#222222] rounded-2xl p-5 border border-white/10 space-y-4">
                <h2 className="font-bold text-lg flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-[#89E900]" /> Foto ke Iklan (AI Vision)
                </h2>

                <label className="block cursor-pointer bg-[#111111] border border-dashed border-white/20 rounded-2xl p-6 text-center hover:border-[#89E900]">
                  <Upload className="w-6 h-6 text-[#89E900] mx-auto mb-2" />
                  <div className="text-sm font-semibold">Unggah Foto Produk (Maks. 4 Foto)</div>
                  <div className="text-xs text-[#A0A0A0] mt-1">
                    Sepatu, makanan, pakaian, kosmetik, elektronik, dll.
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handlePhotoUpload}
                  />
                </label>

                {adPhotos.length > 0 && (
                  <div className="grid grid-cols-4 gap-2">
                    {adPhotos.map((p) => (
                      <div key={p.id} className="relative rounded-xl overflow-hidden aspect-square">
                        <img src={p.dataUrl} alt={p.name} className="w-full h-full object-cover" />
                        <button
                          onClick={() => setAdPhotos((prev) => prev.filter((x) => x.id !== p.id))}
                          className="absolute top-1 right-1 bg-black/70 p-1 rounded-full text-white"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={adProductName}
                    onChange={(e) => setAdProductName(e.target.value)}
                    placeholder="Nama produk (opsional)"
                    className="rounded-xl bg-[#111111] border border-white/10 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={adPrice}
                    onChange={(e) => setAdPrice(e.target.value)}
                    placeholder="Harga (opsional)"
                    className="rounded-xl bg-[#111111] border border-white/10 px-3 py-2 text-sm"
                  />
                </div>

                <input
                  type="text"
                  value={adBenefits}
                  onChange={(e) => setAdBenefits(e.target.value)}
                  placeholder="Keunggulan yang ingin disampaikan (opsional)"
                  className="w-full rounded-xl bg-[#111111] border border-white/10 px-3 py-2 text-sm"
                />

                <div className="grid sm:grid-cols-3 gap-3">
                  <select
                    value={adPlatform}
                    onChange={(e) => setAdPlatform(e.target.value)}
                    className="rounded-xl bg-[#111111] border border-white/10 px-3 py-2 text-sm"
                  >
                    <option>TikTok / Reels</option>
                    <option>YouTube Shorts</option>
                    <option>Shopee / Tokopedia</option>
                    <option>Iklan TV / Komersial</option>
                  </select>
                  <select
                    value={adStyle}
                    onChange={(e) => setAdStyle(e.target.value)}
                    className="rounded-xl bg-[#111111] border border-white/10 px-3 py-2 text-sm"
                  >
                    {PROMO_STYLES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                  <select
                    value={adDuration}
                    onChange={(e) => setAdDuration(e.target.value)}
                    className="rounded-xl bg-[#111111] border border-white/10 px-3 py-2 text-sm"
                  >
                    <option>15 detik</option>
                    <option>30 detik</option>
                    <option>60 detik</option>
                  </select>
                </div>

                <button
                  onClick={handleGenerateAd}
                  disabled={adLoading}
                  className="w-full py-3 rounded-xl bg-[#89E900] text-[#111111] font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {adLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Menganalisis Foto...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" /> Buat Iklan dari Foto
                    </>
                  )}
                </button>
              </div>

              <div className="bg-[#222222] rounded-2xl p-5 border border-white/10 space-y-4">
                <h3 className="font-bold text-base">Hasil Analisis & Naskah Promosi</h3>
                {!adAnalysis ? (
                  <div className="text-center py-12 text-sm text-[#A0A0A0]">
                    AI Vision akan mengidentifikasi karakteristik visual produk tanpa mengarang
                    harga atau klaim palsu.
                  </div>
                ) : (
                  <div className="space-y-3 text-sm">
                    <div className="bg-[#111111] rounded-xl p-3">
                      <div className="text-[11px] font-bold text-[#89E900]">JENIS PRODUK</div>
                      <div className="mt-1">{adAnalysis.jenisProduk}</div>
                    </div>
                    <div className="bg-[#111111] rounded-xl p-3">
                      <div className="text-[11px] font-bold text-[#89E900]">
                        KARAKTERISTIK TERLIHAT
                      </div>
                      <ul className="list-disc list-inside mt-1 text-white/85 space-y-0.5">
                        {(adAnalysis.karakteristikVisual || []).map((c, idx) => (
                          <li key={idx}>{c}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-[#111111] rounded-xl p-3">
                      <div className="text-[11px] font-bold text-[#89E900]">NASKAH PROMOSI</div>
                      <p className="mt-1 whitespace-pre-line">{adAnalysis.naskahPromosi}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setTtsText(adAnalysis.naskahPromosi || "");
                          setActiveTab("tts");
                        }}
                        className="flex-1 py-2.5 rounded-xl bg-[#89E900] text-[#111111] font-bold text-xs"
                      >
                        Ubah ke Voice Over
                      </button>
                      <button
                        onClick={() => {
                          setProjects((prev) => [
                            {
                              id: Date.now(),
                              name: adProductName || adAnalysis.jenisProduk || "Iklan Produk",
                              type: "Foto ke Iklan",
                              script: adAnalysis.naskahPromosi,
                              duration: 30,
                              status: "Tersimpan",
                              thumbnail: adPhotos[0]?.dataUrl || null,
                              createdAt: new Date().toLocaleDateString("id-ID"),
                            },
                            ...prev,
                          ]);
                          showToast("Proyek iklan disimpan!");
                        }}
                        className="px-4 py-2.5 rounded-xl bg-[#111111] border border-white/15 text-xs font-semibold"
                      >
                        Simpan Proyek
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== ADVANCED VOICE STUDIO ==================== */}
          {activeTab === "studio" && (
            <div className="bg-[#222222] rounded-2xl p-5 border border-white/10 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-bold text-lg flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-[#89E900]" /> Studio Editor Audio Lanjutan
                </h2>
                <div className="flex gap-2">
                  <label className="cursor-pointer px-3 py-2 rounded-xl bg-[#111111] border border-white/15 text-xs font-semibold flex items-center gap-1.5">
                    <Music className="w-3.5 h-3.5 text-[#89E900]" /> Musik Latar
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          setStudioBgmUrl(URL.createObjectURL(f));
                          showToast("Musik latar ditambahkan ke mixer!");
                        }
                      }}
                    />
                  </label>
                  {studioAudioUrl && (
                    <a
                      href={studioAudioUrl}
                      download="zyv-studio-export.wav"
                      className="px-3 py-2 rounded-xl bg-[#89E900] text-[#111111] font-bold text-xs flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" /> Ekspor WAV
                    </a>
                  )}
                </div>
              </div>

              {/* Visualisasi Timeline */}
              <div className="bg-[#111111] rounded-2xl p-5 border border-white/10 space-y-4">
                <div className="flex items-end justify-between gap-1 h-24">
                  {Array.from({ length: 40 }).map((_, i) => (
                    <div
                      key={i}
                      style={{ height: `${20 + ((i * 29) % 75)}%` }}
                      className={`flex-1 rounded-full transition-all ${
                        i >= (studioTrimStart / 100) * 40 && i <= (studioTrimEnd / 100) * 40
                          ? "bg-[#89E900]"
                          : "bg-white/15"
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center justify-center gap-3">
                  <button
                    onClick={toggleStudioPlay}
                    className="px-6 py-2.5 rounded-xl bg-[#89E900] text-[#111111] font-bold text-sm flex items-center gap-2"
                  >
                    {studioPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    {studioPlaying ? "Jeda" : "Putar Campuran"}
                  </button>
                </div>

                {studioAudioUrl && (
                  <audio
                    ref={voiceAudioRef}
                    src={studioAudioUrl}
                    onEnded={() => {
                      bgmAudioRef.current?.pause();
                      setStudioPlaying(false);
                    }}
                    className="hidden"
                  />
                )}
                {studioBgmUrl && <audio ref={bgmAudioRef} src={studioBgmUrl} loop className="hidden" />}
              </div>

              {/* Mixer & Kontrol */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <div className="bg-[#111111] rounded-xl p-3.5 space-y-2">
                  <div className="flex justify-between">
                    <span>Volume Sulih Suara</span>
                    <span className="text-[#89E900]">{studioVoiceVol}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={studioVoiceVol}
                    onChange={(e) => setStudioVoiceVol(parseInt(e.target.value, 10))}
                    className="w-full accent-[#89E900]"
                  />
                </div>
                <div className="bg-[#111111] rounded-xl p-3.5 space-y-2">
                  <div className="flex justify-between">
                    <span>Volume Musik Latar</span>
                    <span className="text-[#89E900]">{studioBgmVol}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={studioBgmVol}
                    onChange={(e) => setStudioBgmVol(parseInt(e.target.value, 10))}
                    className="w-full accent-[#89E900]"
                  />
                </div>
                <div className="bg-[#111111] rounded-xl p-3.5 space-y-2">
                  <div className="flex justify-between">
                    <span>Kecepatan Putar</span>
                    <span className="text-[#89E900]">{studioSpeed}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="1.5"
                    step="0.1"
                    value={studioSpeed}
                    onChange={(e) => setStudioSpeed(parseFloat(e.target.value))}
                    className="w-full accent-[#89E900]"
                  />
                </div>
                <div className="bg-[#111111] rounded-xl p-3.5 space-y-2">
                  <div className="flex justify-between">
                    <span>Fade In / Fade Out</span>
                    <span className="text-[#89E900]">
                      {studioFadeIn}s / {studioFadeOut}s
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="range"
                      min="0"
                      max="5"
                      value={studioFadeIn}
                      onChange={(e) => setStudioFadeIn(parseInt(e.target.value, 10))}
                      className="w-full accent-[#89E900]"
                    />
                    <input
                      type="range"
                      min="0"
                      max="5"
                      value={studioFadeOut}
                      onChange={(e) => setStudioFadeOut(parseInt(e.target.value, 10))}
                      className="w-full accent-[#89E900]"
                    />
                  </div>
                </div>
                <div className="bg-[#111111] rounded-xl p-3.5 space-y-2">
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1">
                      <Scissors className="w-3.5 h-3.5 text-[#89E900]" /> Potong Audio
                    </span>
                    <span className="text-[#89E900]">
                      {studioTrimStart}% - {studioTrimEnd}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="90"
                    value={studioTrimStart}
                    onChange={(e) => setStudioTrimStart(parseInt(e.target.value, 10))}
                    className="w-full accent-[#89E900]"
                  />
                </div>
                <div className="bg-[#111111] rounded-xl p-3.5 flex items-center justify-between">
                  <span>Hapus Hening (Silence Removal)</span>
                  <input
                    type="checkbox"
                    checked={studioSilenceRemoval}
                    onChange={(e) => setStudioSilenceRemoval(e.target.checked)}
                    className="accent-[#89E900] w-4 h-4"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ==================== VOICE LIBRARY ==================== */}
          {activeTab === "library" && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {[
                  ["ai", "Suara AI"],
                  ["cloned", "Suara Kloning Saya"],
                  ["fav", "Favorit"],
                  ["recent", "Baru Dipakai"],
                ].map(([k, lbl]) => (
                  <button
                    key={k}
                    onClick={() => setLibTab(k)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold ${
                      libTab === k
                        ? "bg-[#89E900] text-[#111111]"
                        : "bg-[#222222] text-[#A0A0A0]"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#A0A0A0] absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={libSearch}
                    onChange={(e) => setLibSearch(e.target.value)}
                    placeholder="Cari nama atau karakter suara..."
                    className="w-full rounded-xl bg-[#222222] border border-white/10 pl-9 pr-3 py-2 text-sm"
                  />
                </div>
                <select
                  value={libGender}
                  onChange={(e) => setLibGender(e.target.value)}
                  className="rounded-xl bg-[#222222] border border-white/10 px-3 py-2 text-sm"
                >
                  <option value="Semua">Semua Gender</option>
                  <option value="Perempuan">Perempuan</option>
                  <option value="Laki-laki">Laki-laki</option>
                </select>
                <select
                  value={libCategory}
                  onChange={(e) => setLibCategory(e.target.value)}
                  className="rounded-xl bg-[#222222] border border-white/10 px-3 py-2 text-sm"
                >
                  {VOICE_CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>

              {libTab === "cloned" ? (
                <div className="bg-[#222222] rounded-2xl p-6 text-center text-sm text-[#A0A0A0]">
                  {clonedVoices.length === 0
                    ? "Belum ada suara kloning. Buat di menu Voice Cloning."
                    : `${clonedVoices.length} model suara kloning tersimpan.`}
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredVoices.map((v) => (
                    <div
                      key={v.id}
                      className="bg-[#222222] rounded-2xl p-4 border border-white/10 space-y-3"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-bold text-base">{v.name}</div>
                          <div className="text-xs text-[#A0A0A0]">
                            {v.gender} • {v.age} • {v.accent}
                          </div>
                        </div>
                        <button
                          onClick={() => toggleFavorite(v.id)}
                          className={favorites.includes(v.id) ? "text-[#89E900]" : "text-[#A0A0A0]"}
                        >
                          <Heart className="w-4 h-4 fill-current" />
                        </button>
                      </div>
                      <p className="text-xs text-[#A0A0A0]">{v.character}</p>
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <button
                          onClick={() => previewBrowserVoice(v.name)}
                          className="px-3 py-1.5 rounded-lg bg-[#111111] text-xs font-semibold"
                        >
                          Pratinjau
                        </button>
                        <button
                          onClick={() => {
                            setSelectedVoice(v.id);
                            setActiveTab("tts");
                            showToast(`Suara ${v.name} dipilih!`);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#89E900] text-[#111111] text-xs font-bold"
                        >
                          Pilih Suara
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================== MY PROJECTS ==================== */}
          {activeTab === "projects" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-bold text-lg">Proyek Saya ({projects.length})</h2>
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-[#A0A0A0] absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={projectSearch}
                    onChange={(e) => setProjectSearch(e.target.value)}
                    placeholder="Cari proyek..."
                    className="w-full rounded-xl bg-[#222222] border border-white/10 pl-9 pr-3 py-2 text-sm"
                  />
                </div>
              </div>

              {projects.length === 0 ? (
                <div className="bg-[#222222] rounded-2xl p-10 text-center text-sm text-[#A0A0A0]">
                  Belum ada proyek tersimpan.
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {projects
                    .filter((p) =>
                      p.name.toLowerCase().includes(projectSearch.toLowerCase())
                    )
                    .map((p) => (
                      <div
                        key={p.id}
                        className="bg-[#222222] rounded-2xl p-4 border border-white/10 space-y-3"
                      >
                        <div className="flex items-start gap-3">
                          {p.thumbnail && (
                            <img
                              src={p.thumbnail}
                              alt={p.name}
                              className="w-14 h-14 rounded-xl object-cover shrink-0"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-sm truncate">{p.name}</div>
                            <div className="text-xs text-[#A0A0A0]">
                              {p.type} • {p.createdAt} • {p.status}
                            </div>
                          </div>
                        </div>
                        <p className="text-xs text-white/80 line-clamp-2">{p.script}</p>
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => {
                              setTtsText(p.script || "");
                              setActiveTab("tts");
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#89E900] text-[#111111] font-bold text-xs"
                          >
                            Buka
                          </button>
                          <button
                            onClick={() =>
                              setProjects((prev) => [
                                { ...p, id: Date.now(), name: `${p.name} (Salinan)` },
                                ...prev,
                              ])
                            }
                            className="px-3 py-1.5 rounded-lg bg-[#111111] text-xs"
                          >
                            Duplikat
                          </button>
                          <button
                            onClick={() => {
                              const newName = window.prompt("Ubah nama proyek:", p.name);
                              if (newName?.trim()) {
                                setProjects((prev) =>
                                  prev.map((x) =>
                                    x.id === p.id ? { ...x, name: newName.trim() } : x
                                  )
                                );
                              }
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#111111] text-xs flex items-center gap-1"
                          >
                            <Edit3 className="w-3 h-3" /> Ubah Nama
                          </button>
                          <button
                            onClick={() =>
                              setProjects((prev) => prev.filter((x) => x.id !== p.id))
                            }
                            className="px-3 py-1.5 rounded-lg bg-red-950/60 text-red-300 text-xs"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* ==================== SETTINGS & PWA ==================== */}
          {activeTab === "settings" && (
            <div className="space-y-5 max-w-3xl">
              <div className="bg-[#222222] rounded-2xl p-5 border border-white/10 space-y-4">
                <h2 className="font-bold text-lg">Konfigurasi API AI</h2>
                <div className="text-xs bg-[#111111] border border-amber-500/30 text-amber-200 rounded-xl p-3 leading-relaxed">
                  <strong>Catatan Keamanan:</strong> Untuk produksi SaaS, simpan API Key hanya di
                  backend / serverless function via environment variables. Input di bawah hanya
                  untuk pengujian lokal di browser Anda.
                </div>
                <div>
                  <label className="text-xs text-[#A0A0A0]">
                    Gemini API Key (untuk TTS, Script Generator & Foto ke Iklan)
                  </label>
                  <input
                    type="password"
                    value={tempApiKey}
                    onChange={(e) => {
                      setTempApiKey(e.target.value);
                      try {
                        localStorage.setItem(STORAGE_KEYS.API_KEY, e.target.value);
                      } catch {}
                    }}
                    placeholder={
                      envApiKey
                        ? "Sudah terdeteksi dari VITE_GEMINI_API_KEY"
                        : "Masukkan Gemini API Key..."
                    }
                    className="mt-1 w-full rounded-xl bg-[#111111] border border-white/10 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#A0A0A0]">
                    Endpoint Backend Voice Cloning (Opsional)
                  </label>
                  <input
                    type="text"
                    value={cloneEndpoint}
                    onChange={(e) => setCloneEndpoint(e.target.value)}
                    placeholder="https://api.domainkamu.com/voice-cloning"
                    className="mt-1 w-full rounded-xl bg-[#111111] border border-white/10 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="bg-[#222222] rounded-2xl p-5 border border-white/10 space-y-4">
                <h2 className="font-bold text-lg flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-[#89E900]" /> Pusat Unduh Berkas PWA
                </h2>
                <p className="text-xs text-[#A0A0A0]">
                  Unduh ikon 192×192, 512×512, <code>manifest.json</code>, dan <code>sw.js</code>{" "}
                  untuk dipasang di folder <code>public/</code>.
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                  <button
                    onClick={() => {
                      const a = document.createElement("a");
                      a.href = generateIconDataUrl(192);
                      a.download = "icon-192.png";
                      a.click();
                    }}
                    className="py-2.5 px-4 rounded-xl bg-[#111111] border border-white/15 text-xs font-semibold flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4 text-[#89E900]" /> Unduh icon-192.png
                  </button>
                  <button
                    onClick={() => {
                      const a = document.createElement("a");
                      a.href = generateIconDataUrl(512);
                      a.download = "icon-512.png";
                      a.click();
                    }}
                    className="py-2.5 px-4 rounded-xl bg-[#111111] border border-white/15 text-xs font-semibold flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4 text-[#89E900]" /> Unduh icon-512.png
                  </button>
                  <button
                    onClick={() =>
                      downloadFile(
                        JSON.stringify(
                          {
                            name: "ZYV VOICE — Studio Kreatif AI",
                            short_name: "ZYV VOICE",
                            start_url: "/",
                            display: "standalone",
                            background_color: "#111111",
                            theme_color: "#111111",
                            icons: [
                              { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
                              { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
                            ],
                          },
                          null,
                          2
                        ),
                        "manifest.json",
                        "application/json"
                      )
                    }
                    className="py-2.5 px-4 rounded-xl bg-[#111111] border border-white/15 text-xs font-semibold flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4 text-[#89E900]" /> Unduh manifest.json
                  </button>
                  <button
                    onClick={() =>
                      downloadFile(
                        `self.addEventListener('install', () => self.skipWaiting());\nself.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));\nself.addEventListener('fetch', () => {});`,
                        "sw.js",
                        "application/javascript"
                      )
                    }
                    className="py-2.5 px-4 rounded-xl bg-[#111111] border border-white/15 text-xs font-semibold flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4 text-[#89E900]" /> Unduh sw.js
                  </button>
                </div>
                <button
                  onClick={handleInstallPwa}
                  className="w-full py-3 rounded-xl bg-[#89E900] text-[#111111] font-bold text-sm"
                >
                  Pasang ZYV VOICE di Perangkat Ini
                </button>
              </div>
            </div>
          )}
        </main>

        {/* NAVIGASI BAWAH MOBILE */}
        {activeTab !== "landing" && (
          <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#181818]/95 backdrop-blur border-t border-white/10 grid grid-cols-5 text-[11px]">
            {[
              { id: "dashboard", label: "Beranda", icon: LayoutDashboard },
              { id: "tts", label: "Suara", icon: Mic },
              { id: "photo", label: "Foto", icon: ImageIcon },
              { id: "script", label: "Naskah", icon: FileText },
              { id: "projects", label: "Proyek", icon: FolderOpen },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`py-2.5 flex flex-col items-center gap-1 ${
                    active ? "text-[#89E900] font-bold" : "text-[#A0A0A0]"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </div>
  );
}
