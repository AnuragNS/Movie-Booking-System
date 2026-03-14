import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchBookingById } from "../apis/index.js";
import { FaCheckCircle } from "react-icons/fa";
import { MdMovie, MdLocationOn, MdAccessTime } from "react-icons/md";

export default function BookingConfirmationPage() {
  const { bookingId } = useParams();

  const { data: booking, isLoading } = useQuery({
    queryKey: ["booking", bookingId],
    queryFn: () => fetchBookingById(bookingId).then((r) => r.data.booking),
  });

  if (isLoading) return (
    <div className="bg-[#0f0f1a] min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!booking) return <div className="bg-[#0f0f1a] min-h-screen text-white flex items-center justify-center"><p>Booking not found</p></div>;

  const show = booking.show;
  const movie = show?.movie;
  const theater = show?.theater;

  return (
    <div className="bg-[#0f0f1a] min-h-screen text-white flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full">
        {/* Success Icon */}
        <div className="flex flex-col items-center mb-8">
          <FaCheckCircle className="text-green-400 text-6xl mb-3" />
          <h1 className="text-2xl font-bold">Booking Confirmed!</h1>
          <p className="text-gray-400 text-sm mt-1">Your tickets are ready</p>
        </div>

        {/* Ticket Card */}
        <div className="bg-[#1a1a2e] rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
          {/* Movie Header */}
          <div className="flex gap-4 p-5 border-b border-white/10">
            <img src={movie?.posterUrl} alt={movie?.title} className="w-16 h-24 object-cover rounded-lg" />
            <div>
              <h2 className="font-bold text-lg">{movie?.title}</h2>
              <p className="text-gray-400 text-sm">{show?.format} · {show?.audioType}</p>
              <span className={`inline-block mt-2 px-3 py-0.5 rounded-full text-xs font-semibold
                ${booking.bookingStatus === "CONFIRMED" ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}`}>
                {booking.bookingStatus}
              </span>
            </div>
          </div>

          {/* Details */}
          <div className="p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <MdLocationOn className="text-pink-400" />
              <span>{theater?.name}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <MdAccessTime className="text-pink-400" />
              <span>{show?.date} · {show?.startTime}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <MdMovie className="text-pink-400" />
              <span>Seats: {booking.seats?.join(", ")}</span>
            </div>
          </div>

          {/* Dashed Divider */}
          <div className="border-t border-dashed border-white/20 mx-5" />

          {/* Price */}
          <div className="p-5 flex justify-between items-center">
            <div>
              <p className="text-gray-400 text-xs">Booking ID</p>
              <p className="text-white font-mono text-sm">{booking._id?.slice(-8).toUpperCase()}</p>
            </div>
            <div className="text-right">
              <p className="text-gray-400 text-xs">Total Paid</p>
              <p className="text-white font-bold text-lg">₹{booking.totalAmount}</p>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <Link to="/my-bookings" className="flex-1 text-center bg-white/10 hover:bg-white/20 py-3 rounded-xl text-sm transition">
            My Bookings
          </Link>
          <Link to="/" className="flex-1 text-center bg-pink-600 hover:bg-pink-700 py-3 rounded-xl text-sm transition">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
