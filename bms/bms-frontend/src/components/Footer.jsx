import { Link } from "react-router-dom";
import logo from "../assets/main-icon-white.png";

export default function Footer() {
  return (
    <footer className="bg-[#0f0f1a] text-gray-400 border-t border-white/10 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <img src={logo} alt="logo" className="h-7 w-7" />
            <span className="text-white font-bold text-sm">BookMyScreen</span>
          </div>
          <p className="text-xs leading-relaxed">Your one-stop destination for movie tickets, events, and more.</p>
        </div>
        <div>
          <h4 className="text-white text-sm font-semibold mb-3">Movies</h4>
          <ul className="space-y-2 text-xs">
            <li><Link to="/movies" className="hover:text-pink-400 transition">Now Showing</Link></li>
            <li><Link to="/movies" className="hover:text-pink-400 transition">Coming Soon</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white text-sm font-semibold mb-3">Help</h4>
          <ul className="space-y-2 text-xs">
            <li><a href="#" className="hover:text-pink-400 transition">FAQs</a></li>
            <li><a href="#" className="hover:text-pink-400 transition">Contact Us</a></li>
            <li><a href="#" className="hover:text-pink-400 transition">Cancellation Policy</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white text-sm font-semibold mb-3">Legal</h4>
          <ul className="space-y-2 text-xs">
            <li><a href="#" className="hover:text-pink-400 transition">Privacy Policy</a></li>
            <li><a href="#" className="hover:text-pink-400 transition">Terms of Use</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs">
        © {new Date().getFullYear()} BookMyScreen. All rights reserved.
      </div>
    </footer>
  );
}
