import { useMemo } from 'react'
import { query, orderBy, limit } from 'firebase/firestore'
import {
  Users, CheckSquare, FolderOpen, Map,
  Megaphone, CalendarDays, Clock, ArrowUpRight, TrendingUp
} from 'lucide-react'
import { useFirestoreQuery } from '../../hooks/useFirestore'
import { usersCol, tasksCol, documentsCol, roadmapCol, announcementsCol, eventsCol } from '../../firebase/firestore'
import { useAuth } from '../../contexts/AuthContext'
import { formatRelative, formatShortDate, PRIORITY_COLORS, STATUS_COLORS } from '../../utils/formatters'
import TopBar from '../../components/layout/TopBar'
import { useNavigate } from 'react-router-dom'

const ACCENT   = '#10b981'
const CHARCOAL = '#f2f2f7'

function isUpcoming(dateStr) {
  if (!dateStr) return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return new Date(dateStr + 'T00:00:00') >= today
}

const EVENT_COLORS = {
  meeting:      '#6366f1',
  fundraising:  '#10b981',
  volunteering: '#f97316',
  workshop:     '#8b5cf6',
  social:       '#ec4899',
  other:        '#94a3b8'
}

const CAT_STYLES = {
  important: { dot: '#ef4444', badge: '#fef2f2', badgeText: '#dc2626' },
  event:     { dot: '#3b82f6', badge: '#eff6ff', badgeText: '#1d4ed8' },
  update:    { dot: '#10b981', badge: '#ecfdf5', badgeText: '#065f46' },
  general:   { dot: '#94a3b8', badge: '#f8fafc', badgeText: '#475569' },
}

export default function DashboardPage() {
  const { profile } = useAuth()
  const navigate    = useNavigate()

  const { data: members }       = useFirestoreQuery(useMemo(() => query(usersCol), []))
  const { data: tasks }         = useFirestoreQuery(useMemo(() => query(tasksCol, orderBy('createdAt', 'desc'), limit(50)), []))
  const { data: documents }     = useFirestoreQuery(useMemo(() => query(documentsCol), []))
  const { data: milestones }    = useFirestoreQuery(useMemo(() => query(roadmapCol), []))
  const { data: announcements } = useFirestoreQuery(useMemo(() => query(announcementsCol, orderBy('createdAt', 'desc'), limit(4)), []))
  const { data: events }        = useFirestoreQuery(useMemo(() => query(eventsCol, orderBy('date', 'asc')), []))

  const activeTasks    = tasks.filter(t => t.status !== 'done')
  const myTasks        = tasks.filter(t => t.assigneeIds?.includes(profile?.uid) && t.status !== 'done')
  const upcomingEvents = events.filter(e => isUpcoming(e.date)).slice(0, 3)

  const hour     = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const firstName = profile?.displayName?.split(' ')[0] || 'there'

  const stats = [
    {
      label: 'Members',       value: members.length,
      sub: `${members.filter(m => m.isOnline).length} online`,
      icon: Users,        color: '#6366f1', bg: 'rgba(99,102,241,0.15)', path: '/members'
    },
    {
      label: 'Active Tasks',  value: activeTasks.length,
      sub: `${myTasks.length} assigned to you`,
      icon: CheckSquare,  color: '#0ea5e9', bg: 'rgba(14,165,233,0.15)', path: '/tasks'
    },
    {
      label: 'Documents',     value: documents.length,
      sub: 'Shared files',
      icon: FolderOpen,   color: '#f59e0b', bg: 'rgba(245,158,11,0.15)', path: '/documents'
    },
    {
      label: 'Milestones',    value: milestones.length,
      sub: `${milestones.filter(m => m.status === 'in_progress').length} in progress`,
      icon: Map,          color: ACCENT,    bg: 'rgba(16,185,129,0.15)', path: '/roadmap'
    },
  ]

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ backgroundColor: '#242424' }}>
      <TopBar
        title={`${greeting}, ${firstName}`}
        subtitle="Association Trimegiste · Internal Hub"
      />

      <div className="flex-1 overflow-y-auto p-7 space-y-6">

        {/* Hero */}
        <div
          className="rounded-lg px-8 py-7 flex items-center justify-between relative overflow-hidden"
          style={{ background: `linear-gradient(135deg, #1a1a1a 0%, #2d2d30 60%, #1a3a2e 100%)` }}
        >
          {/* subtle grid texture */}
          <div className="absolute inset-0 opacity-5" style={{
            backgroundImage: 'linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)',
            backgroundSize: '32px 32px'
          }}/>

          <div className="relative">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-bold uppercase tracking-widest px-2.5 py-1 rounded-full"
                style={{ background: '#2d4a3e', color: ACCENT }}>
                Youth &amp; Education NGO
              </span>
            </div>
            <h2 className="text-white text-2xl font-black mb-1 tracking-tight">
              Association Trimegiste
            </h2>
            <p className="text-sm font-medium" style={{ color: '#8e8e93' }}>
              Transnationalising · Fundraising · Building community impact
            </p>
          </div>

          <div className="relative hidden md:flex items-center gap-8">
            {[
              { label: 'Members',   val: members.length },
              { label: 'Documents', val: documents.length },
              { label: 'Tasks',     val: activeTasks.length },
            ].map(({ label, val }, i, arr) => (
              <div key={label} className="flex items-center gap-8">
                <div className="text-center">
                  <p className="text-white text-3xl font-black leading-none">{val}</p>
                  <p className="text-xs font-semibold mt-1" style={{ color: '#8e8e93' }}>{label}</p>
                </div>
                {i < arr.length - 1 && (
                  <div className="w-px h-8" style={{ backgroundColor: '#3a3a3c' }} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-4 gap-4">
          {stats.map(({ label, value, sub, icon: Icon, color, bg, path }) => (
            <button
              key={label}
              onClick={() => navigate(path)}
              className="rounded-lg p-5 text-left transition-all group"
              style={{ backgroundColor: '#2c2c2e', border: '1px solid #3a3a3c' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = color; e.currentTarget.style.boxShadow = `0 4px 20px ${color}22` }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#3a3a3c'; e.currentTarget.style.boxShadow = 'none' }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-md flex items-center justify-center" style={{ backgroundColor: bg }}>
                  <Icon size={18} style={{ color }} />
                </div>
                <ArrowUpRight size={14} style={{ color: '#c7c7cc' }} className="group-hover:text-gray-500 transition-colors mt-0.5" />
              </div>
              <p className="text-3xl font-black leading-none mb-1.5" style={{ color: CHARCOAL }}>{value}</p>
              <p className="text-sm font-bold" style={{ color: CHARCOAL }}>{label}</p>
              <p className="text-xs mt-0.5 truncate" style={{ color: '#8e8e93' }}>{sub}</p>
            </button>
          ))}
        </div>

        {/* Middle row */}
        <div className="grid grid-cols-3 gap-5">

          {/* My tasks */}
          <div className="col-span-2 rounded-lg overflow-hidden" style={{ backgroundColor: '#2c2c2e', border: '1px solid #3a3a3c' }}>
            <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid #3a3a3c' }}>
              <div className="flex items-center gap-2">
                <CheckSquare size={16} style={{ color: ACCENT }} />
                <h2 className="font-bold text-sm" style={{ color: CHARCOAL }}>My Open Tasks</h2>
              </div>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                style={{ background: '#ecfdf5', color: ACCENT }}>
                {myTasks.length}
              </span>
            </div>

            {myTasks.length === 0 ? (
              <div className="py-14 text-center">
                <p className="text-sm font-semibold" style={{ color: '#aeaeb2' }}>No tasks assigned to you right now</p>
              </div>
            ) : (
              <div>
                {myTasks.slice(0, 6).map(task => (
                  <div
                    key={task.id}
                    className="flex items-center gap-4 px-6 py-3 transition-colors"
                    style={{ borderBottom: '1px solid #3a3a3c' }}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = '#3a3a3c'}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = ''}
                  >
                    <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: ACCENT }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate" style={{ color: CHARCOAL }}>{task.title}</p>
                      {task.dueDate && (
                        <p className="text-xs flex items-center gap-1 mt-0.5" style={{ color: '#aeaeb2' }}>
                          <Clock size={10} /> Due {formatShortDate(task.dueDate)}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${STATUS_COLORS[task.status]}`}>
                        {task.status?.replace('_', ' ')}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${PRIORITY_COLORS[task.priority]}`}>
                        {task.priority}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming events */}
          <div className="rounded-lg overflow-hidden" style={{ backgroundColor: '#2c2c2e', border: '1px solid #3a3a3c' }}>
            <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid #3a3a3c' }}>
              <div className="flex items-center gap-2">
                <CalendarDays size={16} style={{ color: ACCENT }} />
                <h2 className="font-bold text-sm" style={{ color: CHARCOAL }}>Upcoming Events</h2>
              </div>
              <button onClick={() => navigate('/events')} className="text-xs font-bold" style={{ color: ACCENT }}>
                See all
              </button>
            </div>
            <div className="p-4 space-y-2">
              {upcomingEvents.length === 0 ? (
                <p className="text-center py-10 text-sm font-medium" style={{ color: '#aeaeb2' }}>No upcoming events</p>
              ) : upcomingEvents.map(e => {
                const d     = new Date(e.date + 'T00:00:00')
                const color = EVENT_COLORS[e.type] || ACCENT
                return (
                  <div key={e.id} className="flex items-center gap-3 p-2.5 rounded-md transition-colors"
                    onMouseEnter={ev => ev.currentTarget.style.backgroundColor = '#3a3a3c'}
                    onMouseLeave={ev => ev.currentTarget.style.backgroundColor = ''}>
                    <div className="w-10 h-10 rounded-md flex flex-col items-center justify-center shrink-0 text-white"
                      style={{ backgroundColor: color }}>
                      <span className="text-xs font-bold leading-none" style={{ fontSize: 9 }}>
                        {d.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase()}
                      </span>
                      <span className="text-base font-black leading-none">{d.getDate()}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate" style={{ color: CHARCOAL }}>{e.title}</p>
                      <p className="text-xs truncate capitalize" style={{ color: '#8e8e93' }}>
                        {e.type}{e.location ? ` · ${e.location}` : ''}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Bottom row */}
        <div className="grid grid-cols-3 gap-5">

          {/* Announcements */}
          <div className="col-span-2 rounded-lg overflow-hidden" style={{ backgroundColor: '#2c2c2e', border: '1px solid #3a3a3c' }}>
            <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid #3a3a3c' }}>
              <div className="flex items-center gap-2">
                <Megaphone size={16} style={{ color: '#f59e0b' }} />
                <h2 className="font-bold text-sm" style={{ color: CHARCOAL }}>Announcements</h2>
              </div>
              <button onClick={() => navigate('/announcements')} className="text-xs font-bold" style={{ color: ACCENT }}>
                See all
              </button>
            </div>
            {announcements.length === 0 ? (
              <p className="text-center py-10 text-sm font-medium" style={{ color: '#aeaeb2' }}>No announcements yet</p>
            ) : (
              announcements.map(a => {
                const cat = CAT_STYLES[a.category] || CAT_STYLES.general
                return (
                  <div key={a.id} className="flex items-start gap-4 px-6 py-4 transition-colors"
                    style={{ borderBottom: '1px solid #3a3a3c' }}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = '#3a3a3c'}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = ''}>
                    <div className="w-2 h-2 rounded-full mt-2 shrink-0" style={{ backgroundColor: cat.dot }} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-bold truncate" style={{ color: CHARCOAL }}>{a.title}</p>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 capitalize"
                          style={{ backgroundColor: cat.badge, color: cat.badgeText }}>
                          {a.category}
                        </span>
                      </div>
                      <p className="text-xs truncate" style={{ color: '#8e8e93' }}>{a.content}</p>
                      <p className="text-xs mt-1" style={{ color: '#aeaeb2' }}>
                        {formatRelative(a.createdAt)} · {a.authorName}
                      </p>
                    </div>
                  </div>
                )
              })
            )}
          </div>

          {/* Roadmap */}
          <div className="rounded-lg overflow-hidden" style={{ backgroundColor: '#2c2c2e', border: '1px solid #3a3a3c' }}>
            <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid #3a3a3c' }}>
              <div className="flex items-center gap-2">
                <TrendingUp size={16} style={{ color: ACCENT }} />
                <h2 className="font-bold text-sm" style={{ color: CHARCOAL }}>Roadmap</h2>
              </div>
              <button onClick={() => navigate('/roadmap')} className="text-xs font-bold" style={{ color: ACCENT }}>
                See all
              </button>
            </div>
            <div className="p-4 space-y-3">
              {milestones.length === 0 ? (
                <p className="text-center py-10 text-sm font-medium" style={{ color: '#aeaeb2' }}>No milestones yet</p>
              ) : milestones.slice(0, 3).map((m, i) => (
                <div key={m.id} className="p-3 rounded-md" style={{ border: '1px solid #3a3a3c' }}>
                  <div className="flex items-center gap-2 mb-2.5">
                    <div className="w-5 h-5 rounded-md flex items-center justify-center text-xs font-black shrink-0"
                      style={{ backgroundColor: '#d4af37', color: '#1a1400' }}>
                      {i + 1}
                    </div>
                    <p className="text-sm font-semibold truncate" style={{ color: CHARCOAL }}>{m.title}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 rounded-full h-1.5" style={{ backgroundColor: '#3a3a3c' }}>
                      <div className="h-1.5 rounded-full transition-all"
                        style={{ width: `${m.progress || 0}%`, backgroundColor: '#d4af37' }} />
                    </div>
                    <span className="text-xs font-bold" style={{ color: '#8e8e93' }}>{m.progress || 0}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
