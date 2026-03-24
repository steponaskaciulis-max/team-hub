import { useState, useMemo } from 'react'
import { query, orderBy } from 'firebase/firestore'
import {
  Plus, X, Trash2, Edit2, ChevronDown, ChevronUp,
  CheckCircle2, Circle, Euro, Calendar, Sparkles,
  Flag, Target, Map
} from 'lucide-react'
import { useFirestoreQuery } from '../../hooks/useFirestore'
import { roadmapCol, usersCol } from '../../firebase/firestore'
import { useAuth } from '../../contexts/AuthContext'
import {
  createMilestone, updateMilestone, deleteMilestone,
  toggleStep, seedRoadmap
} from '../../services/roadmap.service'
import { formatFullDate, getInitials, getAvatarColor } from '../../utils/formatters'
import TopBar from '../../components/layout/TopBar'
import toast from 'react-hot-toast'

const ACCENT = '#10b981'
const GOLD = '#d4af37'
const CHARCOAL = '#f2f2f7'
const BG = '#242424'
const BORDER = '#3a3a3c'
const MUTED = '#8e8e93'
const DIM = '#aeaeb2'

const STATUS_OPTIONS = ['planned', 'in_progress', 'completed', 'delayed']

const STATUS_META = {
  planned:     { label: 'Planned',     class: 'bg-gray-100 text-gray-600' },
  in_progress: { label: 'In Progress', class: 'bg-blue-100 text-blue-700' },
  completed:   { label: 'Completed',   class: 'bg-emerald-100 text-emerald-700' },
  delayed:     { label: 'Delayed',     class: 'bg-red-100 text-red-600' }
}

export default function RoadmapPage() {
  const { profile } = useAuth()
  const [showForm, setShowForm] = useState(false)
  const [editingMilestone, setEditingMilestone] = useState(null)
  const [seeding, setSeeding] = useState(false)
  const isAdmin = profile?.role === 'admin'
  const [newBtnHovered, setNewBtnHovered] = useState(false)

  const { data: milestones, loading } = useFirestoreQuery(
    useMemo(() => query(roadmapCol, orderBy('createdAt', 'asc')), [])
  )
  const { data: members } = useFirestoreQuery(useMemo(() => query(usersCol), []))

  const memberMap = useMemo(() => {
    const m = {}
    members.forEach((mb) => (m[mb.id] = mb))
    return m
  }, [members])

  const totalSteps = milestones.reduce((sum, m) => sum + (m.steps?.length || 0), 0)
  const doneSteps = milestones.reduce((sum, m) => sum + (m.steps?.filter((s) => s.done).length || 0), 0)
  const overallProgress = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0

  async function handleSubmit(data) {
    try {
      if (editingMilestone) {
        await updateMilestone(editingMilestone.id, data)
        toast.success('Milestone updated')
      } else {
        await createMilestone({ ...data, order: milestones.length + 1 })
        toast.success('Milestone created')
      }
      setShowForm(false)
      setEditingMilestone(null)
    } catch {
      toast.error('Failed to save milestone')
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this milestone?')) return
    try {
      await deleteMilestone(id)
      toast.success('Milestone deleted')
    } catch {
      toast.error('Failed to delete')
    }
  }

  async function handleToggleStep(milestoneId, steps, stepIndex) {
    try {
      await toggleStep(milestoneId, steps, stepIndex)
    } catch {
      toast.error('Failed to update step')
    }
  }

  async function handleSeed() {
    setSeeding(true)
    try {
      await seedRoadmap()
      toast.success('Roadmap initialised!')
    } catch {
      toast.error('Failed to initialise roadmap')
    }
    setSeeding(false)
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <TopBar
        title="Roadmap"
        actions={
          isAdmin && (
            <button
              onClick={() => { setEditingMilestone(null); setShowForm(true) }}
              onMouseEnter={() => setNewBtnHovered(true)}
              onMouseLeave={() => setNewBtnHovered(false)}
              className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg transition-colors"
              style={{ backgroundColor: newBtnHovered ? '#059669' : ACCENT, color: '#fff' }}
            >
              <Plus size={16} />
              New Milestone
            </button>
          )
        }
      />

      <div className="flex-1 overflow-y-auto p-6 space-y-6" style={{ backgroundColor: BG }}>

        {/* Overall Progress Banner */}
        {milestones.length > 0 && (
          <div className="rounded-lg p-6 text-white" style={{ background: `linear-gradient(to right, #1a1a1a, #2d2d30)` }}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-bold text-xl">Association Trimegiste</h2>
                <p className="text-sm mt-0.5" style={{ color: DIM }}>Strategic Roadmap 2026</p>
              </div>
              <div className="text-right">
                <p className="text-4xl font-bold">{overallProgress}%</p>
                <p className="text-sm" style={{ color: DIM }}>{doneSteps}/{totalSteps} steps done</p>
              </div>
            </div>
            <div className="h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}>
              <div
                className="h-2.5 rounded-full transition-all duration-700"
                style={{ width: `${overallProgress}%`, backgroundColor: GOLD }}
              />
            </div>
            <div className="flex items-center gap-6 mt-4 text-sm">
              {milestones.map((m) => (
                <div key={m.id} className="flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: GOLD }}
                  />
                  <span className="truncate max-w-[120px]" style={{ color: 'rgba(255,255,255,0.75)' }}>{m.title}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty state */}
        {!loading && milestones.length === 0 && (
          <div className="rounded-lg py-20 text-center" style={{ backgroundColor: '#2c2c2e', border: `1px solid ${BORDER}` }}>
            <Map size={48} className="mx-auto mb-4" style={{ color: DIM }} />
            <h3 className="font-semibold text-lg mb-1" style={{ color: CHARCOAL }}>Your roadmap is empty</h3>
            <p className="text-sm mb-6" style={{ color: MUTED }}>Initialise with the 3 pre-built milestones or create your own</p>
            {isAdmin && (
              <div className="flex items-center justify-center gap-3">
                <SeedButton onClick={handleSeed} seeding={seeding} />
                <button
                  onClick={() => setShowForm(true)}
                  className="flex items-center gap-2 font-medium px-5 py-2.5 rounded-lg text-sm transition-colors"
                  style={{ border: `1px solid ${BORDER}`, color: CHARCOAL }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#3a3a3c')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <Plus size={16} />
                  Create Manually
                </button>
              </div>
            )}
          </div>
        )}

        {/* Timeline */}
        {milestones.length > 0 && (
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-8 top-8 bottom-8 w-0.5 rounded-full" style={{ background: `linear-gradient(to bottom, ${GOLD}, #e8c964, #c9993a)` }} />

            <div className="space-y-6">
              {milestones.map((milestone, index) => (
                <MilestoneCard
                  key={milestone.id}
                  milestone={milestone}
                  index={index}
                  memberMap={memberMap}
                  isAdmin={isAdmin}
                  onEdit={() => { setEditingMilestone(milestone); setShowForm(true) }}
                  onDelete={() => handleDelete(milestone.id)}
                  onToggleStep={(stepIndex) => handleToggleStep(milestone.id, milestone.steps || [], stepIndex)}
                  onStatusChange={async (status) => {
                    await updateMilestone(milestone.id, { status })
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {showForm && (
        <MilestoneFormModal
          milestone={editingMilestone}
          members={members}
          onClose={() => { setShowForm(false); setEditingMilestone(null) }}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  )
}

function SeedButton({ onClick, seeding }) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      onClick={onClick}
      disabled={seeding}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="flex items-center gap-2 font-medium px-5 py-2.5 rounded-lg text-sm transition-colors disabled:opacity-60"
      style={{ backgroundColor: hovered ? '#059669' : ACCENT, color: '#fff' }}
    >
      <Sparkles size={16} />
      {seeding ? 'Initialising...' : 'Initialise Roadmap'}
    </button>
  )
}

function MilestoneCard({ milestone, index, memberMap, isAdmin, onEdit, onDelete, onToggleStep, onStatusChange }) {
  const [expanded, setExpanded] = useState(true)
  const steps = milestone.steps || []
  const doneCount = steps.filter((s) => s.done).length
  const progress = steps.length > 0 ? Math.round((doneCount / steps.length) * 100) : (milestone.progress || 0)
  const statusMeta = STATUS_META[milestone.status] || STATUS_META.planned
  const assignees = (milestone.assigneeIds || []).map((id) => memberMap[id]).filter(Boolean)

  return (
    <div className="flex gap-5 pl-0">
      {/* Node */}
      <div className="flex flex-col items-center shrink-0 z-10">
        <div
          className="w-16 h-16 rounded-lg flex items-center justify-center font-bold text-xl shadow-lg"
          style={{ backgroundColor: GOLD, color: '#1a1400' }}
        >
          {index + 1}
        </div>
      </div>

      {/* Card */}
      <div className="flex-1 rounded-lg overflow-hidden" style={{ backgroundColor: '#2c2c2e', border: `1px solid ${BORDER}` }}>
        {/* Card Header accent line */}
        <div
          className="h-1.5 w-full"
          style={{ backgroundColor: GOLD }}
        />

        <div className="p-5">
          {/* Top row */}
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                  {milestone.phase}
                </span>
              </div>
              <h3 className="text-lg font-bold" style={{ color: CHARCOAL }}>{milestone.title}</h3>
              {milestone.description && (
                <p className="text-sm mt-1 leading-relaxed" style={{ color: MUTED }}>{milestone.description}</p>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Goal badge */}
              {milestone.goal && (
                <div
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold shadow-sm"
                  style={{ backgroundColor: GOLD, color: '#1a1400' }}
                >
                  <Target size={14} />
                  €{milestone.goal.toLocaleString()}
                </div>
              )}
              {/* Status */}
              {isAdmin ? (
                <select
                  value={milestone.status}
                  onChange={(e) => onStatusChange(e.target.value)}
                  className={`text-xs px-3 py-1.5 rounded-full font-medium border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-400 ${statusMeta.class}`}
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s.replace('_', ' ')}</option>
                  ))}
                </select>
              ) : (
                <span className={`text-xs px-3 py-1.5 rounded-full font-medium capitalize ${statusMeta.class}`}>
                  {statusMeta.label}
                </span>
              )}
              {isAdmin && (
                <>
                  <button onClick={onEdit} className="p-1.5 rounded-lg transition-colors" style={{ color: MUTED }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#3a3a3c')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <Edit2 size={15} />
                  </button>
                  <button onClick={onDelete} className="p-1.5 hover:bg-red-50 rounded-lg transition-colors" style={{ color: '#f87171' }}>
                    <Trash2 size={15} />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Progress bar */}
          <div className="mb-4">
            <div className="flex items-center justify-between text-xs mb-1.5" style={{ color: MUTED }}>
              <span>{doneCount}/{steps.length} steps completed</span>
              <span className="font-semibold" style={{ color: CHARCOAL }}>{progress}%</span>
            </div>
            <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: '#3a3a3c' }}>
              <div
                className="h-2 rounded-full transition-all duration-500"
                style={{ width: `${progress}%`, backgroundColor: GOLD }}
              />
            </div>
          </div>

          {/* Dates & Assignees */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4 text-xs" style={{ color: DIM }}>
              {milestone.startDate && (
                <span className="flex items-center gap-1">
                  <Calendar size={11} />
                  {formatFullDate(milestone.startDate)} → {milestone.endDate ? formatFullDate(milestone.endDate) : '…'}
                </span>
              )}
            </div>
            <div className="flex -space-x-1">
              {assignees.slice(0, 5).map((m) => (
                <div
                  key={m.id}
                  title={m.displayName}
                  className={`w-6 h-6 rounded-full border-2 border-white flex items-center justify-center text-white text-xs font-bold ${getAvatarColor(m.displayName)}`}
                >
                  {getInitials(m.displayName)}
                </div>
              ))}
            </div>
          </div>

          {/* Steps toggle */}
          {steps.length > 0 && (
            <div>
              <button
                onClick={() => setExpanded(!expanded)}
                className="flex items-center gap-2 text-sm font-medium transition-colors mb-3"
                style={{ color: MUTED }}
                onMouseEnter={(e) => { e.currentTarget.style.color = CHARCOAL }}
                onMouseLeave={(e) => { e.currentTarget.style.color = MUTED }}
              >
                {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                {expanded ? 'Hide' : 'Show'} action steps ({steps.length})
              </button>

              {expanded && (
                <div className="space-y-2 pt-3" style={{ borderTop: `1px solid ${BORDER}` }}>
                  {steps.map((step, i) => (
                    <button
                      key={i}
                      onClick={() => isAdmin && onToggleStep(i)}
                      disabled={!isAdmin}
                      className={`w-full flex items-start gap-3 text-left p-2.5 rounded-lg transition-colors group ${
                        isAdmin ? 'cursor-pointer' : 'cursor-default'
                      } ${step.done ? 'opacity-60' : ''}`}
                      style={isAdmin ? undefined : undefined}
                      onMouseEnter={(e) => { if (isAdmin) e.currentTarget.style.backgroundColor = '#3a3a3c' }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent' }}
                    >
                      {step.done ? (
                        <CheckCircle2
                          size={17}
                          className="shrink-0 mt-0.5"
                          style={{ color: GOLD }}
                        />
                      ) : (
                        <Circle size={17} className="shrink-0 mt-0.5 transition-colors" style={{ color: '#3a3a3c' }} />
                      )}
                      <span className={`text-sm leading-snug ${step.done ? 'line-through' : ''}`} style={{ color: step.done ? DIM : CHARCOAL }}>
                        {step.text}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const PHASE_COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f97316', '#10b981', '#0ea5e9', '#f59e0b', '#ef4444']

function MilestoneFormModal({ milestone, members, onClose, onSubmit }) {
  const [loading, setLoading] = useState(false)
  const [color, setColor] = useState(milestone?.color || PHASE_COLORS[0])
  const [submitBtnHovered, setSubmitBtnHovered] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    const fd = new FormData(e.target)
    const assigneeIds = Array.from(
      e.target.querySelectorAll('input[name="assignee"]:checked')
    ).map((el) => el.value)

    await onSubmit({
      title: fd.get('title'),
      description: fd.get('description'),
      phase: fd.get('phase'),
      status: fd.get('status'),
      goal: fd.get('goal') ? Number(fd.get('goal')) : null,
      goalLabel: fd.get('goal') ? `€${fd.get('goal')}` : null,
      progress: Number(fd.get('progress')) || 0,
      startDate: fd.get('startDate') ? new Date(fd.get('startDate')) : null,
      endDate: fd.get('endDate') ? new Date(fd.get('endDate')) : null,
      assigneeIds,
      steps: [],
      color
    })
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative rounded-lg shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto" style={{ backgroundColor: '#2c2c2e' }}>
        <div className="flex items-center justify-between p-5 sticky top-0 z-10" style={{ backgroundColor: '#2c2c2e', borderBottom: `1px solid ${BORDER}` }}>
          <h2 className="font-semibold" style={{ color: CHARCOAL }}>
            {milestone ? 'Edit Milestone' : 'New Milestone'}
          </h2>
          <button onClick={onClose} className="p-1 rounded" style={{ color: MUTED }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#3a3a3c')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: CHARCOAL }}>Title *</label>
            <input
              name="title"
              required
              defaultValue={milestone?.title}
              placeholder="Milestone title"
              className="w-full rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: CHARCOAL }}>Description</label>
            <textarea
              name="description"
              rows={3}
              defaultValue={milestone?.description}
              className="w-full rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
              style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: CHARCOAL }}>Phase / Category</label>
              <input
                name="phase"
                defaultValue={milestone?.phase || ''}
                placeholder="e.g. Phase 1 — Foundation"
                className="w-full rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: CHARCOAL }}>Financial Goal (€)</label>
              <input
                name="goal"
                type="number"
                defaultValue={milestone?.goal || ''}
                placeholder="e.g. 15000"
                className="w-full rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: CHARCOAL }}>Status</label>
              <select
                name="status"
                defaultValue={milestone?.status || 'planned'}
                className="w-full rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s.replace('_', ' ')}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: CHARCOAL }}>Progress (%)</label>
              <input
                name="progress"
                type="range"
                min={0}
                max={100}
                defaultValue={milestone?.progress || 0}
                className="w-full mt-2 accent-emerald-600"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: CHARCOAL }}>Start Date</label>
              <input
                name="startDate"
                type="date"
                defaultValue={milestone?.startDate?.toDate ? milestone.startDate.toDate().toISOString().split('T')[0] : ''}
                className="w-full rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: CHARCOAL }}>End Date</label>
              <input
                name="endDate"
                type="date"
                defaultValue={milestone?.endDate?.toDate ? milestone.endDate.toDate().toISOString().split('T')[0] : ''}
                className="w-full rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: CHARCOAL }}>Colour</label>
            <div className="flex gap-2">
              {PHASE_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-full transition-transform ${color === c ? 'ring-2 ring-offset-2 ring-white scale-110' : ''}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: CHARCOAL }}>Assign To</label>
            <div className="space-y-1.5 max-h-32 overflow-y-auto rounded-lg p-3" style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c' }}>
              {members.map((m) => (
                <label key={m.id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="assignee"
                    value={m.id}
                    defaultChecked={milestone?.assigneeIds?.includes(m.id)}
                    className="rounded accent-emerald-600 focus:ring-emerald-500"
                  />
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold ${getAvatarColor(m.displayName)}`}>
                    {getInitials(m.displayName)}
                  </div>
                  <span className="text-sm" style={{ color: CHARCOAL }}>{m.displayName}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              onMouseEnter={() => setSubmitBtnHovered(true)}
              onMouseLeave={() => setSubmitBtnHovered(false)}
              className="flex-1 font-medium py-2.5 rounded-lg text-sm disabled:opacity-60 transition-colors"
              style={{ backgroundColor: submitBtnHovered ? '#059669' : ACCENT, color: '#fff' }}
            >
              {loading ? 'Saving...' : milestone ? 'Update Milestone' : 'Create Milestone'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 rounded-lg text-sm"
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
