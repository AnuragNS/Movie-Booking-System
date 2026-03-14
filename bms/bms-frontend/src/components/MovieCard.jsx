import { Link } from "react-router-dom";
import { FaStar } from "react-icons/fa";

export default function MovieCard({ movie }) {
  const id = movie._id || movie.id;
  const poster = movie.posterUrl || movie.img;
  const genre = Array.isArray(movie.genre) ? movie.genre.join("/") : movie.genre;

  return (
    <Link to={`/movies/${id}`} className="group block shrink-0 w-36 sm:w-44">
      <div className="relative overflow-hidden rounded-xl">
        <img
          src={poster}
          alt={movie.title}
          className="w-full h-52 sm:h-64 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {movie.promoted && (
          <span className="absolute top-2 left-2 bg-yellow-500 text-black text-[10px] font-bold px-2 py-0.5 rounded">
            AD
          </span>
        )}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2">
          <div className="flex items-center gap-1 text-yellow-400 text-xs">
            <FaStar size={10} />
            <span>{movie.rating}/10</span>
            <span className="text-gray-400">({movie.votes}{typeof movie.votes === "number" ? "" : ""})</span>
          </div>
        </div>
      </div>
      <div className="mt-2 px-1">
        <p className="text-white text-sm font-semibold truncate">{movie.title}</p>
        <p className="text-gray-400 text-xs truncate">{genre}</p>
      </div>
    </Link>
  );
}
