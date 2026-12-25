
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
} from 'react-router-dom'
import './App.css'

import Sidebar from './components/layout/Sidebar'
import Header from './components/layout/Header'
import Dashboard from './pages/Dashboard'
import SectionPage from './pages/SectionPage'
import AuthPage from './pages/AuthPage'
import Profile from './pages/Profile'
import {
  ProtectedRoute,
  PublicOnlyRoute,
} from './components/auth/RouteGuards'

function AppLayout() {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="app-main">
        <Header />
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicOnlyRoute />}>
          <Route
            path="/login"
            element={<AuthPage mode="login" />}
          />
          <Route
            path="/register"
            element={<AuthPage mode="register" />}
          />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route
              path="/explore"
              element={
                <SectionPage
                  title="Explore Books"
                  description="Discover books, authors and new reading experiences."
                />
              }
            />

            <Route
              path="/bookshelf"
              element={
                <SectionPage
                  title="My Bookshelf"
                  description="Your personal digital book collection."
                />
              }
            />

            <Route
              path="/history"
              element={
                <SectionPage
                  title="Reading History"
                  description="Track your reading activity and progress."
                />
              }
            />

            <Route
              path="/clubs"
              element={
                <SectionPage
                  title="Book Clubs"
                  description="Connect with readers and participate in discussions."
                />
              }
            />

            <Route
              path="/settings"
              element={
                <SectionPage
                  title="Settings"
                  description="Manage your Bookphilia experience and preferences."
                />
              }
            />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
