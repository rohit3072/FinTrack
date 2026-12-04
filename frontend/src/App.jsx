import Settings from "./pages/Settings";
import Reports from "./pages/Reports";
import Insights from "./pages/Insights";
import Planning from "./pages/Planning";
import Analytics from "./pages/Analytics";
import Transactions from "./pages/Transactions";
import ProtectedRoute from "./components/common/ProtectedRoute";
import Auth from "./pages/Auth";

import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import DashboardLayout from "./layouts/DashboardLayout";
import Dashboard from "./pages/Dashboard";

function PlaceholderPage({ title }) {
  return (
    <div>
      <h1 className="text-3xl font-bold text-white">
        {title}
      </h1>

      <p className="mt-2 text-slate-400">
        Manage your finances smarter with FinTrack.
      </p>

      <div className="mt-8 rounded-2xl border border-slate-800
                      bg-slate-900 p-10 text-center">
        <h2 className="text-xl font-semibold text-emerald-400">
          {title}
        </h2>

        <p className="mt-3 text-slate-400">
          This section is currently under development.
        </p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Auth key="login" />} />
        <Route path="/register" element={<Auth key="register" register />} />

        <Route element={<ProtectedRoute />}>
<Route element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />

          <Route path="transactions"
            element={<Transactions />} />

          <Route path="analytics"
            element={<Analytics />} />
          <Route path="insights" element={<Insights />} />

          <Route path="budgets"
            element={<Planning key="budgets" />} />

          <Route path="savings"
            element={<Planning key="goals" goals />} />

          <Route path="reports"
            element={<Reports />} />

          <Route path="settings"
            element={<Settings />} />

          <Route path="*"
            element={<PlaceholderPage title="Page Not Found" />} />
        </Route>
</Route>
      </Routes>
    </BrowserRouter>
  );
}
