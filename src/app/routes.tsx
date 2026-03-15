import { createBrowserRouter } from "react-router";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import IncidentReport from "./pages/IncidentReport";
import Logistics from "./pages/Logistics";
import Equipment from "./pages/Equipment";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Landing,
  },
  {
    path: "/login",
    Component: Login,
  },
  {
    path: "/dashboard",
    Component: Dashboard,
  },
  {
    path: "/dashboard/report",
    Component: IncidentReport,
  },
  {
    path: "/dashboard/logistics",
    Component: Logistics,
  },
  {
    path: "/dashboard/equipment",
    Component: Equipment,
  },
]);
