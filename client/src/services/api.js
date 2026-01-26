// axios import kar rahe hain HTTP requests ke liye
import axios from "axios";

// Axios ka instance create kar rahe hain
const API = axios.create({
  // Backend API ka base URL
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:8000/api",
});

// Har request ke saath token attach karne ke liye interceptor
API.interceptors.request.use((config) => {
  // LocalStorage se token nikal rahe hain
  const token = localStorage.getItem("token");

  // Agar token mila to Authorization header me add kar rahe hain
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Axios instance export kar rahe hain
export default API;
