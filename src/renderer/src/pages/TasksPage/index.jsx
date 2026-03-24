import { useState, useMemo } from 'react'
import { query, orderBy } from 'firebase/firestore'
import { Plus, X, Clock, MessageSquare, User, ChevronRight, Trash2 } from 'lucide-react'
import { useFirestoreQuery } from '../../hooks/useFirestore'
import { tasksCol, usersCol } from '../../firebase/firestore'
import { useAuth } from '../../contexts/AuthContext'
import {
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
  addComment,
  getComments
} from '../../services/tasks.service'
import {
  PRIORITY_COLORS,
  STATUS_COLORS,
  getInitials,
  getAvatarColor,
  formatShortDate,
  formatDate
} from '../../utils/formatters'
import TopBar from '../../components/layout/TopBar'
import toast from 'react-hot-toast'

const ACCENT = '#10b981'
const CHARCOAL = '#f2f2f7'
const BG = '#242424'
const BORDER = '#3a3a3c'
const MUTED = '#8e8e93'
const DIM = '#aeaeb2'

const COLUMNS = [
  { key: 'todo', label: 'To Do' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'review', label: 'In Review' },
  { key: 'done', label: 'Done' }
]

const PRIORITIES = ['low', 'medium', 'high', 'urgent']

export default function TasksPage() {
  const { profile } = useAuth()
  const [showForm, setShowForm] = useState(false)
  const [selectedTask, setSelectedTask] = useState(null)

  const { data: tasks } = useFirestoreQuery(
    useMemo(() => query(tasksCol, orderBy('createdAt', 'desc')), [])
  )
  const { data: members } = useFirestoreQuery(useMemo(() => query(usersCol), []))

  const tasksByStatus = useMemo(() => {
    const map = {}
    COLUMNS.forEach((c) => (map[c.key] = []))
    tasks.forEach((t) => {
      if (map[t.status]) map[t.status].push(t)
    })
    return map
  }, [tasks])

  const memberMap = useMemo(() => {
    const m = {}
    members.forEach((mb) => (m[mb.id] = mb))
    return m
  }, [members])

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <TopBar
        title="Tasks"
        actions={
          <button
            onClick={() => setShowForm(true)}
            style={{ backgroundColor: ACCENT, color: '#fff' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#059669')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = ACCENT)}
            className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-md"
          >
            <Plus size={16} />
            New Task
          </button>
        }
      />

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden p-4">
        <div className="flex gap-4 h-full" style={{ minWidth: '900px' }}>
          {COLUMNS.map((col) => (
            <div
              key={col.key}
              className="flex-1 flex flex-col min-w-0 rounded-lg"
              style={{ backgroundColor: BG }}
            >
              {/* Column header */}
              <div
                className="flex items-center justify-between px-4 py-3"
                style={{ borderBottom: `1px solid ${BORDER}`, backgroundColor: BG }}
              >
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm" style={{ color: CHARCOAL }}>
                    {col.label}
                  </span>
                  <span
                    className="text-xs font-medium px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: BORDER, color: MUTED }}
                  >
                    {tasksByStatus[col.key]?.length || 0}
                  </span>
                </div>
              </div>

              {/* Cards */}
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {tasksByStatus[col.key]?.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    memberMap={memberMap}
                    onClick={() => setSelectedTask(task)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* New Task Form */}
      {showForm && (
        <TaskFormModal
          members={members}
          currentUserId={profile?.uid}
          onClose={() => setShowForm(false)}
          onSubmit={async (data) => {
            try {
              await createTask({ ...data, creatorId: profile?.uid })
              toast.success('Task created')
              setShowForm(false)
            } catch {
              toast.error('Failed to create task')
            }
          }}
        />
      )}

      {/* Task Detail */}
      {selectedTask && (
        <TaskDetailDrawer
          task={selectedTask}
          members={members}
          memberMap={memberMap}
          currentUser={profile}
          onClose={() => setSelectedTask(null)}
          onStatusChange={async (status) => {
            try {
              await updateTaskStatus(selectedTask.id, status)
              toast.success('Status updated')
            } catch {
              toast.error('Failed to update status')
            }
          }}
          onDelete={async () => {
            try {
              await deleteTask(selectedTask.id)
              toast.success('Task deleted')
              setSelectedTask(null)
            } catch {
              toast.error('Failed to delete task')
            }
          }}
        />
      )}
    </div>
  )
}

function TaskCard({ task, memberMap, onClick }) {
  const assignees = (task.assigneeIds || []).map((id) => memberMap[id]).filter(Boolean)
  const isOverdue = task.dueDate && task.status !== 'done' &&
    (task.dueDate?.toDate ? task.dueDate.toDate() : new Date(task.dueDate)) < new Date()

  return (
    <button
      onClick={onClick}
      className="w-full text-left p-3 transition-shadow rounded-md"
      style={{ backgroundColor: '#2c2c2e', border: `1px solid ${BORDER}` }}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="text-sm font-medium leading-snug flex-1" style={{ color: CHARCOAL }}>
          {task.title}
        </p>
        <span className={`text-xs px-1.5 py-0.5 rounded font-medium shrink-0 ${PRIORITY_COLORS[task.priority]}`}>
          {task.priority}
        </span>
      </div>

      {task.description && (
        <p className="text-xs mb-2 line-clamp-2" style={{ color: MUTED }}>
          {task.description}
        </p>
      )}

      <div className="flex items-center justify-between">
        {/* Assignee avatars */}
        <div className="flex -space-x-1">
          {assignees.slice(0, 3).map((m) => (
            <div
              key={m.id}
              title={m.displayName}
              className={`w-6 h-6 rounded-full border-2 border-white flex items-center justify-center text-white text-xs font-bold ${getAvatarColor(m.displayName)}`}
            >
              {getInitials(m.displayName)}
            </div>
          ))}
          {assignees.length === 0 && (
            <div
              className="w-6 h-6 rounded-full border-2 flex items-center justify-center"
              style={{ borderColor: BORDER, backgroundColor: BG }}
            >
              <User size={10} style={{ color: DIM }} />
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {task.commentCount > 0 && (
            <span className="flex items-center gap-0.5 text-xs" style={{ color: DIM }}>
              <MessageSquare size={11} />
              {task.commentCount}
            </span>
          )}
          {task.dueDate && (
            <span
              className={`flex items-center gap-0.5 text-xs ${isOverdue ? 'text-red-500 font-medium' : ''}`}
              style={!isOverdue ? { color: DIM } : {}}
            >
              <Clock size={11} />
              {formatShortDate(task.dueDate)}
            </span>
          )}
        </div>
      </div>
    </button>
  )
}

function TaskFormModal({ members, currentUserId, onClose, onSubmit }) {
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    const fd = new FormData(e.target)
    const assigneeIds = Array.from(e.target.querySelectorAll('input[name="assignee"]:checked')).map(
      (el) => el.value
    )
    await onSubmit({
      title: fd.get('title'),
      description: fd.get('description'),
      priority: fd.get('priority'),
      dueDate: fd.get('dueDate') ? new Date(fd.get('dueDate')) : null,
      assigneeIds,
      tags: []
    })
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div
        className="relative rounded-lg shadow-2xl w-full max-w-lg mx-4 overflow-hidden"
        style={{ backgroundColor: '#2c2c2e', border: `1px solid ${BORDER}` }}
      >
        <div
          className="flex items-center justify-between p-5"
          style={{ borderBottom: `1px solid ${BORDER}` }}
        >
          <h2 className="font-semibold" style={{ color: CHARCOAL }}>
            Create New Task
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded"
            style={{ color: MUTED }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = BG)}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: CHARCOAL }}>
              Title *
            </label>
            <input
              name="title"
              required
              placeholder="Task title"
              className="w-full rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: CHARCOAL }}>
              Description
            </label>
            <textarea
              name="description"
              rows={3}
              placeholder="Optional description..."
              className="w-full rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
              style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: CHARCOAL }}>
                Priority
              </label>
              <select
                name="priority"
                defaultValue="medium"
                className="w-full rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: CHARCOAL }}>
                Due Date
              </label>
              <input
                name="dueDate"
                type="date"
                className="w-full rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: CHARCOAL }}>
              Assign To
            </label>
            <div
              className="space-y-2 max-h-36 overflow-y-auto rounded-md p-3"
              style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c' }}
            >
              {members.map((m) => (
                <label key={m.id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="assignee"
                    value={m.id}
                    defaultChecked={m.id === currentUserId}
                    className="rounded focus:ring-emerald-500"
                    style={{ accentColor: ACCENT }}
                  />
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold ${getAvatarColor(m.displayName)}`}
                  >
                    {getInitials(m.displayName)}
                  </div>
                  <span className="text-sm" style={{ color: CHARCOAL }}>
                    {m.displayName}
                  </span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 font-medium py-2.5 rounded-md text-sm disabled:opacity-60"
              style={{ backgroundColor: ACCENT, color: '#fff' }}
              onMouseEnter={(e) => !loading && (e.currentTarget.style.backgroundColor = '#059669')}
              onMouseLeave={(e) => !loading && (e.currentTarget.style.backgroundColor = ACCENT)}
            >
              {loading ? 'Creating...' : 'Create Task'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 rounded-md text-sm"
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

function TaskDetailDrawer({ task, memberMap, members, currentUser, onClose, onStatusChange, onDelete }) {
  const [comment, setComment] = useState('')
  const [comments, setComments] = useState([])
  const [loadingComments, setLoadingComments] = useState(false)
  const [submittingComment, setSubmittingComment] = useState(false)

  useMemo(async () => {
    setLoadingComments(true)
    const c = await getComments(task.id)
    setComments(c)
    setLoadingComments(false)
  }, [task.id])

  async function handleComment(e) {
    e.preventDefault()
    if (!comment.trim()) return
    setSubmittingComment(true)
    try {
      await addComment(task.id, currentUser?.uid, comment.trim())
      const updated = await getComments(task.id)
      setComments(updated)
      setComment('')
    } catch {
      toast.error('Failed to add comment')
    } finally {
      setSubmittingComment(false)
    }
  }

  const assignees = (task.assigneeIds || []).map((id) => memberMap[id]).filter(Boolean)
  const nextStatuses = COLUMNS.map((c) => c.key).filter((s) => s !== task.status)

  return (
    <div className="fixed inset-0 z-40 flex">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative ml-auto w-[420px] h-full shadow-xl flex flex-col" style={{ backgroundColor: '#2c2c2e' }}>
        {/* Header */}
        <div
          className="flex items-center justify-between p-5"
          style={{ borderBottom: `1px solid ${BORDER}` }}
        >
          <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[task.status]}`}>
            {task.status?.replace('_', ' ')}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (window.confirm('Delete this task?')) onDelete()
              }}
              className="p-2 text-red-400 hover:bg-red-50 rounded-md"
            >
              <Trash2 size={16} />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-md"
              style={{ color: MUTED }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#3a3a3c')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Title & Priority */}
          <div>
            <div className="flex items-start gap-2 mb-1">
              <h2 className="font-semibold text-lg flex-1" style={{ color: CHARCOAL }}>
                {task.title}
              </h2>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${PRIORITY_COLORS[task.priority]}`}>
                {task.priority}
              </span>
            </div>
            {task.description && (
              <p className="text-sm mt-2 leading-relaxed" style={{ color: MUTED }}>
                {task.description}
              </p>
            )}
          </div>

          {/* Meta */}
          <div className="grid grid-cols-2 gap-3">
            {task.dueDate && (
              <div className="rounded-md p-3" style={{ backgroundColor: '#3a3a3c' }}>
                <p className="text-xs mb-1" style={{ color: MUTED }}>Due Date</p>
                <p className="text-sm font-medium" style={{ color: CHARCOAL }}>
                  {formatDate(task.dueDate)}
                </p>
              </div>
            )}
            <div className="rounded-lg p-3" style={{ backgroundColor: '#3a3a3c' }}>
              <p className="text-xs mb-1" style={{ color: MUTED }}>Created</p>
              <p className="text-sm font-medium" style={{ color: CHARCOAL }}>
                {formatDate(task.createdAt)}
              </p>
            </div>
          </div>

          {/* Assignees */}
          <div>
            <p className="text-xs font-medium mb-2" style={{ color: MUTED }}>ASSIGNED TO</p>
            {assignees.length === 0 ? (
              <p className="text-sm" style={{ color: DIM }}>Unassigned</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {assignees.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center gap-2 rounded-full pl-1 pr-3 py-1"
                    style={{ backgroundColor: '#3a3a3c' }}
                  >
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold ${getAvatarColor(m.displayName)}`}
                    >
                      {getInitials(m.displayName)}
                    </div>
                    <span className="text-sm" style={{ color: CHARCOAL }}>{m.displayName}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Move Status */}
          <div>
            <p className="text-xs font-medium mb-2" style={{ color: MUTED }}>MOVE TO</p>
            <div className="flex flex-wrap gap-2">
              {nextStatuses.map((s) => (
                <button
                  key={s}
                  onClick={() => onStatusChange(s)}
                  className={`text-xs px-3 py-1.5 rounded-md font-medium border transition-colors hover:opacity-80 ${STATUS_COLORS[s]}`}
                >
                  {s.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Comments */}
          <div>
            <p className="text-xs font-medium mb-3" style={{ color: MUTED }}>
              COMMENTS ({comments.length})
            </p>
            <div className="space-y-3 mb-3">
              {comments.map((c) => {
                const author = memberMap[c.authorId]
                return (
                  <div key={c.id} className="flex gap-2">
                    <div
                      className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-white text-xs font-bold ${getAvatarColor(author?.displayName)}`}
                    >
                      {getInitials(author?.displayName || '?')}
                    </div>
                    <div className="rounded-md px-3 py-2 flex-1" style={{ backgroundColor: '#3a3a3c' }}>
                      <p className="text-xs font-medium mb-0.5" style={{ color: CHARCOAL }}>
                        {author?.displayName || 'Unknown'}
                      </p>
                      <p className="text-sm" style={{ color: CHARCOAL }}>{c.content}</p>
                      <p className="text-xs mt-1" style={{ color: DIM }}>{formatDate(c.createdAt)}</p>
                    </div>
                  </div>
                )
              })}
            </div>
            <form onSubmit={handleComment} className="flex gap-2">
              <input
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
              />
              <button
                type="submit"
                disabled={submittingComment || !comment.trim()}
                className="text-sm px-4 py-2 rounded-md disabled:opacity-50"
                style={{ backgroundColor: ACCENT, color: '#fff' }}
                onMouseEnter={(e) => !submittingComment && (e.currentTarget.style.backgroundColor = '#059669')}
                onMouseLeave={(e) => !submittingComment && (e.currentTarget.style.backgroundColor = ACCENT)}
              >
                Post
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
