// React hooks import
import React, { useContext } from "react";

// React Router se Navigate import
import { Navigate } from "react-router-dom";

// AuthContext import
import { AuthContext } from "../context/AuthContext";

// ProtectedRoute component
export default function ProtectedRoute({ children }) {
  // Context se user data le rahe hain
  const { user } = useContext(AuthContext);

  // Agar user logged-in hai to page show hoga
  // Nahi to home page par redirect
  return user ? children : <Navigate to="/" replace />;
}
