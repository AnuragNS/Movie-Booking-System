import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchShowById, lockSeats, createOrder, verifyPayment } from "../apis/index.js";
import { useAuth } from "../context/AuthContext.jsx";
import SeatLayout from "../components/SeatLayout.jsx";
import { calculateTotalPrice, groupSeatsByType } from "../utils/index.js";
import toast from "react-hot-toast";
import { MdLocationOn, MdAccessTime, MdEventSeat, MdClose } from "react-icons/md";
import { FiUser, FiMail, FiPhone, FiShield } from "react-icons/fi";

const loadRazorpay = () =>
  new Promise((resolve) => {
    if (window.Razorpay) { resolve(true); return; }
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });

// ── Passenger Details Modal ──────────────────────────────────────────────────
function PassengerModal({ show, selectedSeats, grouped, base, tax, total, user, onClose, onPay }) {
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: "",
  });
  const [loading, setLoading] = useState(false);

  const handlePay = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.phone) { toast.error("Fill all fields"); return; }
    setLoading(true);
    await onPay(form);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-[#12122a] border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl animate-fadeIn">

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <h2 className="text-white font-bold text-lg">Passenger Details</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition"><MdClose size={22} /></button>
        </div>

        <div className="p-5 space-y-5">
          {/* Booking summary strip */}
          <div className="bg-white/5 rounded-xl p-4 flex gap-3 items-center">
            <img src={show.movie?.posterUrl} alt="" className="w-12 h-16 object-cover rounded-lg shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-white font-semibold text-sm truncate">{show.movie?.title}</p>
              <p className="text-gray-400 text-xs">{show.theater?.name}</p>
              <p className="text-gray-400 text-xs">{show.date} · {show.startTime} · {show.format}</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {selectedSeats.map(s => (
                  <span key={s} className="bg-yellow-400/20 text-yellow-300 text-[10px] px-1.5 py-0.5 rounded">{s}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handlePay} className="space-y-3">
            <div>
              <label className="text-gray-400 text-xs block mb-1">Full Name</label>
              <div className="relative">
                <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={14} />
                <input
                  required value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-white text-sm outline-none focus:border-pink-500 transition"
                  placeholder="John Doe"
                />
              </div>
            </div>
            <div>
              <label className="text-gray-400 text-xs block mb-1">Email Address</label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={14} />
                <input
                  required type="email" value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-white text-sm outline-none focus:border-pink-500 transition"
                  placeholder="you@example.com"
                />
              </div>
            </div>
            <div>
              <label className="text-gray-400 text-xs block mb-1">Phone Number</label>
              <div className="relative">
                <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={14} />
                <input
                  required type="tel" value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-white text-sm outline-none focus:border-pink-500 transition"
                  placeholder="+91 9876543210"
                />
              </div>
            </div>

            {/* Price breakdown */}
            <div className="bg-white/5 rounded-xl p-4 space-y-1.5 text-sm">
              {grouped.map(({ type, seats }) => {
                const price = type === "PREMIUM" ? 510 : type === "EXECUTIVE" ? 290 : 180;
                return (
                  <div key={type} className="flex justify-between text-gray-300">
                    <span>{type} × {seats.length}</span>
                    <span>₹{seats.length * price}</span>
                  </div>
                );
              })}
              <div className="flex justify-between text-gray-400 border-t border-white/10 pt-1.5">
                <span>Convenience fee (5%)</span><span>₹{tax}</span>
              </div>
              <div className="flex justify-between text-white font-bold text-base border-t border-white/10 pt-1.5">
                <span>Total Payable</span><span>₹{total}</span>
              </div>
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full bg-pink-600 hover:bg-pink-700 disabled:opacity-50 text-white font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2"
            >
              {loading
                ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Processing...</>
                : <><FiShield size={16} />Proceed to Pay ₹{total}</>
              }
            </button>
            <p className="text-center text-gray-500 text-xs flex items-center justify-center gap-1">
              <FiShield size={11} /> Secured by <span className="text-blue-400 font-medium">Razorpay</span> · 256-bit SSL
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function SeatSelectionPage() {
  const { showId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => { loadRazorpay(); }, []);

  const { data: show, isLoading } = useQuery({
    queryKey: ["show", showId],
    queryFn: () => fetchShowById(showId).then(r => r.data.show),
  });

  const toggleSeat = (id) =>
    setSelectedSeats(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);

  const { base, tax, total } = calculateTotalPrice(selectedSeats);
  const grouped = groupSeatsByType(selectedSeats);

  const handleProceed = () => {
    if (!user) { navigate("/login"); return; }
    if (!selectedSeats.length) { toast.error("Select at least one seat"); return; }
    setShowModal(true);
  };

  const handlePay = async (passengerDetails) => {
    try {
      await lockSeats({ showId, seats: selectedSeats });
      const orderRes = await createOrder({ showId, seats: selectedSeats, totalAmount: total, passengerDetails });
      const { orderId, bookingId, mock } = orderRes.data;

      if (mock) {
        await verifyPayment({ bookingId });
        toast.success("Booking confirmed!");
        navigate(`/booking-confirmation/${bookingId}`);
        return;
      }

      const loaded = await loadRazorpay();
      if (!loaded) { toast.error("Payment gateway failed to load"); return; }

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: Math.round(total * 100),
        currency: "INR",
        name: "BookMyScreen",
        description: `${show?.movie?.title} — ${selectedSeats.join(", ")}`,
        image: show?.movie?.posterUrl,
        order_id: orderId,
        handler: async (response) => {
          try {
            await verifyPayment({ ...response, bookingId });
            toast.success("Payment successful! Booking confirmed.");
            navigate(`/booking-confirmation/${bookingId}`);
          } catch {
            toast.error("Payment verification failed. Contact support.");
          }
        },
        prefill: {
          name: passengerDetails.name,
          email: passengerDetails.email,
          contact: passengerDetails.phone,
        },
        notes: { movie: show?.movie?.title, theater: show?.theater?.name, seats: selectedSeats.join(", ") },
        theme: { color: "#db2777" },
        modal: { ondismiss: () => toast("Payment cancelled", { icon: "ℹ️" }) },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", () => toast.error("Payment failed. Please try again."));
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || "Booking failed. Please try again.");
    }
  };

  if (isLoading) return (
    <div className="bg-[#0f0f1a] min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!show) return (
    <div className="bg-[#0f0f1a] min-h-screen text-white flex items-center justify-center">
      <p className="text-gray-400">Show not found</p>
    </div>
  );

  const totalSeats = show.seatLayout?.reduce((a, r) => a + r.seats.length, 0) || 0;
  const bookedCount = show.seatLayout?.reduce((a, r) => a + r.seats.filter(s => s.status !== "AVAILABLE").length, 0) || 0;

  return (
    <div className="bg-[#0f0f1a] min-h-screen text-white">
      <div className="max-w-6xl mx-auto px-4 py-6">

        {/* Show info header */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-6 flex flex-wrap gap-4 items-center">
          <img src={show.movie?.posterUrl} alt={show.movie?.title} className="w-14 h-20 object-cover rounded-xl shadow-lg shrink-0" />
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold truncate">{show.movie?.title}</h1>
            <div className="flex flex-wrap gap-3 mt-1 text-sm text-gray-400">
              <span className="flex items-center gap-1"><MdLocationOn className="text-pink-400" />{show.theater?.name}</span>
              <span className="flex items-center gap-1"><MdAccessTime className="text-pink-400" />{show.date} · {show.startTime}</span>
              <span className="flex items-center gap-1"><MdEventSeat className="text-pink-400" />{totalSeats - bookedCount} seats left</span>
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <span className="bg-pink-600/20 border border-pink-500/50 text-pink-300 text-xs px-3 py-1 rounded-full">{show.format}</span>
            <span className="bg-white/10 text-gray-300 text-xs px-3 py-1 rounded-full">{show.audioType}</span>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">

          {/* Seat map */}
          <div className="flex-1 bg-[#12122a] border border-white/10 rounded-2xl p-6 overflow-x-auto">
            <SeatLayout seatLayout={show.seatLayout} selectedSeats={selectedSeats} onSeatToggle={toggleSeat} />
          </div>

          {/* Sticky summary */}
          <div className="lg:w-72 shrink-0">
            <div className="sticky top-20 bg-[#12122a] border border-white/10 rounded-2xl p-5 space-y-4">
              <h2 className="font-bold text-base border-b border-white/10 pb-3">Your Selection</h2>

              {selectedSeats.length === 0 ? (
                <div className="text-center py-8">
                  <MdEventSeat className="text-gray-700 mx-auto mb-2" size={36} />
                  <p className="text-gray-500 text-sm">Click seats to select</p>
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    {grouped.map(({ type, seats }) => {
                      const price = type === "PREMIUM" ? 510 : type === "EXECUTIVE" ? 290 : 180;
                      const color = type === "PREMIUM" ? "text-purple-400" : type === "EXECUTIVE" ? "text-blue-400" : "text-emerald-400";
                      return (
                        <div key={type} className="text-sm">
                          <div className="flex justify-between">
                            <span className={`font-medium ${color}`}>{type} × {seats.length}</span>
                            <span className="text-white">₹{seats.length * price}</span>
                          </div>
                          <p className="text-gray-500 text-xs mt-0.5">{seats.join(", ")}</p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="border-t border-white/10 pt-3 space-y-1 text-sm">
                    <div className="flex justify-between text-gray-400"><span>Subtotal</span><span>₹{base}</span></div>
                    <div className="flex justify-between text-gray-400"><span>Fee (5%)</span><span>₹{tax}</span></div>
                    <div className="flex justify-between font-bold text-white text-base pt-1 border-t border-white/10">
                      <span>Total</span><span>₹{total}</span>
                    </div>
                  </div>

                  {/* Seat chips */}
                  <div className="flex flex-wrap gap-1">
                    {selectedSeats.map(s => (
                      <button key={s} onClick={() => toggleSeat(s)}
                        className="bg-yellow-400/15 border border-yellow-400/40 text-yellow-300 text-[10px] px-2 py-0.5 rounded-full hover:bg-red-500/20 hover:border-red-400 hover:text-red-300 transition"
                        title="Click to remove">
                        {s} ✕
                      </button>
                    ))}
                  </div>
                </>
              )}

              <button
                onClick={handleProceed}
                disabled={!selectedSeats.length}
                className="w-full bg-pink-600 hover:bg-pink-700 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-all text-sm"
              >
                {selectedSeats.length
                  ? `Continue · ${selectedSeats.length} Seat${selectedSeats.length !== 1 ? "s" : ""}`
                  : "Select Seats"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Passenger details modal */}
      {showModal && (
        <PassengerModal
          show={show}
          selectedSeats={selectedSeats}
          grouped={grouped}
          base={base} tax={tax} total={total}
          user={user}
          onClose={() => setShowModal(false)}
          onPay={handlePay}
        />
      )}
    </div>
  );
}
