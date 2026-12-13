import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';

const HomePage = lazy(() => import('./pages/HomePage.jsx'));
const TryNowPage = lazy(() => import('./pages/TryNowPage.jsx'));
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'));
const RegisterPage = lazy(() => import('./pages/RegisterPage.jsx'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage.jsx'));
const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'));
const CreateShortUrlPage = lazy(() => import('./pages/CreateShortUrlPage.jsx'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage.jsx'));
const ArchivePage = lazy(() => import('./pages/ArchivePage.jsx'));
const DraftsPage = lazy(() => import('./pages/DraftsPage.jsx'));
const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx'));
const TagsPage = lazy(() => import('./pages/TagsPage.jsx'));
const FoldersPage = lazy(() => import('./pages/FoldersPage.jsx'));
const CreateFolderPage = lazy(() => import('./pages/CreateFolderPage.jsx'));

function PageFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f5f5f5]">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
    </div>
  );
}

const App = () => (
  <AuthProvider>
    <ToastProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/try-now" element={<TryNowPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/create" element={<ProtectedRoute><CreateShortUrlPage /></ProtectedRoute>} />
            <Route path="/analytics" element={<ProtectedRoute><AnalyticsPage /></ProtectedRoute>} />
            <Route path="/analytics/:shortUrl" element={<ProtectedRoute><AnalyticsPage /></ProtectedRoute>} />
            <Route path="/archived" element={<ProtectedRoute><ArchivePage /></ProtectedRoute>} />
            <Route path="/drafts" element={<ProtectedRoute><DraftsPage /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/tags" element={<ProtectedRoute><TagsPage /></ProtectedRoute>} />
            <Route path="/tags/:tag" element={<ProtectedRoute><TagsPage /></ProtectedRoute>} />
            <Route path="/folders" element={<ProtectedRoute><FoldersPage /></ProtectedRoute>} />
            <Route path="/folders/new" element={<ProtectedRoute><CreateFolderPage /></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ToastProvider>
  </AuthProvider>
);

export default App;
