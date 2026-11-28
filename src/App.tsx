import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { ProgressProvider } from "./progress/ProgressContext";
import { Sidebar } from "./components/Sidebar";
import { Dashboard } from "./pages/Dashboard";
import { DaysList } from "./pages/DaysList";
import { DayView } from "./pages/DayView";
import { Review } from "./pages/Review";
import { Settings } from "./pages/Settings";

function Shell() {
  return (
    <div className="flex min-h-screen bg-page text-ink">
      <Sidebar />
      <main className="min-w-0 flex-1">
        <div className="mx-auto w-full max-w-[1100px] px-6 py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/days" element={<DaysList />} />
            <Route path="/days/:day" element={<DayView />} />
            <Route path="/review" element={<Review />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <footer className="mt-12 border-t border-line pt-4 text-xs text-ink3">
            100 days — coding + GenAI. Progress is stored in this browser; export it
            from Settings.
          </footer>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ProgressProvider>
      <HashRouter>
        <Shell />
      </HashRouter>
    </ProgressProvider>
  );
}
