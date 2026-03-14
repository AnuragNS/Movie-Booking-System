import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import logo from "../assets/main-icon-white.png";
import { FiSearch, FiUser, FiMenu, FiX } from "react-icons/fi";
import { MdLocationOn } from "react-icons/md";

export default function Navbar({ city, onCityClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <nav className="bg-[#1a1a2e] text-white sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <img src={logo} alt="BookMyScreen" className="h-8 w-8 object-contain" />
          <span className="font-bold text-lg hidden sm:block text-pink-400">BookMyScreen</span>
        </Link>

        {/* Search */}
        <div className="flex-1 max-w-md hidden md:flex items-center bg-white/10 rounded-full px-4 py-2 gap-2">
          <FiSearch className="text-gray-300" />
          <input
            type="text"
            placeholder="Search movies, events..."
            className="bg-transparent outline-none text-sm text-white placeholder-gray-400 w-full"
            onKeyDown={(e) => {
              if (e.key === "Enter") navigate(`/movies?search=${e.target.value}`);
            }}
          />
        </div>

        {/* City */}
        <button
          onClick={onCityClick}
          className="hidden md:flex items-center gap-1 text-sm text-gray-300 hover:text-white transition"
        >
          <MdLocationOn className="text-pink-400" />
          <span>{city || "Select City"}</span>
        </button>

        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-4 text-sm">
          <Link to="/movies" className="hover:text-pink-400 transition">Movies</Link>
          {user && (
            <Link to="/my-bookings" className="hover:text-pink-400 transition">My Bookings</Link>
          )}
          {user?.role === "admin" && (
            <Link to="/admin" className="hover:text-pink-400 transition">Admin</Link>
          )}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 bg-pink-600 hover:bg-pink-700 px-3 py-1.5 rounded-full transition"
              >
                <FiUser />
                <span>{user.name?.split(" ")[0]}</span>
              </button>
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-44 bg-[#16213e] rounded-lg shadow-xl border border-white/10 overflow-hidden">
                  <Link to="/profile" onClick={() => setDropdownOpen(false)} className="block px-4 py-2 hover:bg-white/10 text-sm">Profile</Link>
                  <Link to="/my-bookings" onClick={() => setDropdownOpen(false)} className="block px-4 py-2 hover:bg-white/10 text-sm">My Bookings</Link>
                  <button onClick={handleLogout} className="w-full text-left px-4 py-2 hover:bg-white/10 text-sm text-red-400">Logout</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="bg-pink-600 hover:bg-pink-700 px-4 py-1.5 rounded-full text-sm transition">Sign In</Link>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-[#16213e] px-4 pb-4 flex flex-col gap-3 text-sm">
          <Link to="/movies" onClick={() => setMenuOpen(false)} className="py-2 border-b border-white/10">Movies</Link>
          {user?.role === "admin" && (
            <Link to="/admin" onClick={() => setMenuOpen(false)} className="py-2 border-b border-white/10">Admin</Link>
          )}
          {user ? (
            <>
              <Link to="/profile" onClick={() => setMenuOpen(false)} className="py-2 border-b border-white/10">Profile</Link>
              <Link to="/my-bookings" onClick={() => setMenuOpen(false)} className="py-2 border-b border-white/10">My Bookings</Link>
              <button onClick={handleLogout} className="py-2 text-red-400 text-left">Logout</button>
            </>
          ) : (
            <Link to="/login" onClick={() => setMenuOpen(false)} className="py-2 text-pink-400">Sign In</Link>
          )}
        </div>
      )}
    </nav>
  );
}
