
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, Bell, Sun, Moon, LogOut } from 'lucide-react'
import { useTheme } from '../../context/useTheme'
import { useAuth } from '../../context/useAuth'
import { signOut } from '../../lib/auth'
import { getMyProfile, type UserProfile } from '../../lib/profile'

export default function Header() {
  const { resolvedTheme, setTheme } = useTheme()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
  let active = true

  if (user) {
    getMyProfile()
      .then((data) => {
        if (active) setProfile(data)
      })
      .catch(() => {
        if (active) setProfile(null)
      })
  }

  return () => {
    active = false
  }
}, [user])

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
  }

  const handleLogout = async () => {
    setError('')

    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch {
      setError('Unable to sign out. Please try again.')
    }
  }

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email ||
    'Reader'

  const initial = displayName.charAt(0).toUpperCase()

  return (
    <header className="dashboard-header">
      <div className="header-search">
        <Search size={19} color="var(--text-muted)" />
        <input
          type="search"
          placeholder="Search books, authors..."
          aria-label="Search books and authors"
        />
      </div>

      <div className="header-actions">
        <button
          type="button"
          className="header-icon-button"
          aria-label="Notifications"
        >
          <Bell size={20} />
        </button>

        <button
          type="button"
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
          title={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {resolvedTheme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
        </button>

        <Link to="/profile" className="header-profile">
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt=""
              className="user-avatar"
            />
          ) : (
            <span className="user-avatar">{initial}</span>
          )}
          <span className="header-profile-name">{displayName}</span>
        </Link>

        <button
          type="button"
          className="header-icon-button"
          onClick={handleLogout}
          aria-label="Log out"
          title="Log out"
        >
          <LogOut size={19} />
        </button>
      </div>

      {error && <p className="auth-error" role="alert">{error}</p>}
    </header>
  )
}
