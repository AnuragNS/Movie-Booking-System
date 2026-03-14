import { useState, useEffect } from "react";
import { fetchCities } from "../apis/index.js";
import { FiX, FiSearch } from "react-icons/fi";
import { MdLocationOn } from "react-icons/md";

const popularCities = ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Kolkata", "Chennai", "Pune", "Ahmedabad"];

export default function CityModal({ onSelect, onClose }) {
  const [cities, setCities] = useState(popularCities);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchCities()
      .then((res) => setCities(res.data.cities || popularCities))
      .catch(() => setCities(popularCities));
  }, []);

  const filtered = cities.filter((c) => c.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-[#1a1a2e] rounded-2xl w-full max-w-md p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white text-lg font-semibold">Select Your City</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white"><FiX size={20} /></button>
        </div>

        <div className="flex items-center bg-white/10 rounded-full px-4 py-2 gap-2 mb-4">
          <FiSearch className="text-gray-400" />
          <input
            type="text"
            placeholder="Search city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent outline-none text-sm text-white placeholder-gray-400 w-full"
            autoFocus
          />
        </div>

        <div className="grid grid-cols-3 gap-2 max-h-64 overflow-y-auto scrollbar-hide">
          {filtered.map((city) => (
            <button
              key={city}
              onClick={() => { onSelect(city); onClose(); }}
              className="flex items-center gap-1 bg-white/5 hover:bg-pink-600/30 border border-white/10 hover:border-pink-500 rounded-lg px-3 py-2 text-sm text-gray-300 hover:text-white transition"
            >
              <MdLocationOn className="text-pink-400 shrink-0" size={14} />
              <span className="truncate">{city}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
