import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Route, Switch, Redirect } from "react-router-dom";

import "./assets/plugins/nucleo/css/nucleo.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./assets/scss/argon-dashboard-react.scss?v1.2.4";


import AdminLayout from "./layouts/Admin.js";
import AuthLayout from "./layouts/Auth.js";

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <BrowserRouter basename="/argon-dashboard-react">
    <Switch>
      {/* Auth pages */}
      <Route path="/auth" component={AuthLayout} />

      {/* Admin pages */}
      <Route path="/admin" component={AdminLayout} />

      {/* Default route → Login */}
      <Redirect from="/" to="/auth/login" />
    </Switch>
  </BrowserRouter>
);