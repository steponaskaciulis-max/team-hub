import {
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  collection,
  getDocs,
  query,
  orderBy
} from 'firebase/firestore'
import { db } from '../firebase/config'
import { tasksCol, commentsCol } from '../firebase/firestore'

export async function createTask(data) {
  return addDoc(tasksCol, {
    ...data,
    status: 'todo',
    commentCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  })
}

export async function updateTask(taskId, data) {
  await updateDoc(doc(db, 'tasks', taskId), {
    ...data,
    updatedAt: serverTimestamp()
  })
}

export async function updateTaskStatus(taskId, status) {
  const update = { status, updatedAt: serverTimestamp() }
  if (status === 'done') update.completedAt = serverTimestamp()
  await updateDoc(doc(db, 'tasks', taskId), update)
}

export async function deleteTask(taskId) {
  await deleteDoc(doc(db, 'tasks', taskId))
}

export async function addComment(taskId, authorId, content) {
  await addDoc(commentsCol(taskId), {
    authorId,
    content,
    createdAt: serverTimestamp()
  })
  await updateDoc(doc(db, 'tasks', taskId), {
    commentCount: (await getDocs(commentsCol(taskId))).size + 1
  })
}

export async function getComments(taskId) {
  const snap = await getDocs(query(commentsCol(taskId), orderBy('createdAt', 'asc')))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}
