import { useState, useMemo, useEffect, useRef } from 'react'
import { query, orderBy, limit } from 'firebase/firestore'
import { Hash, Plus, Send, X, MessageSquare, Trash2 } from 'lucide-react'
import { useFirestoreQuery } from '../../hooks/useFirestore'
import { roomsCol, messagesCol, usersCol } from '../../firebase/firestore'
import { useAuth } from '../../contexts/AuthContext'
import { createRoom, sendMessage, deleteMessage } from '../../services/messages.service'
import { getInitials, getAvatarColor, formatDate } from '../../utils/formatters'
import TopBar from '../../components/layout/TopBar'
import toast from 'react-hot-toast'

const ACCENT = '#10b981'
const CHARCOAL = '#f2f2f7'
const BG = '#242424'
const BORDER = '#3a3a3c'
const MUTED = '#8e8e93'
const DIM = '#aeaeb2'

export default function MessagesPage() {
  const { profile } = useAuth()
  const [selectedRoomId, setSelectedRoomId] = useState(null)
  const [showNewRoom, setShowNewRoom] = useState(false)

  const { data: rooms } = useFirestoreQuery(
    useMemo(() => query(roomsCol, orderBy('lastMessageAt', 'desc')), [])
  )
  const { data: members } = useFirestoreQuery(useMemo(() => query(usersCol), []))

  const memberMap = useMemo(() => {
    const m = {}
    members.forEach((mb) => (m[mb.id] = mb))
    return m
  }, [members])

  // Auto-select first room
  useEffect(() => {
    if (rooms.length > 0 && !selectedRoomId) {
      setSelectedRoomId(rooms[0].id)
    }
  }, [rooms])

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId)

  return (
    <div className="flex h-full overflow-hidden">
      {/* Sidebar */}
      <div
        className="w-64 flex flex-col shrink-0"
        style={{ backgroundColor: '#2c2c2e', borderRight: `1px solid ${BORDER}` }}
      >
        <div
          className="flex items-center justify-between px-4 py-4"
          style={{ borderBottom: `1px solid ${BORDER}` }}
        >
          <h2 className="font-semibold" style={{ color: CHARCOAL }}>Messages</h2>
          <button
            onClick={() => setShowNewRoom(true)}
            className="p-1.5 rounded-lg"
            style={{ color: MUTED }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = BG)}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            title="New channel"
          >
            <Plus size={16} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto py-2">
          {rooms.map((room) => {
            const isSelected = selectedRoomId === room.id
            return (
              <button
                key={room.id}
                onClick={() => setSelectedRoomId(room.id)}
                className="w-full text-left px-4 py-3 transition-colors"
                style={{
                  backgroundColor: isSelected ? '#ecfdf5' : 'transparent'
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) e.currentTarget.style.backgroundColor = BG
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent'
                }}
              >
                <div className="flex items-center gap-2.5">
                  <Hash
                    size={16}
                    style={{ color: isSelected ? ACCENT : DIM }}
                  />
                  <div className="flex-1 min-w-0">
                    <p
                      className="text-sm font-medium truncate"
                      style={{ color: isSelected ? ACCENT : CHARCOAL }}
                    >
                      {room.name}
                    </p>
                    {room.lastMessagePreview && (
                      <p className="text-xs truncate" style={{ color: DIM }}>
                        {room.lastMessagePreview}
                      </p>
                    )}
                  </div>
                </div>
              </button>
            )
          })}
          {rooms.length === 0 && (
            <div className="text-center py-8" style={{ color: DIM }}>
              <p className="text-sm">No channels yet</p>
              <button
                onClick={() => setShowNewRoom(true)}
                className="text-xs mt-1 hover:underline"
                style={{ color: ACCENT }}
              >
                Create one
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {selectedRoom ? (
          <ChatWindow
            room={selectedRoom}
            currentUser={profile}
            memberMap={memberMap}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center" style={{ color: DIM }}>
            <div className="text-center">
              <MessageSquare size={48} className="mx-auto mb-3 opacity-30" />
              <p>Select a channel to start messaging</p>
            </div>
          </div>
        )}
      </div>

      {/* New Room Modal */}
      {showNewRoom && (
        <NewRoomModal
          onClose={() => setShowNewRoom(false)}
          onSubmit={async ({ name, description }) => {
            try {
              const ref = await createRoom({ name, description }, profile?.uid)
              setSelectedRoomId(ref.id)
              setShowNewRoom(false)
              toast.success(`#${name} created`)
            } catch {
              toast.error('Failed to create channel')
            }
          }}
        />
      )}
    </div>
  )
}

function ChatWindow({ room, currentUser, memberMap }) {
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef(null)

  const { data: messages } = useFirestoreQuery(
    useMemo(
      () => query(messagesCol(room.id), orderBy('createdAt', 'asc'), limit(100)),
      [room.id]
    )
  )

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function handleSend(e) {
    e.preventDefault()
    if (!input.trim() || sending) return
    const text = input.trim()
    setInput('')
    setSending(true)
    try {
      await sendMessage(room.id, currentUser?.uid, text)
    } catch {
      toast.error('Failed to send message')
      setInput(text)
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      {/* Header */}
      <div
        className="flex items-center gap-2 px-5 py-4"
        style={{ backgroundColor: '#2c2c2e', borderBottom: `1px solid ${BORDER}` }}
      >
        <Hash size={18} style={{ color: DIM }} />
        <div>
          <h2 className="font-semibold" style={{ color: CHARCOAL }}>{room.name}</h2>
          {room.description && (
            <p className="text-xs" style={{ color: MUTED }}>{room.description}</p>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4" style={{ backgroundColor: BG }}>
        {messages.length === 0 && (
          <div className="text-center py-12" style={{ color: DIM }}>
            <MessageSquare size={40} className="mx-auto mb-2 opacity-30" />
            <p className="text-sm">No messages yet. Start the conversation!</p>
          </div>
        )}
        {messages.map((msg, i) => {
          const sender = memberMap[msg.senderId]
          const isMe = msg.senderId === currentUser?.uid
          const prevMsg = messages[i - 1]
          const grouped = prevMsg?.senderId === msg.senderId &&
            ((msg.createdAt?.toDate?.() || new Date()) - (prevMsg.createdAt?.toDate?.() || new Date())) < 60000

          return (
            <div key={msg.id} className={`flex gap-3 group ${isMe ? 'flex-row-reverse' : ''}`}>
              {!grouped ? (
                <div
                  className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-white text-xs font-bold ${getAvatarColor(sender?.displayName)}`}
                >
                  {getInitials(sender?.displayName || '?')}
                </div>
              ) : (
                <div className="w-8 shrink-0" />
              )}

              <div className={`max-w-[70%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                {!grouped && (
                  <div className={`flex items-baseline gap-2 mb-1 ${isMe ? 'flex-row-reverse' : ''}`}>
                    <span className="text-sm font-medium" style={{ color: CHARCOAL }}>
                      {isMe ? 'You' : sender?.displayName || 'Unknown'}
                    </span>
                    <span className="text-xs" style={{ color: DIM }}>{formatDate(msg.createdAt)}</span>
                  </div>
                )}
                <div
                  className="relative px-4 py-2 text-sm rounded-lg"
                  style={
                    isMe
                      ? { backgroundColor: ACCENT, color: '#fff', borderTopRightRadius: '2px' }
                      : { backgroundColor: BG, color: CHARCOAL, borderTopLeftRadius: '2px' }
                  }
                >
                  {msg.content}
                  {isMe && (
                    <button
                      onClick={() => deleteMessage(room.id, msg.id)}
                      className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full hidden group-hover:flex items-center justify-center"
                    >
                      <X size={10} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div
        className="px-5 py-4"
        style={{ backgroundColor: '#2c2c2e', borderTop: `1px solid ${BORDER}` }}
      >
        <form onSubmit={handleSend} className="flex gap-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Message #${room.name}`}
            className="flex-1 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            style={{ border: `1px solid ${BORDER}`, backgroundColor: BG }}
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="p-2.5 rounded-lg disabled:opacity-50 transition-colors"
            style={{ backgroundColor: ACCENT, color: '#fff' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#059669')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = ACCENT)}
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </>
  )
}

function NewRoomModal({ onClose, onSubmit }) {
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const fd = new FormData(e.target)
    setLoading(true)
    await onSubmit({ name: fd.get('name'), description: fd.get('description') })
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div
        className="relative rounded-lg shadow-2xl w-full max-w-md mx-4"
        style={{ backgroundColor: '#2c2c2e', border: `1px solid ${BORDER}` }}
      >
        <div
          className="flex items-center justify-between p-5"
          style={{ borderBottom: `1px solid ${BORDER}` }}
        >
          <h2 className="font-semibold" style={{ color: CHARCOAL }}>Create Channel</h2>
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
              Channel Name *
            </label>
            <div className="relative">
              <Hash size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: DIM }} />
              <input
                name="name"
                required
                placeholder="e.g. fundraising"
                className="w-full rounded-lg pl-8 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                style={{ border: `1px solid ${BORDER}` }}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: CHARCOAL }}>
              Description
            </label>
            <input
              name="description"
              placeholder="What's this channel about?"
              className="w-full rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              style={{ border: `1px solid ${BORDER}` }}
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 font-medium py-2.5 rounded-lg text-sm disabled:opacity-60"
              style={{ backgroundColor: ACCENT, color: '#fff' }}
              onMouseEnter={(e) => !loading && (e.currentTarget.style.backgroundColor = '#059669')}
              onMouseLeave={(e) => !loading && (e.currentTarget.style.backgroundColor = ACCENT)}
            >
              {loading ? 'Creating...' : 'Create Channel'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 rounded-lg text-sm"
              style={{ border: `1px solid ${BORDER}`, color: CHARCOAL }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = BG)}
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
