import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Vehicles from "./pages/Vehicles";
import TrafficFines from "./pages/TrafficFines";
import PaymentsDisputes from "./pages/PaymentsDisputes";
import Layout from "./components/Layout";
import { getAuthUser } from "./services/api";
import "./App.css";

function ProtectedRoute({ children }) {
  const user = getAuthUser();
  if (!user) {
    return <Navigate to="/" replace />;
  }
  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/vehicles" element={<Vehicles />} />
          <Route path="/fines" element={<TrafficFines />} />
          <Route path="/payments" element={<PaymentsDisputes />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
