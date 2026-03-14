import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import { Navbar, Footer, CityModal, ProtectedRoute } from "./components/index.js";
import {
  HomePage, MoviesPage, MovieDetailPage, SeatSelectionPage,
  BookingConfirmationPage, MyBookingsPage, LoginPage, RegisterPage,
  ProfilePage, AdminDashboard, AdminMovies, AdminTheaters, AdminShows,
  QuickBookPage
} from "./pages/index.js";

function App() {
  const [city, setCity] = useState(localStorage.getItem("bms_city") || "");
  const [cityModalOpen, setCityModalOpen] = useState(false);

  const handleCitySelect = (c) => {
    setCity(c);
    localStorage.setItem("bms_city", c);
  };

  return (
    <div className="min-h-screen bg-[#0f0f1a] font-[Inter,sans-serif]">
      <Navbar city={city} onCityClick={() => setCityModalOpen(true)} />

      {cityModalOpen && (
        <CityModal onSelect={handleCitySelect} onClose={() => setCityModalOpen(false)} />
      )}

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/movies" element={<MoviesPage />} />
        <Route path="/movies/:id" element={<MovieDetailPage />} />
        <Route path="/shows/:showId" element={<ProtectedRoute><SeatSelectionPage /></ProtectedRoute>} />
        <Route path="/booking-confirmation/:bookingId" element={<ProtectedRoute><BookingConfirmationPage /></ProtectedRoute>} />
        <Route path="/my-bookings" element={<ProtectedRoute><MyBookingsPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        {/* Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/movies" element={<ProtectedRoute adminOnly><AdminMovies /></ProtectedRoute>} />
        <Route path="/admin/theaters" element={<ProtectedRoute adminOnly><AdminTheaters /></ProtectedRoute>} />
        <Route path="/admin/shows" element={<ProtectedRoute adminOnly><AdminShows /></ProtectedRoute>} />
        <Route path="/book/:movieId" element={<ProtectedRoute><QuickBookPage /></ProtectedRoute>} />
      </Routes>

      <Footer />
    </div>
  );
}

export default App;
