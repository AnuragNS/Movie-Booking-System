import axios from "axios";

const BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:9000/api/v1";

export const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("bms_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 401) {
      try {
        const res = await axios.post(`${BASE_URL}/users/refresh-token`, {}, { withCredentials: true });
        localStorage.setItem("bms_token", res.data.accessToken);
        err.config.headers.Authorization = `Bearer ${res.data.accessToken}`;
        return axios(err.config);
      } catch {
        localStorage.removeItem("bms_token");
        localStorage.removeItem("bms_user");
      }
    }
    return Promise.reject(err);
  }
);

// Movie APIs
export const fetchMovies = () => api.get("/movies");
export const fetchMovieById = (id) => api.get(`/movies/${id}`);
export const createMovie = (data) => api.post("/movies", data);
export const updateMovie = (id, data) => api.put(`/movies/${id}`, data);
export const deleteMovie = (id) => api.delete(`/movies/${id}`);

// Theater APIs
export const fetchTheaters = (city) => api.get("/theaters", { params: city ? { city } : {} });
export const fetchCities = () => api.get("/theaters/cities");
export const createTheater = (data) => api.post("/theaters", data);
export const updateTheater = (id, data) => api.put(`/theaters/${id}`, data);
export const deleteTheater = (id) => api.delete(`/theaters/${id}`);

// Show APIs
export const fetchShows = (params) => api.get("/shows", { params });
export const fetchShowById = (id) => api.get(`/shows/${id}`);
export const lockSeats = (data) => api.post("/shows/lock-seats", data);
export const createShow = (data) => api.post("/shows", data);
export const updateShow = (id, data) => api.put(`/shows/${id}`, data);
export const deleteShow = (id) => api.delete(`/shows/${id}`);

// Booking APIs
export const createOrder = (data) => api.post("/bookings/create-order", data);
export const verifyPayment = (data) => api.post("/bookings/verify-payment", data);
export const fetchMyBookings = () => api.get("/bookings/my-bookings");
export const fetchAllBookings = () => api.get("/bookings/all");
export const fetchBookingById = (id) => api.get(`/bookings/${id}`);

// User APIs
export const fetchProfile = () => api.get("/users/profile");
export const updateProfile = (data) => api.put("/users/profile", data);
