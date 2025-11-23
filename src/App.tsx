import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/layout/Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Matches } from './pages/Matches';
import { Regelingen } from './pages/Regelingen';
import { RegelingDetail } from './pages/RegelingDetail';
import { RegelingForm } from './pages/RegelingForm';
import { Bedrijven } from './pages/bedrijven/Bedrijven';
import { BedrijfDetail } from './pages/bedrijven/BedrijfDetail';
import { BedrijfForm } from './pages/bedrijven/BedrijfForm';
import { Verstrekkers } from './pages/Verstrekkers';
import { VerstrekkerDetail } from './pages/VerstrekkerDetail';
import { VerstrekkerForm } from './pages/VerstrekkerForm';
import { ActivityLogs } from './pages/ActivityLogs';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 2 * 60 * 1000, // 2 minuten default stale time
      gcTime: 5 * 60 * 1000, // 5 minuten default cache time (voorheen cacheTime)
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="matches" element={<Matches />} />
              <Route path="regelingen" element={<Regelingen />} />
              <Route path="regelingen/new" element={<RegelingForm />} />
              <Route path="regelingen/:id" element={<RegelingDetail />} />
              <Route path="regelingen/:id/edit" element={<RegelingForm />} />
              <Route path="bedrijven" element={<Bedrijven />} />
              <Route path="bedrijven/new" element={<BedrijfForm />} />
              <Route path="bedrijven/:id" element={<BedrijfDetail />} />
              <Route path="bedrijven/:id/edit" element={<BedrijfForm />} />
              <Route path="verstrekkers" element={<Verstrekkers />} />
              <Route path="verstrekkers/new" element={<VerstrekkerForm />} />
              <Route path="verstrekkers/:id" element={<VerstrekkerDetail />} />
              <Route path="verstrekkers/:id/edit" element={<VerstrekkerForm />} />
              <Route path="activity-logs" element={<ActivityLogs />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
