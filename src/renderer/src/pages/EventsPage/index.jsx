import { useState, useMemo } from 'react'
import { query, orderBy } from 'firebase/firestore'
import {
  CalendarDays, Plus, X, MapPin, Clock, Users,
  CheckCircle2, XCircle, Trash2, Calendar
} from 'lucide-react'
import { useFirestoreQuery } from '../../hooks/useFirestore'
import { eventsCol } from '../../firebase/firestore'
import { useAuth } from '../../contexts/AuthContext'
import {
  createEvent,
  deleteEvent,
  rsvpGoing,
  rsvpDecline
} from '../../services/events.service'
import TopBar from '../../components/layout/TopBar'
import toast from 'react-hot-toast'

const ACCENT = '#10b981'
const CHARCOAL = '#f2f2f7'
const BG = '#242424'
const BORDER = '#3a3a3c'
const MUTED = '#8e8e93'
const DIM = '#aeaeb2'

const EVENT_TYPES = [
  { value: 'meeting', label: 'Meeting', color: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500' },
  { value: 'fundraising', label: 'Fundraising', color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
  { value: 'volunteering', label: 'Volunteering', color: 'bg-orange-100 text-orange-700', dot: 'bg-orange-500' },
  { value: 'workshop', label: 'Workshop', color: 'bg-teal-100 text-teal-700', dot: 'bg-teal-500' },
  { value: 'social', label: 'Social', color: 'bg-pink-100 text-pink-700', dot: 'bg-pink-500' },
  { value: 'other', label: 'Other', color: 'bg-gray-100 text-gray-700', dot: 'bg-gray-400' }
]

function getTypeMeta(value) {
  return EVENT_TYPES.find((t) => t.value === value) || EVENT_TYPES[0]
}

function formatEventDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })
}

function isUpcoming(dateStr) {
  if (!dateStr) return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return new Date(dateStr + 'T00:00:00') >= today
}

export default function EventsPage() {
  const { profile } = useAuth()
  const [showForm, setShowForm] = useState(false)
  const [tab, setTab] = useState('upcoming')
  const isAdmin = profile?.role === 'admin'
  const [newBtnHovered, setNewBtnHovered] = useState(false)

  const { data: events, loading } = useFirestoreQuery(
    useMemo(() => query(eventsCol, orderBy('date', 'asc')), [])
  )

  const upcoming = events.filter((e) => isUpcoming(e.date))
  const past = events.filter((e) => !isUpcoming(e.date))
  const displayed = tab === 'upcoming' ? upcoming : past

  async function handleDelete(id) {
    try {
      await deleteEvent(id)
      toast.success('Event deleted')
    } catch {
      toast.error('Failed to delete event')
    }
  }

  async function handleRsvp(id, going) {
    try {
      if (going) {
        await rsvpGoing(id, profile.uid)
        toast.success('Marked as going!')
      } else {
        await rsvpDecline(id, profile.uid)
        toast.success('Marked as not going')
      }
    } catch {
      toast.error('Failed to update RSVP')
    }
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <TopBar
        title="Events"
        actions={
          isAdmin && (
            <button
              onClick={() => setShowForm(true)}
              onMouseEnter={() => setNewBtnHovered(true)}
              onMouseLeave={() => setNewBtnHovered(false)}
              className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-md transition-colors"
              style={{ backgroundColor: newBtnHovered ? '#059669' : ACCENT, color: '#fff' }}
            >
              <Plus size={16} />
              New Event
            </button>
          )
        }
      />

      {/* Tabs */}
      <div className="px-6 pt-4 flex gap-1" style={{ borderBottom: `1px solid ${BORDER}` }}>
        {['upcoming', 'past'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="px-4 py-2 text-sm font-medium rounded-t-md transition-colors capitalize"
            style={
              tab === t
                ? { color: ACCENT, borderBottom: `2px solid ${ACCENT}`, marginBottom: '-1px' }
                : { color: MUTED }
            }
          >
            {t} {t === 'upcoming' ? `(${upcoming.length})` : `(${past.length})`}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4" style={{ backgroundColor: BG }}>
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-4 border-t-transparent rounded-full animate-spin" style={{ borderColor: ACCENT, borderTopColor: 'transparent' }} />
          </div>
        ) : displayed.length === 0 ? (
          <div className="text-center py-20" style={{ color: DIM }}>
            <Calendar size={48} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium" style={{ color: MUTED }}>
              {tab === 'upcoming' ? 'No upcoming events' : 'No past events'}
            </p>
            {tab === 'upcoming' && isAdmin && (
              <p className="text-sm mt-1">Click "New Event" to schedule one</p>
            )}
          </div>
        ) : (
          displayed.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              userId={profile?.uid}
              isAdmin={isAdmin}
              onDelete={handleDelete}
              onRsvp={handleRsvp}
            />
          ))
        )}
      </div>

      {showForm && (
        <EventFormModal
          profile={profile}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  )
}

function EventCard({ event, userId, isAdmin, onDelete, onRsvp }) {
  const meta = getTypeMeta(event.type)
  const going = event.attendees?.includes(userId)
  const declined = event.declines?.includes(userId)
  const past = !isUpcoming(event.date)

  return (
    <div className="rounded-md p-5 flex gap-5" style={{ backgroundColor: '#2c2c2e', border: `1px solid ${BORDER}` }}>
      {/* Date block */}
      <div className="shrink-0 w-14 flex flex-col items-center justify-start pt-0.5">
        <span className="text-xs font-semibold uppercase" style={{ color: ACCENT }}>
          {event.date ? new Date(event.date + 'T00:00:00').toLocaleDateString('en-GB', { month: 'short' }) : ''}
        </span>
        <span className="text-3xl font-bold leading-tight" style={{ color: CHARCOAL }}>
          {event.date ? new Date(event.date + 'T00:00:00').getDate() : ''}
        </span>
        <span className="text-xs" style={{ color: DIM }}>
          {event.date ? new Date(event.date + 'T00:00:00').getFullYear() : ''}
        </span>
      </div>

      {/* Divider */}
      <div className={`w-px self-stretch ${meta.dot} opacity-40`} />

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${meta.color}`}>
                {meta.label}
              </span>
              {past && (
                <span className="text-xs font-medium" style={{ color: DIM }}>Past event</span>
              )}
            </div>
            <h3 className="font-semibold text-base" style={{ color: CHARCOAL }}>{event.title}</h3>
            {event.description && (
              <p className="text-sm mt-1 line-clamp-2" style={{ color: MUTED }}>{event.description}</p>
            )}
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
              {event.time && (
                <span className="flex items-center gap-1 text-xs" style={{ color: MUTED }}>
                  <Clock size={12} /> {event.time}
                </span>
              )}
              {event.location && (
                <span className="flex items-center gap-1 text-xs" style={{ color: MUTED }}>
                  <MapPin size={12} /> {event.location}
                </span>
              )}
              <span className="flex items-center gap-1 text-xs" style={{ color: MUTED }}>
                <Users size={12} /> {event.attendees?.length || 0} going
              </span>
            </div>
          </div>

          {isAdmin && (
            <button
              onClick={() => onDelete(event.id)}
              className="p-2 rounded-md transition-colors shrink-0"
              style={{ color: DIM }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#dc2626'; e.currentTarget.style.backgroundColor = '#fef2f2' }}
              onMouseLeave={(e) => { e.currentTarget.style.color = DIM; e.currentTarget.style.backgroundColor = 'transparent' }}
              title="Delete event"
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>

        {/* RSVP */}
        {!past && (
          <div className="flex items-center gap-2 mt-3 pt-3" style={{ borderTop: `1px solid ${BORDER}` }}>
            <span className="text-xs mr-1" style={{ color: DIM }}>RSVP:</span>
            <button
              onClick={() => onRsvp(event.id, true)}
              className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md transition-colors ${
                going
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-emerald-50 hover:text-emerald-700'
              }`}
            >
              <CheckCircle2 size={13} />
              Going
            </button>
            <button
              onClick={() => onRsvp(event.id, false)}
              className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md transition-colors ${
                declined
                  ? 'bg-red-100 text-red-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-700'
              }`}
            >
              <XCircle size={13} />
              Not going
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function EventFormModal({ profile, onClose }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    location: '',
    type: 'meeting'
  })
  const [saving, setSaving] = useState(false)
  const [submitBtnHovered, setSubmitBtnHovered] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.title.trim() || !form.date) return
    setSaving(true)
    try {
      await createEvent({
        ...form,
        authorId: profile.uid,
        authorName: profile.displayName
      })
      toast.success('Event created')
      onClose()
    } catch {
      toast.error('Failed to create event')
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="rounded-md shadow-2xl w-full max-w-lg" style={{ backgroundColor: '#2c2c2e' }}>
        <div className="flex items-center justify-between p-5" style={{ borderBottom: `1px solid ${BORDER}` }}>
          <h2 className="font-semibold" style={{ color: CHARCOAL }}>New Event</h2>
          <button onClick={onClose} className="p-2 rounded-md" style={{ color: MUTED }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#3a3a3c')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: MUTED }}>TITLE *</label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Event title..."
              required
              className="w-full rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: MUTED }}>DESCRIPTION</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What's this event about?"
              rows={3}
              className="w-full rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
              style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: MUTED }}>DATE *</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
                className="w-full rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: MUTED }}>TIME</label>
              <input
                type="time"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="w-full rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: MUTED }}>LOCATION</label>
              <input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Address or online link..."
                className="w-full rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: MUTED }}>TYPE</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
              >
                {EVENT_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              disabled={saving}
              onMouseEnter={() => setSubmitBtnHovered(true)}
              onMouseLeave={() => setSubmitBtnHovered(false)}
              className="flex-1 text-sm font-medium py-2.5 rounded-md disabled:opacity-60 transition-colors"
              style={{ backgroundColor: submitBtnHovered ? '#059669' : ACCENT, color: '#fff' }}
            >
              {saving ? 'Creating...' : 'Create Event'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm rounded-md"
              style={{ border: `1px solid ${BORDER}`, color: CHARCOAL }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#3a3a3c')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
