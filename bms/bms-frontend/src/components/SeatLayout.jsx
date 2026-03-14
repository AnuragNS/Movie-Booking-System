// 120-seat cinema layout with screen visual
const TYPE_STYLE = {
  PREMIUM: {
    avail: "bg-purple-800 hover:bg-purple-600 border-purple-600 text-purple-100",
    sel:   "bg-yellow-400 border-yellow-300 text-black shadow-yellow-400/50 shadow-md scale-110",
    book:  "bg-gray-800 border-gray-700 text-gray-600 cursor-not-allowed opacity-40",
    color: "text-purple-400",
  },
  EXECUTIVE: {
    avail: "bg-blue-800 hover:bg-blue-600 border-blue-600 text-blue-100",
    sel:   "bg-yellow-400 border-yellow-300 text-black shadow-yellow-400/50 shadow-md scale-110",
    book:  "bg-gray-800 border-gray-700 text-gray-600 cursor-not-allowed opacity-40",
    color: "text-blue-400",
  },
  NORMAL: {
    avail: "bg-emerald-800 hover:bg-emerald-600 border-emerald-600 text-emerald-100",
    sel:   "bg-yellow-400 border-yellow-300 text-black shadow-yellow-400/50 shadow-md scale-110",
    book:  "bg-gray-800 border-gray-700 text-gray-600 cursor-not-allowed opacity-40",
    color: "text-emerald-400",
  },
};

export default function SeatLayout({ seatLayout, selectedSeats, onSeatToggle }) {
  if (!seatLayout?.length)
    return <p className="text-gray-400 text-center py-10">No seat data available</p>;

  const totalSeats = seatLayout.reduce((a, r) => a + r.seats.length, 0);
  const availableSeats = seatLayout.reduce((a, r) => a + r.seats.filter(s => s.status === "AVAILABLE").length, 0);

  return (
    <div className="select-none min-w-[520px]">

      {/* ── SCREEN ── */}
      <div className="flex flex-col items-center mb-10 px-4">
        <div className="relative w-full max-w-[480px]">
          <div className="w-full h-3 rounded-b-[60%] bg-gradient-to-r from-cyan-400/20 via-white/70 to-cyan-400/20"
            style={{ boxShadow: "0 6px 40px 4px rgba(200,230,255,0.35)" }} />
        </div>
        <p className="text-gray-500 text-[11px] mt-2 tracking-[0.2em] uppercase">
          ✦ Screen ✦
        </p>
        <p className="text-gray-600 text-[10px] mt-0.5">{availableSeats} of {totalSeats} seats available</p>
      </div>

      {/* ── ROWS ── */}
      <div className="space-y-1.5">
        {seatLayout.map((row, idx) => {
          const cfg = TYPE_STYLE[row.type] || TYPE_STYLE.NORMAL;
          const prevType = idx > 0 ? seatLayout[idx - 1].type : null;
          const newSection = prevType !== row.type;
          const half = Math.ceil(row.seats.length / 2);

          return (
            <div key={row.row}>
              {newSection && (
                <div className="flex items-center gap-3 my-4">
                  <div className="flex-1 h-px bg-white/10" />
                  <span className={`text-[11px] font-semibold tracking-widest uppercase ${cfg.color}`}>
                    {row.type} &nbsp;·&nbsp; ₹{row.price}
                  </span>
                  <div className="flex-1 h-px bg-white/10" />
                </div>
              )}

              <div className="flex items-center gap-1.5">
                {/* Left row label */}
                <span className="text-gray-600 text-[10px] w-5 text-right shrink-0 font-mono">{row.row}</span>

                {/* Left half seats */}
                <div className="flex gap-1 justify-end flex-1">
                  {row.seats.slice(0, half).map((seat) => {
                    const id = `${row.row}${seat.number}`;
                    const booked = seat.status !== "AVAILABLE";
                    const selected = selectedSeats.includes(id);
                    return (
                      <button
                        key={id}
                        disabled={booked}
                        onClick={() => !booked && onSeatToggle(id)}
                        title={booked ? `${id} — Booked` : `${id} — ₹${row.price}`}
                        className={`w-6 h-5 text-[9px] font-bold rounded-t border transition-all duration-100
                          ${booked ? cfg.book : selected ? cfg.sel : cfg.avail}`}
                      >
                        {seat.number}
                      </button>
                    );
                  })}
                </div>

                {/* Aisle */}
                <div className="w-6 shrink-0 flex items-center justify-center">
                  <div className="w-px h-4 bg-white/10" />
                </div>

                {/* Right half seats */}
                <div className="flex gap-1 flex-1">
                  {row.seats.slice(half).map((seat) => {
                    const id = `${row.row}${seat.number}`;
                    const booked = seat.status !== "AVAILABLE";
                    const selected = selectedSeats.includes(id);
                    return (
                      <button
                        key={id}
                        disabled={booked}
                        onClick={() => !booked && onSeatToggle(id)}
                        title={booked ? `${id} — Booked` : `${id} — ₹${row.price}`}
                        className={`w-6 h-5 text-[9px] font-bold rounded-t border transition-all duration-100
                          ${booked ? cfg.book : selected ? cfg.sel : cfg.avail}`}
                      >
                        {seat.number}
                      </button>
                    );
                  })}
                </div>

                {/* Right row label */}
                <span className="text-gray-600 text-[10px] w-5 shrink-0 font-mono">{row.row}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── LEGEND ── */}
      <div className="flex flex-wrap justify-center gap-5 mt-8 text-[11px] text-gray-400">
        {[
          { cls: "bg-emerald-800 border-emerald-600", label: "Available" },
          { cls: "bg-yellow-400 border-yellow-300", label: "Selected" },
          { cls: "bg-gray-800 border-gray-700 opacity-40", label: "Booked" },
          { cls: "bg-purple-800 border-purple-600", label: "Premium" },
          { cls: "bg-blue-800 border-blue-600", label: "Executive" },
        ].map(({ cls, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className={`w-5 h-4 rounded-t border ${cls}`} />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
