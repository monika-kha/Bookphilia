import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  BookOpen,
  LayoutDashboard,
  Compass,
  Library,
  History,
  Users,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  UserRound,
} from 'lucide-react'

const navigation = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Explore Books', path: '/explore', icon: Compass },
  { label: 'My Bookshelf', path: '/bookshelf', icon: Library },
  { label: 'Reading History', path: '/history', icon: History },
  { label: 'Book Clubs', path: '/clubs', icon: Users },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className="sidebar"
      style={{ width: collapsed ? '76px' : '250px' }}
    >
      <div className="sidebar-brand">
        <BookOpen size={28} color="var(--accent)" />
        {!collapsed && <span>Bookphilia</span>}
      </div>

      <nav className="sidebar-navigation" aria-label="Main navigation">
        {!collapsed && <p className="sidebar-section-label">MENU</p>}

        {navigation.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              `sidebar-nav-item${isActive ? ' active' : ''}`
            }
          >
            <Icon size={19} />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <NavLink
          to="/settings"
          title={collapsed ? 'Settings' : undefined}
          className={({ isActive }) =>
            `sidebar-nav-item${isActive ? ' active' : ''}`
          }
        >
          <UserRound size={19} />
          {!collapsed && <span>My Profile</span>}
          <Settings size={19} />
          {!collapsed && <span>Settings</span>}
        </NavLink>

        <div className="sidebar-collapse-area">
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="sidebar-nav-item collapse-button"
            title={collapsed ? 'Expand sidebar' : undefined}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen size={19} />
            ) : (
              <PanelLeftClose size={19} />
            )}
            {!collapsed && <span>Collapse sidebar</span>}
          </button>
        </div>
      </div>
    </aside>
  )
}