import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchMovies, fetchTheaters, fetchShows, createShow, deleteShow } from "../../apis/index.js";
import toast from "react-hot-toast";
import { FiPlus, FiTrash2, FiX } from "react-icons/fi";
import { formatedTodayDate } from "../../utils/index.js";

const emptyForm = { movie: "", theater: "", date: formatedTodayDate(), startTime: "", format: "2D", audioType: "Dolby 7.1" };

export default function AdminShows() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const { data: movies } = useQuery({ queryKey: ["admin-movies"], queryFn: () => fetchMovies().then((r) => r.data.movies) });
  const { data: theaters } = useQuery({ queryKey: ["admin-theaters"], queryFn: () => fetchTheaters().then((r) => r.data.theaters) });
  const { data: shows, isLoading } = useQuery({ queryKey: ["admin-shows"], queryFn: () => fetchShows({}).then((r) => r.data.shows) });

  const createMutation = useMutation({
    mutationFn: (data) => createShow(data),
    onSuccess: () => { qc.invalidateQueries(["admin-shows"]); toast.success("Show created"); setModal(false); },
    onError: () => toast.error("Failed"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteShow(id),
    onSuccess: () => { qc.invalidateQueries(["admin-shows"]); toast.success("Deleted"); },
  });

  // Flatten grouped shows for display
  const flatShows = (shows || []).flatMap((g) =>
    (g.theater?.shows || []).map((s) => ({
      ...s,
      movie: g.movie,
      theaterDetails: g.theater?.theaterDetails,
    }))
  );

  return (
    <div className="bg-[#0f0f1a] min-h-screen text-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Manage Shows</h1>
          <button onClick={() => { setForm(emptyForm); setModal(true); }} className="flex items-center gap-2 bg-pink-600 hover:bg-pink-700 px-4 py-2 rounded-xl text-sm transition">
            <FiPlus />Add Show
          </button>
        </div>

        {isLoading ? (
          <div className="space-y-3">{Array(5).fill(0).map((_, i) => <div key={i} className="h-16 bg-white/5 rounded-xl animate-pulse" />)}</div>
        ) : (
          <div className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 border-b border-white/10">
                  <th className="text-left px-4 py-3">Movie</th>
                  <th className="text-left px-4 py-3">Theater</th>
                  <th className="text-left px-4 py-3">Date</th>
                  <th className="text-left px-4 py-3">Time</th>
                  <th className="text-left px-4 py-3">Format</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {flatShows.map((s) => (
                  <tr key={s._id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="px-4 py-3 truncate max-w-[150px]">{s.movie?.title}</td>
                    <td className="px-4 py-3 text-gray-300 truncate max-w-[150px]">{s.theaterDetails?.name}</td>
                    <td className="px-4 py-3 text-gray-300">{s.date}</td>
                    <td className="px-4 py-3 text-gray-300">{s.startTime}</td>
                    <td className="px-4 py-3 text-gray-300">{s.format}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => { if (confirm("Delete?")) deleteMutation.mutate(s._id); }} className="p-1.5 bg-red-600/20 hover:bg-red-600/40 text-red-400 rounded-lg transition"><FiTrash2 size={13} /></button>
                    </td>
                  </tr>
                ))}
                {flatShows.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">No shows found</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setModal(false)}>
          <div className="bg-[#1a1a2e] rounded-2xl w-full max-w-md p-6 border border-white/10" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">Add Show</h2>
              <button onClick={() => setModal(false)}><FiX /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-gray-400 text-xs block mb-1">Movie</label>
                <select value={form.movie} onChange={(e) => setForm({ ...form, movie: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none focus:border-pink-500">
                  <option value="">Select movie</option>
                  {(movies || []).map((m) => <option key={m._id} value={m._id}>{m.title}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Theater</label>
                <select value={form.theater} onChange={(e) => setForm({ ...form, theater: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none focus:border-pink-500">
                  <option value="">Select theater</option>
                  {(theaters || []).map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
                </select>
              </div>
              {[
                { key: "date", label: "Date (DD-MM-YYYY)", type: "text" },
                { key: "startTime", label: "Start Time (e.g. 10:30 AM)", type: "text" },
              ].map(({ key, label, type }) => (
                <div key={key}>
                  <label className="text-gray-400 text-xs block mb-1">{label}</label>
                  <input type={type} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none focus:border-pink-500 transition" />
                </div>
              ))}
              <div>
                <label className="text-gray-400 text-xs block mb-1">Format</label>
                <select value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none focus:border-pink-500">
                  {["2D", "3D", "IMAX", "IMAX 3D", "PVR PXL", "4DX"].map((f) => <option key={f}>{f}</option>)}
                </select>
              </div>
            </div>
            <button onClick={() => createMutation.mutate(form)} disabled={createMutation.isPending} className="w-full mt-4 bg-pink-600 hover:bg-pink-700 disabled:opacity-50 py-2.5 rounded-xl text-sm font-semibold transition">
              {createMutation.isPending ? "Creating..." : "Create Show"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
