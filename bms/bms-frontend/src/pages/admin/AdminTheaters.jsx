import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchTheaters, createTheater, updateTheater, deleteTheater } from "../../apis/index.js";
import toast from "react-hot-toast";
import { FiPlus, FiEdit2, FiTrash2, FiX } from "react-icons/fi";
import { MdLocationOn } from "react-icons/md";

const emptyForm = { name: "", location: "", city: "", state: "", logo: "" };

export default function AdminTheaters() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const { data: theaters, isLoading } = useQuery({
    queryKey: ["admin-theaters"],
    queryFn: () => fetchTheaters().then((r) => r.data.theaters),
  });

  const saveMutation = useMutation({
    mutationFn: (data) => modal === "create" ? createTheater(data) : updateTheater(modal._id, data),
    onSuccess: () => { qc.invalidateQueries(["admin-theaters"]); toast.success("Saved"); setModal(null); },
    onError: () => toast.error("Failed"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteTheater(id),
    onSuccess: () => { qc.invalidateQueries(["admin-theaters"]); toast.success("Deleted"); },
  });

  return (
    <div className="bg-[#0f0f1a] min-h-screen text-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Manage Theaters</h1>
          <button onClick={() => { setForm(emptyForm); setModal("create"); }} className="flex items-center gap-2 bg-pink-600 hover:bg-pink-700 px-4 py-2 rounded-xl text-sm transition">
            <FiPlus />Add Theater
          </button>
        </div>

        {isLoading ? (
          <div className="space-y-3">{Array(5).fill(0).map((_, i) => <div key={i} className="h-16 bg-white/5 rounded-xl animate-pulse" />)}</div>
        ) : (
          <div className="space-y-3">
            {(theaters || []).map((t) => (
              <div key={t._id} className="bg-white/5 rounded-xl p-4 border border-white/10 flex items-center gap-4">
                {t.logo && <img src={t.logo} alt={t.name} className="h-10 w-10 object-contain rounded" />}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{t.name}</p>
                  <p className="text-gray-400 text-xs flex items-center gap-1"><MdLocationOn size={12} />{t.location}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => { setForm(t); setModal(t); }} className="p-2 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 rounded-lg transition"><FiEdit2 size={14} /></button>
                  <button onClick={() => { if (confirm("Delete?")) deleteMutation.mutate(t._id); }} className="p-2 bg-red-600/20 hover:bg-red-600/40 text-red-400 rounded-lg transition"><FiTrash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setModal(null)}>
          <div className="bg-[#1a1a2e] rounded-2xl w-full max-w-md p-6 border border-white/10" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">{modal === "create" ? "Add Theater" : "Edit Theater"}</h2>
              <button onClick={() => setModal(null)}><FiX /></button>
            </div>
            <div className="space-y-3">
              {[
                { key: "name", label: "Theater Name" },
                { key: "location", label: "Location" },
                { key: "city", label: "City" },
                { key: "state", label: "State" },
                { key: "logo", label: "Logo URL" },
              ].map(({ key, label }) => (
                <div key={key}>
                  <label className="text-gray-400 text-xs block mb-1">{label}</label>
                  <input
                    value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm outline-none focus:border-pink-500 transition"
                  />
                </div>
              ))}
            </div>
            <button
              onClick={() => saveMutation.mutate(form)}
              disabled={saveMutation.isPending}
              className="w-full mt-4 bg-pink-600 hover:bg-pink-700 disabled:opacity-50 py-2.5 rounded-xl text-sm font-semibold transition"
            >
              {saveMutation.isPending ? "Saving..." : "Save Theater"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
