import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchProfile, updateProfile } from "../apis/index.js";
import { useAuth } from "../context/AuthContext.jsx";
import toast from "react-hot-toast";
import { FiUser, FiMail, FiPhone, FiEdit2, FiCheck } from "react-icons/fi";

export default function ProfilePage() {
  const { user: authUser } = useAuth();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "" });

  const { data: profile, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: () => fetchProfile().then((r) => r.data.user),
    onSuccess: (data) => setForm({ name: data.name, phone: data.phone || "" }),
  });

  const mutation = useMutation({
    mutationFn: (data) => updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries(["profile"]);
      toast.success("Profile updated");
      setEditing(false);
    },
    onError: () => toast.error("Update failed"),
  });

  if (isLoading) return (
    <div className="bg-[#0f0f1a] min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const p = profile || authUser;

  return (
    <div className="bg-[#0f0f1a] min-h-screen text-white">
      <div className="max-w-lg mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Profile</h1>

        <div className="bg-[#1a1a2e] rounded-2xl p-6 border border-white/10">
          {/* Avatar */}
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-pink-600 flex items-center justify-center text-2xl font-bold">
              {p?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <h2 className="font-semibold text-lg">{p?.name}</h2>
              <span className={`text-xs px-2 py-0.5 rounded-full ${p?.role === "admin" ? "bg-yellow-500/20 text-yellow-400" : "bg-blue-500/20 text-blue-400"}`}>
                {p?.role}
              </span>
            </div>
          </div>

          {editing ? (
            <div className="space-y-4">
              <div>
                <label className="text-gray-400 text-sm block mb-1">Full Name</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-pink-500 transition"
                />
              </div>
              <div>
                <label className="text-gray-400 text-sm block mb-1">Phone</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-pink-500 transition"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => mutation.mutate(form)}
                  disabled={mutation.isPending}
                  className="flex items-center gap-2 bg-pink-600 hover:bg-pink-700 px-4 py-2 rounded-xl text-sm transition"
                >
                  <FiCheck />{mutation.isPending ? "Saving..." : "Save"}
                </button>
                <button onClick={() => setEditing(false)} className="px-4 py-2 rounded-xl text-sm bg-white/10 hover:bg-white/20 transition">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-gray-300">
                <FiUser className="text-pink-400" /><span>{p?.name}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-300">
                <FiMail className="text-pink-400" /><span>{p?.email}</span>
              </div>
              {p?.phone && (
                <div className="flex items-center gap-3 text-sm text-gray-300">
                  <FiPhone className="text-pink-400" /><span>{p.phone}</span>
                </div>
              )}
              <button
                onClick={() => { setForm({ name: p?.name || "", phone: p?.phone || "" }); setEditing(true); }}
                className="flex items-center gap-2 mt-4 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl text-sm transition"
              >
                <FiEdit2 />Edit Profile
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
