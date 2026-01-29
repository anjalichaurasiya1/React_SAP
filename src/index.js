import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";

import "assets/plugins/nucleo/css/nucleo.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "assets/scss/argon-dashboard-react.scss?v1.2.4";

import AdminLayout from "layouts/Admin.js";
import AuthLayout from "layouts/Auth.js";

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <BrowserRouter basename="/argon-dashboard-react">
    <Routes>
      {/* Default route → Login */}
      <Route path="/" element={<Navigate to="/auth/login" replace />} />

      {/* Auth pages */}
      <Route path="/auth/*" element={<AuthLayout />} />

      {/* Admin pages */}
      <Route path="/admin/*" element={<AdminLayout />} />
    </Routes>
  </BrowserRouter>
);
