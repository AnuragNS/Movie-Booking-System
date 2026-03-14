import { useQuery } from "@tanstack/react-query";
import { fetchMovies } from "../apis/index.js";
import Banner from "../components/Banner.jsx";
import { events } from "../utils/constants.js";
import { Link, useNavigate } from "react-router-dom";
import { FaStar } from "react-icons/fa";
import { MdLocalMovies } from "react-icons/md";

// Inline movie card for the Movies section — clicking goes to QuickBook
function QuickMovieCard({ movie }) {
  const navigate = useNavigate();
  // genre & languages can be string or array from DB
  const genre = Array.isArray(movie.genre)
    ? movie.genre.slice(0, 2).join(" / ")
    : (movie.genre || "").split(/[\s,/]+/).slice(0, 2).join(" / ");
  const langs = Array.isArray(movie.languages)
    ? movie.languages.slice(0, 2)
    : (movie.languages || "").split(/[\s,]+/).slice(0, 2);

  return (
    <div
      onClick={() => navigate(`/book/${movie._id}`)}
      className="group cursor-pointer bg-[#12122a] border border-white/10 rounded-2xl overflow-hidden hover:border-pink-500/60 hover:shadow-lg hover:shadow-pink-900/20 transition-all duration-200"
    >
      <div className="relative overflow-hidden">
        <img
          src={movie.posterUrl || movie.img}
          alt={movie.title}
          className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-3 right-3">
          <div className="flex items-center gap-1 text-yellow-400 text-xs mb-1">
            <FaStar size={10} />
            <span>{movie.rating}/10</span>
          </div>
        </div>
      </div>
      <div className="p-3">
        <p className="text-white text-sm font-semibold truncate">{movie.title}</p>
        <p className="text-gray-400 text-xs truncate mt-0.5">{genre}</p>
        <div className="flex flex-wrap gap-1 mt-2">
          {langs.filter(Boolean).map(l => (
            <span key={l} className="bg-white/10 text-gray-300 text-[10px] px-2 py-0.5 rounded-full">{l}</span>
          ))}
          {movie.certification && (
            <span className="bg-pink-600/20 text-pink-300 text-[10px] px-2 py-0.5 rounded-full">{movie.certification}</span>
          )}
        </div>
        <button className="mt-3 w-full bg-pink-600 hover:bg-pink-700 text-white text-xs font-semibold py-2 rounded-xl transition">
          Book Now
        </button>
      </div>
    </div>
  );
}

export default function HomePage() {
  const { data, isLoading } = useQuery({
    queryKey: ["movies"],
    queryFn: () => fetchMovies().then((r) => r.data.movies),
  });

  const movies = data || [];
  const topMovies = movies.slice(0, 10);

  return (
    <div className="bg-[#0f0f1a] min-h-screen text-white">
      <Banner />

      {/* ── MOVIES CARD SECTION ── */}
      <section className="max-w-7xl mx-auto px-4 py-10">
        {/* Section header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-pink-600 rounded-xl flex items-center justify-center">
              <MdLocalMovies size={22} />
            </div>
            <div>
              <h2 className="text-xl font-bold">Movies</h2>
              <p className="text-gray-400 text-xs">Click any movie to book your seat</p>
            </div>
          </div>
          <Link to="/movies" className="text-pink-400 text-sm hover:underline">See All →</Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array(10).fill(0).map((_, i) => (
              <div key={i} className="h-72 bg-white/5 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {topMovies.map(m => <QuickMovieCard key={m._id} movie={m} />)}
          </div>
        )}
      </section>

      {/* Divider */}
      <div className="w-full h-28 bg-cover bg-center opacity-20"
        style={{ backgroundImage: "url('/src/assets/divider-img.jpg')" }} />

      {/* ── NOW SHOWING SCROLL ── */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Now Showing</h2>
          <Link to="/movies" className="text-pink-400 text-sm hover:underline">See All</Link>
        </div>
        <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
          {movies.map(m => (
            <Link key={m._id} to={`/book/${m._id}`} className="group shrink-0 w-36 sm:w-44 block">
              <div className="relative overflow-hidden rounded-xl">
                <img src={m.posterUrl || m.img} alt={m.title}
                  className="w-full h-52 sm:h-64 object-cover group-hover:scale-105 transition-transform duration-300" />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2">
                  <div className="flex items-center gap-1 text-yellow-400 text-xs">
                    <FaStar size={10} /><span>{m.rating}/10</span>
                  </div>
                </div>
              </div>
              <p className="text-white text-sm font-semibold truncate mt-2 px-1">{m.title}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ── EVENTS ── */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="text-xl font-bold mb-4">Events & Experiences</h2>
        <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
          {events.map((e, i) => (
            <div key={i} className="shrink-0 w-36 sm:w-44 group cursor-pointer">
              <div className="relative overflow-hidden rounded-xl">
                <img src={e.img} alt={e.title}
                  className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute bottom-3 left-3">
                  <p className="text-white text-xs font-bold">{e.title}</p>
                  <p className="text-gray-300 text-[10px]">{e.subtitle}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── PROMO ── */}
      <section className="max-w-7xl mx-auto px-4 py-4 pb-12">
        <div className="rounded-2xl bg-gradient-to-r from-pink-600 to-purple-700 p-6 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-white text-lg font-bold">Get 20% off on your first booking!</h3>
            <p className="text-white/80 text-sm mt-1">Use code: FIRST20 at checkout</p>
          </div>
          <Link to="/movies"
            className="bg-white text-pink-600 font-semibold px-5 py-2 rounded-full text-sm hover:bg-gray-100 transition shrink-0">
            Book Now
          </Link>
        </div>
      </section>
    </div>
  );
}
