import {
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  arrayUnion,
  arrayRemove
} from 'firebase/firestore'
import { db } from '../firebase/config'
import { eventsCol } from '../firebase/firestore'

export async function createEvent({ title, description, date, time, location, type, authorId, authorName }) {
  return addDoc(eventsCol, {
    title,
    description: description || '',
    date,
    time: time || '',
    location: location || '',
    type: type || 'meeting',
    authorId,
    authorName,
    attendees: [],
    declines: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  })
}

export async function updateEvent(id, data) {
  return updateDoc(doc(db, 'events', id), {
    ...data,
    updatedAt: serverTimestamp()
  })
}

export async function deleteEvent(id) {
  return deleteDoc(doc(db, 'events', id))
}

export async function rsvpGoing(id, userId) {
  return updateDoc(doc(db, 'events', id), {
    attendees: arrayUnion(userId),
    declines: arrayRemove(userId)
  })
}

export async function rsvpDecline(id, userId) {
  return updateDoc(doc(db, 'events', id), {
    declines: arrayUnion(userId),
    attendees: arrayRemove(userId)
  })
}
