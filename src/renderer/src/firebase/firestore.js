import { collection } from 'firebase/firestore'
import { db } from './config'

function typedCollection(path) {
  return collection(db, path)
}

export const usersCol = typedCollection('users')
export const projectsCol = typedCollection('projects')
export const tasksCol = typedCollection('tasks')
export const roomsCol = typedCollection('rooms')
export const documentsCol = typedCollection('documents')
export const roadmapCol = typedCollection('roadmap')
export const announcementsCol = typedCollection('announcements')
export const eventsCol = typedCollection('events')

export const messagesCol = (roomId) => collection(db, `rooms/${roomId}/messages`)
export const commentsCol = (taskId) => collection(db, `tasks/${taskId}/comments`)
