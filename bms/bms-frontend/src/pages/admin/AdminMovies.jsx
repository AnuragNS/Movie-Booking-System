import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchMovies, createMovie, updateMovie, deleteMovie } from "../../apis/index.js";
import toast from "react-hot-toast";
import { FiPlus, FiEdit2, FiTrash2, FiX } from "react-icons/fi";

const emptyForm = { title: "", genre: "", languages: "", certification: "", duration: "", posterUrl: "", description: "", rating: 0, votes: 0 };

export default function AdminMovies() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null); // null | "create" | movie object
  const [form, setForm] = useState(emptyForm);

  const { data: movies, isLoading } = useQuery({
    queryKey: ["admin-movies"],
    queryFn: () => fetchMovies().then((r) => r.data.movies),
  });

  const openCreate = () => { setForm(emptyForm); setModal("create"); };
  const openEdit = (m) => {
    setForm({ ...m, genre: Array.isArray(m.genre) ? m.genre.join(", ") : m.genre, languages: Array.isArray(m.languages) ? m.languages.join(", ") : m.languages });
    setModal(m);
  };

  const saveMutation = useMutation({
    mutationFn: (data) => {
      const payload = { ...data, genre: data.genre.split(",").map((s) => s.trim()), languages: data.languages.split(",").map((s) => s.trim()) };
      return modal === "create" ? createMovie(payload) : updateMovie(modal._id, payload);
    },
    onSuccess: () => { qc.invalidateQueries(["admin-movies"]); toast.success("Saved"); setModal(null); },
    onError: () => toast.error("Failed to save"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteMovie(id),
    onSuccess: () => { qc.invalidateQueries(["admin-movies"]); toast.success("Deleted"); },
    onError: () => toast.error("Delete failed"),
  });

  return (
    <div className="bg-[#0f0f1a] min-h-screen text-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Manage Movies</h1>
          <button onClick={openCreate} className="flex items-center gap-2 bg-pink-600 hover:bg-pink-700 px-4 py-2 rounded-xl text-sm transition">
            <FiPlus />Add Movie
          </button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {Array(8).fill(0).map((_, i) => <div key={i} className="h-64 bg-white/5 rounded-xl animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {(movies || []).map((m) => (
              <div key={m._id} className="bg-white/5 rounded-xl overflow-hidden border border-white/10 group">
                <img src={m.posterUrl} alt={m.title} className="w-full h-48 object-cover" />
                <div className="p-3">
                  <p className="text-sm font-semibold truncate">{m.title}</p>
                  <p className="text-gray-400 text-xs truncate">{Array.isArray(m.genre) ? m.genre.join(", ") : m.genre}</p>
                  <div className="flex gap-2 mt-2">
                    <button onClick={() => openEdit(m)} className="flex-1 flex items-center justify-center gap-1 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 py-1 rounded-lg text-xs transition">
                      <FiEdit2 size={12} />Edit
                    </button>
                    <button onClick={() => { if (confirm("Delete?")) deleteMutation.mutate(m._id); }} className="flex-1 flex items-center justify-center gap-1 bg-red-600/20 hover:bg-red-600/40 text-red-400 py-1 rounded-lg text-xs transition">
                      <FiTrash2 size={12} />Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setModal(null)}>
          <div className="bg-[#1a1a2e] rounded-2xl w-full max-w-lg p-6 border border-white/10 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-lg">{modal === "create" ? "Add Movie" : "Edit Movie"}</h2>
              <button onClick={() => setModal(null)}><FiX /></button>
            </div>
            <div className="space-y-3">
              {[
                { key: "title", label: "Title", type: "text" },
                { key: "genre", label: "Genre (comma separated)", type: "text" },
                { key: "languages", label: "Languages (comma separated)", type: "text" },
                { key: "certification", label: "Certification", type: "text" },
                { key: "duration", label: "Duration", type: "text" },
                { key: "posterUrl", label: "Poster URL", type: "url" },
                { key: "rating", label: "Rating", type: "number" },
                { key: "votes", label: "Votes", type: "number" },
              ].map(({ key, label, type }) => (
                <div key={key}>
                  <label className="text-gray-400 text-xs block mb-1">{label}</label>
                  <input
                    type={type}
                    value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none focus:border-pink-500 transition"
                  />
                </div>
              ))}
              <div>
                <label className="text-gray-400 text-xs block mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none focus:border-pink-500 transition resize-none"
                />
              </div>
            </div>
            <button
              onClick={() => saveMutation.mutate(form)}
              disabled={saveMutation.isPending}
              className="w-full mt-4 bg-pink-600 hover:bg-pink-700 disabled:opacity-50 py-2.5 rounded-xl text-sm font-semibold transition"
            >
              {saveMutation.isPending ? "Saving..." : "Save Movie"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
