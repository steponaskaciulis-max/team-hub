import { useState, useMemo } from 'react'
import { query, orderBy } from 'firebase/firestore'
import { Megaphone, Pin, PinOff, Trash2, Plus, X, AlertCircle, Info, Star, Bell } from 'lucide-react'
import { useFirestoreQuery } from '../../hooks/useFirestore'
import { announcementsCol } from '../../firebase/firestore'
import { useAuth } from '../../contexts/AuthContext'
import {
  createAnnouncement,
  deleteAnnouncement,
  togglePin
} from '../../services/announcements.service'
import { formatRelative } from '../../utils/formatters'
import TopBar from '../../components/layout/TopBar'
import toast from 'react-hot-toast'

const ACCENT = '#10b981'
const CHARCOAL = '#f2f2f7'
const BG = '#242424'
const BORDER = '#3a3a3c'
const MUTED = '#8e8e93'
const DIM = '#aeaeb2'

const CATEGORIES = [
  { value: 'general', label: 'General', color: 'bg-gray-100 text-gray-700', icon: Bell },
  { value: 'important', label: 'Important', color: 'bg-red-100 text-red-700', icon: AlertCircle },
  { value: 'event', label: 'Event', color: 'bg-blue-100 text-blue-700', icon: Star },
  { value: 'update', label: 'Update', color: 'bg-emerald-100 text-emerald-700', icon: Info }
]

function getCategoryMeta(value) {
  return CATEGORIES.find((c) => c.value === value) || CATEGORIES[0]
}

export default function AnnouncementsPage() {
  const { profile } = useAuth()
  const [showForm, setShowForm] = useState(false)
  const isAdmin = profile?.role === 'admin'
  const [newBtnHovered, setNewBtnHovered] = useState(false)

  const { data: announcements, loading } = useFirestoreQuery(
    useMemo(() => query(announcementsCol, orderBy('createdAt', 'desc')), [])
  )

  const pinned = announcements.filter((a) => a.pinned)
  const unpinned = announcements.filter((a) => !a.pinned)

  async function handleDelete(id) {
    try {
      await deleteAnnouncement(id)
      toast.success('Announcement deleted')
    } catch {
      toast.error('Failed to delete')
    }
  }

  async function handleTogglePin(id, currentPinned) {
    try {
      await togglePin(id, currentPinned)
      toast.success(currentPinned ? 'Unpinned' : 'Pinned to top')
    } catch {
      toast.error('Failed to update')
    }
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <TopBar
        title="Announcements"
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
              New Announcement
            </button>
          )
        }
      />

      <div className="flex-1 overflow-y-auto p-6 space-y-6" style={{ backgroundColor: BG }}>
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-4 border-t-transparent rounded-full animate-spin" style={{ borderColor: ACCENT, borderTopColor: 'transparent' }} />
          </div>
        ) : announcements.length === 0 ? (
          <div className="text-center py-20" style={{ color: DIM }}>
            <Megaphone size={48} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium" style={{ color: MUTED }}>No announcements yet</p>
            {isAdmin && (
              <p className="text-sm mt-1">Click "New Announcement" to post one</p>
            )}
          </div>
        ) : (
          <>
            {pinned.length > 0 && (
              <section>
                <h2 className="text-xs font-semibold uppercase tracking-wider mb-3 flex items-center gap-1.5" style={{ color: MUTED }}>
                  <Pin size={12} /> Pinned
                </h2>
                <div className="space-y-3">
                  {pinned.map((a) => (
                    <AnnouncementCard
                      key={a.id}
                      announcement={a}
                      isAdmin={isAdmin}
                      onDelete={handleDelete}
                      onTogglePin={handleTogglePin}
                    />
                  ))}
                </div>
              </section>
            )}

            {unpinned.length > 0 && (
              <section>
                {pinned.length > 0 && (
                  <h2 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: MUTED }}>
                    All Announcements
                  </h2>
                )}
                <div className="space-y-3">
                  {unpinned.map((a) => (
                    <AnnouncementCard
                      key={a.id}
                      announcement={a}
                      isAdmin={isAdmin}
                      onDelete={handleDelete}
                      onTogglePin={handleTogglePin}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>

      {showForm && (
        <AnnouncementFormModal
          profile={profile}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  )
}

function AnnouncementCard({ announcement, isAdmin, onDelete, onTogglePin }) {
  const meta = getCategoryMeta(announcement.category)
  const Icon = meta.icon

  return (
    <div
      className="rounded-lg p-5"
      style={{
        backgroundColor: '#2c2c2e',
        border: announcement.pinned ? `1px solid ${ACCENT}` : `1px solid ${BORDER}`,
        boxShadow: announcement.pinned ? '0 1px 4px rgba(16,185,129,0.08)' : 'none'
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full ${meta.color}`}>
              <Icon size={11} />
              {meta.label}
            </span>
            {announcement.pinned && (
              <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full" style={{ backgroundColor: '#ecfdf5', color: ACCENT }}>
                <Pin size={10} /> Pinned
              </span>
            )}
          </div>
          <h3 className="font-semibold text-base mb-1" style={{ color: CHARCOAL }}>{announcement.title}</h3>
          <p className="text-sm whitespace-pre-wrap leading-relaxed" style={{ color: MUTED }}>{announcement.content}</p>
          <p className="text-xs mt-3" style={{ color: DIM }}>
            Posted by <span className="font-medium" style={{ color: MUTED }}>{announcement.authorName}</span>
            {' · '}
            {formatRelative(announcement.createdAt)}
          </p>
        </div>

        {isAdmin && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => onTogglePin(announcement.id, announcement.pinned)}
              className="p-2 rounded-md transition-colors"
              style={{ color: DIM }}
              onMouseEnter={(e) => { e.currentTarget.style.color = ACCENT; e.currentTarget.style.backgroundColor = '#ecfdf5' }}
              onMouseLeave={(e) => { e.currentTarget.style.color = DIM; e.currentTarget.style.backgroundColor = 'transparent' }}
              title={announcement.pinned ? 'Unpin' : 'Pin to top'}
            >
              {announcement.pinned ? <PinOff size={15} /> : <Pin size={15} />}
            </button>
            <button
              onClick={() => onDelete(announcement.id)}
              className="p-2 rounded-md transition-colors"
              style={{ color: DIM }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#dc2626'; e.currentTarget.style.backgroundColor = '#fef2f2' }}
              onMouseLeave={(e) => { e.currentTarget.style.color = DIM; e.currentTarget.style.backgroundColor = 'transparent' }}
              title="Delete"
            >
              <Trash2 size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function AnnouncementFormModal({ profile, onClose }) {
  const [form, setForm] = useState({ title: '', content: '', category: 'general', pinned: false })
  const [saving, setSaving] = useState(false)
  const [submitBtnHovered, setSubmitBtnHovered] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.title.trim() || !form.content.trim()) return
    setSaving(true)
    try {
      await createAnnouncement({
        ...form,
        authorId: profile.uid,
        authorName: profile.displayName
      })
      toast.success('Announcement posted')
      onClose()
    } catch {
      toast.error('Failed to post announcement')
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="rounded-lg shadow-2xl w-full max-w-lg" style={{ backgroundColor: '#2c2c2e' }}>
        <div className="flex items-center justify-between p-5" style={{ borderBottom: `1px solid ${BORDER}` }}>
          <h2 className="font-semibold" style={{ color: CHARCOAL }}>New Announcement</h2>
          <button onClick={onClose} className="p-2 rounded-md" style={{ color: MUTED }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#3a3a3c')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: MUTED }}>TITLE</label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Announcement title..."
              required
              className="w-full rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: MUTED }}>CONTENT</label>
            <textarea
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="Write your announcement..."
              rows={4}
              required
              className="w-full rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
              style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: MUTED }}>CATEGORY</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={form.pinned}
                  onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
                  className="w-4 h-4 accent-emerald-600"
                />
                <span className="text-sm" style={{ color: CHARCOAL }}>Pin to top</span>
              </label>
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
              {saving ? 'Posting...' : 'Post Announcement'}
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
