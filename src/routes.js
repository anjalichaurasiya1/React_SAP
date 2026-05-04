/*!

=========================================================
* Argon Dashboard React - v1.2.4
=========================================================

* Product Page: https://www.creative-tim.com/product/argon-dashboard-react
* Copyright 2024 Creative Tim (https://www.creative-tim.com)
* Licensed under MIT (https://github.com/creativetimofficial/argon-dashboard-react/blob/master/LICENSE.md)

* Coded by Creative Tim

=========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

*/
import Index from "./views/Index.js";
import Profile from "./views/examples/Profile.js";
import Register from "./views/examples/Register.js";
import Tables from "./views/examples/Tables.js";
import Icons from "./views/examples/Icons.js";

// 👇 YOUR CUSTOM FILES
import VendorMaster from "./views/examples/VendorMaster.js";
import ClientMaster from "./views/examples/ClientMaster.js";
import SubContractor from "./views/examples/SubContractor.js";
import BrokerCodeMaster from "./views/examples/BrokerCodeMaster.js";
import EmployeeDetails from "./views/examples/EmployeeDetails.js";
import UnitMaster from "./views/examples/UnitMaster.js";
import UnitSerialMaster from "./views/examples/UnitSerialMaster.js";
import GSTInvoice from "./views/examples/GSTInvoice.js";

// 👇 login (check location!)
import Login from "./views/examples/Login.js"; // OR ./Login.js if actually in src
// import SubContractor from "views/examples/SubContractor.js";
// import Broker from "views/examples/Broker.js";
var routes = [
  // {
  //   path: "/index",
  //   name: "Dashboard",
  //   icon: "ni ni-tv-2 text-primary",
  //   component: Index,
  //   layout: "/admin",
  // },

  // ================= PARTY (HIDDEN FROM MAIN MENU) =================
  {
    path: "/vendor",
    name: "Vendor Master",
    component: VendorMaster,
    layout: "/admin",
    hide: true,
  },
  {
    path: "/client",
    name: "Client Master",
    component: ClientMaster,
    layout: "/admin",
    hide: true,
  },
  {
    path: "/subcontractor",
    name: "Sub Contractor",
    component: SubContractor,
    layout: "/admin",
    hide: true,
  },
  {
    path: "/broker",
    name: "Broker Code Master",
    component: BrokerCodeMaster,
    layout: "/admin",
    hide: true,
  },

  // ================= FINANCE =================
  {
    path: "/employee",
    name: "Employee Details",
    icon: "ni ni-single-02 text-green",
    component: EmployeeDetails,
    layout: "/admin",
    hide: true,   // 👉 hide from main menu (shown in Finance submenu)
  },

  {
    path: "/gstinvoice",
    name: "GST Invoice",
    icon: "ni ni-single-02 text-green",
    component: GSTInvoice,
    layout: "/admin",
    hide: true,   // 👉 hide from main menu (shown in Finance submenu)
  },

  // ================= UNIT =================
  {
    path: "/unit-master",
    name: "Unit Master",
    component: UnitMaster,
    layout: "/admin",
    hide: true,
  },
  {
    path: "/unitserial-master",
    name: "Unit Serial",
    component: UnitSerialMaster, // (change later if separate page)
    layout: "/admin",
    hide: true,
  },
  {
    path: "/generic-master",
    name: "Generic Master",
    component: UnitMaster,
    layout: "/admin",
    hide: true,
  },
  {
    path: "/gatepass-master",
    name: "GatePass Master",
    component: UnitMaster,
    layout: "/admin",
    hide: true,
  },

  // ================= OTHER =================
  // {
  //   path: "/icons",
  //   name: "Icons",
  //   icon: "ni ni-planet text-blue",
  //   component: Icons,
  //   layout: "/admin",
  // },
  // {
  //   path: "/user-profile",
  //   name: "User Profile",
  //   icon: "ni ni-single-02 text-yellow",
  //   component: Profile,
  //   layout: "/admin",
  // },
  // {
  //   path: "/tables",
  //   name: "Tables",
  //   icon: "ni ni-bullet-list-67 text-red",
  //   component: Tables,
  //   layout: "/admin",
  // },

  // ================= AUTH =================
  {
    path: "/login",
    name: "Login",
    icon: "ni ni-key-25 text-info",
    component: Login,
    layout: "/auth",
  },
  // {
  //   path: "/register",
  //   name: "Register",
  //   icon: "ni ni-circle-08 text-pink",
  //   component: Register,
  //   layout: "/auth",
  // }
];
export default routes;
