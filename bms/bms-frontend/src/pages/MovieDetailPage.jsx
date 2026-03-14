import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchMovieById, fetchShows } from "../apis/index.js";
import { formatedTodayDate, formatReleaseDate } from "../utils/index.js";
import { FaStar } from "react-icons/fa";
import { MdLocationOn } from "react-icons/md";
import { theatres as staticTheatres } from "../utils/constants.js";

export default function MovieDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(formatedTodayDate());

  const { data: movieData, isLoading: movieLoading } = useQuery({
    queryKey: ["movie", id],
    queryFn: () => fetchMovieById(id).then((r) => r.data.movie),
    enabled: !!id && id.length === 24,
  });

  const { data: showsData, isLoading: showsLoading } = useQuery({
    queryKey: ["shows", id, selectedDate],
    queryFn: () => fetchShows({ movieId: id, date: selectedDate }).then((r) => r.data.shows),
    enabled: !!id && id.length === 24,
  });

  // Generate next 7 days
  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    return {
      label: i === 0 ? "Today" : d.toLocaleDateString("en-IN", { weekday: "short" }),
      date: `${dd}-${mm}-${yyyy}`,
      day: d.getDate(),
      month: d.toLocaleDateString("en-IN", { month: "short" }),
    };
  });

  // Use static theatres as fallback if no API shows
  const shows = showsData || [];
  const useStatic = shows.length === 0 && !showsLoading;

  if (movieLoading) return (
    <div className="bg-[#0f0f1a] min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  // Fallback to static data if no DB movie
  const movie = movieData;
  if (!movie) return <div className="bg-[#0f0f1a] min-h-screen text-white flex items-center justify-center"><p>Movie not found</p></div>;

  const genre = Array.isArray(movie.genre) ? movie.genre.join(" / ") : movie.genre;

  return (
    <div className="bg-[#0f0f1a] min-h-screen text-white">
      {/* Hero */}
      <div className="relative">
        <div
          className="absolute inset-0 bg-cover bg-center blur-sm opacity-20"
          style={{ backgroundImage: `url(${movie.posterUrl})` }}
        />
        <div className="relative max-w-7xl mx-auto px-4 py-10 flex flex-col md:flex-row gap-8">
          <img src={movie.posterUrl} alt={movie.title} className="w-48 h-72 object-cover rounded-2xl shadow-2xl shrink-0 mx-auto md:mx-0" />
          <div className="flex flex-col justify-end">
            <h1 className="text-3xl font-bold">{movie.title}</h1>
            <div className="flex items-center gap-2 mt-2">
              <FaStar className="text-yellow-400" />
              <span className="text-yellow-400 font-semibold">{movie.rating}/10</span>
              <span className="text-gray-400 text-sm">({movie.votes?.toLocaleString()} votes)</span>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {movie.languages?.map((l) => <span key={l} className="bg-white/10 px-3 py-1 rounded-full text-xs">{l}</span>)}
              <span className="bg-pink-600/30 border border-pink-500 px-3 py-1 rounded-full text-xs">{movie.certification}</span>
              <span className="bg-white/10 px-3 py-1 rounded-full text-xs">{movie.duration}</span>
            </div>
            <p className="text-gray-400 text-sm mt-2">{genre}</p>
            <p className="text-gray-300 text-sm mt-3 max-w-xl leading-relaxed">{movie.description}</p>
            <p className="text-gray-400 text-xs mt-2">Release: {formatReleaseDate(movie.releaseDate)}</p>
          </div>
        </div>
      </div>

      {/* Book Tickets */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="text-xl font-bold mb-4">Book Tickets</h2>

        {/* Date Selector */}
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2 mb-6">
          {dates.map((d) => (
            <button
              key={d.date}
              onClick={() => setSelectedDate(d.date)}
              className={`shrink-0 flex flex-col items-center px-4 py-2 rounded-xl border transition min-w-[64px]
                ${selectedDate === d.date ? "bg-pink-600 border-pink-600 text-white" : "border-white/20 text-gray-300 hover:border-pink-500"}`}
            >
              <span className="text-xs">{d.label}</span>
              <span className="text-lg font-bold">{d.day}</span>
              <span className="text-xs">{d.month}</span>
            </button>
          ))}
        </div>

        {/* Shows */}
        {showsLoading ? (
          <div className="space-y-4">
            {Array(3).fill(0).map((_, i) => <div key={i} className="h-24 bg-white/5 rounded-xl animate-pulse" />)}
          </div>
        ) : shows.length > 0 ? (
          <div className="space-y-4">
            {shows.map((group, i) => {
              const theater = group.theater?.theaterDetails;
              return (
                <div key={i} className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <div className="flex items-start gap-3 mb-3">
                    {theater?.logo && <img src={theater.logo} alt={theater.name} className="h-8 w-8 object-contain rounded" />}
                    <div>
                      <p className="font-semibold text-sm">{theater?.name}</p>
                      <p className="text-gray-400 text-xs flex items-center gap-1">
                        <MdLocationOn size={12} />{theater?.location}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {group.theater?.shows?.map((show) => (
                      <button
                        key={show._id}
                        onClick={() => navigate(`/shows/${show._id}`)}
                        className="border border-green-500 text-green-400 hover:bg-green-500 hover:text-white px-4 py-2 rounded-lg text-sm transition"
                      >
                        <span>{show.startTime}</span>
                        <span className="ml-2 text-xs opacity-70">{show.format}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Static fallback theatres */
          <div className="space-y-4">
            <p className="text-yellow-400 text-sm mb-2">Showing sample theatres (connect backend for live data)</p>
            {staticTheatres.map((t, i) => (
              <div key={i} className="bg-white/5 rounded-xl p-4 border border-white/10">
                <div className="flex items-start gap-3 mb-3">
                  <img src={t.img} alt={t.name} className="h-8 w-8 object-contain rounded" />
                  <div>
                    <p className="font-semibold text-sm">{t.name}</p>
                    <p className="text-gray-400 text-xs">{t.distance} · {t.cancellation}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {t.timings.map((slot, j) => (
                    <button
                      key={j}
                      className={`border px-4 py-2 rounded-lg text-sm transition
                        ${slot.highlight ? "border-orange-400 text-orange-400" : "border-green-500 text-green-400 hover:bg-green-500 hover:text-white"}`}
                    >
                      {slot.time}
                      <span className="ml-2 text-xs opacity-70">{slot.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
