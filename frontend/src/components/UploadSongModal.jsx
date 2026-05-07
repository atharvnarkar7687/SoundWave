import { useState, useRef } from "react";
import { Music2, Upload, X, Image, CheckCircle2, Loader2, AlertCircle, LogIn } from "lucide-react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

const GENRES = ["Pop", "Hip-Hop", "R&B", "Rock", "Electronic", "Jazz", "Classical", "Country", "Reggae", "Latin", "Other"];

export default function UploadSongModal({ isOpen, onClose, onSuccess }) {
  const { token, isLoggedIn } = useAuth();
  const [form, setForm] = useState({ title: "", artist: "", album: "", genre: "Pop", year: "" });
  const [audioFile, setAudioFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | uploading | success | error
  const [errorMsg, setErrorMsg] = useState("");
  const audioInputRef = useRef(null);
  const coverInputRef = useRef(null);

  function handleField(event) {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  }

  function handleAudio(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setAudioFile(file);
  }

  function handleCover(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setCoverFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setCoverPreview(e.target.result);
    reader.readAsDataURL(file);
  }

  function removeCover() {
    setCoverFile(null);
    setCoverPreview(null);
    if (coverInputRef.current) coverInputRef.current.value = "";
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!audioFile) {
      setErrorMsg("Please select an audio file.");
      return;
    }
    if (!form.title.trim() || !form.artist.trim()) {
      setErrorMsg("Title and artist are required.");
      return;
    }

    setStatus("uploading");
    setErrorMsg("");

    try {
      const formData = new FormData();
      formData.append("audio", audioFile);
      if (coverFile) formData.append("cover", coverFile);
      formData.append("title", form.title.trim());
      formData.append("artist", form.artist.trim());
      if (form.album.trim()) formData.append("album", form.album.trim());
      formData.append("genre", form.genre);
      if (form.year) formData.append("year", form.year);

      const result = await api.uploadSong(formData, token);

      setStatus("success");
      if (onSuccess) onSuccess(result.song);

      // Auto-close after 2.5s
      setTimeout(() => {
        handleClose();
      }, 2500);
    } catch (error) {
      setStatus("error");
      setErrorMsg(error.message || "Upload failed. Please try again.");
    }
  }

  function handleClose() {
    if (status === "uploading") return;
    setForm({ title: "", artist: "", album: "", genre: "Pop", year: "" });
    setAudioFile(null);
    setCoverFile(null);
    setCoverPreview(null);
    setStatus("idle");
    setErrorMsg("");
    onClose();
  }

  if (!isOpen) return null;

  // Gate: must be logged in to upload
  if (!isLoggedIn) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <button className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} aria-label="Close" />
        <div className="relative z-10 w-full max-w-sm animate-slide-up rounded-[28px] border border-white/10 bg-[#0f0f0f] p-8 text-center shadow-glass">
          <LogIn size={44} className="mx-auto mb-4 text-emerald-400" />
          <h2 className="text-xl font-black text-white">Login Required</h2>
          <p className="mt-2 text-sm text-zinc-400">You need to be logged in to upload songs.</p>
          <button className="primary-button mx-auto mt-6" onClick={onClose}>Got it</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <button
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
        aria-label="Close modal"
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-lg animate-slide-up overflow-hidden rounded-[28px] border border-white/10 bg-[#0f0f0f] shadow-glass">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-emerald-400/20 text-emerald-300">
              <Upload size={20} />
            </div>
            <div>
              <h2 className="text-lg font-black text-white">Upload a Song</h2>
              <p className="text-xs text-zinc-400">Add to Spotify Clone library</p>
            </div>
          </div>
          <button
            className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
            onClick={handleClose}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        {/* Success State */}
        {status === "success" && (
          <div className="flex flex-col items-center gap-4 px-6 py-14 text-center">
            <CheckCircle2 size={56} className="text-emerald-400" />
            <p className="text-xl font-black text-white">Upload Successful!</p>
            <p className="text-sm text-zinc-400">Your song is now in the library.</p>
          </div>
        )}

        {/* Form */}
        {status !== "success" && (
          <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
            {/* Cover + Audio row */}
            <div className="flex items-start gap-4">
              {/* Cover picker */}
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => coverInputRef.current?.click()}
                  className="group relative flex h-24 w-24 flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-white/20 bg-white/5 transition hover:border-emerald-300/50 hover:bg-white/10"
                  aria-label="Upload cover image"
                >
                  {coverPreview ? (
                    <img src={coverPreview} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <>
                      <Image size={22} className="text-zinc-500 group-hover:text-zinc-300" />
                      <span className="mt-1 text-[10px] font-bold text-zinc-500 group-hover:text-zinc-300">Cover</span>
                    </>
                  )}
                </button>
                {coverPreview && (
                  <button
                    type="button"
                    onClick={removeCover}
                    className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-red-500 text-white"
                    aria-label="Remove cover"
                  >
                    <X size={10} />
                  </button>
                )}
                <input ref={coverInputRef} type="file" accept="image/*" className="hidden" onChange={handleCover} />
              </div>

              {/* Title + Artist */}
              <div className="flex-1 space-y-3">
                <input
                  className="input"
                  type="text"
                  name="title"
                  placeholder="Song title *"
                  value={form.title}
                  onChange={handleField}
                  required
                />
                <input
                  className="input"
                  type="text"
                  name="artist"
                  placeholder="Artist name *"
                  value={form.artist}
                  onChange={handleField}
                  required
                />
              </div>
            </div>

            {/* Album + Genre + Year */}
            <div className="grid grid-cols-3 gap-3">
              <input
                className="input col-span-2"
                type="text"
                name="album"
                placeholder="Album (optional)"
                value={form.album}
                onChange={handleField}
              />
              <input
                className="input"
                type="number"
                name="year"
                placeholder="Year"
                min="1900"
                max="2099"
                value={form.year}
                onChange={handleField}
              />
            </div>

            {/* Genre */}
            <select
              className="input appearance-none bg-white/[0.075]"
              name="genre"
              value={form.genre}
              onChange={handleField}
            >
              {GENRES.map((g) => (
                <option key={g} value={g} className="bg-[#111]">{g}</option>
              ))}
            </select>

            {/* Audio file picker */}
            <button
              type="button"
              onClick={() => audioInputRef.current?.click()}
              className={`flex w-full items-center gap-3 rounded-2xl border-2 border-dashed px-4 py-3 transition ${
                audioFile
                  ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-300"
                  : "border-white/20 bg-white/5 text-zinc-400 hover:border-white/40 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Music2 size={20} />
              <span className="min-w-0 flex-1 truncate text-left text-sm font-semibold">
                {audioFile ? audioFile.name : "Choose audio file (MP3, WAV, OGG…)"}
              </span>
              {audioFile && <CheckCircle2 size={18} className="shrink-0 text-emerald-400" />}
            </button>
            <input
              ref={audioInputRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={handleAudio}
            />

            {/* Error */}
            {status === "error" && (
              <div className="flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                <AlertCircle size={16} className="shrink-0" />
                {errorMsg}
              </div>
            )}
            {errorMsg && status !== "error" && (
              <p className="text-xs text-red-400">{errorMsg}</p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={status === "uploading"}
              className="primary-button w-full gap-2"
            >
              {status === "uploading" ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Uploading to Cloudinary…
                </>
              ) : (
                <>
                  <Upload size={18} />
                  Upload Song
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
