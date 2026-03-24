import { addDoc, doc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase/config'
import { roomsCol, messagesCol } from '../firebase/firestore'

export async function createRoom(data, creatorId) {
  return addDoc(roomsCol, {
    ...data,
    type: 'channel',
    memberIds: [creatorId],
    createdBy: creatorId,
    lastMessageAt: serverTimestamp(),
    lastMessagePreview: '',
    createdAt: serverTimestamp()
  })
}

export async function sendMessage(roomId, senderId, content, type = 'text') {
  const msgRef = await addDoc(messagesCol(roomId), {
    senderId,
    content,
    type,
    readBy: [senderId],
    createdAt: serverTimestamp()
  })
  await updateDoc(doc(db, 'rooms', roomId), {
    lastMessageAt: serverTimestamp(),
    lastMessagePreview: content.slice(0, 80)
  })
  return msgRef
}

export async function deleteMessage(roomId, messageId) {
  await deleteDoc(doc(db, `rooms/${roomId}/messages`, messageId))
}
