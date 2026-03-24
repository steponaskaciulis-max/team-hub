import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Users, CheckSquare, MessageSquare,
  FolderOpen, Map, LogOut, Megaphone, CalendarDays
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { signOut } from '../../services/auth.service'
import { getInitials, getAvatarColor } from '../../utils/formatters'
import toast from 'react-hot-toast'

const NAV_SECTIONS = [
  {
    label: 'General',
    items: [
      { to: '/',              icon: LayoutDashboard, label: 'Dashboard',     end: true },
      { to: '/announcements', icon: Megaphone,       label: 'Announcements'           },
      { to: '/events',        icon: CalendarDays,    label: 'Events'                  },
    ]
  },
  {
    label: 'Workspace',
    items: [
      { to: '/members',   icon: Users,         label: 'Members'   },
      { to: '/tasks',     icon: CheckSquare,   label: 'Tasks'     },
      { to: '/messages',  icon: MessageSquare, label: 'Messages'  },
      { to: '/documents', icon: FolderOpen,    label: 'Documents' },
      { to: '/roadmap',   icon: Map,           label: 'Roadmap'   },
    ]
  }
]

const SIDEBAR_BG   = '#1c1c1e'
const SIDEBAR_CARD = '#2c2c2e'
const SIDEBAR_LINE = '#3a3a3c'
const ACCENT       = '#10b981'
const ACCENT_MUTED = '#064e3b'
const TEXT_DIM     = '#8e8e93'
const TEXT_BRIGHT  = '#ffffff'

export default function Sidebar() {
  const { profile } = useAuth()
  const navigate    = useNavigate()

  async function handleSignOut() {
    try {
      await signOut()
      navigate('/auth')
    } catch {
      toast.error('Failed to sign out')
    }
  }

  return (
    <aside className="w-64 flex flex-col h-full shrink-0" style={{ backgroundColor: SIDEBAR_BG }}>

      {/* Logo */}
      <div className="px-5 pt-6 pb-5 drag-region">
        <div className="flex items-center gap-3 no-drag">
          <div
            className="w-10 h-10 rounded-md flex items-center justify-center shrink-0 font-black text-white text-sm tracking-tight"
            style={{ background: `linear-gradient(135deg, ${ACCENT}, #059669)` }}
          >
            AT
          </div>
          <div>
            <p className="font-bold text-sm leading-tight" style={{ color: TEXT_BRIGHT }}>Association</p>
            <p className="font-bold text-sm leading-tight" style={{ color: ACCENT }}>Trimegiste</p>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="mx-5 mb-4" style={{ height: '1px', backgroundColor: SIDEBAR_LINE }} />

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-6 overflow-y-auto pb-4">
        {NAV_SECTIONS.map(({ label, items }) => (
          <div key={label}>
            <p
              className="text-xs font-bold uppercase tracking-widest px-3 mb-1.5"
              style={{ color: TEXT_DIM }}
            >
              {label}
            </p>
            <div className="space-y-0.5">
              {items.map(({ to, icon: Icon, label: itemLabel, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className="relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all"
                  style={({ isActive }) => ({
                    backgroundColor: isActive ? SIDEBAR_CARD : 'transparent',
                    color:           isActive ? TEXT_BRIGHT  : TEXT_DIM,
                  })}
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span
                          className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full"
                          style={{ backgroundColor: ACCENT }}
                        />
                      )}
                      <Icon
                        size={16}
                        style={{ color: isActive ? ACCENT : 'inherit', flexShrink: 0 }}
                      />
                      {itemLabel}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* User card */}
      <div className="mx-3 mb-4 p-3 rounded-md" style={{ backgroundColor: SIDEBAR_CARD }}>
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${getAvatarColor(profile?.displayName)}`}
          >
            {getInitials(profile?.displayName || 'U')}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate leading-tight" style={{ color: TEXT_BRIGHT }}>
              {profile?.displayName}
            </p>
            <p className="text-xs truncate capitalize font-medium" style={{ color: ACCENT }}>
              {profile?.jobTitle || profile?.role}
            </p>
          </div>
          <button
            onClick={handleSignOut}
            className="p-1.5 rounded-lg transition-colors"
            style={{ color: TEXT_DIM }}
            onMouseEnter={e => e.currentTarget.style.color = TEXT_BRIGHT}
            onMouseLeave={e => e.currentTarget.style.color = TEXT_DIM}
            title="Sign out"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  )
}
