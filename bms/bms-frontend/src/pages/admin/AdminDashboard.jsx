import { useQuery } from "@tanstack/react-query";
import { fetchMovies, fetchTheaters, fetchAllBookings } from "../../apis/index.js";
import { Link } from "react-router-dom";
import { MdMovie, MdTheaters, MdConfirmationNumber, MdAttachMoney } from "react-icons/md";

export default function AdminDashboard() {
  const { data: movies } = useQuery({ queryKey: ["admin-movies"], queryFn: () => fetchMovies().then((r) => r.data.movies) });
  const { data: theaters } = useQuery({ queryKey: ["admin-theaters"], queryFn: () => fetchTheaters().then((r) => r.data.theaters) });
  const { data: bookings } = useQuery({ queryKey: ["admin-bookings"], queryFn: () => fetchAllBookings().then((r) => r.data.bookings) });

  const totalRevenue = (bookings || []).filter((b) => b.paymentStatus === "SUCCESS").reduce((acc, b) => acc + b.totalAmount, 0);

  const stats = [
    { label: "Total Movies", value: movies?.length || 0, icon: MdMovie, color: "from-pink-600 to-pink-800" },
    { label: "Theaters", value: theaters?.length || 0, icon: MdTheaters, color: "from-blue-600 to-blue-800" },
    { label: "Bookings", value: bookings?.length || 0, icon: MdConfirmationNumber, color: "from-purple-600 to-purple-800" },
    { label: "Revenue", value: `₹${totalRevenue.toLocaleString()}`, icon: MdAttachMoney, color: "from-green-600 to-green-800" },
  ];

  return (
    <div className="bg-[#0f0f1a] min-h-screen text-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-8">Admin Dashboard</h1>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className={`bg-gradient-to-br ${color} rounded-2xl p-5`}>
              <Icon size={28} className="mb-2 opacity-80" />
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-white/70 text-sm">{label}</p>
            </div>
          ))}
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {[
            { to: "/admin/movies", label: "Manage Movies", desc: "Add, edit, delete movies" },
            { to: "/admin/theaters", label: "Manage Theaters", desc: "Add, edit, delete theaters" },
            { to: "/admin/shows", label: "Manage Shows", desc: "Schedule and manage shows" },
          ].map(({ to, label, desc }) => (
            <Link key={to} to={to} className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-5 transition">
              <h3 className="font-semibold mb-1">{label}</h3>
              <p className="text-gray-400 text-sm">{desc}</p>
            </Link>
          ))}
        </div>

        {/* Recent Bookings */}
        <div className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden">
          <div className="p-4 border-b border-white/10">
            <h2 className="font-semibold">Recent Bookings</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 border-b border-white/10">
                  <th className="text-left px-4 py-3">Movie</th>
                  <th className="text-left px-4 py-3">User</th>
                  <th className="text-left px-4 py-3">Seats</th>
                  <th className="text-left px-4 py-3">Amount</th>
                  <th className="text-left px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {(bookings || []).slice(0, 10).map((b) => (
                  <tr key={b._id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="px-4 py-3 truncate max-w-[150px]">{b.show?.movie?.title}</td>
                    <td className="px-4 py-3 text-gray-300">{b.user?.name}</td>
                    <td className="px-4 py-3 text-gray-300">{b.seats?.join(", ")}</td>
                    <td className="px-4 py-3">₹{b.totalAmount}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs
                        ${b.bookingStatus === "CONFIRMED" ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}`}>
                        {b.bookingStatus}
                      </span>
                    </td>
                  </tr>
                ))}
                {(!bookings || bookings.length === 0) && (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">No bookings yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
