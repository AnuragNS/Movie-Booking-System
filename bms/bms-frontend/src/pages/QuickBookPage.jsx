import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchMovieById, fetchShows, lockSeats, createOrder, verifyPayment } from "../apis/index.js";
import { useAuth } from "../context/AuthContext.jsx";
import SeatLayout from "../components/SeatLayout.jsx";
import { calculateTotalPrice, groupSeatsByType, formatedTodayDate } from "../utils/index.js";
import toast from "react-hot-toast";
import { FaStar } from "react-icons/fa";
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

// ── Mock Payment Modal ────────────────────────────────────────────────────────
function MockPaymentModal({ total, movie, onSuccess, onCancel }) {
  const [step, setStep] = useState("select");
  const [method, setMethod] = useState("upi");

  const methods = [
    { id: "upi",    label: "UPI",               icon: "📱", hint: "Pay via any UPI app" },
    { id: "card",   label: "Credit / Debit Card", icon: "💳", hint: "Visa, Mastercard, RuPay" },
    { id: "nb",     label: "Net Banking",        icon: "🏦", hint: "All major banks" },
    { id: "wallet", label: "Wallets",            icon: "👛", hint: "Paytm, PhonePe, etc." },
  ];

  const pay = () => {
    setStep("processing");
    setTimeout(() => setStep("done"), 2000);
    setTimeout(() => onSuccess(), 3200);
  };

  return (
    <div className="fixed inset-0 bg-black/90 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
        <div className="bg-[#2d6be4] px-5 py-4 flex items-center justify-between">
          <div>
            <p className="text-white font-bold text-sm">BookMyScreen</p>
            <p className="text-blue-200 text-xs truncate max-w-[160px]">{movie?.title}</p>
          </div>
          <div className="text-right">
            <p className="text-white font-bold text-lg">₹{total}</p>
            <p className="text-blue-200 text-[10px]">Test Mode</p>
          </div>
        </div>

        {step === "select" && (
          <div className="p-5">
            <p className="text-gray-500 text-xs mb-3 font-semibold uppercase tracking-wide">Select Payment Method</p>
            <div className="space-y-2 mb-5">
              {methods.map(m => (
                <button key={m.id} onClick={() => setMethod(m.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition text-left
                    ${method === m.id ? "border-[#2d6be4] bg-blue-50" : "border-gray-200 hover:border-gray-300"}`}>
                  <span className="text-xl">{m.icon}</span>
                  <div className="flex-1">
                    <p className="text-gray-800 text-sm font-semibold">{m.label}</p>
                    <p className="text-gray-400 text-xs">{m.hint}</p>
                  </div>
                  {method === m.id && (
                    <div className="w-4 h-4 rounded-full bg-[#2d6be4] flex items-center justify-center shrink-0">
                      <div className="w-2 h-2 rounded-full bg-white" />
                    </div>
                  )}
                </button>
              ))}
            </div>
            <button onClick={pay}
              className="w-full bg-[#2d6be4] hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition text-sm">
              Pay ₹{total}
            </button>
            <button onClick={onCancel} className="w-full text-gray-400 text-xs mt-3 hover:text-gray-600 transition py-1">
              Cancel
            </button>
          </div>
        )}

        {step === "processing" && (
          <div className="p-12 flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-[#2d6be4] border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-700 font-semibold">Processing Payment...</p>
            <p className="text-gray-400 text-xs">Please wait, do not close this window</p>
          </div>
        )}

        {step === "done" && (
          <div className="p-12 flex flex-col items-center gap-3">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <span className="text-4xl">✅</span>
            </div>
            <p className="text-gray-800 font-bold text-lg">Payment Successful!</p>
            <p className="text-gray-500 text-sm">₹{total} paid</p>
          </div>
        )}

        <div className="px-5 pb-4 flex items-center justify-center gap-1 text-[10px] text-gray-400">
          <span>🔒 Secured by</span>
          <span className="font-bold text-[#2d6be4]">Razorpay</span>
          <span>· Test Mode</span>
        </div>
      </div>
    </div>
  );
}

// ── Passenger Details Modal ───────────────────────────────────────────────────
function PassengerModal({ movie, show, selectedSeats, grouped, tax, total, user, onClose, onPay }) {
  const [form, setForm] = useState({ name: user?.name || "", email: user?.email || "", phone: "" });
  const [loading, setLoading] = useState(false);
  const mounted = useRef(true);
  useEffect(() => () => { mounted.current = false; }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.phone) { toast.error("Enter your phone number"); return; }
    setLoading(true);
    try {
      await onPay(form);
    } finally {
      if (mounted.current) setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-[#12122a] border border-white/10 rounded-2xl w-full max-w-md shadow-2xl overflow-y-auto max-h-[95vh]">
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <h2 className="text-white font-bold text-lg">Passenger Details</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white"><MdClose size={22} /></button>
        </div>

        <div className="p-5 space-y-4">
          <div className="bg-white/5 rounded-xl p-3 flex gap-3 items-center">
            <img src={movie?.posterUrl} alt="" className="w-12 h-16 object-cover rounded-lg shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-white font-semibold text-sm truncate">{movie?.title}</p>
              {show && <p className="text-gray-400 text-xs">{show.theater?.name}</p>}
              {show && <p className="text-gray-400 text-xs">{show.date} · {show.startTime} · {show.format}</p>}
              <div className="flex flex-wrap gap-1 mt-1">
                {selectedSeats.map(s => (
                  <span key={s} className="bg-yellow-400/20 text-yellow-300 text-[10px] px-1.5 py-0.5 rounded">{s}</span>
                ))}
              </div>
            </div>
          </div>

          <form onSubmit={submit} className="space-y-3">
            {[
              { key: "name",  label: "Full Name", type: "text",  icon: FiUser,  placeholder: "John Doe" },
              { key: "email", label: "Email",     type: "email", icon: FiMail,  placeholder: "you@example.com" },
              { key: "phone", label: "Phone",     type: "tel",   icon: FiPhone, placeholder: "+91 9876543210" },
            ].map(({ key, label, type, icon: Icon, placeholder }) => (
              <div key={key}>
                <label className="text-gray-400 text-xs block mb-1">{label}</label>
                <div className="relative">
                  <Icon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={14} />
                  <input required type={type} value={form[key]}
                    onChange={e => setForm({ ...form, [key]: e.target.value })}
                    placeholder={placeholder}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-white text-sm outline-none focus:border-pink-500 transition" />
                </div>
              </div>
            ))}

            <div className="bg-white/5 rounded-xl p-4 space-y-1.5 text-sm">
              {grouped.map(({ type, seats }) => {
                const price = type === "PREMIUM" ? 510 : type === "EXECUTIVE" ? 290 : 180;
                return (
                  <div key={type} className="flex justify-between text-gray-300">
                    <span>{type} × {seats.length}</span><span>₹{seats.length * price}</span>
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

            <button type="submit" disabled={loading}
              className="w-full bg-pink-600 hover:bg-pink-700 disabled:opacity-50 text-white font-bold py-3.5 rounded-xl transition flex items-center justify-center gap-2">
              {loading
                ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Processing...</>
                : <><FiShield size={15} />Proceed to Pay ₹{total}</>}
            </button>
            <p className="text-center text-gray-500 text-xs">
              Secured by <span className="text-blue-400">Razorpay</span> · 256-bit SSL
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function QuickBookPage() {
  const { movieId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [selectedSeats, setSelectedSeats] = useState([]);
  const [showPassenger, setShowPassenger] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [pendingBookingId, setPendingBookingId] = useState(null);
  const [activeShow, setActiveShow] = useState(null);
  const [selectedDate, setSelectedDate] = useState(formatedTodayDate());

  useEffect(() => { loadRazorpay(); }, []);

  const { data: movie, isLoading: movieLoading } = useQuery({
    queryKey: ["movie", movieId],
    queryFn: () => fetchMovieById(movieId).then(r => r.data.movie),
  });

  const { data: showsData, isLoading: showsLoading } = useQuery({
    queryKey: ["shows", movieId, selectedDate],
    queryFn: () => fetchShows({ movieId, date: selectedDate }).then(r => r.data.shows),
    enabled: !!movieId,
  });

  const allShows = (showsData || []).flatMap(g =>
    (g.theater?.shows || []).map(s => ({ ...s, theaterDetails: g.theater?.theaterDetails }))
  );

  useEffect(() => {
    if (allShows.length > 0 && !activeShow) setActiveShow(allShows[0]);
  }, [allShows.length]);

  const { data: fullShow, isLoading: seatLoading } = useQuery({
    queryKey: ["fullshow", activeShow?._id],
    queryFn: () => import("../apis/index.js").then(m => m.fetchShowById(activeShow._id)).then(r => r.data.show),
    enabled: !!activeShow?._id,
  });

  const toggleSeat = (id) =>
    setSelectedSeats(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);

  const { base, tax, total } = calculateTotalPrice(selectedSeats);
  const grouped = groupSeatsByType(selectedSeats);

  const handleProceed = () => {
    if (!user) { navigate("/login"); return; }
    if (!selectedSeats.length) { toast.error("Select at least one seat"); return; }
    setShowPassenger(true);
  };

  // Called from PassengerModal — creates order then shows payment UI
  const handlePay = async (passengerDetails) => {
    await lockSeats({ showId: activeShow._id, seats: selectedSeats });
    const orderRes = await createOrder({
      showId: activeShow._id, seats: selectedSeats,
      totalAmount: total, passengerDetails,
    });
    const { orderId, bookingId, mock } = orderRes.data;

    // Close passenger modal first
    setShowPassenger(false);

    if (mock) {
      // No Razorpay keys — show our test payment UI
      setPendingBookingId(bookingId);
      setShowPayment(true);
      return;
    }

    // Real Razorpay
    const loaded = await loadRazorpay();
    if (!loaded) { toast.error("Payment gateway failed to load"); return; }

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: Math.round(total * 100),
      currency: "INR",
      name: "BookMyScreen",
      description: `${movie?.title} — ${selectedSeats.join(", ")}`,
      image: movie?.posterUrl,
      order_id: orderId,
      handler: async (response) => {
        try {
          await verifyPayment({ ...response, bookingId });
          toast.success("Payment successful! Booking confirmed.");
          navigate(`/booking-confirmation/${bookingId}`);
        } catch {
          toast.error("Payment verification failed.");
        }
      },
      prefill: { name: passengerDetails.name, email: passengerDetails.email, contact: passengerDetails.phone },
      theme: { color: "#db2777" },
      modal: { ondismiss: () => toast("Payment cancelled", { icon: "ℹ️" }) },
    };
    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", () => toast.error("Payment failed. Try again."));
    rzp.open();
  };

  const handleMockSuccess = async () => {
    setShowPayment(false);
    try {
      await verifyPayment({ bookingId: pendingBookingId });
      toast.success("Payment successful! Booking confirmed.");
      navigate(`/booking-confirmation/${pendingBookingId}`);
    } catch {
      toast.error("Payment verification failed.");
    }
  };

  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() + i);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    return {
      label: i === 0 ? "Today" : d.toLocaleDateString("en-IN", { weekday: "short" }),
      date: `${dd}-${mm}-${d.getFullYear()}`,
      day: d.getDate(),
      month: d.toLocaleDateString("en-IN", { month: "short" }),
    };
  });

  if (movieLoading) return (
    <div className="bg-[#0f0f1a] min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!movie) return (
    <div className="bg-[#0f0f1a] min-h-screen text-white flex items-center justify-center">
      <p className="text-gray-400">Movie not found</p>
    </div>
  );

  const genre = Array.isArray(movie.genre) ? movie.genre.join(" / ") : movie.genre;
  const langs = Array.isArray(movie.languages) ? movie.languages : (movie.languages || "").split(/[\s,]+/).filter(Boolean);
  const totalSeats = fullShow?.seatLayout?.reduce((a, r) => a + r.seats.length, 0) || 0;
  const bookedCount = fullShow?.seatLayout?.reduce((a, r) => a + r.seats.filter(s => s.status !== "AVAILABLE").length, 0) || 0;

  return (
    <div className="bg-[#0f0f1a] min-h-screen text-white">

      {/* HERO */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center scale-110 blur-md opacity-20"
          style={{ backgroundImage: `url(${movie.posterUrl})` }} />
        <div className="relative max-w-7xl mx-auto px-4 py-8 flex flex-col sm:flex-row gap-6 items-start">
          <img src={movie.posterUrl} alt={movie.title}
            className="w-36 h-52 object-cover rounded-2xl shadow-2xl shrink-0 mx-auto sm:mx-0" />
          <div className="flex flex-col justify-center">
            <h1 className="text-2xl sm:text-3xl font-bold">{movie.title}</h1>
            <div className="flex items-center gap-2 mt-2">
              <FaStar className="text-yellow-400" size={14} />
              <span className="text-yellow-400 font-semibold text-sm">{movie.rating}/10</span>
              <span className="text-gray-400 text-xs">({movie.votes?.toLocaleString()} votes)</span>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {langs.map(l => <span key={l} className="bg-white/10 px-2.5 py-0.5 rounded-full text-xs">{l}</span>)}
              <span className="bg-pink-600/30 border border-pink-500 px-2.5 py-0.5 rounded-full text-xs">{movie.certification}</span>
              <span className="bg-white/10 px-2.5 py-0.5 rounded-full text-xs">{movie.duration}</span>
            </div>
            <p className="text-gray-400 text-xs mt-1">{genre}</p>
            <p className="text-gray-300 text-sm mt-2 max-w-xl leading-relaxed line-clamp-3">{movie.description}</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">

        {/* DATE */}
        <div>
          <h2 className="text-base font-semibold mb-3 text-gray-300">Select Date</h2>
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
            {dates.map(d => (
              <button key={d.date}
                onClick={() => { setSelectedDate(d.date); setActiveShow(null); setSelectedSeats([]); }}
                className={`shrink-0 flex flex-col items-center px-4 py-2 rounded-xl border transition min-w-[60px]
                  ${selectedDate === d.date ? "bg-pink-600 border-pink-600 text-white" : "border-white/20 text-gray-300 hover:border-pink-500"}`}>
                <span className="text-[10px]">{d.label}</span>
                <span className="text-lg font-bold leading-tight">{d.day}</span>
                <span className="text-[10px]">{d.month}</span>
              </button>
            ))}
          </div>
        </div>

        {/* SHOWS */}
        <div>
          <h2 className="text-base font-semibold mb-3 text-gray-300">Select Show</h2>
          {showsLoading ? (
            <div className="flex gap-2">{Array(4).fill(0).map((_, i) => <div key={i} className="w-28 h-14 bg-white/5 rounded-xl animate-pulse" />)}</div>
          ) : allShows.length === 0 ? (
            <div className="bg-white/5 rounded-xl p-6 text-center">
              <p className="text-gray-400 text-sm">No shows available for this date.</p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              {allShows.map(s => (
                <button key={s._id} onClick={() => { setActiveShow(s); setSelectedSeats([]); }}
                  className={`flex flex-col items-start px-4 py-3 rounded-xl border transition
                    ${activeShow?._id === s._id ? "bg-pink-600 border-pink-600 text-white" : "bg-white/5 border-white/10 text-gray-300 hover:border-pink-500"}`}>
                  <span className="font-bold text-sm">{s.startTime}</span>
                  <span className="text-xs opacity-70">{s.format}</span>
                  <span className="text-[10px] opacity-60 truncate max-w-[120px]">{s.theaterDetails?.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* SEATS + SUMMARY */}
        {activeShow && (
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1 bg-[#12122a] border border-white/10 rounded-2xl p-6 overflow-x-auto">
              {seatLoading ? (
                <div className="flex items-center justify-center py-20">
                  <div className="w-8 h-8 border-4 border-pink-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : fullShow ? (
                <>
                  <div className="flex items-center gap-3 mb-4 text-sm text-gray-400">
                    <MdLocationOn className="text-pink-400" /><span>{fullShow.theater?.name}</span>
                    <span>·</span>
                    <MdAccessTime className="text-pink-400" /><span>{fullShow.startTime}</span>
                    <span>·</span>
                    <MdEventSeat className="text-pink-400" /><span>{totalSeats - bookedCount} available</span>
                  </div>
                  <SeatLayout seatLayout={fullShow.seatLayout} selectedSeats={selectedSeats} onSeatToggle={toggleSeat} />
                </>
              ) : null}
            </div>

            <div className="lg:w-72 shrink-0">
              <div className="sticky top-20 bg-[#12122a] border border-white/10 rounded-2xl p-5 space-y-4">
                <h3 className="font-bold text-base border-b border-white/10 pb-3">Booking Summary</h3>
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
                    <div className="flex flex-wrap gap-1">
                      {selectedSeats.map(s => (
                        <button key={s} onClick={() => toggleSeat(s)}
                          className="bg-yellow-400/15 border border-yellow-400/40 text-yellow-300 text-[10px] px-2 py-0.5 rounded-full hover:bg-red-500/20 hover:border-red-400 hover:text-red-300 transition">
                          {s} ✕
                        </button>
                      ))}
                    </div>
                  </>
                )}
                <button onClick={handleProceed} disabled={!selectedSeats.length}
                  className="w-full bg-pink-600 hover:bg-pink-700 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-all text-sm">
                  {selectedSeats.length ? `Continue · ${selectedSeats.length} Seat${selectedSeats.length !== 1 ? "s" : ""}` : "Select Seats"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Passenger modal */}
      {showPassenger && (
        <PassengerModal
          movie={movie} show={fullShow}
          selectedSeats={selectedSeats} grouped={grouped}
          tax={tax} total={total} user={user}
          onClose={() => setShowPassenger(false)}
          onPay={handlePay}
        />
      )}

      {/* Payment modal */}
      {showPayment && (
        <MockPaymentModal
          total={total} movie={movie}
          onSuccess={handleMockSuccess}
          onCancel={() => setShowPayment(false)}
        />
      )}
    </div>
  );
}
