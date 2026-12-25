import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import HomePage from "@/pages/HomePage";
import NotFoundPage from "@/pages/NotFoundPage";

const ClubsPage = lazy(() => import("@/pages/ClubsPage"));
const ClubProfilePage = lazy(() => import("@/pages/ClubProfilePage"));
const NewClubPage = lazy(() => import("@/pages/NewClubPage"));
const EditClubPage = lazy(() => import("@/pages/EditClubPage"));
const DashboardPage = lazy(() => import("@/pages/DashboardPage"));

export function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingSkeleton />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/clubs" element={<ClubsPage />} />
          <Route path="/clubs/new" element={<NewClubPage />} />
          <Route path="/clubs/:id" element={<ClubProfilePage />} />
          <Route path="/clubs/:id/edit" element={<EditClubPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default App;