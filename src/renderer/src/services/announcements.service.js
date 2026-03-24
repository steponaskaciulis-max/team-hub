import {
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp
} from 'firebase/firestore'
import { db } from '../firebase/config'
import { announcementsCol } from '../firebase/firestore'

export async function createAnnouncement({ title, content, category, pinned, authorId, authorName }) {
  return addDoc(announcementsCol, {
    title,
    content,
    category: category || 'general',
    pinned: pinned || false,
    authorId,
    authorName,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  })
}

export async function updateAnnouncement(id, data) {
  return updateDoc(doc(db, 'announcements', id), {
    ...data,
    updatedAt: serverTimestamp()
  })
}

export async function deleteAnnouncement(id) {
  return deleteDoc(doc(db, 'announcements', id))
}

export async function togglePin(id, pinned) {
  return updateDoc(doc(db, 'announcements', id), { pinned: !pinned, updatedAt: serverTimestamp() })
}
