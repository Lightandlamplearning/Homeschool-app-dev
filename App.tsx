import { HashRouter, Route, Routes } from "react-router-dom";
import { AppStoreProvider, useStore } from "@/store/AppStore";
import { Layout } from "@/components/Layout";
import { HomePage } from "@/pages/Home";
import { StudentIndexPage, StudentPage } from "@/pages/Student";
import { AttendancePage } from "@/pages/Attendance";
import { PortfolioPage } from "@/pages/Portfolio";
import { ReportsPage } from "@/pages/Reports";
import { SettingsPage } from "@/pages/Settings";

function Shell() {
  const { ready } = useStore();
  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="font-display text-xl text-pine">Opening the day…</p>
      </div>
    );
  }
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/students" element={<StudentIndexPage />} />
        <Route path="/student/:id" element={<StudentPage />} />
        <Route path="/attendance" element={<AttendancePage />} />
        <Route path="/portfolio" element={<PortfolioPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<HomePage />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AppStoreProvider>
      {/* HashRouter keeps deep links working on any static host with zero config */}
      <HashRouter>
        <Shell />
      </HashRouter>
    </AppStoreProvider>
  );
}
