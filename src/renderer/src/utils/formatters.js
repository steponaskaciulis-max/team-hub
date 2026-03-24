import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns'

export function getInitials(name = '') {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function formatFileSize(bytes) {
  if (!bytes) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`
}

export function formatDate(timestamp) {
  if (!timestamp) return ''
  const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp)
  if (isToday(date)) return `Today ${format(date, 'HH:mm')}`
  if (isYesterday(date)) return `Yesterday ${format(date, 'HH:mm')}`
  return format(date, 'MMM d, yyyy')
}

export function formatRelative(timestamp) {
  if (!timestamp) return ''
  const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp)
  return formatDistanceToNow(date, { addSuffix: true })
}

export function formatShortDate(timestamp) {
  if (!timestamp) return ''
  const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp)
  return format(date, 'MMM d')
}

export function formatFullDate(timestamp) {
  if (!timestamp) return ''
  const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp)
  return format(date, 'MMM d, yyyy')
}

export const PRIORITY_COLORS = {
  low:    'bg-gray-100 text-gray-600',
  medium: 'bg-sky-100 text-sky-700',
  high:   'bg-orange-100 text-orange-700',
  urgent: 'bg-red-100 text-red-700'
}

export const STATUS_COLORS = {
  todo:        'bg-gray-100 text-gray-600',
  in_progress: 'bg-sky-100 text-sky-700',
  review:      'bg-amber-100 text-amber-700',
  done:        'bg-emerald-100 text-emerald-700'
}

export const ROLE_COLORS = {
  admin:  'bg-emerald-100 text-emerald-700',
  member: 'bg-gray-100 text-gray-600',
  viewer: 'bg-amber-100 text-amber-700'
}

export const MILESTONE_STATUS_COLORS = {
  planned:     'bg-gray-100 text-gray-600',
  in_progress: 'bg-sky-100 text-sky-700',
  completed:   'bg-emerald-100 text-emerald-700',
  delayed:     'bg-red-100 text-red-700'
}

export const FILE_ICONS = {
  'application/pdf': '📄',
  'image/png': '🖼️',
  'image/jpeg': '🖼️',
  'image/gif': '🖼️',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '📝',
  'application/msword': '📝',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '📊',
  'application/vnd.ms-excel': '📊',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': '📊',
  'text/plain': '📃',
  'application/zip': '🗜️',
  default: '📎'
}

export function getFileIcon(mimeType) {
  return FILE_ICONS[mimeType] || FILE_ICONS.default
}

export const AVATAR_COLORS = [
  'bg-emerald-600', 'bg-teal-600',   'bg-sky-600',    'bg-rose-600',
  'bg-orange-600',  'bg-amber-600',  'bg-cyan-600',   'bg-slate-600',
  'bg-lime-600',    'bg-fuchsia-600'
]

export function getAvatarColor(name = '') {
  const sum = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  return AVATAR_COLORS[sum % AVATAR_COLORS.length]
}
