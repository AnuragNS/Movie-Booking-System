import { useQuery } from "@tanstack/react-query";
import { fetchMyBookings } from "../apis/index.js";
import { Link } from "react-router-dom";
import { FaStar, FaTicketAlt } from "react-icons/fa";
import { MdLocationOn, MdAccessTime, MdEventSeat, MdCalendarToday, MdMovie } from "react-icons/md";
import { FiCheckCircle, FiClock, FiXCircle } from "react-icons/fi";

const statusConfig = {
  CONFIRMED: { icon: FiCheckCircle, color: "text-green-400", bg: "bg-green-500/15 border-green-500/30", label: "Confirmed" },
  PENDING:   { icon: FiClock,       color: "text-yellow-400", bg: "bg-yellow-500/15 border-yellow-500/30", label: "Pending" },
  CANCELLED: { icon: FiXCircle,     color: "text-red-400",    bg: "bg-red-500/15 border-red-500/30",    label: "Cancelled" },
};

function BookingCard({ booking }) {
  const show    = booking.show;
  const movie   = show?.movie;
  const theater = show?.theater;
  const cfg     = statusConfig[booking.bookingStatus] || statusConfig.PENDING;
  const StatusIcon = cfg.icon;

  const seatTypes = (booking.seats || []).reduce((acc, s) => {
    const row = s.charAt(0);
    const type = ["F","E"].includes(row) ? "Premium" : ["D","C"].includes(row) ? "Executive" : "Normal";
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});

  return (
    <Link to={`/booking-confirmation/${booking._id}`}
      className="block bg-[#12122a] border border-white/10 rounded-2xl overflow-hidden hover:border-pink-500/40 hover:shadow-lg hover:shadow-pink-900/10 transition-all duration-200 group">

      {/* Top strip */}
      <div className="flex items-center justify-between px-4 py-2 bg-white/5 border-b border-white/10">
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <FaTicketAlt size={11} className="text-pink-400" />
          <span className="font-mono text-[11px]">#{booking._id?.slice(-8).toUpperCase()}</span>
        </div>
        <div className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${cfg.bg} ${cfg.color}`}>
          <StatusIcon size={11} />
          {cfg.label}
        </div>
      </div>

      {/* Main content */}
      <div className="flex gap-4 p-4">
        {/* Poster */}
        <div className="shrink-0">
          <img src={movie?.posterUrl} alt={movie?.title}
            className="w-16 h-24 object-cover rounded-xl shadow-lg group-hover:scale-105 transition-transform duration-300" />
        </div>

        {/* Details */}
        <div className="flex-1 min-w-0 space-y-1.5">
          <h3 className="text-white font-bold text-base truncate">{movie?.title}</h3>

          <div className="flex items-center gap-1.5 text-gray-400 text-xs">
            <MdLocationOn size={13} className="text-pink-400 shrink-0" />
            <span className="truncate">{theater?.name}</span>
          </div>

          <div className="flex items-center gap-3 text-gray-400 text-xs flex-wrap">
            <span className="flex items-center gap-1">
              <MdCalendarToday size={12} className="text-pink-400" />
              {show?.date}
            </span>
            <span className="flex items-center gap-1">
              <MdAccessTime size={12} className="text-pink-400" />
              {show?.startTime}
            </span>
            {show?.format && (
              <span className="bg-white/10 px-2 py-0.5 rounded-full text-[10px]">{show.format}</span>
            )}
          </div>

          {/* Seat chips */}
          <div className="flex flex-wrap gap-1 pt-0.5">
            {(booking.seats || []).map(s => {
              const row = s.charAt(0);
              const color = ["F","E"].includes(row) ? "bg-purple-500/20 text-purple-300 border-purple-500/30"
                          : ["D","C"].includes(row) ? "bg-blue-500/20 text-blue-300 border-blue-500/30"
                          : "bg-emerald-500/20 text-emerald-300 border-emerald-500/30";
              return (
                <span key={s} className={`text-[10px] px-1.5 py-0.5 rounded border font-mono ${color}`}>{s}</span>
              );
            })}
          </div>

          {/* Seat type summary */}
          <div className="flex gap-2 flex-wrap text-[10px] text-gray-500">
            {Object.entries(seatTypes).map(([type, count]) => (
              <span key={type}>{count} {type}</span>
            ))}
          </div>
        </div>

        {/* Price */}
        <div className="shrink-0 text-right flex flex-col justify-between">
          <div>
            <p className="text-white font-bold text-lg">₹{booking.totalAmount}</p>
            <p className="text-gray-500 text-xs">{booking.seats?.length} ticket{booking.seats?.length !== 1 ? "s" : ""}</p>
          </div>
          <span className="text-pink-400 text-xs group-hover:underline">View →</span>
        </div>
      </div>

      {/* Bottom dashed divider + barcode-style strip */}
      <div className="mx-4 border-t border-dashed border-white/10" />
      <div className="px-4 py-2 flex items-center justify-between text-[10px] text-gray-600">
        <span>Booked on {new Date(booking.createdAt).toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" })}</span>
        <span className="font-mono tracking-widest">▌▌▌▌▌▌▌▌▌▌▌▌</span>
      </div>
    </Link>
  );
}

export default function MyBookingsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["my-bookings"],
    queryFn: () => fetchMyBookings().then((r) => r.data.bookings),
  });

  const bookings = data || [];
  const confirmed = bookings.filter(b => b.bookingStatus === "CONFIRMED");
  const others    = bookings.filter(b => b.bookingStatus !== "CONFIRMED");

  return (
    <div className="bg-[#0f0f1a] min-h-screen text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-pink-600 rounded-xl flex items-center justify-center">
            <FaTicketAlt size={18} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">My Bookings</h1>
            <p className="text-gray-400 text-xs">{bookings.length} booking{bookings.length !== 1 ? "s" : ""} total</p>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className="h-36 bg-white/5 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-24">
            <FaTicketAlt className="text-gray-700 mx-auto mb-4" size={48} />
            <p className="text-gray-400 text-lg font-semibold mb-1">No bookings yet</p>
            <p className="text-gray-600 text-sm mb-6">Book your first movie ticket to see it here</p>
            <Link to="/" className="bg-pink-600 hover:bg-pink-700 px-6 py-2.5 rounded-full text-sm font-semibold transition">
              Browse Movies
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {confirmed.length > 0 && (
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <FiCheckCircle className="text-green-400" /> Confirmed ({confirmed.length})
                </p>
                <div className="space-y-3">
                  {confirmed.map(b => <BookingCard key={b._id} booking={b} />)}
                </div>
              </div>
            )}
            {others.length > 0 && (
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <FiClock className="text-yellow-400" /> Other ({others.length})
                </p>
                <div className="space-y-3">
                  {others.map(b => <BookingCard key={b._id} booking={b} />)}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
