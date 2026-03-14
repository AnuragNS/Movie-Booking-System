import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchMovies } from "../apis/index.js";
import MovieCard from "../components/MovieCard.jsx";
import { filters } from "../utils/constants.js";
import { FiSearch } from "react-icons/fi";

export default function MoviesPage() {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["movies"],
    queryFn: () => fetchMovies().then((r) => r.data.movies),
  });

  const movies = (data || []).filter((m) => {
    const matchSearch = m.title.toLowerCase().includes(search.toLowerCase());
    const matchFilter = activeFilter
      ? m.format?.includes(activeFilter) || m.genre?.includes(activeFilter)
      : true;
    return matchSearch && matchFilter;
  });

  return (
    <div className="bg-[#0f0f1a] min-h-screen text-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Movies</h1>

        {/* Search */}
        <div className="flex items-center bg-white/10 rounded-full px-4 py-2.5 gap-2 mb-6 max-w-md">
          <FiSearch className="text-gray-400" />
          <input
            type="text"
            placeholder="Search movies..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent outline-none text-sm text-white placeholder-gray-400 w-full"
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2 mb-6">
          <button
            onClick={() => setActiveFilter("")}
            className={`shrink-0 px-4 py-1.5 rounded-full text-sm border transition ${!activeFilter ? "bg-pink-600 border-pink-600 text-white" : "border-white/20 text-gray-300 hover:border-pink-500"}`}
          >
            All
          </button>
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f === activeFilter ? "" : f)}
              className={`shrink-0 px-4 py-1.5 rounded-full text-sm border transition ${activeFilter === f ? "bg-pink-600 border-pink-600 text-white" : "border-white/20 text-gray-300 hover:border-pink-500"}`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array(10).fill(0).map((_, i) => (
              <div key={i} className="h-64 bg-white/5 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : movies.length === 0 ? (
          <p className="text-gray-400 text-center py-20">No movies found</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {movies.map((m) => <MovieCard key={m._id || m.id} movie={m} />)}
          </div>
        )}
      </div>
    </div>
  );
}
