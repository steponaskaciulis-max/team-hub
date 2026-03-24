import { useState, useMemo } from 'react'
import { query, orderBy } from 'firebase/firestore'
import { Search, UserPlus, X, Edit2, Shield } from 'lucide-react'
import { useFirestoreQuery } from '../../hooks/useFirestore'
import { usersCol } from '../../firebase/firestore'
import { useAuth } from '../../contexts/AuthContext'
import { updateMember, updateMemberRole } from '../../services/members.service'
import { getInitials, getAvatarColor, ROLE_COLORS, formatRelative } from '../../utils/formatters'
import TopBar from '../../components/layout/TopBar'
import toast from 'react-hot-toast'

const ACCENT = '#10b981'
const CHARCOAL = '#f2f2f7'
const BG = '#242424'
const BORDER = '#3a3a3c'
const MUTED = '#8e8e93'
const DIM = '#aeaeb2'

export default function MembersPage() {
  const { profile } = useAuth()
  const [search, setSearch] = useState('')
  const [selectedMember, setSelectedMember] = useState(null)
  const [editing, setEditing] = useState(false)

  const { data: members, loading } = useFirestoreQuery(
    useMemo(() => query(usersCol, orderBy('displayName')), [])
  )

  const filtered = members.filter((m) =>
    m.displayName?.toLowerCase().includes(search.toLowerCase()) ||
    m.email?.toLowerCase().includes(search.toLowerCase()) ||
    m.department?.toLowerCase().includes(search.toLowerCase())
  )

  const isAdmin = profile?.role === 'admin'

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <TopBar
        title="Members"
        actions={
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: DIM }} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search members..."
                className="pl-9 pr-4 py-2 text-sm rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 w-52"
                style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
              />
            </div>
          </div>
        }
      />

      <div className="flex-1 overflow-y-auto p-6" style={{ backgroundColor: BG }}>
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-4 border-t-transparent rounded-full animate-spin" style={{ borderColor: ACCENT, borderTopColor: 'transparent' }} />
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {filtered.map((member) => (
              <MemberCard
                key={member.id}
                member={member}
                onClick={() => { setSelectedMember(member); setEditing(false) }}
              />
            ))}
            {filtered.length === 0 && (
              <div className="col-span-3 text-center py-16" style={{ color: DIM }}>
                <Search size={40} className="mx-auto mb-3 opacity-40" />
                <p>No members found</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Member Detail Slide-over */}
      {selectedMember && (
        <MemberDrawer
          member={selectedMember}
          isAdmin={isAdmin}
          isSelf={selectedMember.id === profile?.uid}
          editing={editing}
          onEdit={() => setEditing(true)}
          onClose={() => { setSelectedMember(null); setEditing(false) }}
          onSave={async (data) => {
            try {
              await updateMember(selectedMember.id, data)
              toast.success('Profile updated')
              setEditing(false)
            } catch {
              toast.error('Failed to update profile')
            }
          }}
          onRoleChange={async (role) => {
            try {
              await updateMemberRole(selectedMember.id, role)
              toast.success('Role updated')
            } catch {
              toast.error('Failed to update role')
            }
          }}
        />
      )}
    </div>
  )
}

function MemberCard({ member, onClick }) {
  const [hovered, setHovered] = useState(false)

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="text-left transition-all group"
      style={{
        backgroundColor: '#2c2c2e',
        border: `1px solid ${hovered ? ACCENT : BORDER}`,
        borderRadius: '8px',
        padding: '20px',
        boxShadow: hovered ? '0 4px 12px rgba(0,0,0,0.08)' : 'none',
        display: 'block',
        width: '100%'
      }}
    >
      <div className="flex items-start gap-4">
        <div className="relative shrink-0">
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg ${getAvatarColor(member.displayName)}`}
          >
            {getInitials(member.displayName)}
          </div>
          <span
            className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white ${
              member.isOnline ? 'bg-emerald-500' : 'bg-gray-300'
            }`}
          />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold truncate" style={{ color: CHARCOAL }}>{member.displayName}</p>
          <p className="text-sm truncate" style={{ color: MUTED }}>{member.jobTitle || member.email}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${ROLE_COLORS[member.role]}`}>
              {member.role}
            </span>
            {member.department && (
              <span className="text-xs truncate" style={{ color: DIM }}>{member.department}</span>
            )}
          </div>
        </div>
      </div>
    </button>
  )
}

function MemberDrawer({ member, isAdmin, isSelf, editing, onEdit, onClose, onSave, onRoleChange }) {
  const [form, setForm] = useState({
    displayName: member.displayName || '',
    jobTitle: member.jobTitle || '',
    department: member.department || '',
    phone: member.phone || '',
    bio: member.bio || ''
  })
  const [saving, setSaving] = useState(false)
  const [saveBtnHovered, setSaveBtnHovered] = useState(false)

  async function handleSave() {
    setSaving(true)
    await onSave(form)
    setSaving(false)
  }

  return (
    <div className="fixed inset-0 z-40 flex">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative ml-auto w-96 h-full shadow-xl flex flex-col overflow-y-auto" style={{ backgroundColor: '#2c2c2e' }}>
        {/* Header */}
        <div className="flex items-center justify-between p-5" style={{ borderBottom: `1px solid ${BORDER}` }}>
          <h2 className="font-semibold" style={{ color: CHARCOAL }}>Member Profile</h2>
          <div className="flex items-center gap-2">
            {(isAdmin || isSelf) && !editing && (
              <button onClick={onEdit} className="p-2 rounded-md" style={{ color: MUTED }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#3a3a3c')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                <Edit2 size={16} />
              </button>
            )}
            <button onClick={onClose} className="p-2 rounded-md" style={{ color: MUTED }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#3a3a3c')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-5">
          {/* Avatar & Status */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <div
                className={`w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-xl ${getAvatarColor(member.displayName)}`}
              >
                {getInitials(member.displayName)}
              </div>
              <span
                className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-white ${
                  member.isOnline ? 'bg-emerald-500' : 'bg-gray-300'
                }`}
              />
            </div>
            <div>
              <p className="font-bold text-lg" style={{ color: CHARCOAL }}>{member.displayName}</p>
              <p className="text-sm" style={{ color: MUTED }}>{member.isOnline ? 'Online' : `Last seen ${formatRelative(member.lastSeen)}`}</p>
            </div>
          </div>

          {/* Role */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: MUTED }}>ACCESS LEVEL</label>
            {isAdmin && !isSelf ? (
              <select
                value={member.role}
                onChange={(e) => onRoleChange(e.target.value)}
                className="w-full rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
              >
                <option value="admin">Admin</option>
                <option value="member">Member</option>
                <option value="viewer">Viewer</option>
              </select>
            ) : (
              <span className={`text-sm px-3 py-1 rounded-full font-medium capitalize ${ROLE_COLORS[member.role]}`}>
                {member.role}
              </span>
            )}
          </div>

          {/* Email (read-only) */}
          <InfoRow label="EMAIL" value={member.email} />

          {/* Editable fields */}
          {editing ? (
            <div className="space-y-3">
              <EditField label="FULL NAME" value={form.displayName} onChange={(v) => setForm({ ...form, displayName: v })} />
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: MUTED }}>POSITION</label>
                <select
                  value={form.jobTitle}
                  onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
                  className="w-full rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
                >
                  <option value="">— Select position —</option>
                  <option value="President">President</option>
                  <option value="Vice President">Vice President</option>
                  <option value="Secretary">Secretary</option>
                  <option value="Treasurer">Treasurer</option>
                  <option value="PR Director">PR Director</option>
                  <option value="Fundraising Director">Fundraising Director</option>
                  <option value="Events Coordinator">Events Coordinator</option>
                  <option value="Member">Member</option>
                </select>
              </div>
              <EditField label="DEPARTMENT / TEAM" value={form.department} onChange={(v) => setForm({ ...form, department: v })} />
              <EditField label="PHONE" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: MUTED }}>BIO</label>
                <textarea
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  rows={3}
                  className="w-full rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                  style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  onMouseEnter={() => setSaveBtnHovered(true)}
                  onMouseLeave={() => setSaveBtnHovered(false)}
                  className="flex-1 text-sm font-medium py-2 rounded-md disabled:opacity-60"
                  style={{ backgroundColor: saveBtnHovered ? '#059669' : ACCENT, color: '#fff' }}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  onClick={() => onClose()}
                  className="px-4 py-2 text-sm rounded-md"
                  style={{ border: `1px solid ${BORDER}`, color: CHARCOAL }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#3a3a3c')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <InfoRow label="JOB TITLE" value={member.jobTitle} />
              <InfoRow label="DEPARTMENT" value={member.department} />
              <InfoRow label="PHONE" value={member.phone} />
              {member.bio && (
                <div>
                  <label className="block text-xs font-medium mb-1" style={{ color: MUTED }}>BIO</label>
                  <p className="text-sm" style={{ color: CHARCOAL }}>{member.bio}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function InfoRow({ label, value }) {
  if (!value) return null
  return (
    <div>
      <label className="block text-xs font-medium mb-1" style={{ color: MUTED }}>{label}</label>
      <p className="text-sm" style={{ color: CHARCOAL }}>{value}</p>
    </div>
  )
}

function EditField({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-xs font-medium mb-1.5" style={{ color: MUTED }}>{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
      />
    </div>
  )
}
