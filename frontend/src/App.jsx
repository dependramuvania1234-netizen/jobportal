import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Provider } from 'react-redux'
import { store } from './store'
import { Toaster } from '@/components/ui/sonner'

// Layout
import Layout from './components/layout/Layout'
import ProtectedRoute from './components/common/ProtectedRoute'

// Auth
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'

// Admin
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminUsers from './pages/admin/AdminUsers'
import AdminJobs from './pages/admin/AdminJobs'
import AdminIdeas from './pages/admin/AdminIdeas'

// Recruiter
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard'
import PostJobPage from './pages/recruiter/PostJobPage'
import MyJobsPage from './pages/recruiter/MyJobsPage'
import ApplicantsPage from './pages/recruiter/ApplicantsPage'
import EditJobPage from './pages/recruiter/EditJobPage'

// Job Seeker
import JobSeekerDashboard from './pages/jobseeker/JobSeekerDashboard'
import BrowseJobsPage from './pages/jobseeker/BrowseJobsPage'
import MyApplicationsPage from './pages/jobseeker/MyApplicationsPage'
import StartupIdeasPage from './pages/jobseeker/StartupIdeasPage'
import SubmitIdeaPage from './pages/jobseeker/SubmitIdeaPage'
import IdeaDetailPage from './pages/jobseeker/IdeaDetailPage'
import JobDetailPage from './pages/jobseeker/JobDetailPage'

// Common
import ProfilePage from './pages/ProfilePage'

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Redirect root */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Protected routes wrapped in Layout */}
      <Route path="/admin" element={<ProtectedRoute roles={['admin']}><Layout><AdminDashboard /></Layout></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><Layout><AdminUsers /></Layout></ProtectedRoute>} />
      <Route path="/admin/jobs" element={<ProtectedRoute roles={['admin']}><Layout><AdminJobs /></Layout></ProtectedRoute>} />
      <Route path="/admin/ideas" element={<ProtectedRoute roles={['admin']}><Layout><AdminIdeas /></Layout></ProtectedRoute>} />

      <Route path="/recruiter" element={<ProtectedRoute roles={['recruiter']}><Layout><RecruiterDashboard /></Layout></ProtectedRoute>} />
      <Route path="/recruiter/post-job" element={<ProtectedRoute roles={['recruiter']}><Layout><PostJobPage /></Layout></ProtectedRoute>} />
      <Route path="/recruiter/jobs" element={<ProtectedRoute roles={['recruiter']}><Layout><MyJobsPage /></Layout></ProtectedRoute>} />
      <Route path="/recruiter/jobs/:jobId/edit" element={<ProtectedRoute roles={['recruiter']}><Layout><EditJobPage /></Layout></ProtectedRoute>} />
      <Route path="/recruiter/jobs/:jobId/applicants" element={<ProtectedRoute roles={['recruiter', 'admin']}><Layout><ApplicantsPage /></Layout></ProtectedRoute>} />
      <Route path="/recruiter/submit-idea" element={<ProtectedRoute roles={['recruiter']}><Layout><SubmitIdeaPage /></Layout></ProtectedRoute>} />

      <Route path="/dashboard" element={<ProtectedRoute roles={['job_seeker']}><Layout><JobSeekerDashboard /></Layout></ProtectedRoute>} />
      <Route path="/jobs" element={<ProtectedRoute roles={['job_seeker', 'admin']}><Layout><BrowseJobsPage /></Layout></ProtectedRoute>} />
      <Route path="/jobs/:id" element={<ProtectedRoute roles={['job_seeker', 'admin', 'recruiter']}><Layout><JobDetailPage /></Layout></ProtectedRoute>} />
      <Route path="/applications" element={<ProtectedRoute roles={['job_seeker']}><Layout><MyApplicationsPage /></Layout></ProtectedRoute>} />

      <Route path="/ideas" element={<ProtectedRoute roles={['job_seeker', 'recruiter', 'admin']}><Layout><StartupIdeasPage /></Layout></ProtectedRoute>} />
      <Route path="/ideas/submit" element={<ProtectedRoute roles={['job_seeker']}><Layout><SubmitIdeaPage /></Layout></ProtectedRoute>} />
      <Route path="/ideas/mine" element={<ProtectedRoute roles={['job_seeker', 'recruiter']}><Layout><StartupIdeasPage /></Layout></ProtectedRoute>} />
      <Route path="/ideas/bookmarks" element={<ProtectedRoute roles={['job_seeker']}><Layout><StartupIdeasPage /></Layout></ProtectedRoute>} />
      <Route path="/ideas/:id" element={<ProtectedRoute roles={['job_seeker', 'recruiter', 'admin']}><Layout><IdeaDetailPage /></Layout></ProtectedRoute>} />

      <Route path="/profile" element={<ProtectedRoute><Layout><ProfilePage /></Layout></ProtectedRoute>} />

      {/* Blocked page */}
      <Route path="/blocked" element={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-destructive">Account Blocked</h1>
            <p className="text-muted-foreground mt-2">Your account has been suspended. Please contact support.</p>
          </div>
        </div>
      } />

      {/* 404 */}
      <Route path="*" element={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-6xl font-bold text-muted-foreground">404</h1>
            <p className="text-xl mt-2">Page not found</p>
          </div>
        </div>
      } />
    </Routes>
  )
}

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppRoutes />
        <Toaster position="top-right" richColors />
      </BrowserRouter>
    </Provider>
  )
}
